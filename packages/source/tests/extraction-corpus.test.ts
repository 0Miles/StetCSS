import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import {
  extractAstroClasses,
  extractClassCandidates,
  extractHTMLClasses,
  extractOxcClasses,
  extractSourceClassCandidates,
  extractSvelteClasses,
  extractVueClasses
} from '../src'
import { getSourceBinding } from '../src/binding'

interface CorpusInput {
  fn: 'text' | 'source' | 'html' | 'oxc' | 'astro' | 'vue' | 'svelte'
  source?: string
  content: string
}

const inputs = JSON.parse(readFileSync(new URL('./extraction-corpus/inputs.json', import.meta.url), 'utf8')) as CorpusInput[]

async function extract({ fn, source = '', content }: CorpusInput): Promise<string[]> {
  switch (fn) {
    case 'text': return extractClassCandidates(content)
    case 'source': return extractSourceClassCandidates({ source, content })
    case 'html': return extractHTMLClasses(source, content)
    case 'oxc': return extractOxcClasses(source, content)
    case 'astro': return extractAstroClasses(source, content)
    case 'vue': return extractVueClasses(source, content)
    case 'svelte': return extractSvelteClasses(source, content)
  }
}

/**
 * The extraction corpus (#319): the candidates, in order, every extractor gives for the benchmark
 * fixtures, sample large synthetic pages and the inputs the other source tests pass. Candidates
 * are CSS output, so a difference here is a CSS output change: a faster extractor must leave
 * `expected.json` untouched. `extraction-corpus/record.mjs` says how to rewrite both files.
 */
test('every extractor gives the recorded candidates for the extraction corpus', async () => {
  expect(inputs.length).toBeGreaterThan(200)
  const results = []
  for (const [index, input] of inputs.entries()) {
    results.push({ index, fn: input.fn, source: input.source, candidates: await extract(input) })
  }
  await expect(`${JSON.stringify(results, null, 2)}\n`).toMatchFileSnapshot('./extraction-corpus/expected.json')
})

/**
 * The script candidates `extractHTMLClasses` merges into each HTML corpus input, where its scan
 * puts them. `crates/stet-css-source/tests/corpus.rs` scans the HTML inputs in Rust and merges
 * these in, so it compares HTML extraction with `expected.json` without a JavaScript parser (#334).
 */
test('records the script candidates HTML extraction merges in', async () => {
  const scripts = []
  for (const [index, input] of inputs.entries()) {
    if (input.fn !== 'html') continue
    for (const { at, content } of getSourceBinding().scanHTMLClasses(input.content).scripts) {
      scripts.push({ index, at, content, candidates: extractOxcClasses(`${input.source}.js`, content) })
    }
  }
  await expect(`${JSON.stringify(scripts, null, 2)}\n`).toMatchFileSnapshot('./extraction-corpus/html-scripts.json')
})
