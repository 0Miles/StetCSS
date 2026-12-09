import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { describe, expect, test } from 'vitest'
import type { StetCSSManifest } from '@stet-css/schema/manifest'
import StetCSS from '../src/core'
import { createBuiltinParityCorpus, defaultManifest, loadParityCorpus, resolveParityCorpus, sampleUtilityClasses, type ResolvedParityCase } from './helpers/parity/corpus'
import { formatParityResult, runParity } from './helpers/parity/diff'
import { tsEngine, type EngineImplementation, type EngineParityOutput } from './helpers/parity/engine-implementation'

const builtinCases = resolveParityCorpus(createBuiltinParityCorpus())

/** `tsEngine` with one change to the output of `className` in every case that renders it. */
function breakOutput(className: string, change: (output: EngineParityOutput, index: number) => void): EngineImplementation {
  return {
    name: 'broken',
    render(request) {
      const output = tsEngine.render(request) as EngineParityOutput
      const index = request.classNames.indexOf(className)
      if (index !== -1) change(output, index)
      return output
    }
  }
}

function findCase(name: string) {
  const found = builtinCases.find((parityCase) => parityCase.name === name)
  if (!found) throw new Error(`no parity case ${name}`)
  return found
}

/**
 * The parity baseline the Rust engine is judged against (#304): the corpus the TS engine renders,
 * and the diff that compares two engine implementations over it.
 */
describe('engine parity', () => {
  /**
   * Guards the harness itself: rendering is deterministic and fresh per class, so two runs of the
   * same engine agree. A difference here means hidden state leaks between renders, which would
   * make every later TS-vs-Rust comparison report noise. About 19,000 classes, each rendered
   * alone and together: 2s alone, 30s under `bun run check`'s parallel load, so the timeout is
   * generous.
   */
  test('the TS engine matches itself over the whole corpus', async () => {
    const result = await runParity(builtinCases, tsEngine, { ...tsEngine, name: 'ts (again)' })
    expect(result.unexpected, formatParityResult(result)).toEqual([])
    expect(result.expected).toEqual([])
    expect(result.classes).toBeGreaterThan(10000)
  }, 180_000)

  /**
   * Guards coverage: a preset utility whose sampled classes all render nothing would leave it out
   * of every comparison while parity still passed. Writing `sampleUtilityClasses`' value matcher
   * samples as `key::value` turns only this test red.
   */
  test('every preset utility renders at least one corpus class', () => {
    const css = StetCSS.create({ manifest: defaultManifest, nativeDeclarationMatcher: () => true })
    const missing = (defaultManifest.utilities ?? []).filter((utility) => !sampleUtilityClasses(defaultManifest, utility)
      .some((className) => css.generate(className).some((rule) => rule.registeredUtility.id === utility.id)))
    expect(missing.map(({ id }) => id)).toEqual([])
  })

  test('the corpus renders every preset variant and the engine tests\' custom manifests', () => {
    const classNames = new Set(builtinCases.flatMap(({ classNames }) => classNames))
    for (const { token } of defaultManifest.variants ?? []) {
      expect([...classNames].some((className) => className.endsWith(token)), token).toBe(true)
    }
    expect(new Set(builtinCases.map(({ manifestName }) => manifestName)).size).toBeGreaterThan(50)
  })

  /**
   * Guards the diff: when one rule moves to another layer, the comparison fails and says which
   * manifest, which class, and where. Skipping `compareStylesheets`' layer comparison turns only
   * this test red.
   */
  test('reports a rule in another layer with its manifest, class and position', async () => {
    const parityCase = findCase('preset/utilities')
    const broken = breakOutput('text-center', (output, index) => {
      output.classes[index].rules[0].layer = 'components'
    })
    const result = await runParity([parityCase], tsEngine, broken)
    expect(result.unexpected).toHaveLength(1)
    expect(result.unexpected[0]).toMatchObject({ manifest: 'preset-default', className: 'text-center', where: 'rule 0 layer' })
    expect(formatParityResult(result)).toContain('manifest "preset-default" (case "preset/utilities"), class "text-center": rule 0 layer differs')
  })

  test('reports rules in another order at the first rule that differs', async () => {
    const parityCase: ResolvedParityCase = { ...findCase('preset/combinations'), classNames: ['block', 'block@sm', 'hidden'] }
    const broken = breakOutput('hidden', (output) => {
      const [first, second, ...rest] = output.stylesheet.rules
      output.stylesheet.rules = [second, first, ...rest]
    })
    const result = await runParity([parityCase], tsEngine, broken)
    expect(result.unexpected).toEqual([expect.objectContaining({ where: 'rule 0 text' })])
    expect(result.unexpected[0].className).toBeUndefined()
    expect(formatParityResult(result)).toContain('all classes of the case together: rule 0 text differs at character')
  })

  test('reports a changed rule text at its first differing character', async () => {
    const parityCase = findCase('preset/variables-and-animations')
    const broken = breakOutput('fg:red-60', (output, index) => {
      const rule = output.classes[index].rules.find(({ layer }) => layer === 'utilities')!
      rule.text = rule.text.replace('color', 'colour')
    })
    const result = await runParity([parityCase], tsEngine, broken)
    const [difference] = result.unexpected
    expect(difference).toMatchObject({ className: 'fg:red-60', where: expect.stringMatching(/^rule \d+ text$/) })
    expect(difference.expected.slice(0, difference.position)).toBe(difference.actual.slice(0, difference.position))
    expect(difference.expected[difference.position]).not.toBe(difference.actual[difference.position])
  })

  /**
   * Guards the expected-difference list: a declared difference does not fail the comparison,
   * and taking it off the list fails it again, naming the class.
   */
  test('passes a declared expected difference and fails without it', async () => {
    const parityCase = findCase('preset/utilities')
    const broken = breakOutput('text-center', (output, index) => {
      output.classes[index].rules[0].text += ' '
      output.stylesheet.css += ' '
    })
    const declared = await runParity([parityCase], tsEngine, broken, {
      expectedDifferences: [{ className: 'text-center', reason: 'test' }]
    })
    expect(declared.unexpected).toEqual([])
    expect(declared.expected.map(({ className }) => className)).toEqual(['text-center', undefined])

    const undeclared = await runParity([parityCase], tsEngine, broken)
    expect(undeclared.unexpected.map(({ className }) => className)).toEqual(['text-center', undefined])
  })

  test('reads a corpus and its manifest files from a path', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'stet-parity-corpus-'))
    try {
      const manifest: StetCSSManifest = { version: 1, utilities: [] }
      writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest))
      writeFileSync(join(dir, 'corpus.json'), JSON.stringify({
        manifests: { project: { path: 'manifest.json' } },
        cases: [{ name: 'project', manifest: 'project', classNames: ['m:1rem', 'fg:red:hover@sm'] }]
      }))
      const [loaded] = resolveParityCorpus(loadParityCorpus(join(dir, 'corpus.json')))
      expect(loaded).toEqual({ name: 'project', manifestName: 'project', manifest, classNames: ['m:1rem', 'fg:red:hover@sm'] })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  const externalCorpora = process.env.STET_PARITY_CORPUS?.split(delimiter).filter(Boolean) ?? []
  test.runIf(externalCorpora.length).each(externalCorpora)('the TS engine matches itself over %s', async (path) => {
    const result = await runParity(loadParityCorpus(path), tsEngine, { ...tsEngine, name: 'ts (again)' })
    expect(result.unexpected, formatParityResult(result)).toEqual([])
  }, 600_000)
})
