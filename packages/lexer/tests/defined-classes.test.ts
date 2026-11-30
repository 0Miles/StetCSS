import { describe, expect, test } from 'vitest'
import {
  collectCSSClassSelectorNames,
  findCSSImportSources,
  findScriptCSSImportSources,
  getSourceStyleSheets
} from '../src/defined-classes'

/**
 * Lint treats the classes a project defines in its own CSS as known (#293), so these scanners
 * decide which class names stop being reported as unknown. A name read too widely hides a typo;
 * one missed comes back as a false unknown.
 */
describe('collectCSSClassSelectorNames', () => {
  test('reads the classes of style rule selectors, also nested in at-rule blocks', () => {
    expect(collectCSSClassSelectorNames([
      '@import "@stet-css/core";',
      '.my-btn { cursor: pointer; }',
      '.card .card__title, a.link:hover > .icon { font-weight: 600 }',
      '@media (min-width: 600px) { .wide { width: 100% } }',
      '@layer components { @supports (display: grid) { .grid-only { display: grid } } }'
    ].join('\n'))).toEqual(['my-btn', 'card', 'card__title', 'link', 'icon', 'wide', 'grid-only'])
  })

  test('reads classes inside selector functions', () => {
    expect(collectCSSClassSelectorNames(':global(.pi-spin) {} .a:not(.is-disabled):is(.b, .c) {}'))
      .toEqual(['pi-spin', 'a', 'is-disabled', 'b', 'c'])
  })

  test('decodes escaped class names', () => {
    expect(collectCSSClassSelectorNames('.md\\:flex {} .w-1\\/2 {} .\\31 0 {} .a\\.b {}'))
      .toEqual(['md:flex', 'w-1/2', '10', 'a.b'])
  })

  test('reads no class from declarations, at-rule preludes, attribute selectors, strings or comments', () => {
    expect(collectCSSClassSelectorNames([
      '/* .commented { } */',
      '@variant dark (.dark &);',
      '@media (.not-a-class) { p { margin: .5rem; background: url(./a.png) } }',
      '[class~="attr-class"] { content: ".in-string" }',
      '@keyframes spin { 0.5% { opacity: 0 } to { opacity: 1 } }',
      '@utilities { btn { color: red } }'
    ].join('\n'))).toEqual([])
  })

  test('does not take a digit or a lone dash for a class name', () => {
    expect(collectCSSClassSelectorNames('.5 {} .-2x {} .- {} .-ok {} .--custom {}')).toEqual(['-ok', '--custom'])
  })

  test('resolves nesting, so a BEM suffix under its block defines the joined class', () => {
    expect(collectCSSClassSelectorNames('.card { color: red; &__title { &--large {} } & .child {} &.active {} }', { syntax: 'scss' }))
      .toEqual(['card', 'card__title', 'card__title--large', 'child', 'active'])
    expect(collectCSSClassSelectorNames('.a, .b { &-x {} }', { syntax: 'less' })).toEqual(['a', 'b', 'a-x', 'b-x'])
    expect(collectCSSClassSelectorNames('.card { @media (min-width: 1px) { &__body {} } }')).toEqual(['card', 'card__body'])
    // Outside any rule `&` has no parent, so `&__x` names no class.
    expect(collectCSSClassSelectorNames('&__x {}', { syntax: 'scss' })).toEqual([])
  })

  test('skips SCSS and Less line comments and interpolation, but not in plain CSS', () => {
    expect(collectCSSClassSelectorNames([
      '// .line-comment { }',
      '.icon-#{$name} { a: b }',
      '.icon-@{name} { a: b }',
      '.kept { background: url(//cdn.example/a.png); }',
      '.after {}'
    ].join('\n'), { syntax: 'scss' })).toEqual(['kept', 'after'])
    expect(collectCSSClassSelectorNames('.a { background: url(//cdn.example/a.png) } .b {}')).toEqual(['a', 'b'])
  })

  /** Less outputs no rule for a parametric mixin definition, so its name defines no class. */
  test('reads no class from a Less parametric mixin definition', () => {
    expect(collectCSSClassSelectorNames('.card-shadow(@depth) { box-shadow: none }', { syntax: 'less' })).toEqual([])
    expect(collectCSSClassSelectorNames('.m() when (iscolor(@c)) { .inner {} } .plain { .m(); }', { syntax: 'less' }))
      .toEqual(['inner', 'plain'])
    expect(collectCSSClassSelectorNames('.a:not(.b) {}', { syntax: 'less' })).toEqual(['a', 'b'])
  })
})

describe('getSourceStyleSheets', () => {
  test('reads CSS-family style blocks of components', () => {
    const vue = [
      '<template><div class="card__title"></div></template>',
      '<style scoped>.card__title { font-weight: 600; }</style>',
      '<style lang="scss">.panel { &__body {} }</style>',
      '<style lang="stylus">.ignored</style>'
    ].join('\n')
    expect(getSourceStyleSheets(vue, '/src/Card.vue')).toEqual([
      { content: '.card__title { font-weight: 600; }', syntax: 'css' },
      { content: '.panel { &__body {} }', syntax: 'scss' }
    ])
    expect(getSourceStyleSheets('<style>.s {}</style>', 'Card.svelte')).toEqual([{ content: '.s {}', syntax: 'css' }])
    expect(getSourceStyleSheets('---\n---\n<style>.a {}</style>', 'Page.astro')).toEqual([{ content: '.a {}', syntax: 'css' }])
  })

  test('reads a stylesheet file whole and other sources not at all', () => {
    expect(getSourceStyleSheets('.a {}', 'a.less')).toEqual([{ content: '.a {}', syntax: 'less' }])
    expect(getSourceStyleSheets('.a {}', 'a.css?inline')).toEqual([{ content: '.a {}', syntax: 'css' }])
    expect(getSourceStyleSheets('<style>.a {}</style>', 'index.html')).toEqual([])
    expect(getSourceStyleSheets('<style>.a {}</style>', 'App.tsx')).toEqual([])
  })
})

describe('import sources', () => {
  test('finds the .css files a script imports', () => {
    expect(findScriptCSSImportSources([
      'import \'primeicons/primeicons.css\'',
      'import styles from "./card.module.css?inline"',
      'const lazy = import(\'./lazy.css\')',
      'require("../legacy.css")',
      'import { a } from \'./a.js\'',
      'import \'./theme.scss\''
    ].join('\n'))).toEqual(['primeicons/primeicons.css', './card.module.css', './lazy.css', '../legacy.css'])
  })

  test('finds the top-level @import sources of a stylesheet', () => {
    expect(findCSSImportSources('@import "@stet-css/core";\n@import url(./a.css) layer(x);\n.a { }'))
      .toEqual(['@stet-css/core', './a.css'])
  })
})
