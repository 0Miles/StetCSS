import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { SourceMap } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, createBuilder, type BuildOptions, type Plugin, type Rollup } from 'vite'
import { describe, expect, test } from 'vitest'
import stetCSS from '../../src/core'
import { readStatements } from '../../src/utils/css-statements'
import { buildProject, cssLayerContent, cssLayerOrder } from '../plugin-test-helper'

interface BuildFilesOptions {
  /** Files on disk the page does not import directly, by their path from `src`. */
  others?: Record<string, string>
  /** Replaces the scripts that import `files` in order. */
  mainTS?: string
  /** Plugins listed after `stetCSS()`. */
  plugins?: Plugin[]
  /** Plugins listed before it. */
  before?: Plugin[]
}

/** Builds a page that imports `files` in order, minified as by default or not at all. */
async function buildFiles(files: Record<string, string>, minify: boolean, { others, mainTS, plugins = [], before = [] }: BuildFilesOptions = {}) {
  const { css, cssFiles, warnings } = await buildProject({
    appClass: 'fg:blue',
    plugins: [...before, stetCSS(), ...plugins],
    prefix: 'stet-css-vite-minified-layers-',
    mainTS: mainTS ?? Object.keys(files).map((file) => `import "./${file}"\n`).join(''),
    build: minify ? {} : { minify: false },
    setup(root) {
      for (const [file, source] of Object.entries({ ...files, ...others })) writeFileSync(join(root, 'src', file), source)
    }
  })
  expect(css).not.toMatch(/stet-css-(?:slot|file|boundary)/)
  return { css, cssFiles, warnings: warnings.map((warning) => warning.message) }
}

const ENTRY = '@import "@stet-css/core";\n'
/** An entry with a kept import behind the StetCSS one, whose layer comes last as written. */
const KEPT_ENTRY = `${ENTRY}@import url("https://example.com/b.css") layer(b);\n`
const PRESET_LAYERS = ['theme', 'base', 'defaults', 'components', 'utilities']

/** Expects each of `texts` in `css` once, in this order. */
function expectInOrder(css: string, texts: string[]) {
  expect(texts.map((text) => css.split(text).length - 1)).toEqual(texts.map(() => 1))
  const positions = texts.map((text) => css.indexOf(text))
  expect(positions).toEqual([...positions].sort((a, b) => a - b))
}

/** The numbers `--at` was set to in the layer, in source order; the last one wins the cascade. */
function readMarks(css: string, layer: string) {
  return Array.from(cssLayerContent(css, layer).matchAll(/--at-?\w*:\s*(\d)/g), (match) => Number(match[1]))
}

/**
 * Lightning CSS, Vite's default CSS minifier, moves each `@layer` block into the first one of the
 * same layer, and it runs while the asset holds a placeholder for the generated CSS. The fixtures
 * use a selector or property of their own per rule, or the minifier drops the overridden one.
 */
