// Installs `@stet-css/source` from release tarballs into an empty project with
// npm, the way a user installs it, and checks what it loads (#336):
//
// 1. npm installs exactly the platform package that matches this machine
//    (`os`, `cpu`, `libc`), and no other;
// 2. the binding loads that package's addon and extracts with it;
// 3. with the platform package deleted, the binding falls back to the Wasm
//    module the source package ships, and still extracts.
//
//   node scripts/check-source-binding-install.mjs --tarballs <dir> [--offline]
//
// The directory holds the `bun pm pack` tarballs of `@stet-css/source`, its
// workspace dependencies and the platform packages, with the CI builds placed
// (the release pack, or the install job of source-binding.yml). Other
// dependencies come from the registry; --offline takes them from npm's cache.

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { SOURCE_BINDING_PLATFORMS, packageName } from './source-binding-platforms.mjs'

const { values } = parseArgs({ options: { tarballs: { type: 'string' }, offline: { type: 'boolean' }, keep: { type: 'boolean' } } })
if (!values.tarballs) fail('usage: check-source-binding-install.mjs --tarballs <dir> [--offline]')

function fail(message) {
    console.error(`error: ${message}`)
    process.exit(1)
}

const tarballDir = resolve(values.tarballs)
/** Package name -> tarball path, read from each tarball's package.json. */
const tarballs = new Map(
    readdirSync(tarballDir)
        .filter((name) => name.endsWith('.tgz'))
        .map((name) => {
            const path = join(tarballDir, name)
            const pkg = JSON.parse(execFileSync('tar', ['-xzOf', path, 'package/package.json'], { encoding: 'utf8' }))
            return [pkg.name, path]
        }),
)
const sourceTarball = tarballs.get('@stet-css/source') ?? fail(`no @stet-css/source tarball in ${tarballDir}`)

const libc = process.platform === 'linux' && !process.report.getReport().header.glibcVersionRuntime ? 'musl' : 'glibc'
const platform = SOURCE_BINDING_PLATFORMS.find((candidate) =>
    candidate.os === process.platform && candidate.cpu === process.arch && (candidate.libc ?? 'glibc') === libc)
if (!platform) fail(`no platform package targets ${process.platform}-${process.arch} (${libc})`)
const expected = packageName(platform)

const project = mkdtempSync(join(tmpdir(), 'stet-css-source-install-'))
try {
    // Every @stet-css/* package comes from its tarball: none of this version is on npm yet.
    const overrides = Object.fromEntries([...tarballs].filter(([name]) => name !== '@stet-css/source').map(([name, path]) => [name, `file:${path}`]))
    writeFileSync(join(project, 'package.json'), JSON.stringify({
        name: 'stet-css-source-install-check',
        private: true,
        type: 'module',
        dependencies: { '@stet-css/source': `file:${sourceTarball}` },
        overrides,
    }, null, 2))
    const install = spawnSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...(values.offline ? ['--offline'] : [])], {
        cwd: project,
        stdio: 'inherit',
        shell: process.platform === 'win32',
    })
    if (install.status !== 0) fail(`npm install failed in ${project}`)

    const scope = join(project, 'node_modules', '@stet-css')
    const installed = readdirSync(scope).filter((name) => name.startsWith('source-')).map((name) => `@stet-css/${name}`)
    if (installed.length !== 1 || installed[0] !== expected) {
        fail(`npm installed ${installed.join(', ') || 'no platform package'}, expected only ${expected}`)
    }
    console.log(`npm installed ${expected} and no other platform package`)

    const binding = join(scope, 'source', 'dist', 'binding.js')
    const probe = (kind, from) => {
        // A fresh process each time: the binding memoizes what it loaded.
        const script = `
            const { getSourceBinding } = await import(${JSON.stringify(pathToFileURL(binding).href)})
            const binding = getSourceBinding()
            const classes = binding.extractClassCandidates('<div class="block fg:red:hover">')
            const scan = binding.scanHTMLClasses('<p class="mt:4">x</p><script>a</script>')
            console.log(JSON.stringify({ kind: binding.kind, from: binding.from, classes, scan }))`
        const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], { cwd: project, encoding: 'utf8', env: { ...process.env, STET_CSS_SOURCE_BINDING: '' } })
        const result = JSON.parse(output)
        const want = { kind, classes: ['block', 'fg:red:hover'], scan: { classes: ['mt:4'], scripts: [{ at: 1, content: 'a' }] } }
        const got = { kind: result.kind, classes: result.classes, scan: result.scan }
        if (JSON.stringify(got) !== JSON.stringify(want)) fail(`expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`)
        if (!from(result.from)) fail(`the ${kind} binding came from ${result.from}`)
        console.log(`loaded the ${kind} binding from ${result.from} and extracted with it`)
    }

    probe('native', (from) => from === expected)
    rmSync(join(scope, expected.slice('@stet-css/'.length)), { recursive: true, force: true })
    probe('wasm', (from) => from.endsWith(join('source', 'wasm', 'stet-css-source.wasm')))
    if (!existsSync(join(scope, 'source', 'wasm', 'stet-css-source.wasm'))) fail('the source package ships no Wasm module')
} finally {
    if (values.keep) console.log(`kept ${project}`)
    else rmSync(project, { recursive: true, force: true })
}
