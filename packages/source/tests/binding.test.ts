import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { resolveSourceAdapter } from '../src'
import { mergeHTMLClassScan, type HTMLScript } from '../src/adapters/html'
import { loadSourceBinding } from '../src/binding'

interface CorpusInput {
  fn: string
  source?: string
  content: string
}

const read = <T>(path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as T
const inputs = read<CorpusInput[]>('./extraction-corpus/inputs.json')
const expected = read<{ candidates: string[] }[]>('./extraction-corpus/expected.json')
const htmlCases = read<{ name: string, html: string, classes: string[], scripts: HTMLScript[] }[]>('./html-scan/cases.json')

/**
 * The extraction corpus through each way the Rust extraction loads (#335): every input that
 * reaches text extraction (`text`, and `source` inputs no built-in adapter takes) and every HTML
 * input must give `expected.json`, HTML with its scripts extracted by OXC and merged in.
 */
describe.each(['native', 'wasm'] as const)('%s binding', (kind) => {
  const binding = loadSourceBinding({ native: kind === 'native', wasm: kind === 'wasm' })

  test('loads', () => {
    expect(binding.kind).toBe(kind)
  })

  test('gives the recorded candidates for the extraction corpus', () => {
    let compared = 0
    for (const [index, { fn, source = '', content }] of inputs.entries()) {
      let candidates: string[]
      if (fn === 'text' || fn === 'source' && !resolveSourceAdapter(source)) {
        candidates = binding.extractClassCandidates(content)
      } else if (fn === 'html') {
        candidates = mergeHTMLClassScan(source, binding.scanHTMLClasses(content))
      } else {
        continue
      }
      compared++
      expect(candidates, `#${index} ${fn} ${source}`).toEqual(expected[index].candidates)
    }
    // 95 `text`, 2 MDX `source` and 22 `html` inputs when #335 landed.
    expect(compared).toBeGreaterThanOrEqual(119)
  })

  /**
   * `html-scan/cases.json` locks how htmlparser2 read class attributes and script text before the
   * scan moved to Rust, one case per rule: name case, the first attribute, quoting, comments,
   * CDATA, doctypes, raw text elements, script nesting and foreign content.
   * `crates/stet-css-source/tests/html_scan.rs` runs the same cases without the binding.
   */
  test('scans HTML as htmlparser2 does', () => {
    for (const { name, html, classes, scripts } of htmlCases) {
      expect(binding.scanHTMLClasses(html), name).toEqual({ classes, scripts })
    }
  })

  test('hands back script text of any length and content', () => {
    // Script text is read by its UTF-16 length, so newlines, astral characters and digits after it
    // must not shift the candidates that follow.
    const html = '<div class="a"></div><script>x\n😀\n2\n</script><p class="b c"></p><script>\u0000</script>'
    expect(binding.scanHTMLClasses(html)).toEqual({
      classes: ['a', 'b', 'c'],
      scripts: [{ at: 1, content: 'x\n😀\n2\n' }, { at: 3, content: '\u0000' }]
    })
    expect(binding.scanHTMLClasses('')).toEqual({ classes: [], scripts: [] })
    expect(binding.extractClassCandidates('')).toEqual([])
  })
})
