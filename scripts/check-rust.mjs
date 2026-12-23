// `bun run check:rust`: format, lint and test the Cargo workspace in crates/.
// The Node binding's tests are packages/source's own: turbo builds the binding
// before them. The toolchain comes from rust-toolchain.toml; rustup installs
// it on first use. Every step runs even after a failure, so one run reports
// all of them, and the exit code is non-zero when any failed. `bun run check`
// runs this too.

import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')

const steps = [
    ['cargo fmt', ['fmt', '--all', '--check']],
    ['cargo clippy', ['clippy', '--workspace', '--all-targets', '--locked', '--', '-D', 'warnings']],
    // The Wasm exports compile only for wasm32.
    ['cargo clippy (wasm32)', ['clippy', '-p', 'stet-css-source-binding', '--target', 'wasm32-unknown-unknown', '--locked', '--', '-D', 'warnings']],
    ['cargo test', ['test', '--workspace', '--locked']],
]

const failed = []
for (const [name, args] of steps) {
    const { status, error } = spawnSync('cargo', args, { cwd: root, stdio: 'inherit' })
    if (error?.code === 'ENOENT') {
        console.error('error: cargo not found. Install rustup (see docs/agents/dev-workflow.md, 環境); it reads rust-toolchain.toml.')
        process.exit(1)
    }
    if (status !== 0) failed.push(name)
}

if (failed.length) console.error(`error: ${failed.join(', ')} failed; see above`)
process.exit(failed.length ? 1 : 0)
