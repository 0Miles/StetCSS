import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { nativePackageName } from '../src/binding'

interface PlatformPackage {
  name: string
  version: string
  os: string[]
  cpu: string[]
  libc?: string[]
  main: string
  files: string[]
}

const readJson = <T>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as T
const source = readJson<{ version: string, optionalDependencies: Record<string, string>, files: string[] }>('../package.json')

/**
 * The loader asks for the package npm installed: for every platform package `optionalDependencies`
 * lists, the name the loader builds from that package's `os`, `cpu` and `libc` is the package's
 * own (#336).
 */
test('names each platform package the way npm picks it', () => {
  const names = Object.keys(source.optionalDependencies)
  expect(names).toHaveLength(8)
  for (const name of names) {
    expect(source.optionalDependencies[name], name).toBe('workspace:*')
    const pkg = readJson<PlatformPackage>(`../../${name.slice('@stet-css/'.length)}/package.json`)
    expect(pkg.name).toBe(name)
    expect(pkg.version, name).toBe(source.version)
    expect(pkg.main).toBe('stet-css-source.node')
    expect(pkg.files).toEqual(['stet-css-source.node'])
    const [os] = pkg.os
    const [cpu] = pkg.cpu
    expect(pkg.libc === undefined, name).toBe(os !== 'linux')
    expect(nativePackageName(os, cpu, pkg.libc?.[0] as 'glibc' | 'musl' | undefined), name).toBe(name)
  }
})

test('ships the Wasm module the loader falls back to', () => {
  expect(source.files).toContain('wasm/stet-css-source.wasm')
})
