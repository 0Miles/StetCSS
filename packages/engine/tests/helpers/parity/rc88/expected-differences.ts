/**
 * Where the TS engine's output departs from rc.88 on purpose: each entry is a change StetCSS made
 * after forking `v2.0.0-rc.88`, named by the commits that made it. `runParity` against
 * `createRc88Engine()` passes only while every difference is one of these (#304).
 *
 * Entries match the shape of the difference, not a list of classes, so they also cover a
 * downstream project's corpus. Each is kept narrow: a difference that only some other change
 * could explain must stay unexpected. A class with two departures matches both entries; where
 * rc.88 reads a class differently from the start (a value-less key, an escape, a timeout), the
 * entry covers the whole class, since nothing else in it compares like for like.
 */
import mdnProperties from 'mdn-data/css/properties.json' with { type: 'json' }
import { isKnownPseudoClass } from '../../../../src/pseudo-classes'
import exceedsClassNesting from '../../../../src/utils/exceeds-class-nesting'
import type { ExpectedParityDifference, ParityRenderings } from '../diff'
import type { EngineParityRule, EngineParityStylesheet } from '../engine-implementation'

const QUERY_PRELUDE = /@(?:media|container|supports)\b[^{]*\{/g
const STYLE_BLOCK = /([^{}]*)\{([^{}]*)\}/g
const NO_SELECTORS: ReadonlyMap<string, unknown> = new Map()

/** Each innermost `selector{declarations}` of a rule, at-rule preludes left out. */
function styleBlocks(text: string) {
  return [...text.replace(QUERY_PRELUDE, '{').matchAll(STYLE_BLOCK)]
    .map(([, selector, declarations]) => ({ selector: selector.replace(/^\{+/, ''), declarations }))
}

function declarationsOf(stylesheet: EngineParityStylesheet) {
  return stylesheet.rules.flatMap(({ text }) => styleBlocks(text).flatMap(({ declarations }) => declarations.split(';')))
}

/** Both sides make the same rules in the same layers once `normalize` has rewritten each text. */
function sameRules({ expected, actual }: ParityRenderings, normalize: (text: string, side: 'expected' | 'actual') => string) {
  return expected.error === actual.error &&
    expected.rules.length === actual.rules.length &&
    expected.rules.every((rule, index) => rule.layer === actual.rules[index].layer &&
      normalize(rule.text, 'expected') === normalize(actual.rules[index].text, 'actual'))
}

/** The TS engine generated nothing for the class, and rc.88 generated something. */
function onlyActualGenerates({ expected, actual }: ParityRenderings) {
  return !expected.error && !expected.rules.length && !actual.error && actual.rules.length > 0
}

/** Where the class's top-level conditions start (`@…`), or -1: outside brackets and quotes. */
function conditionsStart(className: string) {
  let depth = 0
  for (let index = 0; index < className.length; index++) {
    const char = className[index]
    if (char === '\\') index++
    else if (char === '"' || char === '\'') index = className.indexOf(char, index + 1)
    else if (char === '(' || char === '[' || char === '{') depth++
    else if (char === ')' || char === ']' || char === '}') depth--
    else if (char === '@' && !depth) return index
    if (index === -1) return -1
  }
  return -1
}

/** The at-rule keywords of every rule, in order. */
function atRules(stylesheet: EngineParityStylesheet) {
  return stylesheet.rules.map(({ text }) => text.match(/@(?:media|container|supports)\b/g)?.join(' ') ?? '').join('\n')
}

/** The class without its conditions. */
function selectorPart(className: string) {
  const start = conditionsStart(className)
  return start === -1 ? className : className.slice(0, start)
}

/** How many conditions the class stacks: `@a@b`, `@a&b` and `@a,b` each make two. */
function conditionCount(className: string) {
  const start = conditionsStart(className)
  if (start === -1) return 0
  let count = 1
  let depth = 0
  for (let index = start + 1; index < className.length; index++) {
    const char = className[index]
    if (char === '(' || char === '[') depth++
    else if (char === ')' || char === ']') depth--
    else if (!depth && (char === '@' || char === '&' || char === ',')) count++
  }
  return count
}

/**
 * A query rc.88 writes that is not valid CSS: parts side by side, a media type anywhere but first,
 * a mode name or `not` without parentheses after `and`/`or`, or `@container not <name>`.
 */
function hasInvalidQuery(rules: EngineParityRule[]) {
  return rules.some(({ text }) => [...text.matchAll(QUERY_PRELUDE)].some(([prelude]) =>
    /\)\s+(?!and\b|or\b)[\w(]/.test(prelude) ||
    /\b(?:and|or)\s+(?:not\s+)?(?!\()[\w-]/.test(prelude) ||
    /\b(?:all|screen|print)\s+(?!and\b)[^\s{]/.test(prelude) ||
    /^@container\s+not\s+[\w-]+\s*\{/.test(prelude)))
}

/** Every item of every selector rc.88 wrote, split at top-level commas. */
function selectorItems(stylesheet: EngineParityStylesheet) {
  return stylesheet.rules.flatMap(({ text }) => styleBlocks(text).flatMap(({ selector }) => {
    const items: string[] = []
    let depth = 0
    let start = 0
    for (let index = 0; index < selector.length; index++) {
      const char = selector[index]
      if (char === '\\') index++
      else if (char === '(' || char === '[') depth++
      else if (char === ')' || char === ']') depth--
      else if (char === ',' && !depth) {
        items.push(selector.slice(start, index))
        start = index + 1
      }
    }
    return [...items, selector.slice(start)]
  }))
}

/**
 * A selector item that is not a valid selector: empty, or starting or ending with whitespace or
 * a combinator, two combinators in a row, a combinator before `)`, `*` or a type name after
 * another simple selector, a name starting with a digit, or `:of` without its argument. The
 * class's own selector (`.` and the escaped class) leads an item and is skipped before checking
 * what follows it.
 */
function isInvalidSelectorItem(item: string, className: string) {
  const classSelector = '.' + className.replace(/[^\w-]/g, '\\$&')
  const rest = item.startsWith(classSelector) ? item.slice(classSelector.length) : undefined
  return !item.trim() ||
    /^\s|\s$/.test(item) ||
    /^[>+~]|[>+~]\s*$|[>+~]\s*[>+~]|[>+~]\s*\)/.test(item.trim()) ||
    /[^\\\s>+~(]\*|[\])][a-z]/i.test(item) ||
    /(?:^|[\s>+~(])-?\d|(?:^|[\s>+~(])-(?=$|[\s)])|(?<!\\)\.-?\d/.test(item) ||
    /:of(?!\()/.test(item) ||
    (rest !== undefined && /^[a-z*]/i.test(rest))
}

function unknownPseudoClasses(stylesheet: EngineParityStylesheet) {
  return new Set(stylesheet.rules.flatMap(({ text }) => styleBlocks(text)
    .flatMap(({ selector }) => [...selector.matchAll(/(?<![\\:]):(?!:)([\w-]+)/g)].map(([name]) => name))
    .filter((name) => !isKnownPseudoClass(name, NO_SELECTORS))))
}

/** A declaration with no value, `{bottom:}`: rc.88 read a value-less key as a key and an empty value. */
function hasEmptyDeclaration(stylesheet: EngineParityStylesheet) {
  return declarationsOf(stylesheet).some((declaration) => /^[\w-]+:$/.test(declaration))
}

const cssProperties = new Set(Object.keys(mdnProperties))

/** A declaration whose property is no CSS property: a group item rc.88 passed through raw. */
function hasUnknownProperty(stylesheet: EngineParityStylesheet) {
  return declarationsOf(stylesheet).some((declaration) => {
    const property = declaration.slice(0, declaration.indexOf(':'))
    return property && !property.startsWith('--') && !property.startsWith('-') && !cssProperties.has(property)
  })
}

/** The items of a group class `{a;b}`, as the declarations they would be written as. */
function groupItems(className: string) {
  if (!className.startsWith('{')) return []
  const end = className.lastIndexOf('}')
  return className.slice(1, end).split(';').filter(Boolean).map((item) => item.replace(/\|/g, ' '))
}

function modeCount(text: string) {
  return text.match(/prefers-color-scheme|\.(?:light|dark)\b/g)?.length ?? 0
}

function themeRules(stylesheet: EngineParityStylesheet) {
  return stylesheet.rules.filter(({ layer }) => layer === 'theme').map(({ text }) => text)
}

function otherRules(stylesheet: EngineParityStylesheet) {
  return stylesheet.rules.filter(({ layer }) => layer !== 'theme').map(({ text, layer }) => `${layer}: ${text}`).join('\n')
}

function definedVariables(texts: string[]) {
  return new Set(texts.flatMap((text) => [...text.matchAll(/(--[\w-]+):/g)].map(([, name]) => name)))
}

/** An empty item: `(,`, `,)`, `,,`, `,|`, `,;`, `()`, or a trailing comma. */
const EMPTY_ITEM = /\(,|,\)|,,|,\||,;|\(\)|,$/

/** The class ends in an alpha modifier, `/.07`, that JS cannot multiply by 100 exactly. */
function alphaHasFloatError(className: string) {
  const alpha = /\/(\d*\.?\d+)$/.exec(className)?.[1]
  if (alpha === undefined) return false
  const percentage = +alpha * 100
  return percentage !== Math.round(percentage * 1e6) / 1e6
}

function roundPercentages(text: string) {
  return text.replace(/(\d*\.?\d+)%/g, (_, value: string) => `${Math.round(+value * 1e6) / 1e6}%`)
}

const ABSOLUTE_OR_UPPERCASE_UNIT = /\d(?:px|cm|mm|in|pt|pc|q)\b|\d[a-z]*[A-Z]+\b/

export const rc88ExpectedDifferences: ExpectedParityDifference[] = [
  {
    reason: 'StetCSS joins stacked conditions into one valid query (`and`, the media type first, `or` and `not` parts in parentheses); rc.88 writes them side by side (902dcff2d, b1e7f3aea)',
    match: (difference, renderings) => conditionCount(difference.className!) > 1 &&
      sameRules(renderings, (text) => text.replace(QUERY_PRELUDE, '@{'))
  },
  {
    reason: 'StetCSS writes the numbers of a query as written (no rem for a bare number) and keeps decimals and ratios whole; rc.88 converts them and splits `1.5rem` and `16/9` into two features (80cffef82, a6aafa53d, 3c8bac317)',
    match: (difference, renderings) => conditionCount(difference.className!) === 1 &&
      /\d/.test(difference.className!.slice(conditionsStart(difference.className!))) &&
      atRules(renderings.expected) === atRules(renderings.actual) &&
      sameRules(renderings, (text) => text.replace(QUERY_PRELUDE, '@{'))
  },
  {
    reason: 'StetCSS writes a feature only a media query can test, a resolution or a bare range feature such as `@aspect-ratio`, as `@media`; rc.88 writes `@container` (3c8bac317, #184)',
    match: (difference, renderings) => conditionCount(difference.className!) === 1 &&
      atRules(renderings.expected).includes('@media') && atRules(renderings.actual).includes('@container') &&
      sameRules(renderings, (text) => text.replace(QUERY_PRELUDE, '@{'))
  },
  {
    reason: 'Where rc.88 writes an invalid query, StetCSS generates no rule (two media types or container names, a negated mode) or puts a class-triggered mode in the selector (ffd0fd84a, 902dcff2d)',
    match: (_, renderings) => hasInvalidQuery(renderings.actual.rules) && !hasInvalidQuery(renderings.expected.rules) &&
      !sameRules(renderings, (text) => text.replace(QUERY_PRELUDE, '@{'))
  },
  {
    reason: 'StetCSS keeps `x` as the native resolution unit; rc.88 reads it as a quarter rem (afb96e545)',
    match: (difference, renderings) => /\dx\b/.test(difference.className!) && sameRules(renderings, (text, side) => side === 'actual'
      ? text
      : text.replace(/\{([^{}]*)\}/g, (_, declarations: string) =>
        `{${declarations.replace(/(?<![\w.-])(-?\d*\.?\d+)x\b/g, (__, value: string) => `${+value / 4}rem`)}}`))
  },
  {
    reason: 'StetCSS reads a key with no value before a selector, `bottom::placeholder`, as the static class; rc.88 reads a key with an empty value and writes `{bottom:}` (26ce9c64c)',
    match: (_, { actual }) => hasEmptyDeclaration(actual)
  },
  {
    reason: 'StetCSS rejects a class whose value would be written as an unknown pseudo-class, `flex:col` or `hidden:nth(2)`; rc.88 writes `:col` (13858ace6)',
    match: (_, { expected, actual }) => {
      if (hasEmptyDeclaration(actual)) return false
      const written = unknownPseudoClasses(expected)
      return [...unknownPseudoClasses(actual)].some((name) => !written.has(name))
    }
  },
  {
    reason: 'StetCSS keeps a group item that has a value as a raw declaration, even when its key names a static class; rc.88 writes the static class and drops the value (6780ba953, #234)',
    match: (difference, renderings) => {
      const items = groupItems(difference.className!)
      const expected = new Set(declarationsOf(renderings.expected))
      const actual = new Set(declarationsOf(renderings.actual))
      return renderings.expected.rules.length === renderings.actual.rules.length &&
        items.some((item) => expected.has(item) && !actual.has(item))
    }
  },
  {
    reason: 'StetCSS generates no group when one item has a value no utility accepts; rc.88 passes the item through as a declaration of no CSS property, `bg:neutral-30/50` (04bcea3ff, #234)',
    match: (difference, renderings) => difference.className!.startsWith('{') && onlyActualGenerates(renderings) &&
      !EMPTY_ITEM.test(difference.className!) && hasUnknownProperty(renderings.actual)
  },
  {
    reason: 'StetCSS rejects a class whose mode the manifest does not declare (efd059aab)',
    match: (difference) => difference.where === 'error' && difference.expected.startsWith('UndeclaredModeError:') &&
      difference.actual === '(no error)'
  },
  {
    reason: 'StetCSS emits theme variables only for the modes the manifest declares; rc.88 emits every mode (f01a1c850)',
    match: (_, { expected, actual }) => otherRules(expected) === otherRules(actual) &&
      modeCount(themeRules(actual).join('')) > modeCount(themeRules(expected).join(''))
  },
  {
    reason: 'StetCSS emits the theme tokens a variable reaches through an inline variable; rc.88 leaves them out or unresolved (5c91a61af)',
    match: (_, { expected, actual }) => {
      if (otherRules(expected) !== otherRules(actual)) return false
      const expectedTheme = themeRules(expected)
      const actualTheme = themeRules(actual)
      if (modeCount(actualTheme.join('')) > modeCount(expectedTheme.join(''))) return false
      const actualDefined = definedVariables(actualTheme)
      const dangling = [...actualTheme.join('').matchAll(/var\((--[\w-]+)/g)].some(([, name]) => !actualDefined.has(name))
      return dangling || [...definedVariables(expectedTheme)].some((name) => !actualDefined.has(name))
    }
  },
  {
    reason: 'StetCSS writes an attribute selector\'s case flag after a space, `[data-x="a" i]`; rc.88 keeps the `_` (797b78a5f)',
    match: (_, renderings) => sameRules(renderings, (text, side) => side === 'actual' ? text.replace(/(["'])_([isIS])\]/g, '$1 $2]') : text)
  },
  {
    reason: 'StetCSS keeps escaped characters, `\\:` and `\\)`, in a class\'s selector suffix; rc.88 reads them as variants and brackets (894a02af8, d827d5f29)',
    match: (difference, { expected, actual }) => difference.className!.includes('\\') &&
      expected.rules.length === actual.rules.length && declarationsOf(expected).join(';') === declarationsOf(actual).join(';')
  },
  {
    reason: 'StetCSS scopes the class and applies its variants to each item of a selector list, `:of(.a,.b)` or `>li,+li`; rc.88 applies them to the last item (9ce0a9495, b2551424b)',
    match: (difference, { expected, actual }) => selectorPart(difference.className!).includes(',') &&
      expected.rules.length === actual.rules.length && declarationsOf(expected).join(';') === declarationsOf(actual).join(';')
  },
  {
    reason: 'StetCSS generates no rule for a selector suffix that is not a selector: a dangling or doubled combinator, a type name or `*` after another selector, a name starting with a digit, an item made only of `_`, or `:of` without its list; rc.88 writes it (bc061f9fa, 533550492, 854ebd8e3, 6fdb83d02)',
    match: (difference, renderings) => onlyActualGenerates(renderings) && !EMPTY_ITEM.test(difference.className!) &&
      selectorItems(renderings.actual).some((item) => isInvalidSelectorItem(item, difference.className!))
  },
  {
    reason: 'StetCSS generates no rule for a class with an empty item in a value, function argument, selector list or group; rc.88 writes it (4a5625f20, f496d7484, 6fdb83d02, #234: 63277a960, 814b26d02, de08231ef)',
    match: (difference, renderings) => onlyActualGenerates(renderings) && EMPTY_ITEM.test(difference.className!)
  },
  {
    reason: 'StetCSS leaves an escaped `&`, and `&` inside a string, out of nesting replacement; rc.88 replaces them with the class (7eb41b427)',
    match: (difference, { expected, actual }) => {
      const selector = '.' + difference.className!
      const count = (stylesheet: EngineParityStylesheet) => stylesheet.css.split(selector).length
      return expected.rules.length === actual.rules.length && count(actual) > count(expected) &&
        declarationsOf(expected).join(';') === declarationsOf(actual).join(';')
    }
  },
  {
    reason: 'StetCSS treats a class nested deeper than 64 brackets, or expanding past 4096 variant branches, as invalid; rc.88 has neither limit, resolves variant branches again for each condition, and takes seconds to minutes or overflows its stack (c58c37e98, 727d457f8, 87215be9e, 1dffafa1e)',
    match: (difference, { expected, actual }) => actual.error?.startsWith('Timeout:') ||
      (!expected.error && !expected.rules.length && exceedsClassNesting(difference.className!))
  },
  {
    reason: 'StetCSS generates no rule for a class whose state calls a name with no selector characters, `top:$(x)` or `fg:red::(x)`; rc.88 throws (#338: ae5b8ba93)',
    match: (_, { expected, actual }) => !expected.error && !expected.rules.length &&
      actual.error === 'TypeError: Cannot set properties of undefined (setting \'children\')'
  },
  {
    reason: 'StetCSS writes an alpha modifier as a percentage without float error, `/.07` as `7%`; rc.88 writes `7.000000000000001%`, which a native declaration matcher can also turn down (e0737c40c)',
    match: (difference, renderings) => alphaHasFloatError(difference.className!) &&
      (sameRules(renderings, roundPercentages) ||
        (!renderings.actual.error && !renderings.actual.rules.length && renderings.expected.rules.length > 0))
  },
  {
    scope: 'stylesheet',
    reason: 'StetCSS orders width queries by resolved length, so `600PX` sorts against rem breakpoints; rc.88 orders absolute and uppercase units apart (c5c855468, 5a4b739a5)',
    match: (_, { expected, actual }) => {
      const sorted = (stylesheet: EngineParityStylesheet) => stylesheet.rules.map(({ layer, text }) => `${layer}: ${text}`).sort().join('\n')
      return sorted(expected) === sorted(actual) && ABSOLUTE_OR_UPPERCASE_UNIT.test(expected.css)
    }
  }
]
