import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { scanHTMLClasses, type HTMLScript } from '../src/adapters/html'

interface HTMLScanCase {
  name: string
  html: string
  classes: string[]
  scripts: HTMLScript[]
}

const cases = JSON.parse(readFileSync(new URL('./html-scan/cases.json', import.meta.url), 'utf8')) as HTMLScanCase[]

/**
 * `html-scan/cases.json` locks how htmlparser2 reads class attributes and script text, one case
 * per rule: name case, the first attribute, quoting, comments, CDATA, doctypes, raw text
 * elements, script nesting and foreign content. `crates/stet-css-source/tests/html_scan.rs` runs
 * the same cases against the Rust port (#334), so a case that changes here must change there.
 */
test.each(cases)('$name', ({ html, classes, scripts }) => {
  expect(scanHTMLClasses(html)).toEqual({ classes, scripts })
})
