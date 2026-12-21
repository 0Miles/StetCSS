// `bun tests/extraction-corpus/record.mjs` (from packages/source): rewrites `inputs.json`, the
// extraction corpus `tests/extraction-corpus.test.ts` replays (#319). Then
// `bun run test -- --run tests/extraction-corpus.test.ts -u` rewrites `expected.json` and
// `html-scripts.json` from the current extractors; review that diff as a CSS output change.
//
// The corpus holds:
// - the benchmark static fixtures' StetCSS and Tailwind CSS pages (`benchmarks/fixtures/static.ts`);
// - sample pages of the large synthetic fixtures (`benchmarks/fixtures/large.ts`);
// - every input the source tests hand an extraction function, up to 16 KiB, recorded by running
//   them with `record-setup.ts` (deep-nesting runs its extraction in child processes, so it is left out).
//
// Bun runs it because the benchmark fixtures are TypeScript.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { generateLargeFixture } from '../../../../benchmarks/fixtures/large.ts'
import { staticFixtureSources } from '../../../../benchmarks/fixtures/static.ts'

const packageRoot = resolve(import.meta.dirname, '../..')
/** Large pages per fixture: every page draws from the same class distribution. */
const LARGE_SAMPLE_PAGES = { 'large-200': 2, 'large-2000': 6 }

const entries = []

for (const fixture of staticFixtureSources) {
  entries.push({ fn: 'html', source: `benchmarks/${fixture.id}.html`, content: fixture.stetHtml })
  entries.push({ fn: 'html', source: `benchmarks/${fixture.id}.tailwind.html`, content: fixture.tailwindHtml })
}

for (const [id, pages] of Object.entries(LARGE_SAMPLE_PAGES)) {
  const { files } = generateLargeFixture(id)
  for (let page = 0; page < pages; page++) {
    const path = `src/page-${page}.html`
    entries.push({ fn: 'html', source: `benchmarks/${id}/${path}`, content: files[path] })
  }
}

const temp = mkdtempSync(join(tmpdir(), 'stet-extraction-corpus-'))
try {
  const output = join(temp, 'calls.jsonl')
  writeFileSync(output, '')
  const result = spawnSync('bunx', ['vitest', 'run', '--config', 'tests/extraction-corpus/record.config.ts'], {
    cwd: packageRoot,
    env: { ...process.env, STET_EXTRACTION_CORPUS_RECORD: output },
    stdio: 'inherit'
  })
  if (result.status !== 0) throw new Error('The source tests failed while recording; fix them first.')

  const seen = new Set(entries.map((entry) => JSON.stringify(entry)))
  const recorded = []
  for (const line of readFileSync(output, 'utf8').split('\n')) {
    if (!line) continue
    const entry = JSON.parse(line)
    const key = JSON.stringify(entry)
    if (seen.has(key)) continue
    seen.add(key)
    recorded.push(entry)
  }
  // Test files run in parallel, so sort for a stable file.
  const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0
  recorded.sort((a, b) => compare(a.fn, b.fn) || compare(a.source ?? '', b.source ?? '') || compare(a.content, b.content))
  entries.push(...recorded)
} finally {
  rmSync(temp, { recursive: true, force: true })
}

writeFileSync(resolve(import.meta.dirname, 'inputs.json'), `${JSON.stringify(entries, null, 2)}\n`)
console.log(`Wrote ${entries.length} corpus inputs.`)
