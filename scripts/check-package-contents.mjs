// Packs every published package the way the publish step will (`bun pm pack`,
// which rewrites `workspace:^` to the shared version) and fails when a tarball
// would install broken or point npm at the wrong repository:
//
// - a dependency still uses a local protocol such as `workspace:`;
// - an entry point (`exports`, `main`, `types`, `bin`, ...) is missing;
// - a shipped .js or .d.ts imports a relative path that is not in the tarball,
//   or the repo-internal `~/` alias, which never resolves for users;
// - a shipped .js or .d.ts imports a package the manifest does not declare in
//   dependencies, peerDependencies, or optionalDependencies, so isolated
//   installs (pnpm without hoisting, Yarn PnP) cannot resolve it;
// - the MIT LICENSE is not in the tarball;
// - `files` is missing, so the whole package directory (tests, tsconfigs,
//   build logs) would ship;
// - `repository`, `bugs`, or `homepage` points anywhere but this repo. npm
//   provenance compares `repository` with the repo that ran the publish;
// - a platform package of `@stet-css/source` (scripts/source-binding-platforms.mjs)
//   ships anything but its addon, README and LICENSE, or the source package
//   does not pin every platform package to its own version.
//
// Run after `bun run build`: entry points live in each package's dist. The
// addons and the Wasm module come from the CI build, so only the release pack
// has them: `--require-binaries` (the pack job) fails when one is missing;
// without it, a missing one is reported and skipped.

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { isBuiltin } from 'node:module'
import { join, posix, sep } from 'node:path'
import { publishedPackages, root } from './published-packages.mjs'
import { ADDON_FILE, SOURCE_BINDING_PLATFORMS, packageDir, packageName, releaseBinaryFiles } from './source-binding-platforms.mjs'

const REPO = 'https://github.com/0Miles/StetCSS'
const INSTALLED_DEPENDENCY_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies']
const DEPENDENCY_FIELDS = [...INSTALLED_DEPENDENCY_FIELDS, 'devDependencies']
const LOCAL_PROTOCOL = /^(workspace|catalog|link|file|portal):/
const ENTRY_FIELDS = ['main', 'module', 'types', 'typings', 'style', 'browser', 'unpkg', 'jsdelivr', 'jsnext:main', 'esnext']
const PACKAGE_NAME = /^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/
const CODE_FILE = /\.(?:[mc]?js|d\.[mc]?ts)$/
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s+)(['"])([^'"\n]+)\1/gm

function listFiles(dir) {
    return readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => !entry.isDirectory())
        .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).split(sep).join('/'))
}

/** Packs the package into `out` and returns the extracted package root. */
function pack(dir, out) {
    execFileSync('bun', ['pm', 'pack', '--ignore-scripts', '--quiet', '--destination', out], { cwd: join(root, dir), stdio: ['ignore', 'ignore', 'pipe'] })
    const tarball = readdirSync(out).find((name) => name.endsWith('.tgz'))
    execFileSync('tar', ['-xzf', join(out, tarball), '-C', out])
    return join(out, 'package')
}

/** The package a bare specifier names, or undefined for builtins and non-package strings such as `virtual:` ids. */
function bareImportPackage(specifier) {
    if (isBuiltin(specifier)) return
    const name = specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/')
    if (PACKAGE_NAME.test(name)) return name
}

function entryTargets(pkg) {
    const targets = []
    const collect = (value, field) => {
        if (typeof value === 'string') targets.push([field, value])
        else if (value && typeof value === 'object') {
            for (const [key, nested] of Object.entries(value)) collect(nested, `${field}[${JSON.stringify(key)}]`)
        }
    }
    collect(pkg.exports, 'exports')
    for (const field of ENTRY_FIELDS) collect(pkg[field], field)
    collect(pkg.bin, 'bin')
    collect(pkg.typesVersions, 'typesVersions')
    return targets
}

function matchesTarget(target, files) {
    const path = posix.normalize(target)
    if (!path.includes('*')) return files.has(path)
    const pattern = new RegExp(`^${path.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.+')}$`)
    return [...files].some((file) => pattern.test(file))
}

