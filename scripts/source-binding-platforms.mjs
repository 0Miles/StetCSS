// The platforms `@stet-css/source` ships its Rust extraction for (#336), as
// napi addons in one package each, `packages/source-<name>/`, listed in the
// source package's `optionalDependencies`. npm installs only the one whose
// `os`, `cpu` and `libc` match; `packages/source/src/binding.ts` names it the
// same way (`nativePackageName`) and falls back to the Wasm module the source
// package ships. `source-binding-platforms.test.mjs` keeps this table, those
// package.json files and the loader in step.
//
//   node scripts/source-binding-platforms.mjs matrix   # the CI build matrix, as JSON
//   node scripts/source-binding-platforms.mjs place <artifacts dir>
//       copies the CI artifacts (`source-binding-<name>/` and
//       `source-binding-wasm/`) into the package directories that ship them

import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The file each platform package ships, and its `main`. */
export const ADDON_FILE = 'stet-css-source.node'
/** Where the source package ships the Wasm module, next to `dist/`. */
export const WASM_FILE = 'packages/source/wasm/stet-css-source.wasm'

/**
 * `runner` is a GitHub-hosted runner of that platform, so the addon is built and
 * smoke-tested natively. glibc builds run on Ubuntu 22.04, so they need glibc
 * 2.35 at most. musl builds run in an Alpine container (`container`): GitHub
 * runs JavaScript actions in Alpine only on x64, so the job calls Docker itself.
 */
export const SOURCE_BINDING_PLATFORMS = [
    { name: 'darwin-arm64', os: 'darwin', cpu: 'arm64', runner: 'macos-15' },
    { name: 'darwin-x64', os: 'darwin', cpu: 'x64', runner: 'macos-15-intel' },
    { name: 'linux-x64-gnu', os: 'linux', cpu: 'x64', libc: 'glibc', runner: 'ubuntu-22.04' },
    { name: 'linux-arm64-gnu', os: 'linux', cpu: 'arm64', libc: 'glibc', runner: 'ubuntu-22.04-arm' },
    { name: 'linux-x64-musl', os: 'linux', cpu: 'x64', libc: 'musl', runner: 'ubuntu-24.04', container: 'node:24-alpine' },
    { name: 'linux-arm64-musl', os: 'linux', cpu: 'arm64', libc: 'musl', runner: 'ubuntu-24.04-arm', container: 'node:24-alpine' },
    { name: 'win32-x64', os: 'win32', cpu: 'x64', runner: 'windows-2025' },
    { name: 'win32-arm64', os: 'win32', cpu: 'arm64', runner: 'windows-11-arm' },
]

export const packageDir = (platform) => `packages/source-${platform.name}`
export const packageName = (platform) => `@stet-css/source-${platform.name}`

/** Repo-relative files a release must hold before packing: every addon and the Wasm module. */
export function releaseBinaryFiles() {
    return [...SOURCE_BINDING_PLATFORMS.map((platform) => `${packageDir(platform)}/${ADDON_FILE}`), WASM_FILE]
}

function place(artifacts) {
    const from = resolve(artifacts)
    const copies = [
        ...SOURCE_BINDING_PLATFORMS.map((platform) => [join(from, `source-binding-${platform.name}`, ADDON_FILE), join(root, packageDir(platform), ADDON_FILE)]),
        [join(from, 'source-binding-wasm', 'stet-css-source.wasm'), join(root, WASM_FILE)],
    ]
    const missing = copies.filter(([source]) => !existsSync(source)).map(([source]) => source)
    if (missing.length) {
        console.error(`error: missing build artifacts:\n${missing.map((path) => `- ${path}`).join('\n')}`)
        process.exit(1)
    }
    for (const [source, destination] of copies) {
        mkdirSync(dirname(destination), { recursive: true })
        copyFileSync(source, destination)
        console.log(`${source} -> ${destination.slice(root.length + 1)}`)
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const [command, argument] = process.argv.slice(2)
    if (command === 'matrix') console.log(JSON.stringify(SOURCE_BINDING_PLATFORMS))
    else if (command === 'place' && argument) place(argument)
    else {
        console.error('usage: source-binding-platforms.mjs <matrix | place <artifacts dir>>')
        process.exit(1)
    }
}
