import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, type BuildOptions, type Plugin, type Rollup } from 'vite'
import { describe, expect, test } from 'vitest'
import stetCSS from '../../src/core'
import { readStatements } from '../../src/utils/css-statements'
import { buildProject, cssLayerContent, cssLayerOrder } from '../plugin-test-helper'

interface BuildFilesOptions {
  /** Files on disk the page does not import directly, by their path from `src`. */
  others?: Record<string, string>
  /** Replaces the scripts that import `files` in order. */
  mainTS?: string
  plugins?: Plugin[]
}

/** Builds a page that imports `files` in order, minified as by default or not at all. */
async function buildFiles(files: Record<string, string>, minify: boolean, { others, mainTS, plugins = [] }: BuildFilesOptions = {}) {
  const { css, warnings } = await buildProject({
    appClass: 'fg:blue',
    plugins: [stetCSS(), ...plugins],
    prefix: 'stet-css-vite-minified-layers-',
    mainTS: mainTS ?? Object.keys(files).map((file) => `import "./${file}"\n`).join(''),
    build: minify ? {} : { minify: false },
    setup(root) {
      for (const [file, source] of Object.entries({ ...files, ...others })) writeFileSync(join(root, 'src', file), source)
    }
  })
  expect(css).not.toMatch(/stet-css-(?:slot|file|boundary)/)
  return { css, warnings: warnings.map((warning) => warning.message) }
}

const ENTRY = '@import "@stet-css/core";\n'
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
   * Reverse check: leaving the layer names as written (`scopeLayers` returning `css`) reds the minified
   * runs of this test, of the three below that have blocks of one layer before and after the entry
   * or behind a kept import, of the nested layer test and of the late entry test, and nothing else.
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
   * Reverse check: leaving the entry key out of the placeholder in `createStetSource` reds only the minified run of this test, besides the placeholder's own tests.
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

  /** Guards #183 together with #352: a kept import and a later block of a preset layer. */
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
   * Reverse check: leaving out the boundary `scopeLayers` starts a stylesheet with reds the minified
   * runs of these four tests and of the next one, and nothing else.
   */
  test.each<[string, Record<string, string>, string[]]>([
    ['a layer of the project behind a statement ahead of the entry', {
      'order.css': '@layer reset;',
      'style.css': ENTRY,
      'app.css': '@layer project;',
      'proj.css': '@layer project { body { line-height: 9; } }'
    }, ['reset', ...PRESET_LAYERS, 'project']],
    ['a layer of the project behind a kept import', {
      'style.css': `${ENTRY}@import url("https://example.com/b.css") layer(b);`,
      'app.css': '@layer project;',
      'proj.css': '@layer project { main { color: red; } }'
    }, [...PRESET_LAYERS, 'b', 'project']],
    ['preset layers behind a kept import', {
      'style.css': `${ENTRY}@import url("https://example.com/b.css") layer(b);`,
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
   * Guards the same between two files ahead of the entry: the minifier also joins statements past
   * a layer block inside `@media`, and drops a stylesheet whose rules a later one overrides, after
   * which the entry's own statement looked like the first thing in the asset.
   * Reverse check: having `restoreLayerNames` drop every boundary reds only the minified run of
   * this test.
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
      'style.css': `${ENTRY}@import url("https://example.com/b.css") layer(b);`,
      'app.css': '.v { color: blue; }'
    }, minify)
    expect(cssLayerOrder(overridden.css)).toEqual(['b', ...PRESET_LAYERS])
  })

  /**
   * Guards generated CSS against being lost or doubled where the entry nests one layer in another
   * and the files around it write to the outer one (review of #352, F1).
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
   * Guards the generated CSS against moving ahead of an earlier block the minifier cannot join,
   * one inside `@media`: that block then won over the preset and the entry (review of #352, F2).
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
   * Guards the project's layer order against an entry on disk that the build never imports: a
   * layer only that entry writes to must not be declared for the project (review of #352, F3).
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

  /** Guards the layer order of an entry imported first, with a later `base` block (review F5). */
  test('keeps the preset layer order when the entry comes first', async () => {
    const { css } = await buildFiles({
      'style.css': ENTRY,
      'app.css': '@layer base { main { color: red; } }'
    }, minify)

    expect(cssLayerOrder(css)).toEqual(PRESET_LAYERS)
  })

  /** Guards the condition around a layer block of the entry when a later file has a block too (review F6). */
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

  /** Guards the order a statement declares for nested layers around the entry (review F8). */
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