describe.each([['minified', true], ['unminified', false]])('layer blocks around the entry in a %s build', (_, minify) => {
  /**
   * Guards #352: a project's `@layer base` after the entry moved ahead of the preset's when a file
   * before the entry had one too, so the preset's font, line height and tab size won in production
   * only.
   * Reverse check: leaving the layer names as written in `scopeLayers` reds the minified runs of
   * this test and of the others with blocks of one layer on both sides of the entry, of a kept
   * import or of a condition, and nothing else.
   */
  test('keeps a base block after the entry behind the preset base', async () => {
    const { css } = await buildFiles({
      'vendor.css': '@layer base { .vendor { color: red; } }',
      'style.css': '@import "@stet-css/core";',
      'app.css': '@layer base { body { font-family: MyFont; line-height: 1.75; tab-size: 4; } }'
    }, minify)

    const base = cssLayerContent(css, 'base')
    const positions = ['.vendor', 'geometricprecision', 'var(--font-family-sans)', 'MyFont'].map((text) => base.indexOf(text))
    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(cssLayerOrder(css)).toEqual(['base', 'theme', 'defaults', 'components', 'utilities'])
  })

  /**
   * Guards every other layer the generated CSS writes to, not only the preset's `base`: the
   * preset's `utilities`, a layer of the entry's own, and one nested in another.
   * Reverse check: leaving the layer names as written in `scopeLayers` reds the minified run, as in
   * the test above.
   */
  test('keeps blocks of the entry\'s other layers in source order', async () => {
    const blocks = (at: number) => `
      @layer utilities { .u${at} { --at-u${at}: ${at}; } }
      @layer own { .o${at} { --at-o${at}: ${at}; } }
      @layer outer { @layer inner { .n${at} { --at-n${at}: ${at}; } } }
    `
    const { css } = await buildFiles({
      'vendor.css': blocks(1),
      'style.css': '@import "@stet-css/core";\n@layer own { .o2 { --at-o2: 2; } }\n@layer outer { @layer inner { .n2 { --at-n2: 2; } } }',
      'app.css': blocks(3)
    }, minify)

    expect(readMarks(css, 'own')).toEqual([1, 2, 3])
    expect(readMarks(css, 'outer')).toEqual([1, 2, 3])
    const utilities = cssLayerContent(css, 'utilities')
    const positions = ['.u1', '.fg\\:blue', '.u3'].map((text) => utilities.indexOf(text))
    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  /**
   * Guards pages with several entries: all generated CSS goes where the first one stands, so its
   * placeholder has to survive the second entry's, which a minifier takes for an override.
   * Reverse check: leaving the entry key out of the placeholder in `createStetSource` reds the
   * minified run of this test and of the one with a kept import of a later entry, besides the
   * placeholder's own tests.
   */
  test('puts the CSS of every entry where the first entry stands', async () => {
    const { css } = await buildFiles({
      'vendor.css': '@layer late { .l1 { --at-l1: 1; } }',
      'style.css': '@import "@stet-css/core";',
      'app.css': '@layer mid { .m { color: red; } }\n@layer late { .l3 { --at-l3: 3; } }\n@layer own { .o3 { --at-o3: 3; } }',
      'second.css': '@import "@stet-css/core";\n@layer late { .l2 { --at-l2: 2; } }\n@layer own { .o2 { --at-o2: 2; } }'
    }, minify)

    expect(readMarks(css, 'late')).toEqual([1, 2, 3])
    expect(readMarks(css, 'own')).toEqual([2, 3])
    expect(cssLayerOrder(css)).toEqual(['late', 'theme', 'base', 'defaults', 'components', 'utilities', 'own', 'mid'])
  })

  /**
   * Guards #183 together with #352: a kept import and a later block of a preset layer.
   * Reverse check: returning `css` unchanged from `restoreLayerStatementsBeforeImports` reds this
   * test and the others with a kept import.
   */
  test('keeps the preset layers ahead of a kept import', async () => {
    const { css } = await buildFiles({
      'style.css': '@import "@stet-css/core";\n@import url("https://example.com/b.css") layer(b);',
      'app.css': '@layer base { .b3 { --at-b3: 3; } }\n@layer b { .late { color: red; } }'
    }, minify)

    expect(cssLayerOrder(css)).toEqual(['theme', 'base', 'defaults', 'components', 'utilities', 'b'])
    expect(css.indexOf('@layer')).toBeLessThan(css.indexOf('@import'))
    const base = cssLayerContent(css, 'base')
    expect(base.indexOf('geometricprecision')).toBeGreaterThan(-1)
    expect(base.indexOf('.b3')).toBeGreaterThan(base.indexOf('var(--font-family-sans)'))
  })

  /**
   * Guards a project that orders the layers itself ahead of the entry: the minifier folds blocks
   * into that statement, and the generated CSS must not change the order it declares.
   * Reverse check: dropping the `@layer` statements with changed names in `restoreLayerNames`
   * reds the minified run of this test and of the others that declare layers.
   */
  test('keeps the layer order a statement ahead of the entry declares', async () => {
    const { css } = await buildFiles({
      'order.css': '@layer utilities, project, base;',
      'style.css': '@import "@stet-css/core";',
      'app.css': '@layer project { .p { color: red; } }'
    }, minify)

    expect(cssLayerOrder(css)).toEqual(['utilities', 'project', 'base', 'theme', 'defaults', 'components'])
  })

  /**
   * Guards the layers a statement after the entry declares: the minifier joined it with a statement
   * ahead of the entry or of a kept import, so the preset, or an imported stylesheet, beat the
   * project's layer (review of #352, F9). The order below decides which rule wins.
   * Reverse check: leaving out the boundaries `scopeLayers` adds, except behind a condition, reds
   * the minified runs of the first, second and fourth of these tests; the third repeats names the
   * joined statement has already.
   */
  test.each<[string, Record<string, string>, string[]]>([
    ['a layer of the project behind a statement ahead of the entry', {
      'order.css': '@layer reset;',
      'style.css': ENTRY,
      'app.css': '@layer project;',
      'proj.css': '@layer project { body { line-height: 9; } }'
    }, ['reset', ...PRESET_LAYERS, 'project']],
    ['a layer of the project behind a kept import', {
      'style.css': KEPT_ENTRY,
      'app.css': '@layer project;',
      'proj.css': '@layer project { main { color: red; } }'
    }, [...PRESET_LAYERS, 'b', 'project']],
    ['preset layers behind a kept import', {
      'style.css': KEPT_ENTRY,
      'app.css': '@layer components, utilities;'
    }, [...PRESET_LAYERS, 'b']],
    ['preset layers behind a statement ahead of the entry', {
      'order.css': '@layer reset;',
      'style.css': ENTRY,
      'app.css': '@layer components, utilities;'
    }, ['reset', ...PRESET_LAYERS]]
  ])('keeps a statement after the entry in place: %s', async (_name, files, order) => {
    const { css } = await buildFiles(files, minify)

    expect(cssLayerOrder(css)).toEqual(order)
  })

  /**
   * Guards the same between two files ahead of the entry: the minifier also joins statements past a
   * layer block inside `@media`, and drops a stylesheet whose rules a later one overrides, after
   * which the entry's own statement looked like the first thing in the asset.
   * Reverse check: leaving out the boundary behind the last rule with a block in `scopeLayers`, or
   * dropping the boundaries before the host statements move, reds the minified run of this test and
   * of the one on file names, and nothing else.
   */
  test('keeps layer rules of files ahead of the entry apart', async () => {
    const statement = await buildFiles({
      'order.css': '@layer reset;\n@media screen { @layer print { .m { color: red; } } }',
      'late.css': '@layer late;',
      'style.css': ENTRY
    }, minify)
    expect(cssLayerOrder(statement.css)).toEqual(['reset', 'print', 'late', ...PRESET_LAYERS])

    const overridden = await buildFiles({
      'vendor.css': '.v { color: red; }',
      'style.css': KEPT_ENTRY,
      'app.css': '.v { color: blue; }'
    }, minify)
    expect(cssLayerOrder(overridden.css)).toEqual(['b', ...PRESET_LAYERS])
  })

  /**
   * Guards the preset layers ahead of a kept import when the files before the entry leave no rule
   * in the asset: whatever the build adds for them must not hide that the entry's statement comes
   * first, or the import's layer is declared first and loses to the preset (review of #352, F10).
   * Reverse check: starting every stylesheet with a boundary in `scopeLayers` reds the minified run
   * of this test and of the others that expect the entry's statement first.
   */
  test.each([
    ['only an import', '@import url("https://example.com/fonts.css");'],
    ['nothing', ''],
    ['only a comment', '/* fonts */'],
    ['only a charset', '@charset "utf-8";'],
    ['a statement with the preset layers', '@layer theme, base, defaults, components, utilities;']
  ])('keeps the preset layers ahead of a kept import behind a file with %s', async (_name, first) => {
    const { css } = await buildFiles({
      'first.css': first,
      'style.css': KEPT_ENTRY
    }, minify)

    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
    expect(css.includes('fonts.css')).toBe(first.includes('fonts.css'))
  })

  /**
   * Guards the same when Vite leaves the style of an unused component out of the asset, as it does
   * for a scoped Vue style: the entry then comes first.
   * Reverse check: starting every stylesheet with a boundary in `scopeLayers` reds the minified run
   * of this test and of the others that expect the entry's statement first.
   */
  test('keeps the preset layers ahead of a kept import behind an unused component', async () => {
    const { css } = await buildFiles({
      'style.css': KEPT_ENTRY
    }, minify, {
      others: {
        // This package's own, which the project would read otherwise, has no side effects.
        '../package.json': '{}',
        'component.ts': 'import "./component.css"\nexport const used = 1\nexport default "component"\n',
        'component.css': '.component { color: red; }'
      },
      mainTS: 'import { used } from "./component"\nimport "./style.css"\nconsole.log(used)\n',
      plugins: [{
        name: 'scope-component-css',
        enforce: 'pre',
        transform(code, id) {
          if (!id.endsWith('/component.css')) return
          return { code, map: null, meta: { vite: { cssScopeTo: [id.replace(/css$/, 'ts'), 'default'] } } }
        }
      }]
    })

    expect(css).not.toContain('.component')
    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
  })

  /**
   * Guards the same for an entry in a lazily loaded chunk, whose asset has nothing to do with the
   * rules the main asset starts with.
   * Reverse check: starting every stylesheet with a boundary in `scopeLayers` reds the minified run
   * of this test and of the others that expect the entry's statement first.
   */
  test('keeps the preset layers ahead of a kept import in a lazily loaded asset', async () => {
    const { css } = await buildFiles({
      'main.css': '.main { color: red; }',
      'style.css': KEPT_ENTRY
    }, minify, {
      others: { 'lazy.ts': 'import "./style.css"\nconsole.log("lazy")\n' },
      mainTS: 'import "./main.css"\nimport("./lazy")\n'
    })

    expect(css).toMatch(/\.main\s*\{/)
    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
  })

  /**
   * Guards the same behind a stylesheet Vite ships as a file of its own, `./u.css?url`, whose
   * module is part of the chunk but not of the asset (review of #352, F13).
   * Reverse check: starting every stylesheet with a boundary in `scopeLayers` reds the minified run
   * of this test and of the others that expect the entry's statement first.
   */
  test('keeps the preset layers ahead of a kept import behind a stylesheet imported by URL', async () => {
    const { css } = await buildFiles({ 'style.css': KEPT_ENTRY }, minify, {
      others: { 'u.css': '.u { color: red; }' },
      mainTS: 'import u from "./u.css?url"\nimport "./style.css"\nconsole.log(u)\n'
    })

    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
  })

  /**
   * Guards the same when an entry without a kept import comes first: its placeholder hid the layer
   * statement of the next entry, so the import's layer lost to the preset (review of #352, F15).
   * Reverse check: not skipping placeholders in `restoreLayerStatementsBeforeImports` reds only
   * this test, in both builds.
   */
  test('keeps the preset layers ahead of a kept import of a later entry', async () => {
    const { css } = await buildFiles({ 'style.css': ENTRY, 'second.css': KEPT_ENTRY }, minify)

    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
    expect(css.match(/geometricprecision/g)).toHaveLength(1)
  })

  /**
   * Guards the same behind a file that declares the entry's own first layers: the minifier joins
   * both statements in one, and the order must not depend on that.
   * Reverse check: comparing only the first of several statements in `readLayerStatements` reds
   * the unminified run of this test.
   */
  test('keeps the preset layers ahead of a kept import behind a statement with the entry\'s first layer', async () => {
    const { css } = await buildFiles({
      'order.css': '@layer reset;',
      'style.css': `@layer reset;\n${KEPT_ENTRY}`
    }, minify)

    expect(cssLayerOrder(css)).toEqual(['reset', ...PRESET_LAYERS, 'b'])
  })

  /**
   * Guards long-lived caches: Vite names the asset before the generated CSS and the kept layer
   * order are put in, so a file ahead of the entry that changes the result has to change the name,
   * even when the minifier drops its only rule (review of #352, F14).
   * Reverse check: leaving out the boundary behind the last rule with a block in `scopeLayers` reds
   * the minified run of this test and of the one on files ahead of the entry, and nothing else.
   */
  test('gives assets with different contents different names', async () => {
    const rest = { 'style.css': KEPT_ENTRY, 'app.css': '.v { color: blue; }' }
    const behind = await buildFiles({ 'vendor.css': '.v { color: red; }', ...rest }, minify)
    const first = await buildFiles(rest, minify)

    expect(cssLayerOrder(behind.css)).toEqual(['b', ...PRESET_LAYERS])
    expect(cssLayerOrder(first.css)).toEqual([...PRESET_LAYERS, 'b'])
    expect(behind.cssFiles).not.toEqual(first.cssFiles)
  })

  /**
   * Guards projects whose PostCSS plugins rename classes: the placeholder must hold none, or it is
   * no longer found and the build ships no StetCSS CSS (review of #352, F12).
   * Reverse check: with the entry key as a class of the placeholder and a pattern that accepts it,
   * as before the fix, both runs of this test are red.
   */
  test('ships the generated CSS when a PostCSS plugin prefixes classes', async () => {
    const { css, warnings } = await buildFiles({ 'style.css': ENTRY, 'app.css': '.btn { color: red; }' }, minify, {
      plugins: [{
        name: 'prefix-classes',
        config: () => ({
          css: {
            postcss: {
              plugins: [{
                postcssPlugin: 'prefix-classes',
                Once(root) {
                  root.walkRules((rule) => {
                    rule.selector = rule.selector.replace(/\.(?=[a-z])/g, '.app-')
                  })
                }
              }]
            }
          }
        })
      }]
    })

    expect(css).toContain('.app-btn')
    expect(css).toContain('.fg\\:blue')
    expect(warnings.filter((warning) => warning.includes('Could not splice'))).toEqual([])
  })

  /**
   * Guards projects whose PostCSS plugins add a layer block to every stylesheet: in the entry it
   * stands behind the placeholder, and the minifier moved it into the entry's own layer statement.
   * Reverse check: leaving the placeholder out of the rules that start a section in `scopeLayers`
   * reds only the minified run of this test.
   */
  test('keeps a block a PostCSS plugin adds to the entry behind the generated CSS', async () => {
    const { css } = await buildFiles({ 'style.css': KEPT_ENTRY }, minify, {
      plugins: [{
        name: 'append-block',
        config: () => ({
          css: {
            postcss: {
              plugins: [{
                postcssPlugin: 'append-block',
                OnceExit(root) {
                  root.append('@layer base { .added { color: red; } }')
                }
              }]
            }
          }
        })
      }]
    })

    expectInOrder(cssLayerContent(css, 'base'), ['geometricprecision', '.added'])
    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
  })

  /**
   * Guards the layer rules behind CSS the scanner could misread: an unquoted URL with the start of
   * a comment (review of #352, F18), and a comment with a quote or a brace (F19). Reading on in the
   * wrong place leaves the rest of the file unscoped, which is the ticket's fault again. An escaped
   * quote starts no string (review 7, F27) and ends none (F28).
   * Reverse check: not skipping unquoted URLs, comments, the character behind an escape, or that in
   * a string, in `skipOpaque` reds only the tests of that kind.
   */
  test.each([
    ['an unquoted URL with /*', (at: number) => `.x${at} { background: url(https://example.com/*.png?1); }\n@layer base { .v${at} { --at-v${at}: ${at}; } }`],
    ['an unquoted URL with an escaped parenthesis', (at: number) => `.x${at} { background: URL( a\\)/*.png ); }\n@layer base { .v${at} { --at-v${at}: ${at}; } }`],
    ['a comment with an apostrophe', (at: number) => `@layer base { /* don't */ .v${at} { --at-v${at}: ${at}; } }`],
    ['a comment with a brace', (at: number) => `@layer base { /* } { { */ .v${at} { --at-v${at}: ${at}; } }`],
    ['an escaped quote in a selector', (at: number) => `.x${at}\\'t { color: red; }\n@layer base { .v${at} { --at-v${at}: ${at}; } }`],
    ['an escaped quote in a string', (at: number) => `.x${at}::before { content: "\\""; }\n@layer base { .v${at} { --at-v${at}: ${at}; } }`]
  ])('keeps blocks in order behind %s', async (_name, source) => {
    const plugins: Plugin[] = [{
      // The URLs name no files.
      name: 'keep-urls',
      enforce: 'pre',
      resolveId: (id) => id.includes('*.png') ? { id, external: true } : undefined
    }]
    const around = await buildFiles({ 'vendor.css': source(1), 'style.css': ENTRY, 'app.css': source(3) }, minify, { plugins })
    expectInOrder(cssLayerContent(around.css, 'base'), ['--at-v1', 'geometricprecision', '--at-v3'])

    const behind = await buildFiles({
      'style.css': ENTRY,
      'a.css': source(1),
      'b.css': '@media screen { @layer base { .v2 { --at-v2: 2; } } }',
      'c.css': source(3)
    }, minify, { plugins })
    expectInOrder(behind.css, ['--at-v1', '--at-v2', '--at-v3'])
  })

  /**
   * Guards the style blocks of one component, which are modules of one path that differ in the
   * query: each needs layer names of its own (review of #352, F20).
   * Reverse check: leaving the layer names as written in `scopeLayers` reds the minified run, as in
   * the first test.
   */
  test('keeps the style blocks of one component in order', async () => {
    const blocks = ['@layer base { .v1 { color: red; } }', ENTRY, '@layer base { .v3 { color: red; } }']
    const { css } = await buildFiles({}, minify, {
      others: { 'app.component': '' },
      mainTS: blocks.map((_, index) => `import "./app.component?style&index=${index}&lang.css"\n`).join(''),
      plugins: [{
        name: 'component-styles',
        enforce: 'pre',
        load(id) {
          const index = /app\.component\?style&index=(\d)/.exec(id)?.[1]
          if (index) return blocks[Number(index)]
        }
      }]
    })

    expectInOrder(cssLayerContent(css, 'base'), ['.v1', 'geometricprecision', '.v3'])
  })

  /**
   * Guards stylesheets of one content that are no files, so nothing else tells their keys apart: with
   * one key for both, the later one's block would join the first's, past the file between them.
   * Reverse check: leaving the number out of `createFileKey` reds only the minified run of this test.
   */
  test('keeps virtual stylesheets of one content in order around another', async () => {
    const sources: Record<string, string> = {
      'virtual:a.css': '@layer base { .t { --at-t: 1; } .a { color: red; } }',
      'virtual:b.css': '@layer base { .t { --at-t: 2; } }',
      'virtual:c.css': '@layer base { .t { --at-t: 1; } .a { color: red; } }'
    }
    const { css } = await buildFiles({}, minify, {
      others: { 'style.css': ENTRY },
      mainTS: ['./style.css', ...Object.keys(sources)].map((id) => `import "${id}"\n`).join(''),
      plugins: [{
        name: 'virtual-styles',
        enforce: 'pre',
        resolveId: (id) => id in sources ? id : undefined,
        load: (id) => sources[id]
      }]
    })

    expect(readMarks(css, 'base').at(-1)).toBe(1)
    expect(readMarks(css, 'base')).toContain(2)
  })

  /**
   * Guards CSS that another plugin adds to a stylesheet, wherever the project lists that plugin:
   * its layer blocks need the names of the stylesheet's own ones, or they join those of another
   * file (review of #352, F23).
   * Reverse check: leaving `LayerScopePlugin` where the project lists it reds only the minified run
   * with the plugin listed after `stetCSS()`, and the one of the test below.
   */
  test.each(['before', 'after'])('keeps layer blocks that a plugin listed %s StetCSS adds in order', async (place) => {
    const late: Plugin = {
      name: 'late-css',
      transform(code, id) {
        const color = /\/([ab])\.css$/.exec(id)?.[1]
        if (color) return { code: `${code}\n@layer base { .t { --at-t: ${color === 'a' ? 2 : 4}; } }`, map: null }
      }
    }
    const { css } = await buildFiles({
      'style.css': ENTRY,
      'a.css': '@layer base { .t { --at-t: 1; } }',
      'b.css': '@layer base { .t { --at-t: 3; } }'
    }, minify, place === 'before' ? { before: [late] } : { plugins: [late] })

    expect(readMarks(css, 'base').at(-1)).toBe(4)
  })

  /**
   * Guards against shipping the rule that keeps layers apart, when a plugin such as Vue's extends
   * every selector of a stylesheet (review of #352, F24). `buildFiles` checks for what is left.
   * Reverse check: as in the test above.
   */
  test.each(['before', 'after'])('leaves no rule of its own behind with a plugin listed %s StetCSS that scopes selectors', async (place) => {
    const scoped: Plugin = {
      name: 'scoped-styles',
      transform(code, id) {
        if (id.endsWith('/scoped.css')) return { code: code.replace(/([#.][\w-]+)(?=\s*\{)/g, '$1[data-v-1]'), map: null }
      }
    }
    const { css } = await buildFiles({
      'style.css': ENTRY,
      'scoped.css': '.x { color: red; }'
    }, minify, place === 'before' ? { before: [scoped] } : { plugins: [scoped] })

    expect(css).toMatch(/\.x\[data-v-1\]\s*\{/)
    expect(css).not.toContain('--at')
  })

  /**
   * Guards builds against failing on `@namespace`, which CSS only allows ahead of other rules: a
   * layer block added before it stopped the build, in the main asset and in a lazily loaded one
   * (review of #352, F11).
   * Reverse check: starting every stylesheet with a boundary in `scopeLayers` fails the minified
   * build of this test.
   */
  test('builds a stylesheet that starts with a namespace', async () => {
    const files = {
      'order.css': '@layer reset;',
      'svg.css': '@namespace svg url(http://www.w3.org/2000/svg);\n@layer base { svg|a { fill: red; } }',
      'style.css': ENTRY
    }
    const eager = await buildFiles(files, minify)
    expect(eager.css).toMatch(/^@layer reset;\s*@namespace svg /)
    expectInOrder(cssLayerContent(eager.css, 'base'), ['svg|a', 'geometricprecision'])

    const lazy = await buildFiles(files, minify, {
      others: { 'lazy.ts': 'import "./svg.css"\nconsole.log("lazy")\n' },
      mainTS: 'import "./style.css"\nimport("./lazy")\n'
    })
    expect(lazy.css).toMatch(/(?:^|\n)@namespace svg /)
    expect(lazy.css).toContain('svg|a')
  })

  /**
   * Guards one file's layer rules around a condition, which the minifier reordered as well.
   * Reverse check: leaving out the boundary behind a rule with layers inside in `scopeLayers` reds
   * only the minified run of this test.
   */
  test('keeps the blocks of one file in order around a condition', async () => {
    const { css } = await buildFiles({
      'style.css': ENTRY,
      'app.css': [
        '@layer own { .t { --at-t1: 1; } }',
        '@media screen { @layer own { .t { --at-t2: 2; } } }',
        '@layer own { .t { --at-t3: 3; } }'
      ].join('\n')
    }, minify)

    expectInOrder(css, ['--at-t1', '--at-t2', '--at-t3'])
  })

  /**
   * Guards layer names that need escapes, which the build's own names must leave as they were.
   * Reverse check: reading names up to the next comma, or adding the scope to comments, in
   * `scopeLayers` reds only the minified run of this test.
   */
  test('keeps escaped layer names', async () => {
    const { css } = await buildFiles({
      'order.css': '@layer a\\,b, b /* , c */;',
      'style.css': ENTRY,
      'app.css': '@layer b { .b { color: red; } }\n@layer a\\,b { .ab { color: red; } }'
    }, minify)

    expect(css).toMatch(/^@layer a\\,b,\s*b\s*(?:\/\* , c \*\/)?;/)
    expect(cssLayerContent(css, 'b')).toContain('.b')
    expect(cssLayerContent(css, 'a\\,b')).toContain('.ab')
  })

  /**
   * Guards generated CSS against being lost or doubled where the entry nests one layer in another
   * and the files around it write to the outer one (review of #352, F1).
   * Reverse check: leaving the layer names as written in `scopeLayers` reds the minified run, as in
   * the first test.
   */
  test('ships nested layers of the entry once', async () => {
    const base = await buildFiles({
      'vendor.css': '@layer base { .v { color: red; } }',
      'style.css': `${ENTRY}@layer base { @layer x { .q { color: red; } } }`
    }, minify)
    expectInOrder(cssLayerContent(base.css, 'base'), ['.v', 'geometricprecision', '.q'])

    const outer = await buildFiles({
      'vendor.css': '@layer outer { .o1 { color: red; } }',
      'style.css': `${ENTRY}@layer outer { .own { color: red; } @layer inner { .n2 { color: red; } } }`,
      'app.css': '@layer outer { .o3 { color: red; } }'
    }, minify)
    expectInOrder(cssLayerContent(outer.css, 'outer'), ['.o1', '.own', '.n2', '.o3'])
  })

  /**
   * Guards the generated CSS against moving ahead of an earlier block the minifier cannot join, one
   * inside `@media`: that block then won over the preset and the entry (review of #352, F2).
   * Reverse check: putting the generated CSS at the start of the asset reds this test and the
   * others with rules ahead of the entry.
   */
  test('keeps the generated CSS behind a conditional block ahead of the entry', async () => {
    const base = await buildFiles({
      'vendor.css': '@layer base { .v { color: red; } }\n@media screen { @layer base { body { line-height: 9; } } }',
      'style.css': ENTRY
    }, minify)
    const lineHeights = [...base.css.matchAll(/body\s*\{[^}]*?line-height:\s*([\d.]+)/g)].map((match) => match[1])
    expect(lineHeights).toEqual(['9', '1.2'])

    const own = await buildFiles({
      'vendor.css': '@layer own { .v { color: red; } }\n@media screen { @layer own { .t { --at-t1: 1; } } }',
      'style.css': `${ENTRY}@layer own { .t { --at-t2: 2; } }`
    }, minify)
    expectInOrder(own.css, ['--at-t1', '--at-t2'])
  })

  /**
   * Guards the project's layer order against an entry on disk that the build never imports: a layer
   * only that entry writes to must not be declared for the project (review of #352, F3).
   * Reverse check: extracting from every entry on disk in `extractCSSResult` reds only this test
   * and the one on leading layers in `style-entry-vite-build.test.ts`.
   */
  test('ignores the layers of an entry the build never imports', async () => {
    const { css } = await buildFiles({
      'style.css': ENTRY,
      'a.css': '@layer alpha { .p { color: red; } }',
      'b.css': '@layer zed { .p { color: green; } }'
    }, minify, { others: { 'admin.css': `${ENTRY}@layer zed { .admin { color: red; } }` } })

    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'alpha', 'zed'])
  })

  /**
   * Guards projects whose PostCSS plugins flatten cascade layers, as
   * `@csstools/postcss-cascade-layers` does by unwrapping blocks and adding `:not(#\#)`: the
   * placeholder must reach the asset untouched, and the names of the project's layers must reach
   * the plugin as written (review of #352, F4).
   * Reverse check: giving `LayerScopePlugin` `enforce: 'pre'` reds only this test.
   */
  test('ships the generated CSS when a PostCSS plugin flattens layers', async () => {
    const seen: string[] = []
    const { css, warnings } = await buildFiles({
      'style.css': ENTRY,
      'app.css': '@layer base { main { color: red; } }'
    }, minify, {
      plugins: [{
        name: 'flatten-layers',
        config: () => ({
          css: {
            postcss: {
              plugins: [{
                postcssPlugin: 'flatten-layers',
                OnceExit(root) {
                  root.walkAtRules('layer', (layer) => {
                    seen.push(layer.params)
                    if (!layer.nodes) return
                    layer.walkRules((rule) => {
                      rule.selector += ':not(#\\#)'
                    })
                    layer.replaceWith(layer.nodes)
                  })
                }
              }]
            }
          }
        })
      }]
    })

    expect(seen).toEqual(['base'])
    expect(css).toContain('.fg\\:blue')
    expect(css).toContain('geometricprecision')
    expect(css).toMatch(/main:not\(#\\#\)/)
    expect(warnings.filter((warning) => warning.includes('Could not splice'))).toEqual([])
  })

  /**
   * Guards the layer order of an entry imported first, with a later `base` block (review F5).
   * Reverse check: dropping the `@layer` statements of the spliced CSS reds this test and the
   * others whose order the preset's statements decide.
   */
  test('keeps the preset layer order when the entry comes first', async () => {
    const { css } = await buildFiles({
      'style.css': ENTRY,
      'app.css': '@layer base { main { color: red; } }'
    }, minify)

    expect(cssLayerOrder(css)).toEqual(PRESET_LAYERS)
  })

  /**
   * Guards the condition around a layer block of the entry when a later file has a block too
   * (review F6).
   * Reverse check: unwrapping `@media print` in the spliced CSS reds only this test.
   */
  test('keeps a conditional layer block of the entry in its condition', async () => {
    const { css } = await buildFiles({
      'style.css': `${ENTRY}@layer own { .o { color: red; } }\n@media print { @layer own { .p { color: red; } } }`,
      'app.css': '@layer own { .a { color: red; } }'
    }, minify)

    const print = [...readStatements(css)].filter((statement) => statement.name === 'media' && statement.prelude === 'print')
    expect(print).toHaveLength(1)
    expect(print[0].body).toMatch(/\.p\s*\{/)
    expect(css.match(/\.p\s*\{/g)).toHaveLength(1)
    expectInOrder(css, ['.o', '.a'])
  })

  /**
   * Guards a layer that only an entry discovery cannot find writes to: it lies outside the project
   * root and registers late, behind a chain of modules (review F7).
   * Reverse check: leaving the layer names as written in `scopeLayers` reds the minified run, as in
   * the first test.
   */
  test('orders the layer of an entry outside the project that registers late', async () => {
    const outside = mkdtempSync(join(tmpdir(), 'stet-css-vite-outside-'))
    try {
      const second = join(outside, 'second.css')
      writeFileSync(second, `${ENTRY}@layer late { .l2 { --at-l2: 2; } }`)
      const length = 30
      const chain = Object.fromEntries(Array.from({ length }, (_, index) => [
        `chain${index}.ts`,
        `import ${JSON.stringify(index === length - 1 ? second : `./chain${index + 1}`)}\n`
      ]))
      const { css } = await buildFiles({
        'vendor.css': '@layer late { .l1 { --at-l1: 1; } }',
        'style.css': ENTRY,
        'app.css': '@layer late { .l3 { --at-l3: 3; } }'
      }, minify, {
        others: chain,
        mainTS: 'import "./vendor.css"\nimport "./style.css"\nimport "./chain0"\nimport "./app.css"\n'
      })

      expect(readMarks(css, 'late')).toEqual([1, 2, 3])
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })

  /**
   * Guards the order a statement declares for nested layers around the entry (review F8).
   * Reverse check: dropping top-level layer blocks that hold no rule in `restoreLayerNames` reds
   * only this test.
   */
  test('keeps the order declared for nested layers', async () => {
    const order = '@layer outer { @layer b, a; }'
    const { css } = await buildFiles({
      'vendor.css': order,
      'style.css': `${ENTRY}@layer outer { @layer a { .qa { color: red; } } @layer b { .qb { color: red; } } }`,
      'app.css': order
    }, minify)

    const outer = cssLayerContent(css, 'outer')
    expect(cssLayerOrder(outer)).toEqual(['b', 'a'])
    expectInOrder(outer, ['.qa', '.qb'])
  })
})

/**
 * Guards file names against the checkout's place: a CI runner that builds the same project deeper
 * in its file system must name the assets alike. Virtual stylesheets with an ID like `/__x.css` lie
 * outside the project, and a path from there would count its depth (review of #352, F17). The
 * second one is an entry, which the build digest covers too, and the third has the ID of a file in
 * the project that does not exist, as compilers of CSS in scripts give.
 * Reverse check: always taking a relative path in `getProjectPath`, which the digest reads for the
 * virtual entry, reds this test, besides rows of the path table (`tests/utils/project-dir.test.ts`).
 */
test('names assets with virtual stylesheets alike at any depth', async () => {
  const top = mkdtempSync(join(tmpdir(), 'stet-css-vite-depth-'))
  try {
    const builds: { fileName: string, source: string }[] = []
    for (const root of [join(top, 'app'), join(top, 'a/b/c/app')]) {
      const sources: Record<string, string> = {
        '/__x.css': '@layer base { .x { color: red; } }',
        '/__entry.css': `${ENTRY}@layer base { .entry { color: red; } }`,
        [join(root, 'button.js.css')]: '@layer base { .button { color: red; } }'
      }
      mkdirSync(root, { recursive: true })
      writeFileSync(join(root, 'main.js'), Object.keys(sources).map((id) => `import "${id}"\n`).join(''))
      const { output } = await build({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [stetCSS(), {
          name: 'virtual-styles',
          enforce: 'pre',
          resolveId: (id) => id in sources ? id : undefined,
          load: (id) => sources[id]
        }],
        build: { write: false, rollupOptions: { input: join(root, 'main.js') } }
      }) as Rollup.RollupOutput
      builds.push(...output.flatMap((file) => file.type === 'asset' && file.fileName.endsWith('.css')
        ? [{ fileName: file.fileName, source: String(file.source) }]
        : []))
    }

    expect(builds).toHaveLength(2)
    expect(builds[0].source).toContain('geometricprecision')
    expect(builds[1]).toEqual(builds[0])
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})

/**
 * Guards the same for a project reached through a symlink, as deploy tools with a `current` link
 * do: Vite resolves the files it finds, so a virtual stylesheet can have the ID of a real path or
 * of one through the link (review of #352, F21). Each build has a file, virtual stylesheets in the
 * project, in a directory it links to and in a sibling package, a virtual entry and an ID outside
 * the project.
 * The links are junctions on Windows, which need no privilege there.
 * Reverse check: comparing the directories of an entry with the project as written in
 * `getProjectPath` reds only this test, besides rows of the path table; hashing the ID in
 * `createFileKey` reds the tests about names around it too.
 */
test('names assets of a project behind a symlink like those of the project itself', async () => {
  // The name of the directory itself may go through a symlink too, as on macOS.
  const top = mkdtempSync(join(tmpdir(), 'stet-css-vite-symlink-'))
  try {
    const builds: { from: string, fileName: string, source: string }[] = []
    for (const depth of ['', 'a/b/c']) {
      const repo = join(top, depth, 'repo')
      const repoLink = join(top, depth, 'repo-link')
      const appLink = join(top, depth, 'app-link')
      mkdirSync(join(repo, 'app'), { recursive: true })
      mkdirSync(join(repo, 'shared'))
      writeFileSync(join(repo, 'app/file.css'), '@layer base { .file { color: red; } }')
      mkdirSync(join(top, 'outside'), { recursive: true })
      symlinkSync(join(top, 'outside'), join(repo, 'app/linked'), 'junction')
      symlinkSync(repo, repoLink, 'junction')
      symlinkSync(join(repo, 'app'), appLink, 'junction')

      const realRepo = realpathSync.native(repo)
      for (const [root, app, shared] of [
        [join(repo, 'app'), join(realRepo, 'app'), join(realRepo, 'shared')],
        [join(repo, 'app'), join(repo, 'app'), join(repo, 'shared')],
        [join(repoLink, 'app'), join(realRepo, 'app'), join(realRepo, 'shared')],
        [join(repoLink, 'app'), join(repoLink, 'app'), join(repoLink, 'shared')],
        [appLink, join(realRepo, 'app'), join(realRepo, 'shared')],
        [appLink, appLink, join(repo, 'shared')]
      ]) {
        const sources: Record<string, string> = {
          [join(app, 'entry.js.css')]: `${ENTRY}@layer base { .entry { color: red; } }`,
          [join(app, 'button.js.css')]: '@layer base { .button { color: red; } }',
          [join(app, 'linked/icon.js.css')]: '@layer base { .icon { color: red; } }',
          [join(shared, 'card.js.css')]: '@layer base { .card { color: red; } }',
          '/__x.css': '@layer base { .x { color: red; } }'
        }
        const { output } = await build({
          root,
          configFile: false,
          logLevel: 'silent',
          plugins: [stetCSS(), {
            name: 'virtual-styles',
            enforce: 'pre',
            resolveId: (id) => id in sources || id === 'virtual-main' ? id : undefined,
            load: (id) => id === 'virtual-main'
              ? [join(app, 'file.css'), ...Object.keys(sources)].map((file) => `import ${JSON.stringify(file)}\n`).join('')
              : sources[id]
          }],
          build: { write: false, rollupOptions: { input: 'virtual-main' } }
        }) as Rollup.RollupOutput
        for (const file of output) {
          if (file.type === 'asset' && file.fileName.endsWith('.css')) {
            builds.push({ from: `${root} with ${app}`, fileName: file.fileName, source: String(file.source) })
          }
        }
      }
    }

    expect(builds).toHaveLength(12)
    expectInOrder(builds[0].source, ['.file', 'geometricprecision', '.entry', '.button', '.icon', '.card', '.x'])
    expect(builds).toEqual(builds.map(({ from }) => ({ ...builds[0], from })))
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})

/**
 * Guards the same for a directory of the repository that is a link out of it, in a project that
 * keeps symlinks unresolved: the IDs then lie in the checkout, and where the link leads is no part
 * of their names (review of #352, F22). One stylesheet is a file, the other a virtual one.
 * Reverse check: hashing the ID in `createFileKey` as well reds this test, with the others about
 * names.
 */
test('names assets of a project with a directory linked out of the checkout alike at any depth', async () => {
  const top = mkdtempSync(join(tmpdir(), 'stet-css-vite-linked-out-'))
  try {
    const outside = join(top, 'outside')
    mkdirSync(outside)
    writeFileSync(join(outside, 'button.js'), 'import "./button.js.css"\nimport "./file.css"\n')
    writeFileSync(join(outside, 'file.css'), '@layer base { .file { color: red; } }')
    const builds: { fileName: string, source: string }[] = []
    for (const repo of [join(top, 'repo'), join(top, 'a/b/repo')]) {
      const root = join(repo, 'app')
      mkdirSync(root, { recursive: true })
      symlinkSync(outside, join(repo, 'shared'), 'junction')
      writeFileSync(join(root, 'style.css'), ENTRY)
      writeFileSync(join(root, 'main.js'), 'import "./style.css"\nimport "../shared/button.js"\n')
      const { output } = await build({
        root,
        configFile: false,
        logLevel: 'silent',
        resolve: { preserveSymlinks: true },
        plugins: [stetCSS(), {
          name: 'virtual-styles',
          enforce: 'pre',
          resolveId: (id, importer) => id === './button.js.css' ? `${importer}.css` : undefined,
          load: (id) => id.endsWith('button.js.css') ? '@layer base { .button { color: red; } }' : undefined
        }],
        build: { write: false, rollupOptions: { input: join(root, 'main.js') } }
      }) as Rollup.RollupOutput
      builds.push(...output.flatMap((file) => file.type === 'asset' && file.fileName.endsWith('.css')
        ? [{ fileName: file.fileName, source: String(file.source) }]
        : []))
    }

    expect(builds).toHaveLength(2)
    expectInOrder(builds[0].source, ['geometricprecision', '.button', '.file'])
    expect(builds[1]).toEqual(builds[0])
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})

/**
 * Guards the names of assets against what a build knows of a stylesheet besides its CSS: an ID can
 * hold the path of the checkout in any form a plugin likes, in Nuxt's case URL-encoded, and so can a
 * comment, which the minifier drops (review of #352, F25); a checkout on Windows can have line ends
 * of its own. Two images of one name are there for the IDs Vite writes until it knows their URLs,
 * which follow the order it reads them in.
 * Reverse check: hashing the ID in `createFileKey` as well, or keeping Vite's IDs, reds this test in
 * several cases; keeping comments, or line ends, reds only the case of that name.
 */
test.each<[string, (root: string) => string, ((root: string) => string)?]>([
  ['its path behind a prefix', (root) => `virtual:styles:${root}/button.css`],
  ['its path behind the mark of virtual modules', (root) => `\0styles:${root}/button.css`],
  ['its path in the query', (root) => `/button.css?from=${root}/button.js`],
  ['its path URL-encoded', (root) => `virtual:nuxt:${encodeURIComponent(join(root, 'button.css'))}`],
  ['its path in a comment', () => '/button.css', (root) => `/* from ${root}/button.js */`],
  ['line ends of its own', () => '/button.css', (root) => root.endsWith('other') ? '\r\n' : '\n']
])('names assets alike in every checkout with %s', async (_name, getID, getStart) => {
  const top = mkdtempSync(join(tmpdir(), 'stet-css-vite-checkout-'))
  try {
    const builds: { fileName: string, source: string }[] = []
    for (const root of [join(top, 'app'), join(top, 'other'), join(top, 'a/b/app')]) {
      const id = getID(root)
      mkdirSync(join(root, 'icons'), { recursive: true })
      for (const name of ['icon.svg', 'icons/icon.svg']) writeFileSync(join(root, name), `<svg><!--${name.repeat(1000)}--></svg>`)
      writeFileSync(join(root, 'image.css'), '@layer base { .image { background: url("./icon.svg"); } .more { background: url("./icons/icon.svg"); } }')
      writeFileSync(join(root, 'style.css'), ENTRY)
      writeFileSync(join(root, 'main.js'), 'import "./style.css"\nimport "./image.css"\nimport "button"\n')
      const { output } = await build({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [stetCSS(), {
          name: 'virtual-styles',
          enforce: 'pre',
          resolveId: (source) => source === 'button' ? id : undefined,
          load: (source) => source === id ? `${getStart?.(root) ?? ''}@layer base { .button { color: red; } }` : undefined
        }],
        build: { write: false, rollupOptions: { input: join(root, 'main.js') } }
      }) as Rollup.RollupOutput
      builds.push(...output.flatMap((file) => file.type === 'asset' && file.fileName.endsWith('.css')
        ? [{ fileName: file.fileName, source: String(file.source) }]
        : []))
    }

    expect(builds).toHaveLength(3)
    expectInOrder(builds[0].source, ['geometricprecision', '.image', '.button'])
    expect(builds).toEqual(builds.map(() => builds[0]))
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})

/**
 * Guards names against the order a build transforms stylesheets in, which changes from run to run:
 * two that look alike to the file key are told apart by a number in that order, so what else tells
 * them apart has to be in the key (review of #352, F29). Each project is built with either page
 * first. The virtual stylesheets have nothing but their text.
 * Reverse check: leaving the file out of `createFileKey` reds only the first three cases, leaving
 * out the name of one outside the project only the third, dropping all whitespace only the last.
 */
test.each<[string, Record<string, string>]>([
  ['that reference different images', {
    'home/home.css': '@layer components { .hero { background: url("./home.svg"); } }',
    'about/about.css': '@layer components { .hero { background: url("./about.svg"); } }'
  }],
  ['of one content in two directories', {
    'home/page.css': '@layer components { .hero { color: red; } }',
    'about/page.css': '@layer components { .hero { color: red; } }'
  }],
  ['of one content outside the project', {
    '../home.css': '@layer components { .hero { color: red; } }',
    '../about.css': '@layer components { .hero { color: red; } }'
  }],
  ['that differ in a space, and are no files', {
    'virtual:home.css': '@layer components { .a .b { color: red; } }',
    'virtual:about.css': '@layer components { .a.b { color: red; } }'
  }]
])('names assets alike in either transform order of stylesheets %s', async (_name, pages) => {
  const top = realpathSync.native(mkdtempSync(join(tmpdir(), 'stet-css-vite-order-')))
  const root = join(top, 'app')
  try {
    const ids = Object.keys(pages).map((file) => file.startsWith('virtual:') ? file : join(root, file))
    for (const page of ['home', 'about']) {
      mkdirSync(join(root, page), { recursive: true })
      writeFileSync(join(root, page, `${page}.svg`), `<svg><!--${page.repeat(2000)}--></svg>`)
    }
    for (const [index, [file, source]] of Object.entries(pages).entries()) {
      if (ids[index] !== file) writeFileSync(join(root, file), source)
      writeFileSync(join(root, `page${index}.js`), `import ${JSON.stringify(ids[index])}\nconsole.log(${index})\n`)
    }
    writeFileSync(join(root, 'style.css'), ENTRY)
    writeFileSync(join(root, 'main.js'), 'import "./style.css"\nimport("./page0.js")\nimport("./page1.js")\n')

    const builds: Record<string, string>[] = []
    for (const [first, second] of [ids, [...ids].reverse()]) {
      const order: string[] = []
      let transformed: () => void
      const firstTransformed = new Promise<void>((resolve) => transformed = resolve)
      const { output } = await build({
        root,
        configFile: false,
        logLevel: 'silent',
        plugins: [stetCSS(), {
          // Runs behind Vite's own CSS plugins, and so behind every plugin that sees CSS.
          name: 'transform-order',
          enforce: 'post',
          resolveId: (id) => ids.includes(id) ? id : undefined,
          load: {
            order: 'pre',
            async handler(id) {
              if (id === second) await firstTransformed
              return pages[id]
            }
          },
          transform(_code, id) {
            if (ids.includes(id)) order.push(id)
            if (id === first) transformed()
          }
        }],
        build: { write: false, rollupOptions: { input: join(root, 'main.js') } }
      }) as Rollup.RollupOutput
      expect(order).toEqual([first, second])
      builds.push(Object.fromEntries(output.map((file) => [file.fileName, file.type === 'chunk' ? file.code : String(file.source)])))
    }

    expect(Object.keys(builds[0]).filter((file) => file.endsWith('.css'))).toHaveLength(3)
    expect(builds[1]).toEqual(builds[0])
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})

/**
 * Guards the names against where files outside the project lie, as the key of a file holds more than
 * its content: a sibling package and a directory linked out of the checkout, which do not move with
 * it alike, at two depths and through a link to the repository.
 * Reverse check: taking the relative path of a file outside the project in `createFileKey` reds only
 * this test and the one about directories linked out of the checkout; reading the path of a file
 * without resolving it reds only the run of this one that preserves symlinks.
 */
test.each([false, true])('names assets with files outside the project alike in every checkout (preserveSymlinks: %s)', async (preserveSymlinks) => {
  // A real path, so that only the link to the repository leads through a link.
  const top = realpathSync.native(mkdtempSync(join(tmpdir(), 'stet-css-vite-outside-')))
  try {
    const outside = join(top, 'outside')
    mkdirSync(outside)
    writeFileSync(join(outside, 'out.css'), '@layer base { .out { color: red; } }')
    const builds: { root: string, fileName: string, source: string }[] = []
    for (const place of [top, join(top, 'a/b/c')]) {
      const repo = join(place, 'repo')
      mkdirSync(join(repo, 'apps/web/src'), { recursive: true })
      mkdirSync(join(repo, 'packages/ui'), { recursive: true })
      symlinkSync(outside, join(repo, 'shared'), 'junction')
      symlinkSync(repo, join(place, 'repo-link'), 'junction')
      writeFileSync(join(repo, 'apps/web/style.css'), ENTRY)
      writeFileSync(join(repo, 'apps/web/src/in.css'), '@layer base { .in { color: red; } }')
      writeFileSync(join(repo, 'packages/ui/ui.css'), '@layer base { .ui { color: red; } }')
      writeFileSync(join(repo, 'apps/web/main.js'), ['./style.css', './src/in.css', '../../packages/ui/ui.css', '../../shared/out.css']
        .map((file) => `import "${file}"\n`).join(''))
      for (const root of [join(repo, 'apps/web'), join(place, 'repo-link/apps/web')]) {
        const { output } = await build({
          root,
          configFile: false,
          logLevel: 'silent',
          resolve: { preserveSymlinks },
          plugins: [stetCSS()],
          build: { write: false, rollupOptions: { input: join(root, 'main.js') } }
        }) as Rollup.RollupOutput
        for (const file of output) {
          if (file.type === 'asset' && file.fileName.endsWith('.css')) builds.push({ root, fileName: file.fileName, source: String(file.source) })
        }
      }
    }

    expect(builds).toHaveLength(4)
    expectInOrder(builds[0].source, ['geometricprecision', '.in', '.ui', '.out'])
    expect(builds).toEqual(builds.map(({ root }) => ({ ...builds[0], root })))
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})

/**
 * Guards `vite build --watch`: a rebuild must not order layers by what a stylesheet held before the
 * edit, a file ahead of the entry (review of #352, F16) or the entry itself.
 * Reverse check: collecting the host statements of every build, instead of each entry's last ones,
 * reds only the second case; the first keeps the state of an earlier design out.
 */
test.each<[string, Record<string, string>, Record<string, string>, string[]]>([
  ['a file ahead of the entry is emptied', { 'first.css': '.x { color: red; }', 'style.css': KEPT_ENTRY }, { 'first.css': '' }, [...PRESET_LAYERS, 'b']],
  ['the entry loses its kept import', {
    'first.css': `@layer ${PRESET_LAYERS.join(', ')};\n@import url("https://example.com/z.css") layer(z);`,
    'style.css': KEPT_ENTRY
  }, { 'style.css': ENTRY }, ['z', ...PRESET_LAYERS]]
])('orders layers like a fresh build once %s', async (_name, files, edit, order) => {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-vite-watch-'))
  const write = (sources: Record<string, string>) => {
    for (const [file, source] of Object.entries(sources)) writeFileSync(join(root, file), source)
  }
  try {
    write({ ...files, 'main.js': 'import "./first.css"\nimport "./style.css"\n' })
    const outDir = join(root, 'dist')
    const options = { root, configFile: false, logLevel: 'silent' } as const
    const bundle = { outDir, emptyOutDir: true, rollupOptions: { input: join(root, 'main.js') } }
    const readOrder = () => cssLayerOrder(readdirSync(join(outDir, 'assets'))
      .filter((file) => file.endsWith('.css'))
      .map((file) => readFileSync(join(outDir, 'assets', file), 'utf8')).join('\n'))
    const watcher = await build({ ...options, plugins: [stetCSS()], build: { ...bundle, watch: {} } }) as Rollup.RollupWatcher
    try {
      const nextBuild = () => new Promise<void>((resolve, reject) => {
        const listener = (event: Rollup.RollupWatcherEvent) => {
          if (event.code === 'ERROR') reject(event.error)
          if (event.code !== 'END') return
          watcher.off('event', listener)
          resolve()
        }
        watcher.on('event', listener)
      })
      await nextBuild()
      const rebuilt = nextBuild()
      write(edit)
      await rebuilt
      expect(readOrder()).toEqual(order)
    } finally {
      await watcher.close()
    }

    await build({ ...options, plugins: [stetCSS()], build: bundle })
    expect(readOrder()).toEqual(order)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

/**
 * Guards projects that build several environments with one plugin instance, where the options Vite
 * resolved last are another environment's (`cssMinify: false` for the server here), and projects
 * that name the minifier.
 * Reverse check: having `isMinifiedByLightningCSS` read `context.config` instead reds only this test.
 */
test.each([true, 'lightningcss'] as const)('keeps layer order with an environment of its own options (cssMinify: %s)', async (cssMinify) => {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-vite-environments-'))
  try {
    writeFileSync(join(root, 'vendor.css'), '@layer base { .vendor { color: red; } }')
    writeFileSync(join(root, 'style.css'), ENTRY)
    writeFileSync(join(root, 'app.css'), '@layer base { .app { color: red; } }')
    writeFileSync(join(root, 'main.js'), 'import "./vendor.css"\nimport "./style.css"\nimport "./app.css"\n')
    const input = join(root, 'main.js')
    const builder = await createBuilder({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [stetCSS()],
      environments: {
        client: { build: { cssMinify, write: false, rollupOptions: { input } } },
        ssr: { build: { cssMinify: false, write: false, rollupOptions: { input } } }
      }
    })
    const { output } = await builder.build(builder.environments.client) as Rollup.RollupOutput
    const css = output.map((file) => file.type === 'asset' && file.fileName.endsWith('.css') ? String(file.source) : '').join('')

    expectInOrder(cssLayerContent(css, 'base'), ['.vendor', 'geometricprecision', '.app'])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

/**
 * Guards frameworks that read the CSS assets in a `generateBundle` of their own, to inline them in
 * pages, before the last pass over the bundle: an asset without the placeholder must already have
 * the layer names as written.
 * Reverse check: leaving assets without the placeholder to the last pass in `LayerScopePlugin` reds
 * only this test.
 */
test('restores the layer names before other plugins read the bundle', async () => {
  const seen: string[] = []
  await buildFiles({}, true, {
    others: { 'style.css': ENTRY, 'app.css': '@layer project { .p { color: red; } }', 'lazy.ts': 'import "./app.css"\nconsole.log("lazy")\n' },
    mainTS: 'import "./style.css"\nimport("./lazy")\n',
    plugins: [{
      name: 'read-css',
      generateBundle(_options, bundle) {
        for (const file of Object.values(bundle)) {
          if (file.type === 'asset' && file.fileName.endsWith('.css')) seen.push(String(file.source))
        }
      }
    }]
  })

  expect(seen).toHaveLength(2)
  expect(seen.join('\n')).toMatch(/@layer project\s*\{/)
  expect(seen.join('\n')).not.toMatch(/stet-css-(?:file|boundary)/)
})

/**
 * Guards builds that put CSS outside a CSS asset the plugin splices: an IIFE build carries it in
 * its script and `cssCodeSplit: false` emits it last. Either would ship the build's own layer names.
 * Reverse check: skipping chunks in `LayerScopePlugin`'s `generateBundle` reds only the script case.
 */
test.each<[string, BuildOptions]>([
  ['a script', { rollupOptions: { output: { format: 'iife' } } }],
  ['a single CSS file', { cssCodeSplit: false }]
])('restores the layer names of CSS that goes into %s', async (_, options) => {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-vite-layer-names-'))
  try {
    writeFileSync(join(root, 'main.js'), 'import "./app.css"\n')
    writeFileSync(join(root, 'app.css'), '@layer project { .p { color: red; } }')
    const { output } = await build({
      root,
      logLevel: 'silent',
      plugins: [stetCSS()],
      build: { ...options, write: false, rollupOptions: { ...options.rollupOptions, input: join(root, 'main.js') } }
    }) as Rollup.RollupOutput
    const text = output.map((file) => file.type === 'chunk' ? file.code : String(file.source)).join('\n')

    expect(text).toMatch(/@layer project\s*\{/)
    expect(text).not.toMatch(/stet-css-(?:file|boundary)/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

/**
 * Guards the source map of a script that holds the CSS: undoing the layer names shifted all code
 * behind the CSS on its line, so an error there pointed to a wrong place or to none (review of #352,
 * F26). Terser puts everything on one line. A stylesheet without a layer gets a boundary too.
 * Reverse check: removing the names from a script, instead of blanking them out, reds only this
 * test.
 */
test.each([
  ['with', '@layer base { .x { color: red; } }'],
  ['without', '.x { color: red; }']
])('keeps the source map of a script that holds CSS %s a layer', async (_name, source) => {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-vite-source-map-'))
  try {
    const main = 'import "./app.css"\nexport function boom() { throw new Error("boom-marker") }\n'
    writeFileSync(join(root, 'main.js'), main)
    writeFileSync(join(root, 'app.css'), source)
    await build({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [stetCSS()],
      build: {
        sourcemap: true,
        minify: 'terser',
        cssCodeSplit: true,
        lib: { entry: join(root, 'main.js'), formats: ['iife'], name: 'Library', fileName: () => 'library.js' }
      }
    })
    const lines = readFileSync(join(root, 'dist/library.js'), 'utf8').split('\n')
    const map = new SourceMap(JSON.parse(readFileSync(join(root, 'dist/library.js.map'), 'utf8')))
    const line = lines.findIndex((text) => text.includes('boom-marker'))
    const origin = map.findEntry(line, lines[line].indexOf('"boom-marker"'))

    expect(lines[line]).toMatch(/\.x\s*\{\s*color:\s*red/)
    expect(lines[line]).not.toMatch(/stet-css-(?:file|boundary)/)
    expect(origin).toMatchObject({
      originalSource: expect.stringMatching(/main\.js$/),
      originalLine: 1,
      originalColumn: main.split('\n')[1].indexOf('"boom-marker"')
    })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