function resolvesRelative(file, specifier, files) {
    const base = posix.normalize(posix.join(posix.dirname(file), specifier.replace(/[?#].*$/, '')))
    if (base.startsWith('../')) return false
    const candidates = [base, `${base}.js`, `${base}.d.ts`, `${base}.mjs`, `${base}.json`, `${base}/index.js`, `${base}/index.d.ts`]
    if (/\.d\.[mc]?ts$/.test(file)) candidates.push(base.replace(/\.([mc]?)js$/, '.d.$1ts'))
    return candidates.some((candidate) => files.has(candidate))
}

const requireBinaries = process.argv.includes('--require-binaries')
const platformDirs = new Set(SOURCE_BINDING_PLATFORMS.map(packageDir))
/** Per package dir, the tarball paths of the CI-built files it ships. */
const binaryFiles = new Map()
for (const file of releaseBinaryFiles()) {
    const dir = file.split('/').slice(0, 2).join('/')
    binaryFiles.set(dir, [...(binaryFiles.get(dir) ?? []), file.slice(dir.length + 1)])
}
const skippedBinaries = []

function checkPackage(dir, sourcePkg) {
    const errors = []
    if (!Array.isArray(sourcePkg.files)) errors.push('package.json has no "files" allowlist, so the whole directory would ship')

    const out = mkdtempSync(join(tmpdir(), 'stet-css-pack-'))
    try {
        const packageRoot = pack(dir, out)
        const pkg = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8'))
        const files = new Set(listFiles(packageRoot))

        for (const field of DEPENDENCY_FIELDS) {
            for (const [name, range] of Object.entries(pkg[field] ?? {})) {
                if (LOCAL_PROTOCOL.test(range)) errors.push(`packed ${field}.${name} is still "${range}"`)
            }
        }

        for (const file of binaryFiles.get(dir) ?? []) {
            if (files.has(file)) continue
            if (requireBinaries) errors.push(`${file} is not in the tarball: place the CI build first (scripts/source-binding-platforms.mjs place)`)
            else skippedBinaries.push(`${dir}/${file}`)
        }
        const builtElsewhere = new Set(binaryFiles.get(dir) ?? [])
        for (const [field, target] of entryTargets(pkg)) {
            if (!requireBinaries && builtElsewhere.has(posix.normalize(target))) continue
            if (!matchesTarget(target, files)) errors.push(`${field} points at ${target}, which is not in the tarball`)
        }

        if (platformDirs.has(dir)) {
            const extra = [...files].filter((file) => !['package.json', 'README.md', 'LICENSE', ADDON_FILE].includes(file))
            if (extra.length) errors.push(`a platform package ships only its addon, README and LICENSE, not ${extra.join(', ')}`)
        }
        if (dir === 'packages/source') {
            for (const platform of SOURCE_BINDING_PLATFORMS) {
                const range = pkg.optionalDependencies?.[packageName(platform)]
                if (range !== pkg.version) errors.push(`packed optionalDependencies.${packageName(platform)} is ${JSON.stringify(range)}, expected exactly ${pkg.version}`)
            }
        }

        if (!files.has('LICENSE')) errors.push('LICENSE is not in the tarball')

        const declared = new Set([pkg.name, ...INSTALLED_DEPENDENCY_FIELDS.flatMap((field) => Object.keys(pkg[field] ?? {}))])
        const undeclared = new Map()
        for (const file of [...files].filter((path) => CODE_FILE.test(path))) {
            const code = readFileSync(join(packageRoot, file), 'utf8')
            for (const [, , specifier] of code.matchAll(SPECIFIER)) {
                if (specifier.startsWith('~/')) errors.push(`${file} imports the repo-internal path "${specifier}"`)
                else if (specifier.startsWith('.')) {
                    if (!resolvesRelative(file, specifier, files)) errors.push(`${file} imports "${specifier}", which is not in the tarball`)
                } else {
                    const name = bareImportPackage(specifier)
                    if (name && !declared.has(name) && !undeclared.has(name)) undeclared.set(name, file)
                }
            }
        }
        for (const [name, file] of undeclared) {
            errors.push(`${file} imports ${name}, which is not in ${INSTALLED_DEPENDENCY_FIELDS.join(', ')}`)
        }

        const expected = {
            'repository.type': [pkg.repository?.type, 'git'],
            'repository.url': [pkg.repository?.url, `git+${REPO}.git`],
            'repository.directory': [pkg.repository?.directory, dir],
            'bugs.url': [pkg.bugs?.url, `${REPO}/issues`],
            homepage: [pkg.homepage, `${REPO}/tree/main/${dir}${files.has('README.md') ? '#readme' : ''}`]
        }
        for (const [field, [actual, wanted]] of Object.entries(expected)) {
            if (actual !== wanted) errors.push(`${field} is ${JSON.stringify(actual)}, expected "${wanted}"`)
        }
        return errors
    } finally {
        rmSync(out, { recursive: true, force: true })
    }
}

let failed = 0
const published = publishedPackages()
for (const [dir, pkg] of published) {
    let errors
    try {
        errors = checkPackage(dir, pkg)
    } catch (error) {
        errors = [`packing failed: ${error.stderr?.toString().trim() || error.message}`]
    }
    if (errors.length) {
        failed++
        for (const error of errors) console.error(`error: ${pkg.name} (${dir}): ${error}`)
    }
}

if (skippedBinaries.length) {
    console.log(`not built here, so not checked (the release pack requires them): ${skippedBinaries.join(', ')}`)
}
if (failed) {
    console.error(`${failed} of ${published.size} published packages would ship broken or mislabelled tarballs`)
    process.exit(1)
}
console.log(`packed ${published.size} published packages: entry points and LICENSE present, every import declared, no local dependency protocols, metadata points at ${REPO}`)
