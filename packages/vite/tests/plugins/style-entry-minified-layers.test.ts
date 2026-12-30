import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import stetCSS from '../../src/core'
import { buildProject, cssLayerContent, cssLayerOrder } from '../plugin-test-helper'

/** Builds a page that imports `files` in order, minified as by default or not at all. */
async function buildFiles(files: Record<string, string>, minify: boolean) {
  const { css } = await buildProject({
    appClass: 'fg:blue',
    plugins: [stetCSS()],
    prefix: 'stet-css-vite-minified-layers-',
    mainTS: Object.keys(files).map((file) => `import "./${file}"\n`).join(''),
    build: minify ? {} : { minify: false },
    setup(root) {
      for (const [file, source] of Object.entries(files)) writeFileSync(join(root, 'src', file), source)
    }
  })
  expect(css).not.toMatch(/stet-css-(?:slot|host)/)
  return css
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
   * Reverse check: leaving the layer blocks out of the placeholder (`createSlotLayers` returning
   * `''`) reds the minified run of this test and of the next three, and nothing else.
   */
  test('keeps a base block after the entry behind the preset base', async () => {
    const css = await buildFiles({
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
    const css = await buildFiles({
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
   * Guards pages with several entries: all generated CSS goes where the first one stands, so a
   * layer only the second entry writes to needs its place there too, and the first entry's
   * placeholder has to survive the second's, which a minifier takes for an override.
   * Reverse check: giving every entry the same key (`createEntryKey` returning a constant) reds
   * only the minified run of this test.
   */
  test('puts the CSS of every entry where the first entry stands', async () => {
    const css = await buildFiles({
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
   * Guards #183 together with #352: the statement that keeps the preset layers ahead of a kept
   * import was found by its full text, which a minifier splits up once a later file has a block of
   * one of its layers. `layer(b)` was then declared first and lost to every preset layer.
   * Reverse check: having `restoreHostLayers` act only on a statement that still lists all of the
   * entry's layers reds only the minified run of this test.
   */
  test('keeps the preset layers ahead of a kept import', async () => {
    const css = await buildFiles({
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
   * Guards a project that orders the layers itself ahead of the entry: the minifier moves the
   * placeholder's blocks to that statement, and taking them out again must not lose the order.
   * Reverse check: dropping an unwrapped block ahead of the entry instead of leaving a statement
   * reds only the minified run of this test.
   */
  test('keeps the layer order a statement ahead of the entry declares', async () => {
    const css = await buildFiles({
      'order.css': '@layer utilities, project, base;',
      'style.css': '@import "@stet-css/core";',
      'app.css': '@layer project { .p { color: red; } }'
    }, minify)

    expect(cssLayerOrder(css)).toEqual(['utilities', 'project', 'base', 'theme', 'defaults', 'components'])
  })
})
