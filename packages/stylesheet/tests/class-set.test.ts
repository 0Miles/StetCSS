import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import CSSScanner from '@stet-css/scanner'
import { cssEscape } from '@stet-css/lexer'
import {
  createExtractedCSS,
  isStylesheetSourceFile,
  registerStyleCSSSource,
  resolveStylesheetSourceFiles,
  type StyleCSSSources
} from '../src'

const roots: string[] = []

function createProject(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-stylesheet-class-set-'))
  roots.push(root)
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), content)
  }
  return root
}

/** Registers `src/index.css` and extracts the CSS of the project's class set, as a static build does. */
async function extract(root: string, entry: string) {
  const scanner = new CSSScanner({}, root)
  await scanner.init()
  const styleCSSSources: StyleCSSSources = new Map()
  writeFileSync(join(root, 'src/index.css'), entry)
  await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), entry, { projectDir: root })
  return createExtractedCSS({ scanner, styleCSSSources, projectDir: root })
}

function rule(className: string) {
  return '.' + cssEscape(className) + '{'
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true })
  }
})

describe('static class set', () => {
  /**
   * Guards (#359): a semantic utility with a `[name=value]` selector got no rule in a static
   * build, although the engine generates it, because extraction cut the class at the `=`.
   * Reverse check: `trim_leading` in `crates/stet-css-source/src/extract.rs` taking the last `=`
   * whatever brackets it sits in reddens only this test in this file.
   */
  it('includes attribute selector classes of semantic utilities', async () => {
    const root = createProject({ 'src/page.html': '<p class="flex[aria-expanded=true] hidden[data-state=closed]"></p>' })
    const css = await extract(root, '@import "@stet-css/core";')
    expect(css).toContain(`.${cssEscape('flex[aria-expanded=true]')}[aria-expanded=true]{display:flex}`)
    expect(css).toContain(`.${cssEscape('hidden[data-state=closed]')}[data-state=closed]{display:none}`)
  })

  /**
   * Guards that static CSS comes from the project's files, not from whichever modules a
   * bundler happened to compile: a template that only an SSR build or a `client:only`
   * island reads must still get its rules. Files go through their format's adapter: the
   * Svelte `class:block` directive is the sample plain text extraction cannot read.
   * Reverse check: extracting every file as plain text instead of through its adapter turns
   * only this test red.
   */
  it('includes classes from Astro, Svelte and Vue files that no module imports', async () => {
    const root = createProject({
      'src/pages/index.astro': '---\nconst title = "Home"\n---\n<h1 class="font:heavy">{title}</h1>',
      'src/components/Card.svelte': '<div class:block={open} class="m:1rem"></div>',
      'src/components/Panel.vue': '<template><div :class="[\'p:0.5rem\']"></div></template>'
    })

    const css = await extract(root, '@import "@stet-css/core";')

    expect(css).toContain(rule('font:heavy'))
    expect(css).toContain(rule('block'))
    expect(css).toContain(rule('m:1rem'))
    expect(css).toContain(rule('p:0.5rem'))
  })

  /**
   * Guards that every JavaScript and TypeScript module extension feeds the class set: an ES
   * module written as `.mjs` (or CommonJS as `.cjs`, TypeScript as `.mts`/`.cts`) is a source
   * like `.js`, and a project that names its files that way must not lose their rules.
   * Issue #192: `src/d.mjs` was never read, so its classes had no CSS.
   * Reverse check: removing `.mjs` from `PROJECT_SOURCE_EXTENSIONS` turns only this test red.
   */
  it('includes classes from every JavaScript and TypeScript module extension', async () => {
    const files = {
      'src/a.js': 'export const a = "m:1rem"',
      'src/b.jsx': 'export const B = () => <b class="p:1rem" />',
      'src/c.cjs': 'module.exports = "fg:red"',
      'src/d.mjs': 'export const D = () => <div className="font:heavy" />',
      'src/e.ts': 'export const e: string = "b:1px|solid"',
      'src/f.tsx': 'export const F = () => <i className="w:1rem" />',
      'src/g.mts': 'export const g: string = "h:1rem"',
      'src/h.cts': 'export const h: string = "gap:1rem"'
    }

    const css = await extract(createProject(files), '@import "@stet-css/core";')

    for (const className of ['m:1rem', 'p:1rem', 'fg:red', 'font:heavy', 'b:1px|solid', 'w:1rem', 'h:1rem', 'gap:1rem']) {
      expect(css, className).toContain(rule(className))
    }
  })

  /**
   * Guards the built-in exclusions and their only override: dependencies and build output
   * must not leak classes into the CSS, yet a component library in `node_modules` or a
   * prebuilt `dist` must be reachable by naming it with `@source`, even though the
   * directory is excluded by default. `@source` naming the package directory is the form
   * users write for a component library.
   * Reverse check: dropping the `@source` files from a scope's file list turns this test and
   * the other three `@source` tests red (server templates and the CSS root test in `directives.test.ts`,
   * the per-path test).
   */
  it('skips dependency and build output directories unless @source names them', async () => {
    const files = {
      'src/app.tsx': 'export const App = () => <main class="block"></main>',
      'node_modules/ui-kit/index.js': 'export const button = "m:1rem"',
      'dist/index.html': '<div class="p:0.5rem"></div>',
      'build/index.html': '<div class="font:heavy"></div>'
    }

    const defaultCSS = await extract(createProject(files), '@import "@stet-css/core";')

    expect(defaultCSS).toContain(rule('block'))
    expect(defaultCSS).not.toContain(rule('m:1rem'))
    expect(defaultCSS).not.toContain(rule('p:0.5rem'))
    expect(defaultCSS).not.toContain(rule('font:heavy'))

    const sourcedCSS = await extract(createProject(files), `
      @import "@stet-css/core";
      @source '../node_modules/ui-kit';
      @source '../dist/**/*.html';
      @source '../build/**/*.html';
    `)

    expect(sourcedCSS).toContain(rule('m:1rem'))
    expect(sourcedCSS).toContain(rule('p:0.5rem'))
    expect(sourcedCSS).toContain(rule('font:heavy'))
  })

  /**
   * Guards that `@source not` removes a project file from the class set, so a fixture or
   * legacy template the user opted out of does not add rules.
   * Reverse check: skipping the `@source not` filter on listed files turns every `@source not`
   * test red: this one, two in `directives.test.ts`, the native CSS test, the multi-entry
   * test, the per-path test, and the CLI and `inspect` tests.
   */
  it('drops classes from files excluded with @source not', async () => {
    const root = createProject({
      'src/app.tsx': 'export const App = () => <main class="block"></main>',
      'src/legacy/page.html': '<div class="m:1rem"></div>',
      'src/stories/card.stories.tsx': 'export default { args: { className: "p:0.5rem" } }'
    })

    const css = await extract(root, `
      @import "@stet-css/core";
      @source not './legacy';
      @source not './**/*.stories.tsx';
    `)

    expect(css).toContain(rule('block'))
    expect(css).not.toContain(rule('m:1rem'))
    expect(css).not.toContain(rule('p:0.5rem'))
  })

  /**
   * Guards that `@blocklist` removes a class the project's files use, and that `@safelist`
   * classes are generated with no file using them.
   * Reverse check: returning the scope's classes without the `@blocklist` filter turns this test,
   * the multi-entry test and the imported-directives test in `directives.test.ts` red.
   */
  it('blocks @blocklist classes and always generates @safelist', async () => {
    const root = createProject({
      'src/app.tsx': 'export const App = () => <main class="fg:red block"></main>'
    })

    const css = await extract(root, `
      @import "@stet-css/core";
      @blocklist 'fg:red';
      @safelist 'p:0.5rem';
    `)

    expect(css).not.toContain(rule('fg:red'))
    expect(css).toContain(rule('block'))
    expect(css).toContain(rule('p:0.5rem'))
  })

  /**
   * Guards that the class set is the only source of generated classes: text a caller ran
   * through the scanner (an inspection, a module a bundler compiled) must not add classes
   * that no project file or `@source` file uses, or two builds of the same files differ.
   * Reverse check: adding the scanner's valid classes to the class set turns only this test red.
   */
  it('ignores classes the scanner validated outside the class set', async () => {
    const root = createProject({
      'src/app.tsx': 'export const App = () => <main class="block"></main>'
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    await scanner.scan(join(root, 'node_modules/widget/index.js'), 'export const widget = "m:1rem"')
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), '@import "@stet-css/core";', { projectDir: root })

    const css = await createExtractedCSS({ scanner, styleCSSSources, projectDir: root })

    expect(scanner.validClasses.has('m:1rem')).toBe(true)
    expect(css).toContain(rule('block'))
    expect(css).not.toContain(rule('m:1rem'))
  })

  /**
   * Guards that `@blocklist` and `@source not` hold for the whole output when a project has
   * several CSS entries: every entry shares one generated CSS, so an entry that does not
   * repeat the directive must not bring the blocked class or the excluded file's classes
   * back.
   * Reverse check: merging only the last entry's directives turns only this test red.
   */
  it('applies one entry\'s @blocklist and @source not to every entry', async () => {
    const root = createProject({
      'src/app.tsx': 'export const App = () => <main class="fg:red block"></main>',
      'src/legacy/page.html': '<div class="m:1rem legacy-card"></div>'
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/a.css'), `
      @import "@stet-css/core";
      @blocklist 'fg:red';
      @source not './legacy';
    `, { projectDir: root })
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/b.css'), `
      @import "@stet-css/core";
    `, { projectDir: root })

    const css = await createExtractedCSS({ scanner, styleCSSSources, projectDir: root })

    expect(css).toContain(rule('block'))
    expect(css).not.toContain(rule('fg:red'))
    expect(css).not.toContain(rule('m:1rem'))
  })

  /**
   * Guards that an entry keeps its native CSS like any other CSS file: a rule no markup uses,
   * a rule for a class only an excluded file uses, and a rule nested in an at-rule all stay.
   * Dropping them silently breaks classes added at runtime or by markup the scan cannot see.
   * Reverse check: filtering each entry's native rules by the class set turns this test red.
   */
  it('keeps every native rule in an entry whether or not markup uses it', async () => {
    const root = createProject({
      'src/app.html': '<div class="card"></div>',
      'src/legacy/page.html': '<div class="legacy-card"></div>'
    })

    const css = await extract(root, `
      @import "@stet-css/core";
      @source not './legacy';
      .card { color: red; }
      .legacy-card { color: blue; }
      .unused { color: green; }
      @media (min-width: 768px) { .unused-wide { color: navy; } }
    `)

    expect(css).toMatch(/\.card\s*\{\s*color:\s*red/)
    expect(css).toMatch(/\.legacy-card\s*\{\s*color:\s*#00f/)
    expect(css).toMatch(/\.unused\s*\{\s*color:\s*green/)
    expect(css).toMatch(/@media \(width >= 768px\)\s*\{\s*\.unused-wide/)
  })

  /**
   * Guards that a caller scanning no modules, such as the CLI over plain HTML with no CSS
   * entry, still gets rules for the project's files.
   * Reverse check: skipping the project's class set for the entry-less scope turns this test
   * and the two no-entry CLI tests red.
   */
  it('generates project classes without a stylesheet entry for a caller that scans no modules', async () => {
    const root = createProject({
      'index.html': '<h1 class="font:heavy"></h1>',
      'dist/index.html': '<h1 class="m:1rem"></h1>'
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()

    const css = await createExtractedCSS({ scanner, styleCSSSources: new Map(), projectDir: root })

    expect(css).toContain(rule('font:heavy'))
    expect(css).not.toContain(rule('m:1rem'))
  })

  /**
   * Guards Sass stylesheet entries: their `@safelist`, `@source` and `@theme` must reach the
   * static CSS like a `.css` entry's, or a Sass user silently gets the default theme and loses
   * forced classes. Sass itself is stubbed; it is the project's dependency, not ours.
   * Reverse check: reading directives from `.css` entries only turns only this test red.
   */
  it('applies a Sass entry\'s directives and theme', async () => {
    const root = createProject({
      'src/app.html': '<div class="fg:brand"></div>',
      'templates/page.html': '<div class="m:1rem"></div>'
    })
    const loadSass = () => ({
      compileStringAsync: async (source: string) => ({ css: source.replace(/\$brand/g, '#123456') })
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.scss'), `
      @import "@stet-css/core";
      @source '../templates';
      @safelist 'p:0.5rem';
      @theme { --color-brand: $brand; }
    `, { projectDir: root, loadSass })

    const css = await createExtractedCSS({ scanner, styleCSSSources, projectDir: root, loadSass })

    expect(css).toContain(rule('fg:brand'))
    expect(css).toContain('--color-brand:#123456')
    expect(css).toContain(rule('p:0.5rem'))
    expect(css).toContain(rule('m:1rem'))
  })

  /**
   * Guards a build integration's output directory under the project root under a name the
   * built-in exclusions do not know (`www`): the emitted bundle must not feed classes back
   * into the CSS or count as a source file a watcher rebuilds on, even when `@source` names
   * it.
   * Reverse check: dropping `ignorePaths` from the listed-file filter turns only this test red.
   */
  it('never reads the ignored paths, even through @source', async () => {
    const root = createProject({
      'src/app.html': '<div class="block"></div>',
      'www/main.js': 'document.body.className = "m:1rem"'
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), `
      @import "@stet-css/core";
      @source '../www';
    `, { projectDir: root })
    const context = { scanner, styleCSSSources, projectDir: root, ignorePaths: [join(root, 'www')] }

    const css = await createExtractedCSS(context)

    expect(css).toContain(rule('block'))
    expect(css).not.toContain(rule('m:1rem'))
    expect(await resolveStylesheetSourceFiles(context)).toStrictEqual([join(root, 'src/app.html')])
    expect(isStylesheetSourceFile(join(root, 'www/main.js'), context)).toBe(false)
  })

  /**
   * Guards that Markdown prose adds no rules unless a stylesheet asks for it (#295): a design
   * note mentioning `fg:red` or `grid.update` shipped `.fg\:red`, `.p\:999px` and
   * `.grid\.update.update` in 0.4.0, and the CSS changed with whichever documents a checkout
   * held. A documentation site adds its Markdown back with `@source` and gets the rules again.
   * The note is the issue's reproduction; the expected rules are the ones 0.4.0 shipped.
   * Reverse check: adding `.md` back to `PROJECT_SOURCE_EXTENSIONS` turns only the default
   * half red; dropping the `@source` files from a scope's file list turns the `@source` half red.
   */
  it('reads Markdown only through @source', async () => {
    const files = {
      'src/app.html': '<div class="block"></div>',
      'docs/notes.md': 'The grid calls `grid.update` after drag; see fg:red and p:999px in prose.\n'
    }

    const defaultCSS = await extract(createProject(files), '@import "@stet-css/core";')

    expect(defaultCSS).toContain(rule('block'))
    expect(defaultCSS).not.toContain('.fg\\:red{')
    expect(defaultCSS).not.toContain('.p\\:999px{')
    expect(defaultCSS).not.toContain('.grid\\.update')

    const sourcedCSS = await extract(createProject(files), `
      @import "@stet-css/core";
      @source "../docs/**/*.md";
    `)

    expect(sourcedCSS).toContain('.fg\\:red{color:var(--color-red)}')
    expect(sourcedCSS).toContain('.p\\:999px{padding:999px}')
  })

  /**
   * Guards the patterns a framework integration adds to the class set (`include`, how
   * `@stet-css/astro` adds Markdown pages): they read files no project rule reads, the per-path
   * check a dev watcher uses agrees, and an entry's `@source not` still removes them.
   * Reverse check: leaving the context's `include` out of the scope turns only this test red.
   */
  it('reads the files an integration includes, minus @source not', async () => {
    const root = createProject({
      'src/app.html': '<div class="block"></div>',
      'src/pages/post.md': '<div class="m:1rem"></div>\n',
      'src/pages/draft.md': '<div class="p:0.5rem"></div>\n',
      'docs/notes.md': 'see fg:red\n'
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), `
      @import "@stet-css/core";
      @source not './pages/draft.md';
    `, { projectDir: root })
    const context = { scanner, styleCSSSources, projectDir: root, include: [join(root, 'src/pages/**/*.md')] }

    const css = await createExtractedCSS(context)

    expect(css).toContain(rule('block'))
    expect(css).toContain(rule('m:1rem'))
    expect(css).not.toContain(rule('p:0.5rem'))
    expect(css).not.toContain('.fg\\:red{')
    expect(await resolveStylesheetSourceFiles(context)).toStrictEqual([join(root, 'src/app.html'), join(root, 'src/pages/post.md')])
    expect(isStylesheetSourceFile(join(root, 'src/pages/post.md'), context)).toBe(true)
    expect(isStylesheetSourceFile(join(root, 'src/pages/draft.md'), context)).toBe(false)
    expect(isStylesheetSourceFile(join(root, 'docs/notes.md'), context)).toBe(false)
  })

  /**
   * Guards that the scanner's custom `adapters` also read project files, so a project with
   * its own template syntax keeps the classes only its adapter can find.
   * Reverse check: dropping the scanner's adapters from the scope turns only this test red.
   */
  it('reads project files with the scanner\'s custom adapters', async () => {
    const root = createProject({
      'src/page.html': '<div data-classes="m:1rem"></div>'
    })
    const scanner = new CSSScanner({
      adapters: [{
        name: 'data-classes',
        test: /\.html$/,
        async extract({ content }) {
          return [...content.matchAll(/data-classes="([^"]*)"/g)].flatMap((match) => match[1].split(' '))
        }
      }]
    }, root)
    await scanner.init()
    const entry = '@import "@stet-css/core";'
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), entry, { projectDir: root })

    const css = await createExtractedCSS({ scanner, styleCSSSources, projectDir: root })

    expect(css).toContain(rule('m:1rem'))
  })

  /**
   * Guards that an entry importing `@stet-css/core` can `@compose` the package's static
   * utilities: the entry is compiled without its core import, so it must resolve against the
   * package's manifest, or static builds throw `Invalid @compose class: inline-flex`.
   * Runs once with the default package artifact and once with an `onWarning` callback,
   * which compiles the package instead.
   * Reverse check: compiling the entry without the package manifest turns both cases red.
   */
  it.each([
    ['the default package artifact', {}],
    ['a compiled package', { onWarning: () => {} }]
  ])('composes preset static utilities from an entry with %s', async (_, compileOptions) => {
    const root = createProject({ 'src/page.html': '<div class="probe"></div>' })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const entry = '@import "@stet-css/core";\n@components { probe { @compose inline-flex; width: 40px; } }'
    const styleCSSSources: StyleCSSSources = new Map()
    writeFileSync(join(root, 'src/index.css'), entry)
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), entry, { projectDir: root })

    const css = await createExtractedCSS({ scanner, styleCSSSources, projectDir: root, ...compileOptions })

    expect(css).toMatch(/\.probe\{[^}]*display:inline-flex/)
  })
})

describe('static source files', () => {
  /**
   * Guards that a dev watcher's per-path check and a full build read the same files: if
   * they disagree, editing a file either never refreshes the CSS or refreshes it for a
   * file whose classes the build ignores. Covers `@source` naming a directory, `@source`
   * reaching outside the project root, `@source not`, and paths relative to the project root.
   * Reverse check: letting the per-path check ignore `@source not` turns only this test red.
   */
  it('answers per path exactly as the listed source files', async () => {
    const workspace = createProject({
      'app/src/app.tsx': '',
      'app/src/legacy/page.html': '',
      'app/src/page.astro': '',
      'app/node_modules/ui-kit/dist/index.js': '',
      'app/node_modules/other/index.js': '',
      'app/dist/index.html': '',
      'app/src/styles.css': '',
      'shared/Button.tsx': '',
      'shared/Button.stories.ts': ''
    })
    const root = join(workspace, 'app')
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const entry = `
      @import "@stet-css/core";
      @source '../node_modules/ui-kit';
      @source '../../shared/*.tsx';
      @source not './legacy';
    `
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), entry, { projectDir: root })
    const context = { scanner, styleCSSSources, projectDir: root }

    const files = await resolveStylesheetSourceFiles(context)

    expect(files).toStrictEqual([
      join(root, 'node_modules/ui-kit/dist/index.js'),
      join(root, 'src/app.tsx'),
      join(root, 'src/page.astro'),
      join(workspace, 'shared/Button.tsx')
    ])
    for (const file of [
      'app/src/app.tsx',
      'app/src/legacy/page.html',
      'app/src/page.astro',
      'app/node_modules/ui-kit/dist/index.js',
      'app/node_modules/other/index.js',
      'app/dist/index.html',
      'app/src/styles.css',
      'shared/Button.tsx',
      'shared/Button.stories.ts'
    ]) {
      const listed = files.includes(join(workspace, file))
      expect(isStylesheetSourceFile(join(workspace, file), context), file).toBe(listed)
      expect(isStylesheetSourceFile(relative(root, join(workspace, file)), context), file).toBe(listed)
    }
  })

  /**
   * Guards #276: a git worktree or nested repository inside the project is another project, so
   * its classes stay out of the CSS and a watcher ignores its files, while an `@source` naming
   * it adds it back and an extra project directory that is a git submodule (a Nuxt layer) is
   * still read as its own project.
   * Reverse check: letting extra project directories count as reached through a nested checkout
   * turns only this test red.
   */
  it('leaves nested git checkouts out unless an @source or an extra project directory names them', async () => {
    const root = createProject({
      'src/page.html': '<div class="block"></div>',
      '.claude/worktrees/feature-x/.git': 'gitdir: /repo/.git/worktrees/feature-x\n',
      '.claude/worktrees/feature-x/src/App.vue': '<template><div class="m:1rem"></div></template>',
      'vendor-repo/.git/HEAD': 'ref: refs/heads/main\n',
      'vendor-repo/lib/page.html': '<div class="m:1.25rem"></div>',
      'layers/base/.git': 'gitdir: ../../.git/modules/base\n',
      'layers/base/components/Card.vue': '<template><div class="m:1.5rem"></div></template>'
    })
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const entry = '@import "@stet-css/core";\n@source \'../vendor-repo/lib\';'
    const styleCSSSources: StyleCSSSources = new Map()
    writeFileSync(join(root, 'src/index.css'), entry)
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), entry, { projectDir: root })
    const context = { scanner, styleCSSSources, projectDir: root, extraProjectDirs: [join(root, 'layers/base')] }

    const css = await createExtractedCSS(context)
    const files = await resolveStylesheetSourceFiles(context)

    for (const className of ['block', 'm:1.25rem', 'm:1.5rem']) expect(css).toContain(rule(className))
    expect(css).not.toContain(rule('m:1rem'))
    expect(files).toStrictEqual([
      join(root, 'layers/base/components/Card.vue'),
      join(root, 'src/page.html'),
      join(root, 'vendor-repo/lib/page.html')
    ])
    for (const file of ['.claude/worktrees/feature-x/src/App.vue', ...files.map((file) => relative(root, file))]) {
      expect(isStylesheetSourceFile(join(root, file), context), file).toBe(files.includes(join(root, file)))
    }
  })

  /**
   * Guards extra project directories (a Nuxt layer outside the project root, or installed
   * under `node_modules`): each is read by the project rules with itself as the root, so its
   * own dependencies and build output stay out while a directory the project's rules would
   * skip is still read, and the per-path check agrees with the listed files.
   * Reverse check: listing only `projectDir`'s files turns only this test red.
   */
  it('reads extra project directories by the project rules', async () => {
    const workspace = createProject({
      'app/src/page.html': '<div class="block"></div>',
      'base/components/Card.vue': '<template><div class="m:1rem"></div></template>',
      'base/node_modules/dep/index.js': 'const c = "p:0.5rem"',
      'base/.output/index.html': '<div class="p:0.75rem"></div>',
      'app/node_modules/layer/Button.vue': '<template><div class="m:1.25rem"></div></template>',
      'app/node_modules/layer/node_modules/dep/index.js': 'const c = "p:1.5rem"'
    })
    const root = join(workspace, 'app')
    const scanner = new CSSScanner({}, root)
    await scanner.init()
    const styleCSSSources: StyleCSSSources = new Map()
    await registerStyleCSSSource(scanner, styleCSSSources, join(root, 'src/index.css'), '@import "@stet-css/core";', { projectDir: root })
    const context = {
      scanner,
      styleCSSSources,
      projectDir: root,
      extraProjectDirs: [join(workspace, 'base'), join(root, 'node_modules/layer')]
    }

    const css = await createExtractedCSS(context)
    const files = await resolveStylesheetSourceFiles(context)

    for (const className of ['block', 'm:1rem', 'm:1.25rem']) expect(css).toContain(rule(className))
    for (const className of ['p:0.5rem', 'p:0.75rem', 'p:1.5rem']) expect(css).not.toContain(rule(className))
    expect(files).toStrictEqual([
      join(root, 'node_modules/layer/Button.vue'),
      join(root, 'src/page.html'),
      join(workspace, 'base/components/Card.vue')
    ])
    for (const file of [
      'base/components/Card.vue',
      'base/node_modules/dep/index.js',
      'base/.output/index.html',
      'app/node_modules/layer/Button.vue',
      'app/node_modules/layer/node_modules/dep/index.js'
    ]) {
      expect(isStylesheetSourceFile(join(workspace, file), context), file).toBe(files.includes(join(workspace, file)))
    }
  })
})
