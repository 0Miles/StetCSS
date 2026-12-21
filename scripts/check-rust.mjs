// `bun run check:rust`: format, lint and test the Cargo workspace in crates/,
// then build the source binding (napi addon and Wasm module) and run its Node
// tests in packages/source against both. The toolchain comes from
// rust-toolchain.toml; rustup installs it on first use. Every step runs even
// after a failure, so one run reports all of them, and the exit code is
// non-zero when any failed. `bun run check` runs this too.

import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')

const cargo = (args) => ['cargo', args, root]
const steps = [
    ['cargo fmt', cargo(['fmt', '--all', '--check'])],
    ['cargo clippy', cargo(['clippy', '--workspace', '--all-targets', '--locked', '--', '-D', 'warnings'])],
    // The Wasm exports compile only for wasm32.
    ['cargo clippy (wasm32)', cargo(['clippy', '-p', 'stet-css-source-binding', '--target', 'wasm32-unknown-unknown', '--locked', '--', '-D', 'warnings'])],
    ['cargo test', cargo(['test', '--workspace', '--locked'])],
    ['build:source-binding', [process.execPath, ['scripts/build-source-binding.mjs'], root]],
    // Outside turbo, whose cache does not see crates/.
    ['source binding tests', ['bun', ['run', 'test:binding'], join(root, 'packages/source')]],
]

const failed = []
for (const [name, [command, args, cwd]] of steps) {
    // The binding tests need the build before them.
    if (name === 'source binding tests' && failed.includes('build:source-binding')) {
        failed.push(name)
        continue
    }
    const { status, error } = spawnSync(command, args, { cwd, stdio: 'inherit' })
    if (error?.code === 'ENOENT' && command === 'cargo') {
        console.error('error: cargo not found. Install rustup (see docs/agents/dev-workflow.md, 環境); it reads rust-toolchain.toml.')
        process.exit(1)
    }
    if (status !== 0) failed.push(name)
}

if (failed.length) console.error(`error: ${failed.join(', ')} failed; see above`)
process.exit(failed.length ? 1 : 0)
