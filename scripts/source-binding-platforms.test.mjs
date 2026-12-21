/**
 * Keeps the platform table the CI build reads in step with what ships
 * (#336): every platform has its package, with the `os`, `cpu` and `libc`
 * npm picks it by, and the source package lists exactly those packages in
 * `optionalDependencies`. A platform added to one place and not the others
 * would build an addon nobody installs, or list a package with no addon.
 *
 * Reverse check (docs/agents/testing.md, rule 5): dropping a row from
 * SOURCE_BINDING_PLATFORMS, or changing a row's `libc`, turns its test red.
 */

import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { readJson } from './published-packages.mjs'
import { ADDON_FILE, SOURCE_BINDING_PLATFORMS, packageDir, packageName, releaseBinaryFiles, WASM_FILE } from './source-binding-platforms.mjs'

const source = readJson('packages/source/package.json')

test('each platform has a package npm picks by os, cpu and libc', () => {
    for (const platform of SOURCE_BINDING_PLATFORMS) {
        const dir = packageDir(platform)
        assert.ok(existsSync(`${dir}/package.json`), `${dir}/package.json is missing`)
        const pkg = readJson(`${dir}/package.json`)
        assert.equal(pkg.name, packageName(platform))
        assert.deepEqual(pkg.os, [platform.os], `${dir} os`)
        assert.deepEqual(pkg.cpu, [platform.cpu], `${dir} cpu`)
        assert.deepEqual(pkg.libc, platform.libc && [platform.libc], `${dir} libc`)
        assert.equal(pkg.main, ADDON_FILE)
        assert.deepEqual(pkg.files, [ADDON_FILE])
    }
})

test('every source-<platform> package is in the table', () => {
    const dirs = readdirSync('packages').filter((name) => name.startsWith('source-')).map((name) => `packages/${name}`)
    assert.deepEqual(dirs.sort(), SOURCE_BINDING_PLATFORMS.map(packageDir).sort())
})

test('the source package lists exactly the platform packages, at its own version', () => {
    assert.deepEqual(
        Object.keys(source.optionalDependencies).sort(),
        SOURCE_BINDING_PLATFORMS.map(packageName).sort(),
    )
    for (const range of Object.values(source.optionalDependencies)) assert.equal(range, 'workspace:*')
})

test('a release needs every addon and the Wasm module', () => {
    const files = releaseBinaryFiles()
    assert.equal(files.length, SOURCE_BINDING_PLATFORMS.length + 1)
    assert.ok(files.includes(WASM_FILE))
    assert.ok(source.files.includes(WASM_FILE.slice('packages/source/'.length)))
})
