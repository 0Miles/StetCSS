import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { delimiter, dirname, join } from 'node:path'
import { afterAll, describe, expect, test } from 'vitest'
import { createBuiltinParityCorpus, loadParityCorpus, resolveParityCorpus, type ResolvedParityCase } from './helpers/parity/corpus'
import { formatParityDifference, formatParityResult, runParity, type ExpectedParityDifference } from './helpers/parity/diff'
import { tsEngine, type EngineImplementation, type EngineParityOutput } from './helpers/parity/engine-implementation'
import { rc88ExpectedDifferences } from './helpers/parity/rc88/expected-differences'
import { createRc88Engine } from './helpers/parity/rc88/rc88-engine'

const RC88 = '2.0.0-rc.88'
const builtinCases = resolveParityCorpus(createBuiltinParityCorpus())
const rc88 = createRc88Engine()
afterAll(() => rc88.close())

/** Renders each case once, so comparing again with another expected-difference list is cheap. */
function memoize(implementation: EngineImplementation): EngineImplementation {
  const outputs = new WeakMap<string[], Promise<EngineParityOutput>>()
  return {
    name: implementation.name,
    render(request) {
      let output = outputs.get(request.classNames)
      if (!output) outputs.set(request.classNames, output = Promise.resolve(implementation.render(request)))
      return output
    }
  }
}

const ts = memoize(tsEngine)
const rc88Memo = memoize(rc88)

/**
 * rc.88 is the dialect StetCSS keeps (#4); comparing with it shows where StetCSS's output has
 * left it. Every departure must be one `rc88ExpectedDifferences` declares (#304).
 */
describe('engine parity with rc.88', () => {
  /**
   * Guards the reference itself: the parity run must use rc.88's own lexer and schema. Their
   * `^2.0.0-rc.88` ranges would also accept later releases, so the engine package pins them.
   */
  test('the rc.88 engine, lexer and schema are installed at 2.0.0-rc.88', () => {
    const require = createRequire(import.meta.url)
    const engineDir = dirname(dirname(require.resolve('@master/css-engine')))
    const engineRequire = createRequire(join(engineDir, 'package.json'))
    const version = (dir: string) => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version
    expect({
      engine: version(engineDir),
      lexer: version(dirname(dirname(engineRequire.resolve('@master/css-lexer')))),
      schema: version(dirname(dirname(engineRequire.resolve('@master/css-schema/manifest'))))
    }).toEqual({ engine: RC88, lexer: RC88, schema: RC88 })
  })

  /**
   * About 19,000 classes: rc.88 renders them in a worker, and a dozen engine-test classes it
   * cannot finish (no nesting or branch limit) wait out the render budget.
   */
  test('the TS engine departs from rc.88 only where a declared difference says', async () => {
    const result = await runParity(builtinCases, ts, rc88Memo, { expectedDifferences: rc88ExpectedDifferences })
    expect(result.unexpected, formatParityResult(result)).toEqual([])
    expect(result.classes).toBeGreaterThan(10000)
  }, 300_000)

  /**
   * Guards the list: taking any entry off it fails the comparison, naming a class the entry
   * covered and no class it did not. A class with two departures (`bottom::after:hover@<lg@print`
   * is read as a value-less key and stacks conditions) is covered by both entries, so the entry
   * need only fail on the classes no other entry covers; an entry with none of those is stale.
   * Judges only the failures that taking the entry off adds, so engine drift turns only the
   * comparison above red.
   */
  test.each(rc88ExpectedDifferences.map((entry, index) => [index, entry.reason.slice(0, 60), entry] as const))(
    'without expected difference %i (%s…) the comparison fails on its classes',
    async (_, __, entry: ExpectedParityDifference) => {
      const covered = await runParity(builtinCases, ts, rc88Memo, { expectedDifferences: rc88ExpectedDifferences })
      const mine = covered.expected.filter(({ declared }) => declared === entry)
      expect(mine.length, 'the entry covers no difference in the builtin corpus').toBeGreaterThan(0)

      const cases = builtinCases.filter(({ name }) => mine.some((difference) => difference.case === name))
      const without = await runParity(cases, ts, rc88Memo, { expectedDifferences: rc88ExpectedDifferences.filter((other) => other !== entry) })
      // Only the failures that taking the entry off adds: drift the full comparison reports anyway stays out.
      const key = ({ case: name, className, where }: { case: string, className?: string, where: string }) => `${name} ${className} ${where}`
      const before = new Set(covered.unexpected.map(key))
      const failed = without.unexpected.filter((difference) => !before.has(key(difference)) &&
        (entry.scope === 'stylesheet' || difference.className !== undefined))
      expect(failed.length, 'every difference the entry covers is also covered by another entry').toBeGreaterThan(0)
      const mineKeys = new Set(mine.map(({ case: name, className }) => `${name} ${className}`))
      for (const { case: name, className } of failed) expect(mineKeys).toContain(`${name} ${className}`)
      const [first] = failed
      expect(formatParityDifference(first, without.reference, without.candidate)).toContain(first.className === undefined
        ? `(case ${JSON.stringify(first.case)}), all classes of the case together`
        : `(case ${JSON.stringify(first.case)}), class ${JSON.stringify(first.className)}`)
    },
    300_000
  )

  const externalCorpora = process.env.STET_PARITY_CORPUS?.split(delimiter).filter(Boolean) ?? []
  test.runIf(externalCorpora.length).each(externalCorpora)('the TS engine departs from rc.88 over %s only where a declared difference says', async (path) => {
    const cases: ResolvedParityCase[] = resolveParityCorpus(loadParityCorpus(path))
    const result = await runParity(cases, tsEngine, rc88, { expectedDifferences: rc88ExpectedDifferences })
    expect(result.unexpected, formatParityResult(result)).toEqual([])
  }, 600_000)
})
