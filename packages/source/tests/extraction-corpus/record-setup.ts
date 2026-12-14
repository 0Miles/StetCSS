// Setup file for `record.config.ts` only: logs every input the source tests hand an extraction
// function, one JSON line per call, to `STET_EXTRACTION_CORPUS_RECORD`. `record.mjs` reads them.
import { vi } from 'vitest'

const { wrap } = vi.hoisted(() => {
  // `vi.hoisted` runs before imports, so its modules come from `require`.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { appendFileSync } = require('node:fs') as typeof import('node:fs')
  const output = process.env.STET_EXTRACTION_CORPUS_RECORD
  if (!output) throw new Error('STET_EXTRACTION_CORPUS_RECORD names no file to record into.')
  /** Larger inputs are timing and nesting stress, not candidate coverage. */
  const MAX_CONTENT_LENGTH = 16 * 1024

  const record = (fn: string, source: string | undefined, content: unknown) => {
    if (typeof content !== 'string' || content.length > MAX_CONTENT_LENGTH) return
    appendFileSync(output, `${JSON.stringify({ fn, source, content })}\n`)
  }

  return {
    wrap: <T extends (...args: any[]) => unknown>(fn: string, original: T) => ((...args: any[]) => {
      if (fn === 'text') record(fn, undefined, args[0])
      else if (fn === 'source') {
        if (!args[1]?.length) record(fn, args[0]?.source, args[0]?.content)
      } else record(fn, args[0], args[1])
      return original(...args)
    }) as T
  }
})

vi.mock('../../src/extract-class-candidates', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/extract-class-candidates')>()
  return { ...original, extractClassCandidates: wrap('text', original.extractClassCandidates) }
})
vi.mock('../../src/adapters/built-in', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/adapters/built-in')>()
  return { ...original, extractSourceClassCandidates: wrap('source', original.extractSourceClassCandidates) }
})
vi.mock('../../src/adapters/html', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/adapters/html')>()
  return { ...original, extractHTMLClasses: wrap('html', original.extractHTMLClasses) }
})
vi.mock('../../src/adapters/oxc', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/adapters/oxc')>()
  return { ...original, extractOxcClasses: wrap('oxc', original.extractOxcClasses) }
})
vi.mock('../../src/adapters/astro', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/adapters/astro')>()
  return { ...original, extractAstroClasses: wrap('astro', original.extractAstroClasses) }
})
vi.mock('../../src/adapters/vue', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/adapters/vue')>()
  return { ...original, extractVueClasses: wrap('vue', original.extractVueClasses) }
})
vi.mock('../../src/adapters/svelte', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/adapters/svelte')>()
  return { ...original, extractSvelteClasses: wrap('svelte', original.extractSvelteClasses) }
})
