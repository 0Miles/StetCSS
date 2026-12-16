import { expect, test } from 'vitest'
import type { StetCSSManifest } from '@stet-css/schema/manifest'
import { StetCSS } from '../src'
import { cloneManifest } from './helpers/css-tester'

function withVariant(selector: string) {
  const manifest = cloneManifest()
  manifest.variants = [...(manifest.variants || []), { token: ':dk', branches: [{ selector }] }]
  return manifest
}

function generatedText(css: StetCSS, className: string) {
  return css.generate(className).map((rule) => rule.text)
}

function errorMessage(callback: () => unknown) {
  try {
    callback()
  } catch (error) {
    return (error as Error).message
  }
}

/**
 * An engine resolves a state token's branches once and reuses them for every class with that
 * token (#321). Prevents: a class getting another class's branches, or stale ones.
 */
test('classes that share a state token generate what each generates in a fresh engine', () => {
  const manifest = withVariant('.dark &')
  const classNames = [
    'fg:red:hover@sm', 'bg:blue:hover@sm', 'p:4:hover@sm', 'hidden:hover@sm',
    'fg:red@sm', 'mt:2@sm', 'fg:red:dk', 'bg:blue:dk@md', 'fg:red:is(.a,.b)', 'bg:blue:is(.a,.b)',
    'fg:red@dark', 'bg:blue@light', 'fg:red:hover@dark&sm', 'bg:blue:hover@dark&sm'
  ]
  const shared = StetCSS.create({ manifest })
  for (const className of classNames) {
    const text = generatedText(StetCSS.create({ manifest }), className)
    expect(text.length, className).toBeGreaterThan(0)
    expect(generatedText(shared, className), className).toEqual(text)
  }
})

test('a state token that throws names every class that uses it', () => {
  const manifest: StetCSSManifest = cloneManifest()
  manifest.settings = { ...manifest.settings, modes: ['sepia'] }
  const css = StetCSS.create({ manifest })
  expect(errorMessage(() => css.generate('fg:red@dark'))).toContain('Class "fg:red@dark"')
  expect(errorMessage(() => css.generate('bg:blue@dark'))).toContain('Class "bg:blue@dark"')
})

test('loading another manifest resolves state tokens again', () => {
  const css = StetCSS.create({ manifest: withVariant('.dark &') })
  expect(generatedText(css, 'fg:red:dk').join('')).toContain('.dark ')
  css.refresh(withVariant('.night &'))
  const text = generatedText(css, 'fg:red:dk').join('')
  expect(text).toContain('.night ')
  expect(text).not.toContain('.dark ')
})
