// `bun run build:source-binding [--release]`: builds the Node binding of crates/stet-css-source
// (crates/stet-css-source-binding) as a napi addon for this machine and as a Wasm module, and
// copies them where `packages/source/src/binding.ts` looks for local builds:
// packages/source/native/stet-css-source.node and packages/source/wasm/stet-css-source.wasm.
// Both paths are git-ignored. `check:rust` runs this (debug) before the binding's Node tests;
// pass --release to measure speed.

import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const release = process.argv.includes('--release')
const profile = release ? 'release' : 'debug'
const crate = 'stet-css-source-binding'
const library = 'stet_css_source_binding'
const WASM_TARGET = 'wasm32-unknown-unknown'

function cargo(args) {
    const { status, error } = spawnSync('cargo', ['build', '-p', crate, '--locked', ...(release ? ['--release'] : []), ...args], { cwd: root, stdio: 'inherit' })
    if (error?.code === 'ENOENT') {
        console.error('error: cargo not found. Install rustup (see docs/agents/dev-workflow.md, 環境); it reads rust-toolchain.toml.')
        process.exit(1)
    }
    if (status !== 0) process.exit(status ?? 1)
}

function copy(from, to) {
    mkdirSync(join(to, '..'), { recursive: true })
    copyFileSync(from, to)
    console.log(`${from.slice(root.length + 1)} -> ${to.slice(root.length + 1)}`)
}

const addon = { darwin: `lib${library}.dylib`, win32: `${library}.dll` }[process.platform] ?? `lib${library}.so`

cargo([])
copy(join(root, 'target', profile, addon), join(root, 'packages/source/native/stet-css-source.node'))
cargo(['--target', WASM_TARGET])
copy(join(root, 'target', WASM_TARGET, profile, `${library}.wasm`), join(root, 'packages/source/wasm/stet-css-source.wasm'))
