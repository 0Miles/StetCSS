import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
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
   * Reverse check: leaving out the boundary `scopeLayers` puts after the placeholder reds only the
   * minified runs of the first, second and fourth of these tests; the third repeats names the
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
   * Reverse check: leaving out the boundary after `@media`, or having `startsWithHostStatement`
   * return `true`, reds the minified run of this test and of nothing else.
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
   * Guards the preset layers ahead of a kept import when the files before the entry leave no rule
   * in the asset: whatever the build adds for them must not hide that the entry's statement comes
   * first, or the import's layer is declared first and loses to the preset (review of #352, F10).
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
      'style.css': `${ENTRY}@import url("https://example.com/b.css") layer(b);`
    }, minify)

    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
    expect(css.includes('fonts.css')).toBe(first.includes('fonts.css'))
  })

  /**
   * Guards the same when Vite leaves the style of an unused component out of the asset, as it does
   * for a scoped Vue style: the entry then comes first.
   * Reverse check: ignoring `cssScopeTo` in `startsWithHostStatement` reds only the minified run of this test.
   */
  test('keeps the preset layers ahead of a kept import behind an unused component', async () => {
    const { css } = await buildFiles({
      'style.css': `${ENTRY}@import url("https://example.com/b.css") layer(b);`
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
   * Reverse check: having `startsWithHostStatement` take the bundle's first chunk reds only the minified run of this test.
   */
  test('keeps the preset layers ahead of a kept import in a lazily loaded asset', async () => {
    const { css } = await buildFiles({
      'main.css': '.main { color: red; }',
      'style.css': `${ENTRY}@import url("https://example.com/b.css") layer(b);`
    }, minify, {
      others: { 'lazy.ts': 'import "./style.css"\nconsole.log("lazy")\n' },
      mainTS: 'import "./main.css"\nimport("./lazy")\n'
    })

    expect(css).toMatch(/\.main\s*\{/)
    expect(cssLayerOrder(css)).toEqual([...PRESET_LAYERS, 'b'])
  })

  /**
   * Guards builds against failing on `@namespace`, which CSS only allows ahead of other rules: a
   * layer block added before it stopped the build, in the main asset and in a lazily loaded one
   * (review of #352, F11).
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

  /** Guards one file's layer rules around a condition, which the minifier reordered as well. */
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

  /** Guards layer names that need escapes, which the build's own names must leave as they were. */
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
 * Guards stylesheets that need no help against changes: rules of files without layers next to each
 * other are still joined, so nothing was added between them.
 */
test('leaves stylesheets without layers to the minifier', async () => {
  const { css } = await buildFiles({
    'style.css': ENTRY,
    'a.css': '.a { color: red; }',
    'b.css': '.b { color: red; }'
  }, true)

  expect(css).toContain('.a,.b{color:red}')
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
