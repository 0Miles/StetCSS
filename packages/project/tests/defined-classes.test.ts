import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, expect, test } from 'vitest'
import { collectProjectDefinedClassesSync, resolveDefinedClassesImport, withSourceDefinedClasses } from '../src/defined-classes'

const roots: string[] = []

function createProject(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-project-defined-classes-'))
  roots.push(root)
  writeFiles(root, files)
  return root
}

function writeFiles(root: string, files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), content)
  }
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true })
  }
})

const sorted = (classes: Iterable<string>) => [...classes].sort()

/**
 * Guards (#293): with `--disallow-unknown-class` lint reported the classes a project styles with
 * its own CSS as unknown. Each place the ruling names contributes: the entry and what it imports,
 * component `<style>` blocks, and the `.css` a source imports, a package's included. CSS nothing
 * loads, and stylesheets under ignored directories that nothing imports, define nothing.
 */
test('collects the classes of entries, their imports, style blocks and script-imported CSS', () => {
  const root = createProject({
    'src/style.css': '@import \'@stet-css/core\';\n@import \'./base.css\';\n.my-btn { cursor: pointer; }',
    'src/base.css': '@import url(\'./reset.css\');\n.page {}',
    'src/reset.css': '.reset {}',
    'src/Card.vue': '<template><div class="card__title"></div></template>\n<style scoped>\n.card__title { font-weight: 600; }\n</style>\n<style lang="scss">.panel { &__body {} }</style>',
    'src/Widget.svelte': '<style>.widget {}</style>',
    'src/Page.astro': '---\nimport \'../theme/astro.css\'\n---\n<style>.astro-page {}</style>',
    'theme/astro.css': '.astro-theme {}',
    'src/main.ts': 'import \'primeicons/primeicons.css\'\nimport \'./missing.css\'\nimport \'@/aliased.css\'',
    'node_modules/primeicons/primeicons.css': '@import \'./extra.css\';\n.pi { font-family: primeicons } .pi-check:before { content: "x" }',
    'node_modules/primeicons/extra.css': '.pi-extra {}',
    'src/unused.css': '.never-loaded {}',
    'node_modules/other/other.css': '.not-imported {}'
  })

  expect(sorted(collectProjectDefinedClassesSync(root))).toEqual([
    'astro-page',
    'astro-theme',
    'card__title',
    'my-btn',
    'page',
    'panel',
    'panel__body',
    'pi',
    'pi-check',
    'pi-extra',
    'reset',
    'widget'
  ])
})

/**
 * The entries a caller already knows (the CLI's manifest result, the ESLint plugin's discovered
 * entries) are the ones read, instead of a second discovery.
 */
test('reads the entries it is given', () => {
  const root = createProject({
    'a.css': '@import \'@stet-css/core\';\n.from-discovered {}',
    'b.css': '.from-given {}'
  })
  expect(sorted(collectProjectDefinedClassesSync(root, { entries: ['b.css'] }))).toEqual(['from-given'])
  expect(sorted(collectProjectDefinedClassesSync(root))).toEqual(['from-discovered'])
})

/**
 * A long-running ESLint collects again after edits: a changed file is read again, an import cycle
 * ends, and a removed file stops contributing.
 */
test('follows edits, import cycles and removed files', () => {
  const root = createProject({
    'style.css': '@import \'@stet-css/core\';\n@import \'./a.css\';\n.entry {}',
    'a.css': '@import \'./style.css\';\n.a {}',
    'App.vue': '<style>.before {}</style>'
  })
  expect(sorted(collectProjectDefinedClassesSync(root))).toEqual(['a', 'before', 'entry'])

  writeFiles(root, { 'App.vue': '<style>.after-edit-with-other-size {}</style>' })
  rmSync(join(root, 'a.css'))
  expect(sorted(collectProjectDefinedClassesSync(root))).toEqual(['after-edit-with-other-size', 'entry'])
})

test('resolves imports relative first, then as package paths, and skips URLs and aliases', () => {
  const root = createProject({
    'src/a.css': '',
    'src/b.css': '',
    'node_modules/pkg/c.css': '',
    'node_modules/pkg/b.css': ''
  })
  const from = join(root, 'src/main.ts')
  expect(resolveDefinedClassesImport('./a.css?inline', from)).toBe(join(root, 'src/a.css'))
  expect(resolveDefinedClassesImport('b.css', from)).toBe(join(root, 'src/b.css'))
  expect(resolveDefinedClassesImport('pkg/c.css', from)).toBe(join(root, 'node_modules/pkg/c.css'))
  expect(resolveDefinedClassesImport('~pkg/b.css', from)).toBe(join(root, 'node_modules/pkg/b.css'))
  expect(resolveDefinedClassesImport('./pkg/c.css', from)).toBeUndefined()
  expect(resolveDefinedClassesImport('https://cdn.example/a.css', from)).toBeUndefined()
  expect(resolveDefinedClassesImport('//cdn.example/a.css', from)).toBeUndefined()
  expect(resolveDefinedClassesImport('@/a.css', from)).toBeUndefined()
  expect(resolveDefinedClassesImport('@stet-css/core', from)).toBeUndefined()
})

/** A linted buffer's own `<style>` counts before it is saved; a source adding nothing keeps the set. */
test('adds the classes a source defines in its own style blocks', () => {
  const defined = new Set(['shared'])
  expect(sorted(withSourceDefinedClasses(defined, '<style>.shared {} .own {}</style>', 'Card.vue'))).toEqual(['own', 'shared'])
  expect(withSourceDefinedClasses(defined, '<style>.shared {}</style>', 'Card.vue')).toBe(defined)
  expect(withSourceDefinedClasses(defined, '<style>.own {}</style>', 'index.tsx')).toBe(defined)
})
