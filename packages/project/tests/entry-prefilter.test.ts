import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import * as compiler from '@stet-css/compiler'
import { findCSSManifestEntryFiles, findCSSManifestEntryFilesSync, hasStetCSSManifestEntrypoint } from '../src/entries'

vi.mock('@stet-css/compiler', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@stet-css/compiler')>()
  return { ...actual, inspectCSS: vi.fn(actual.inspectCSS) }
})

const inspectCSS = vi.mocked(compiler.inspectCSS)

/** CSS shaped like the CLI's own output: layers, media queries, keyframes, escaped class names. */
function createGeneratedCSS(rules: number) {
  let css = '@layer theme, base, defaults, components, utilities;\n@layer utilities {\n'
  for (let index = 0; index < rules; index++) {
    css += `.p\\:${index}px{padding:${index}px}\n@media (width>=40rem){.w\\:${index}px\\@sm{width:${index}px}}\n`
  }
  return `${css}}\n@keyframes fade{from{opacity:0}to{opacity:1}}\n`
}

let root: string

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'stet-css-entry-prefilter-'))
  inspectCSS.mockClear()
})

afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

/**
 * Guards rebuild time, not output: the CLI writes `stet.css` into the project root by default, and
 * every later discovery used to parse that whole file with lightningcss to learn it is no entry
 * (1.2–2 s on a 700 KB output, #318). No CSS assertion can see that cost, so this test gives up
 * "no wiring tests" and observes the parse directly: a stylesheet with no `@import` never reaches
 * `inspectCSS`, while an entry still does.
 */
test('discovery does not parse generated CSS that holds no @import', async () => {
  const entry = join(root, 'index.css')
  const entrySource = '@import "@stet-css/core";\n'
  writeFileSync(entry, entrySource)
  const parsedOtherThanEntry = () => inspectCSS.mock.calls.filter(([source]) => source !== entrySource)

  writeFileSync(join(root, 'stet.css'), createGeneratedCSS(2000))
  await expect(findCSSManifestEntryFiles(root)).resolves.toStrictEqual([entry])
  expect(inspectCSS).toHaveBeenCalledWith(entrySource)
  expect(parsedOtherThanEntry()).toStrictEqual([])

  // The next build rewrites the output, so its stamp changes and discovery reads it again.
  writeFileSync(join(root, 'stet.css'), createGeneratedCSS(2001))
  expect(findCSSManifestEntryFilesSync(root)).toStrictEqual([entry])
  expect(parsedOtherThanEntry()).toStrictEqual([])
})

/**
 * Guards that skipping the parse never drops an entry: an at-rule name is ASCII case-insensitive
 * and may be escaped, so a filter on the literal `@import` would stop discovering these entries
 * and their projects would build no CSS.
 */
test.each([
  ['@import "@stet-css/core";', true],
  ['@IMPORT "@stet-css/core";', true],
  ['@Import "@stet-css/core";', true],
  ['@\\69mport "@stet-css/core";', true],
  ['@\\69 mport "@stet-css/core";', true],
  ['@i\\6dport "@stet-css/core";', true],
  ['@import "\\40stet-css/core";', true],
  ['@import url(@stet-css/core);', true],
  ['@import "@stet-css/core" layer(base);', true],
  ['.a{} @import "@stet-css/core";', true],
  ['/* @import "@stet-css/core"; */ .a{}', false],
  ['.a { @import "@stet-css/core"; }', false],
  ['@import "./theme.css";', false],
  [createGeneratedCSS(3), false]
])('entry detection of %j is %s', (source, expected) => {
  expect(hasStetCSSManifestEntrypoint(source)).toBe(expected)
})
