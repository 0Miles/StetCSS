import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import CSSScanner from '@stet-css/scanner'
import { createExtractedCSSResult, registerStyleCSSSource } from '../src'

/**
 * Guards the CSS a dev server or a watch build serves after an edit: extractions on one scanner
 * reuse an earlier render, so an input missing from the key would keep serving the CSS from before
 * the edit. Each step edits one input and must give what a new scanner, which has no render to
 * reuse, gives.
 * Reverse check: dropping any one of the four parts of the key in `render-cache.ts` reds only
 * this test in this package.
 */
it('extracts fresh CSS after an edit to any input', async () => {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-render-cache-'))
  mkdirSync(join(root, 'app'))
  const page = join(root, 'app/page.html')
  const entry = join(root, 'app/globals.css')
  const createScanner = async () => {
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    return scanner
  }
  const extract = async (scanner: CSSScanner, css: string, includeGeneratedCSS: boolean) => {
    const styleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, entry, css)
    const result = await createExtractedCSSResult({ scanner, styleCSSSources, projectDir: root, includeGeneratedCSS })
    return { css: result.css, emittedGlobals: result.emittedGlobals }
  }

  const theme = (color: string) => `@theme { --color-brand: ${color}; }`
  const steps: [html: string, css: string, includeGeneratedCSS: boolean][] = [
    ['<p class="fg:brand"></p>', theme('#ff0000'), true],
    ['<p class="fg:brand block"></p>', theme('#ff0000'), true],
    ['<p class="fg:brand block"></p>', theme('#0000ff'), true],
    ['<p class="fg:brand block"></p>', `${theme('#0000ff')} .card { margin: 0; }`, true],
    ['<p class="fg:brand block"></p>', `${theme('#0000ff')} .card { margin: 0; }`, false]
  ]
  const shared = await createScanner()
  const outputs = new Set<string>()
  for (const [html, css, includeGeneratedCSS] of steps) {
    writeFileSync(page, html)
    const result = await extract(shared, css, includeGeneratedCSS)
    expect(result).toEqual(await extract(await createScanner(), css, includeGeneratedCSS))
    outputs.add(result.css)
  }
  expect(outputs.size).toBe(steps.length)
})
