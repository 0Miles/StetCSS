// `bun run build:source-binding`: builds the Node binding of crates/stet-css-source
// (crates/stet-css-source-binding) as a napi addon for this machine and as a Wasm module, and
// copies them where `packages/source/src/binding.ts` looks for local builds:
// packages/source/native/stet-css-source.node and packages/source/wasm/stet-css-source.wasm.
// Both paths are git-ignored. turbo runs it as `@stet-css/source#build:binding` before that
// package's build, so every task that depends on builds has the binding of the current crates/.
// Always the release profile: one kind of build, so a debug one is never measured or packed.
//
// The CI build of each platform (.github/workflows/source-binding.yml) builds one of them:
//   --native-only / --wasm-only   skip the other build
//   --out <file>                  copy the one build there instead

import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const root = join(import.meta.dirname, '..')
const { values } = parseArgs({
    options: {
        'native-only': { type: 'boolean' },
        'wasm-only': { type: 'boolean' },
        out: { type: 'string' },
    },
})
if (values['native-only'] && values['wasm-only']) fail('--native-only and --wasm-only exclude each other')
if (values.out && !values['native-only'] && !values['wasm-only']) fail('--out needs --native-only or --wasm-only')

const crate = 'stet-css-source-binding'
const library = 'stet_css_source_binding'
const WASM_TARGET = 'wasm32-unknown-unknown'

function fail(message) {
    console.error(`error: ${message}`)
    process.exit(1)
}

function cargo(args) {
    const { status, error } = spawnSync('cargo', ['build', '-p', crate, '--locked', '--release', ...args], { cwd: root, stdio: 'inherit' })
    if (error?.code === 'ENOENT') fail('cargo not found. Install rustup (see docs/agents/dev-workflow.md, 環境); it reads rust-toolchain.toml.')
    if (status !== 0) process.exit(status ?? 1)
}

function copy(from, to) {
    mkdirSync(dirname(to), { recursive: true })
    copyFileSync(from, to)
    console.log(`${from} -> ${to}`)
}

const addon = { darwin: `lib${library}.dylib`, win32: `${library}.dll` }[process.platform] ?? `lib${library}.so`
const out = values.out && resolve(values.out)

if (!values['wasm-only']) {
    cargo([])
    copy(join(root, 'target', 'release', addon), out ?? join(root, 'packages/source/native/stet-css-source.node'))
}
if (!values['native-only']) {
    cargo(['--target', WASM_TARGET])
    copy(join(root, 'target', WASM_TARGET, 'release', `${library}.wasm`), out ?? join(root, 'packages/source/wasm/stet-css-source.wasm'))
}
