/**
 * Renders a parity corpus with two engine implementations and reports where their output
 * differs: per class (the rules one class makes alone, their layers and order) and per case (the
 * stylesheet every class of the case makes together, with the variables and keyframes
 * emittedGlobals leaves to it). Each difference names the manifest, the class, and the first
 * position where the outputs part.
 */
import type { ParityCorpus, ResolvedParityCase } from './corpus'
import { resolveParityCorpus } from './corpus'
import type { EngineImplementation, EngineParityStylesheet } from './engine-implementation'

export interface ParityDifference {
  case: string
  manifest: string
  /** The class rendered alone, or `undefined` for the stylesheet of the whole case. */
  className?: string
  /** What differs: `error`, `rule count`, `rule <n> layer`, `rule <n> text`, or `css`. */
  where: string
  /** The first differing character of `where`, or the first rule index that differs. */
  position: number
  expected: string
  actual: string
}

/**
 * Both renderings of the class, or of the whole case, a difference was found in. For a class,
 * `rules` leaves out what its engine writes for the case with no class at all, such as a
 * manifest's static variables, so an entry sees only what the class adds; `css` stays whole.
 */
export interface ParityRenderings {
  expected: EngineParityStylesheet
  actual: EngineParityStylesheet
}

/**
 * A difference between two implementations known to be made on purpose. It covers a difference
 * when every condition given holds; give `className`, `match`, or (for a stylesheet) `manifest`.
 */
export interface ExpectedParityDifference {
  /** Limits it to one manifest name; any manifest when absent. */
  manifest?: string
  /**
   * `class` (the default) covers one class rendered alone. `stylesheet` covers all classes of a
   * case rendered together, for an order that only shows between classes; a stylesheet that
   * differs because its classes do needs no entry.
   */
  scope?: 'class' | 'stylesheet'
  className?: string
  /** Decides from the difference and both renderings it was found in. */
  match?: (difference: ParityDifference, renderings: ParityRenderings) => boolean
  reason: string
}

export interface ParityResult {
  reference: string
  candidate: string
  cases: number
  classes: number
  /** Differences no `ExpectedParityDifference` covers; parity holds when this is empty. */
  unexpected: ParityDifference[]
  /** Covered differences; `declared` is the entry that covers one, absent when it follows from its classes. */
  expected: (ParityDifference & { reason: string, declared?: ExpectedParityDifference })[]
}

function firstDifferentCharacter(a: string, b: string) {
  const length = Math.min(a.length, b.length)
  for (let index = 0; index < length; index++) {
    if (a[index] !== b[index]) return index
  }
  return length
}

