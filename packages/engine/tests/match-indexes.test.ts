import { expect, test } from 'vitest'
import type { StetCSSManifest } from '@stet-css/schema/manifest'
import { StetCSS } from '../src'
import { getCompiledManifest, type CompiledUtility } from '../src/compile-manifest'
import { cloneManifest } from './helpers/css-tester'

/** An engine that scans every pattern and arbitrary utility, as it does when a name cannot be indexed. */
function createUnindexedCSS(manifest: StetCSSManifest) {
  const css = StetCSS.create({ manifest })
  const indexes = css as unknown as { patternMatcherIndex?: unknown, arbitraryStaticMatcherIndex?: unknown }
  indexes.patternMatcherIndex = undefined
  indexes.arbitraryStaticMatcherIndex = undefined
  return css
}

function generatedText(css: StetCSS, className: string) {
  return css.generate(className).map((rule) => rule.text)
}

/** Every static and pattern name of the utilities the arbitrary and pattern steps match. */
function matchNames(manifest: StetCSSManifest) {
  const { patternMatcherUtilities, arbitraryMatcherUtilities } = getCompiledManifest(manifest)
  const names = new Set<string>()
  for (const utility of [...patternMatcherUtilities, ...arbitraryMatcherUtilities] as CompiledUtility[]) {
    for (const matcher of utility.matchers) {
      if (matcher.type === 'static') names.add(matcher.name)
      if (matcher.type === 'pattern') for (const value of matcher.values) names.add(matcher.prefix + value)
    }
  }
  return [...names]
}

/**
 * A name with a boundary inside it (`user-select:none`) used to switch the preset's pattern index
 * off, so every class scanned all pattern utilities (#321). Prevents: losing the index again.
 */
test('the preset indexes every pattern name, keyed by its match name', () => {
  const { patternMatcherIndex, arbitraryStaticMatcherIndex } = getCompiledManifest(cloneManifest())
  expect(patternMatcherIndex).toBeDefined()
  expect(arbitraryStaticMatcherIndex).toBeDefined()
  expect(patternMatcherIndex!.get('user-select')?.map(({ id }) => id)).toEqual(['user-select:<auto|none|text|all>'])
  expect(patternMatcherIndex!.has('user-select:none')).toBe(false)
})

/**
 * Prevents: an indexed lookup matching a different utility than the scan it replaces, for a name
 * with or without a boundary inside it, followed by a boundary, by more name, or by nothing.
 */
test('indexed matching generates what scanning every utility generates', () => {
  const manifest = cloneManifest()
  const indexed = StetCSS.create({ manifest })
  const unindexed = createUnindexedCSS(manifest)
  const names = matchNames(manifest)
  expect(names).toContain('user-select:none')
  let generated = 0
  for (const name of names) {
    for (const className of [name, name + ':hover', name + '@sm', name + '!', name + 'x', name + '-1', name.slice(0, -1)]) {
      const text = generatedText(unindexed, className)
      if (text.length) generated++
      expect(generatedText(indexed, className), className).toEqual(text)
    }
  }
  expect(generated).toBeGreaterThan(names.length)
})

/** A name that starts with a boundary shares no match name with its classes, so nothing is indexed. */
test('a pattern name that starts with a boundary leaves pattern utilities unindexed', () => {
  const manifest = cloneManifest()
  manifest.utilities = [
    ...(manifest.utilities ?? []),
    {
      id: ':pill-<a|b>',
      type: -1,
      emit: { type: 'static', rules: [{ declarations: { 'border-radius': '9999px' } }] },
      matchers: [{ type: 'pattern', prefix: ':pill-', values: ['a', 'b'] }]
    }
  ]
  expect(getCompiledManifest(manifest).patternMatcherIndex).toBeUndefined()
})
