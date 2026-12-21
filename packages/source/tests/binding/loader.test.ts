import { afterEach, expect, test, vi } from 'vitest'
import { decodeHTMLClassScan, loadSourceBinding, nativePackageName } from '../../src/binding'

/**
 * How `@stet-css/source` picks the Rust extraction (#335): the native addon first, the Wasm
 * module when native is turned off or fails, and an error naming each attempt's reason when
 * neither loads. Reverse checks: skipping the Wasm attempt reds the first test; dropping a
 * reason from the error reds the second.
 */

afterEach(() => {
  vi.unstubAllEnvs()
})

test('falls back to Wasm when native is turned off', () => {
  const binding = loadSourceBinding({ native: false, wasm: true })
  expect(binding.kind).toBe('wasm')
  expect(binding.extractClassCandidates('block fg:red')).toEqual(['block', 'fg:red'])
})

test('names every reason when neither loads', () => {
  expect(() => loadSourceBinding({ native: false, wasm: false })).toThrow(
    /could not load its Rust extraction[\s\S]*- native: turned off\n- wasm: turned off\n.*STET_CSS_SOURCE_BINDING=wasm/
  )
})

test('reads STET_CSS_SOURCE_BINDING', () => {
  vi.stubEnv('STET_CSS_SOURCE_BINDING', 'wasm')
  expect(loadSourceBinding().kind).toBe('wasm')
  vi.stubEnv('STET_CSS_SOURCE_BINDING', 'native')
  expect(loadSourceBinding().kind).toBe('native')
  vi.stubEnv('STET_CSS_SOURCE_BINDING', 'both')
  expect(() => loadSourceBinding()).toThrow('STET_CSS_SOURCE_BINDING must be "native" or "wasm", not "both"')
})

test('says what turned each off', () => {
  vi.stubEnv('STET_CSS_SOURCE_BINDING', 'native')
  expect(() => loadSourceBinding({ native: false })).toThrow(/- native: turned off\n- wasm: turned off by STET_CSS_SOURCE_BINDING=native/)
})

test('loads at the first extraction, not at import', async () => {
  // An invalid setting throws when read, so importing must not read it.
  vi.stubEnv('STET_CSS_SOURCE_BINDING', 'none')
  vi.resetModules()
  const { getSourceBinding } = await import('../../src/binding')
  expect(() => getSourceBinding()).toThrow('must be "native" or "wasm"')
  vi.stubEnv('STET_CSS_SOURCE_BINDING', 'wasm')
  const binding = getSourceBinding()
  expect(binding.kind).toBe('wasm')
  expect(getSourceBinding()).toBe(binding)
})

test('names the platform package #336 publishes', () => {
  expect(nativePackageName('darwin', 'arm64')).toBe('@stet-css/source-darwin-arm64')
  expect(nativePackageName('win32', 'x64')).toBe('@stet-css/source-win32-x64')
  expect(nativePackageName('linux', 'x64', 'glibc')).toBe('@stet-css/source-linux-x64-gnu')
  expect(nativePackageName('linux', 'arm64', 'musl')).toBe('@stet-css/source-linux-arm64-musl')
  expect(nativePackageName('linux', 'x64')).toMatch(/^@stet-css\/source-linux-x64-(gnu|musl)$/)
})

test('decodes scripts by length', () => {
  expect(decodeHTMLClassScan('2\n0\n4\nx\n😀2\n1\nya\nb:1')).toEqual({
    classes: ['a', 'b:1'],
    scripts: [{ at: 0, content: 'x\n😀' }, { at: 2, content: 'y' }]
  })
  expect(decodeHTMLClassScan('0\n')).toEqual({ classes: [], scripts: [] })
})