function excerpt(text: string, position: number, radius = 40) {
  const start = Math.max(0, position - radius)
  const end = Math.min(text.length, position + radius)
  return (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}

type StylesheetDifference = Pick<ParityDifference, 'where' | 'position' | 'expected' | 'actual'>

/** The first place two renderings of the same classes part, or `undefined` when they match. */
export function compareStylesheets(expected: EngineParityStylesheet, actual: EngineParityStylesheet): StylesheetDifference | undefined {
  if (expected.error !== actual.error) {
    const a = expected.error ?? '(no error)'
    const b = actual.error ?? '(no error)'
    return { where: 'error', position: firstDifferentCharacter(a, b), expected: a, actual: b }
  }
  const count = Math.max(expected.rules.length, actual.rules.length)
  for (let index = 0; index < count; index++) {
    const a = expected.rules[index]
    const b = actual.rules[index]
    if (!a || !b) {
      return {
        where: 'rule count',
        position: index,
        expected: `${expected.rules.length} rules` + (a ? `; rule ${index}: ${a.text}` : ''),
        actual: `${actual.rules.length} rules` + (b ? `; rule ${index}: ${b.text}` : '')
      }
    }
    if (a.layer !== b.layer) {
      return { where: `rule ${index} layer`, position: 0, expected: `${a.layer ?? '(no layer)'}: ${a.text}`, actual: `${b.layer ?? '(no layer)'}: ${b.text}` }
    }
    if (a.text !== b.text) {
      return { where: `rule ${index} text`, position: firstDifferentCharacter(a.text, b.text), expected: a.text, actual: b.text }
    }
  }
  if (expected.css !== actual.css) {
    return { where: 'css', position: firstDifferentCharacter(expected.css, actual.css), expected: expected.css, actual: actual.css }
  }
}

/** The stylesheet without the rules of `baseline`, each taken out once. */
function withoutBaseline(stylesheet: EngineParityStylesheet, baseline: EngineParityStylesheet): EngineParityStylesheet {
  const left = new Map<string, number>()
  for (const { layer, text } of baseline.rules) left.set(`${layer}\0${text}`, (left.get(`${layer}\0${text}`) ?? 0) + 1)
  const rules = stylesheet.rules.filter(({ layer, text }) => {
    const count = left.get(`${layer}\0${text}`)
    if (!count) return true
    left.set(`${layer}\0${text}`, count - 1)
    return false
  })
  return rules.length === stylesheet.rules.length ? stylesheet : { ...stylesheet, rules }
}

function findExpected(difference: ParityDifference, renderings: ParityRenderings, expectedDifferences: readonly ExpectedParityDifference[]) {
  const scope = difference.className === undefined ? 'stylesheet' : 'class'
  return expectedDifferences.find(({ manifest, scope: entryScope = 'class', className, match }) =>
    entryScope === scope &&
    (className !== undefined || match !== undefined || (scope === 'stylesheet' && manifest !== undefined)) &&
    (className === undefined || className === difference.className) &&
    (manifest === undefined || manifest === difference.manifest) &&
    (match === undefined || match(difference, renderings)))
}

export async function runParity(
  corpus: ParityCorpus | ResolvedParityCase[],
  reference: EngineImplementation,
  candidate: EngineImplementation,
  { expectedDifferences = [] }: { expectedDifferences?: readonly ExpectedParityDifference[] } = {}
): Promise<ParityResult> {
  const cases = Array.isArray(corpus) ? corpus : resolveParityCorpus(corpus)
  const result: ParityResult = { reference: reference.name, candidate: candidate.name, cases: cases.length, classes: 0, unexpected: [], expected: [] }

  for (const parityCase of cases) {
    const request = {
      manifest: parityCase.manifest,
      native: parityCase.native,
      emittedGlobals: parityCase.emittedGlobals,
      classNames: parityCase.classNames
    }
    const [expectedOutput, actualOutput, expectedBaseline, actualBaseline] = await Promise.all([
      reference.render(request),
      candidate.render(request),
      reference.render({ ...request, classNames: [] }),
      candidate.render({ ...request, classNames: [] })
    ])
    const location = { case: parityCase.name, manifest: parityCase.manifestName }
    result.classes += parityCase.classNames.length

    let classDifferences = 0
    let unexpectedClassDifferences = 0
    parityCase.classNames.forEach((className, index) => {
      const expectedClass = expectedOutput.classes[index]
      const actualClass = actualOutput.classes[index]
      const found = !actualClass || actualClass.className !== className
        ? { where: 'class order', position: index, expected: className, actual: actualClass?.className ?? '(missing)' }
        : compareStylesheets(expectedClass, actualClass)
      if (!found) return
      const difference: ParityDifference = { ...location, className, ...found }
      classDifferences++
      const known = findExpected(difference, {
        expected: withoutBaseline(expectedClass, expectedBaseline.stylesheet),
        actual: withoutBaseline(actualClass ?? { rules: [], css: '' }, actualBaseline.stylesheet)
      }, expectedDifferences)
      if (known) {
        result.expected.push({ ...difference, reason: known.reason, declared: known })
      } else {
        unexpectedClassDifferences++
        result.unexpected.push(difference)
      }
    })

    const stylesheetDifference = compareStylesheets(expectedOutput.stylesheet, actualOutput.stylesheet)
    if (stylesheetDifference) {
      const difference: ParityDifference = { ...location, ...stylesheetDifference }
      const known = findExpected(difference, { expected: expectedOutput.stylesheet, actual: actualOutput.stylesheet }, expectedDifferences)
      // The whole stylesheet differs whenever a class does; that much is the classes' difference.
      if (known) {
        result.expected.push({ ...difference, reason: known.reason, declared: known })
      } else if (classDifferences && !unexpectedClassDifferences) {
        result.expected.push({ ...difference, reason: 'follows from the expected class differences above' })
      } else {
        result.unexpected.push(difference)
      }
    }
  }
  return result
}

export function formatParityDifference(difference: ParityDifference, referenceName = 'expected', candidateName = 'actual') {
  const subject = difference.className === undefined
    ? 'all classes of the case together'
    : `class ${JSON.stringify(difference.className)}`
  const at = difference.where === 'rule count' || difference.where === 'class order'
    ? `at index ${difference.position}`
    : `at character ${difference.position}`
  const width = Math.max(referenceName.length, candidateName.length) + 1
  return [
    `manifest ${JSON.stringify(difference.manifest)} (case ${JSON.stringify(difference.case)}), ${subject}: ${difference.where} differs ${at}`,
    `  ${(referenceName + ':').padEnd(width)} ${excerpt(difference.expected, difference.position)}`,
    `  ${(candidateName + ':').padEnd(width)} ${excerpt(difference.actual, difference.position)}`
  ].join('\n')
}

export function formatParityResult(result: ParityResult, limit = 20) {
  const header = `${result.reference} vs ${result.candidate}: ${result.unexpected.length} unexpected and ${result.expected.length} expected differences over ${result.cases} cases and ${result.classes} classes`
  const shown = result.unexpected.slice(0, limit).map((difference) => formatParityDifference(difference, result.reference, result.candidate))
  const more = result.unexpected.length > limit ? [`… and ${result.unexpected.length - limit} more`] : []
  return [header, ...shown, ...more].join('\n\n')
}
