import { execFileSync, spawnSync } from 'child_process'
import { createRequire } from 'module'
import fs from 'node:fs'
import os from 'node:os'
import { basename, relative, resolve } from 'path'
import { pathToFileURL } from 'url'
import { describe, expect, it } from 'vitest'
import pkg from '../package.json' with { type: 'json' }

interface TestDiagnostic {
  ruleId?: string
  code: string
  sourceKind?: string
  fixes?: { kind: string, safety: string }[]
}

const cliFilepath = resolve(__dirname, '../src/bin/index.ts')
const tsconfigPath = resolve(__dirname, '../../../tsconfig.json')
const tsxLoaderURL = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href

function runCLI(args: string[], options: { cwd?: string, input?: string } = {}) {
  return execFileSync(process.execPath, ['--import', tsxLoaderURL, cliFilepath, ...args], {
    encoding: 'utf8',
    input: options.input,
    stdio: [options.input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
    cwd: options.cwd,
    env: {
      ...process.env,
      TSX_TSCONFIG_PATH: tsconfigPath
    }
  })
}

/** Runs the CLI and returns both output streams, for a run whose stderr matters though it succeeds. */
function spawnCLI(args: string[], options: { cwd?: string } = {}) {
  return spawnSync(process.execPath, ['--import', tsxLoaderURL, cliFilepath, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    cwd: options.cwd,
    env: {
      ...process.env,
      TSX_TSCONFIG_PATH: tsconfigPath
    }
  })
}

/** A linted file's path relative to the report's cwd, with `/` separators. */
function toReportPath(cwd: string, filePath: string) {
  return relative(cwd, filePath).replace(/\\/g, '/')
}

function runFailedCLI(args: string[], options: { cwd?: string, input?: string } = {}) {
  try {
    runCLI(args, options)
  } catch (error) {
    return error as { stderr?: Buffer | string, stdout?: Buffer | string, status?: number }
  }
  throw new Error(`Expected CLI command to fail: ${args.join(' ')}`)
}

describe('root command', () => {
  it('shows scan options and the lint subcommand', () => {
    const output = runCLI(['--help'])
    expect(output).toContain('Usage: stet-css [options] [command] [source paths...]')
    expect(output).toContain('-w, --watch')
    expect(output).toContain('--no-export')
    expect(output).toContain('Commands:')
    expect(output).toContain('lint')
    expect(output).toContain('inspect')
    expect(output).not.toContain('extract [options]')
    expect(output).not.toContain('render [options]')
  })

  /**
   * Prevents: npm installing the CLI under the command `cli` (what a string `bin` in a scoped
   * package becomes), so `stet-css` from the README and help text is not found after
   * `npm install -D @stet-css/cli`, and help naming a command that does not exist.
   * Gate 2 trade-off: part of this reads package.json, which is wiring; in exchange it locks the
   * installed command name, which no test that spawns the CLI from source can see.
   * Reverse check: `bin` written back as the string `"./dist/bin/index.js"` turns only this test red.
   */
  it('installs one command, stet-css, and names it in help', () => {
    expect(pkg.bin).toEqual({ 'stet-css': './dist/bin/index.js' })
    expect(runCLI(['--help'])).toMatch(/^Usage: stet-css /)
  })

  it.each(['extract', 'render', 'scan'])('rejects removed %s command', (command) => {
    const error = runFailedCLI([command])
    expect(error.status).toBe(1)
    expect(String(error.stderr)).toContain(`The "${command}" command was removed.`)
  })

  /**
   * Guards the error a user sees for a stylesheet the build cannot read, such as one still
   * written with the removed `@master` at-rule: the message names the fix, and an uncaught
   * exception buried it under a source excerpt, a stack trace and the error's fields.
   * Reverse check: rethrowing the original error instead of `StylesheetEntryError` in
   * `registerManagedCSSEntries` turns only this test red.
   */
  it.each([
    ['a removed @master at-rule', '@master entry;\n', '@master entry; was removed'],
    ['a missing import', '@import "@stet-css/core";\n@import "./missing.css";\n', 'CSS file not found']
  ])('prints only the message for a stylesheet with %s', (_, css, message) => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-stylesheet-error-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.css'), css)
      fs.writeFileSync(resolve(cwd, 'index.html'), '<div class="block"></div>')
      const error = runFailedCLI(['--no-export'], { cwd })
      const stderr = String(error.stderr)
      expect(error.status).toBe(1)
      expect(stderr).toContain(message)
      expect(stderr).toContain(fs.realpathSync(cwd))
      expect(stderr).not.toMatch(/^\s+at /m)
      expect(stderr.trim().split('\n')).toHaveLength(1)
      expect(String(error.stdout)).toBe('')
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })
})

describe('inspect command', () => {
  it('prints scanner state and missing CSS diagnostics as json', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-inspect-json-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.html'), '<div class="block text-decoration:bad()"></div>')
      const error = runFailedCLI([
        'inspect',
        '--classes',
        'block never-generated-class',
        'index.html'
      ], { cwd })
      expect(error.status).toBe(1)
      const report = JSON.parse(String(error.stdout))
      expect(report.version).toBe(1)
      expect(report.inputs.files[0]).toMatch(/index\.html$/)
      expect(report.scanner.classes.valid).toContain('block')
      expect(report.scanner.classes.invalid).toContain('text-decoration:bad()')
      expect(report.files).toHaveLength(1)
      expect(report.files[0].discovered.valid).toContain('block')
      expect(report.files[0].discovered.invalid).toContain('text-decoration:bad()')
      expect(report.missingCSS.present).toContainEqual(expect.objectContaining({
        className: 'block',
        reason: 'generated'
      }))
      expect(report.missingCSS.missing).toContainEqual(expect.objectContaining({
        className: 'never-generated-class',
        reason: 'not-detected'
      }))
      expect(report.diagnostics).toContainEqual(expect.objectContaining({
        code: 'invalid-scanner-class',
        sourceKind: 'scanner',
        filePath: expect.stringMatching(/index\.html$/)
      }))
      expect(report.diagnostics).toContainEqual(expect.objectContaining({
        code: 'missing-css',
        sourceKind: 'missing-css'
      }))
      expect(report.summary.errors).toBe(1)
      expect(report.summary.warnings).toBe(1)
      expect(report.css.bytes).toBeGreaterThan(0)
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('can include generated CSS and stylesheet entry metadata without failing', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-inspect-css-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.css'), '@import "@stet-css/core";')
      fs.writeFileSync(resolve(cwd, 'index.html'), '<div class="block"></div>')
      const output = runCLI([
        'inspect',
        '--classes',
        'block',
        '--include-css',
        '--exit-code',
        'never',
        'index.html'
      ], { cwd })
      const report = JSON.parse(output)
      expect(report.stylesheets.entries).toHaveLength(1)
      expect(report.stylesheets.entries[0]).toEqual(expect.objectContaining({
        filePath: fs.realpathSync(resolve(cwd, 'index.css')),
        stetCSS: true
      }))
      expect(report.stylesheets.entries[0].dependencies).toContain(fs.realpathSync(resolve(cwd, 'index.css')))
      expect(report.css.included).toBe(true)
      expect(report.css.text).toContain('display:block')
      expect(report.missingCSS.missing).toHaveLength(0)
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('reports stylesheet entry errors without hiding scanner diagnostics', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-inspect-entry-error-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.css'), '@import "@stet-css/core";\n@import "./missing.css";')
      fs.writeFileSync(resolve(cwd, 'index.html'), '<div class="block"></div>')
      const error = runFailedCLI(['inspect', 'index.html'], { cwd })
      expect(error.status).toBe(1)
      const report = JSON.parse(String(error.stdout))
      expect(report.stylesheets.entries).toHaveLength(1)
      expect(report.stylesheets.entries[0].errors[0]).toContain('CSS file not found')
      expect(report.stylesheets.errors).toContainEqual(expect.objectContaining({
        filePath: fs.realpathSync(resolve(cwd, 'index.css')),
        message: expect.stringContaining('CSS file not found')
      }))
      expect(report.scanner.classes.valid).toContain('block')
      expect(report.diagnostics).toContainEqual(expect.objectContaining({
        code: 'stylesheet-error',
        severity: 'error',
        sourceKind: 'stylesheet',
        filePath: fs.realpathSync(resolve(cwd, 'index.css'))
      }))
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  describe('stylish output with --classes', () => {
    const projectCSS = [
      '@import "@stet-css/core";',
      '@theme { --color-brand: #22ac38; }',
      '@utilities { shadow-card { box-shadow: 0 2px 4px rgb(0 0 0 / .2); } }'
    ].join('\n')

    function withProject(test: (cwd: string) => void, css = projectCSS) {
      const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-inspect-classes-'))
      try {
        fs.writeFileSync(resolve(cwd, 'index.css'), css)
        fs.writeFileSync(resolve(cwd, 'index.html'), '<div class="fg:brand shadow-card hover:bg:red text-decoration:bad()"></div>')
        test(cwd)
      } finally {
        fs.rmSync(cwd, { recursive: true, force: true })
      }
    }

    /**
     * Prevents (#296): checking a few classes printing every invalid scanner candidate of the
     * project first, so the checked classes' results are buried, and judging `@theme` and
     * `@utilities` classes by the default manifest.
     */
    it('lists only the checked classes and exits 1 when one is missing', () => {
      withProject((cwd) => {
        const error = runFailedCLI(['inspect', '--classes', 'fg:brand shadow-card hover:bg:red', '--format', 'stylish'], { cwd })
        expect(error.status).toBe(1)
        expect(String(error.stdout)).toBe([
          'PRESENT fg:brand (generated)',
          'PRESENT shadow-card (generated)',
          'MISSING hover:bg:red (invalid)',
          'Missing CSS: 1/3',
          ''
        ].join('\n'))
        expect(String(error.stderr)).toBe('')
      })
    })

    it('exits 0 when every checked class is present', () => {
      withProject((cwd) => {
        const output = runCLI(['inspect', '--classes', 'fg:brand shadow-card', '--format', 'stylish'], { cwd })
        expect(output).toBe([
          'PRESENT fg:brand (generated)',
          'PRESENT shadow-card (generated)',
          'Missing CSS: 0/2',
          ''
        ].join('\n'))
      })
    })

    /**
     * Prevents: `--max-warnings` failing a class check on scanner warnings the check does not print.
     */
    it('ignores scanner warnings for --max-warnings', () => {
      withProject((cwd) => {
        const output = runCLI(['inspect', '--classes', 'fg:brand', '--format', 'stylish', '--max-warnings', '0'], { cwd })
        expect(output).toBe('PRESENT fg:brand (generated)\nMissing CSS: 0/1\n')
      })
    })

    it('prints the full report with scanner diagnostics under --scanner-diagnostics', () => {
      withProject((cwd) => {
        const output = runCLI(['inspect', '--classes', 'fg:brand', '--format', 'stylish', '--scanner-diagnostics'], { cwd })
        expect(output).toContain('Scanned 1 files, 1 stylesheet entries.')
        expect(output).toContain('Missing CSS: 0/1')
        expect(output).toContain('WARNING invalid-scanner-class: Scanner candidate "hover:bg:red" did not generate StetCSS rules.')
        expect(output).toContain('WARNING invalid-scanner-class: Scanner candidate "text-decoration:bad()" did not generate StetCSS rules.')
      })
    })

    /**
     * Prevents: a broken entry silently judging the checked classes by the default manifest.
     */
    it('prints stylesheet errors to stderr and exits 1', () => {
      withProject((cwd) => {
        const error = runFailedCLI(['inspect', '--classes', 'block', '--format', 'stylish'], { cwd })
        expect(error.status).toBe(1)
        expect(String(error.stdout)).not.toContain('invalid-scanner-class')
        expect(String(error.stdout)).toContain('block')
        expect(String(error.stderr)).toMatch(/^ERROR stylesheet-error: .*CSS file not found/)
      }, '@import "@stet-css/core";\n@import "./missing.css";')
    })
  })
})

describe('lint command', () => {
  it('prints machine-readable diagnostics as json', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-json-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.html'), '<div class="fg:white m:0.5rem text-decoration:bad()"></div>')
      const error = runFailedCLI(['lint', 'index.html'], { cwd })
      expect(error.status).toBe(1)
      const report = JSON.parse(String(error.stdout))
      expect(report.version).toBe(1)
      expect(report.manifest.status).toBe('loaded')
      expect(report.files).toHaveLength(1)
      expect(report.files[0].diagnostics.map((diagnostic: TestDiagnostic) => diagnostic.code)).toEqual(expect.arrayContaining([
        'invalid-class-order',
        'invalid-class'
      ]))
      expect(report.files[0].diagnostics[0]).toHaveProperty('loc.start.line')
      expect(report.files[0].diagnostics[0].source).toBe('StetCSS')
      expect(report.summary.errors).toBeGreaterThan(0)
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('lints stdin buffers without requiring ESLint parser configuration', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-stdin-'))
    try {
      const output = runCLI([
        'lint',
        '--stdin',
        '--stdin-filepath',
        'src/App.tsx',
        '--exit-code',
        'never'
      ], {
        cwd,
        input: '<div className="fg:white m:0.5rem"></div>'
      })
      const report = JSON.parse(output)
      expect(report.files).toHaveLength(1)
      expect(report.files[0].filePath).toMatch(/src[/\\]App\.tsx$/)
      expect(report.files[0].diagnostics.some((diagnostic: TestDiagnostic) => diagnostic.code === 'invalid-class-order')).toBe(true)
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('includes stylesheet compose diagnostics in the default source set', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-css-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.css'), '.btn { @compose text-align:center contain:content; }')
      const output = runCLI(['lint', '--exit-code', 'never'], { cwd })
      const report = JSON.parse(output)
      expect(report.files).toHaveLength(1)
      expect(report.files[0].sourceKind).toBe('stylesheet')
      expect(report.files[0].diagnostics).toContainEqual(expect.objectContaining({
        code: 'prefer-canonical-class',
        sourceKind: 'compose-directive'
      }))
      expect(report.files[0].diagnostics).toContainEqual(expect.objectContaining({
        code: 'prefer-native-declaration',
        sourceKind: 'compose-directive',
        fixes: [expect.objectContaining({ kind: 'directive', safety: 'structural' })]
      }))
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Guards that `stetcss lint` with no pattern reads every file the build reads: an `.mjs`
   * module left out of the default set is never checked, so its class lists go unlinted while
   * their classes still reach the CSS. Issue #192.
   * Reverse check: removing `.mjs` from `PROJECT_SOURCE_EXTENSIONS` turns only this test and the
   * stylesheet module-extension test red.
   */
  it('lints .mjs files in the default source set', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-mjs-'))
    try {
      fs.mkdirSync(resolve(cwd, 'src'))
      fs.writeFileSync(resolve(cwd, 'src/d.mjs'), 'export const D = () => <div className="fg:white m:0.5rem" />')
      const output = runCLI(['lint', '--exit-code', 'never'], { cwd })
      const report = JSON.parse(output)
      expect(report.files).toHaveLength(1)
      expect(report.files[0].filePath).toMatch(/src[/\\]d\.mjs$/)
      expect(report.files[0].diagnostics.some((diagnostic: TestDiagnostic) => diagnostic.code === 'invalid-class-order')).toBe(true)
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Guards that `stet-css lint` with no pattern skips the directories the build skips: without
   * that, a project's dependencies (`node_modules/**`) and build output (`dist/**`, `build/**`)
   * are linted, and the report fills with diagnostics for files the build never reads. Issue #238.
   */
  it('skips dependency and build output directories in the default source set', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-ignored-'))
    try {
      for (const file of [
        'src/index.html',
        'node_modules/pkg/index.html',
        'packages/app/node_modules/dep/index.html',
        'dist/index.html',
        'packages/app/build/index.html',
        '.next/server/page.html'
      ]) {
        fs.mkdirSync(resolve(cwd, file, '..'), { recursive: true })
        fs.writeFileSync(resolve(cwd, file), '<div class="fg:white m:0.5rem"></div>')
      }
      const output = runCLI(['lint', '--exit-code', 'never'], { cwd })
      const report = JSON.parse(output)
      expect(report.files.map((file: { filePath: string }) => toReportPath(report.cwd, file.filePath))).toEqual(['src/index.html'])
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Guards #276 for lint: a git submodule or nested repository is another project, so the
   * project's manifest leaves its entries out; linting its files with no pattern would report
   * its own classes as invalid and fail. The default set skips nested checkouts like the build,
   * while a pattern naming them still lints them.
   */
  it('skips nested git checkouts in the default source set', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-checkout-'))
    try {
      const files: Record<string, string> = {
        '.git/HEAD': 'ref: refs/heads/main\n',
        'src/index.html': '<div class="fg:white m:0.5rem"></div>',
        'libs/ui-kit/.git': 'gitdir: ../../.git/modules/ui-kit\n',
        'libs/ui-kit/src/button.html': '<div class="fg:white m:0.5rem"></div>',
        'vendor-repo/.git/HEAD': 'ref: refs/heads/main\n',
        'vendor-repo/page.html': '<div class="fg:white m:0.5rem"></div>'
      }
      for (const [file, content] of Object.entries(files)) {
        fs.mkdirSync(resolve(cwd, file, '..'), { recursive: true })
        fs.writeFileSync(resolve(cwd, file), content)
      }
      const toPaths = (output: string) => {
        const report = JSON.parse(output)
        return report.files.map((file: { filePath: string }) => toReportPath(report.cwd, file.filePath)).sort()
      }
      expect(toPaths(runCLI(['lint', '--exit-code', 'never'], { cwd }))).toEqual(['src/index.html'])
      expect(toPaths(runCLI(['lint', 'libs/**/*.html', '--exit-code', 'never'], { cwd }))).toEqual(['libs/ui-kit/src/button.html'])
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Guards that the default ignores apply only when no pattern is given: a pattern the user
   * names is linted as written, even inside a directory the default set skips. Without that,
   * `stet-css lint "dist/**"` reports nothing and passes. Issue #238.
   */
  it('lints files an explicit pattern names inside a build output directory', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-explicit-'))
    try {
      for (const file of ['src/index.html', 'dist/index.html', 'dist/assets/app.js']) {
        fs.mkdirSync(resolve(cwd, file, '..'), { recursive: true })
        fs.writeFileSync(resolve(cwd, file), '<div class="fg:white m:0.5rem"></div>')
      }
      const output = runCLI(['lint', 'dist/**/*.{html,js}', '--exit-code', 'never'], { cwd })
      const report = JSON.parse(output)
      expect(report.files.map((file: { filePath: string }) => toReportPath(report.cwd, file.filePath)).sort()).toEqual([
        'dist/assets/app.js',
        'dist/index.html'
      ])
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Guards (#361): `lint --fix` read a file that is not UTF-8 with its undecodable bytes replaced by
   * U+FFFD and wrote that text back, so every such character in the author's file was lost.
   * The other files of the run are still fixed, a byte order mark stays, and stdout stays the report.
   *
   * Reverse check: writing the fix without the `isLossy` check in `applyFileFixes`
   * (`src/lint.ts`) reddens only this test.
   */
  it('leaves files that are not UTF-8 as they are under --fix', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-encoding-'))
    try {
      const unsorted = '<p class="fg:white m:0.5rem">caf\u00e9</p>\n'
      const latin1 = Buffer.from(unsorted, 'latin1')
      const utf16 = Buffer.from('\ufeff' + unsorted, 'utf16le')
      fs.writeFileSync(resolve(cwd, 'latin1.html'), latin1)
      fs.writeFileSync(resolve(cwd, 'utf16.html'), utf16)
      fs.writeFileSync(resolve(cwd, 'utf8.html'), unsorted)
      fs.writeFileSync(resolve(cwd, 'bom.html'), '\ufeff' + unsorted)

      const result = spawnCLI(['lint', '--fix', '--rules', 'sort-classes', '--exit-code', 'never'], { cwd })

      expect(fs.readFileSync(resolve(cwd, 'latin1.html')).equals(latin1)).toBe(true)
      expect(fs.readFileSync(resolve(cwd, 'utf16.html')).equals(utf16)).toBe(true)
      const sorted = '<p class="m:0.5rem fg:white">caf\u00e9</p>\n'
      expect(fs.readFileSync(resolve(cwd, 'utf8.html'), 'utf8')).toBe(sorted)
      expect(fs.readFileSync(resolve(cwd, 'bom.html'), 'utf8')).toBe('\ufeff' + sorted)
      expect(result.stderr).toContain(`Skipped fixing ${resolve(fs.realpathSync(cwd), 'latin1.html')}: the file is not UTF-8.`)
      expect(result.stderr).not.toContain('utf8.html')
      expect(JSON.parse(result.stdout).files.map((file: { filePath: string }) => basename(file.filePath))).toContain('latin1.html')
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Prevents (#277): `stet-css lint` having no way to turn on `disallowUnknownClass`, so classes
   * that generate no CSS (a Tailwind-order variant, a leftover `x` unit from #162, an unknown key,
   * an unknown value) pass a CLI-only CI check silently.
   */
  describe('unknown classes', () => {
    const unknownClasses = ['hover:bg:red-100', 'px:2x', 'foo:bar', 'p:totally-bogus']
    const vueSource = [
      '<template>',
      ...unknownClasses.map((className) => `  <div class="${className}">…</div>`),
      '</template>',
      ''
    ].join('\n')
    const unknownMessages = (report: { files: { diagnostics: { code: string, message: string }[] }[] }) => report.files
      .flatMap((file) => file.diagnostics)
      .filter((diagnostic) => diagnostic.code === 'unknown-class')
      .map((diagnostic) => diagnostic.message)
    const unknownMessage = (className: string) => `Unknown StetCSS class "${className}". It is not generated by the active manifest.`

    function withVueProject(prefix: string, run: (cwd: string) => void) {
      const cwd = fs.mkdtempSync(resolve(os.tmpdir(), prefix))
      try {
        fs.mkdirSync(resolve(cwd, 'src'))
        fs.writeFileSync(resolve(cwd, 'src/App.vue'), vueSource)
        run(cwd)
      } finally {
        fs.rmSync(cwd, { recursive: true, force: true })
      }
    }

    it('reports none of them without --disallow-unknown-class', () => {
      withVueProject('stet-css-cli-lint-unknown-off-', (cwd) => {
        const output = runCLI(['lint', 'src/**/*.vue', '--rules', 'all'], { cwd })
        expect(JSON.parse(output).files).toEqual([])
      })
    })

    it('reports every one of them with --disallow-unknown-class', () => {
      withVueProject('stet-css-cli-lint-unknown-on-', (cwd) => {
        const error = runFailedCLI(['lint', 'src/**/*.vue', '--rules', 'all', '--disallow-unknown-class'], { cwd })
        expect(error.status).toBe(1)
        expect(unknownMessages(JSON.parse(String(error.stdout)))).toEqual(unknownClasses.map(unknownMessage))
      })
    })

    it('reports them in stylish output', () => {
      withVueProject('stet-css-cli-lint-unknown-stylish-', (cwd) => {
        const error = runFailedCLI(['lint', 'src/**/*.vue', '--disallow-unknown-class', '--format', 'stylish'], { cwd })
        expect(String(error.stdout)).toContain(`3:15  error  ${unknownMessage('px:2x')}  @stet-css/core/no-invalid-classes`)
      })
    })

    it('skips classes matching any repeated --ignore-class pattern, matched against the whole class name', () => {
      withVueProject('stet-css-cli-lint-unknown-ignore-', (cwd) => {
        const error = runFailedCLI([
          'lint', 'src/**/*.vue', '--rules', 'all', '--disallow-unknown-class',
          '--ignore-class', 'foo:.*',
          '--ignore-class', 'p:totally-.*',
          '--ignore-class', 'hover'
        ], { cwd })
        expect(unknownMessages(JSON.parse(String(error.stdout)))).toEqual([
          unknownMessage('hover:bg:red-100'),
          unknownMessage('px:2x')
        ])
      })
    })

    it('passes the options to --fix and to the report written after it', () => {
      const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-unknown-fix-'))
      try {
        const file = resolve(cwd, 'index.html')
        fs.writeFileSync(file, '<div class="fg:white m:0.5rem button-tertiary foo:bar"></div>')
        const error = runFailedCLI(['lint', '--fix', '--disallow-unknown-class', '--ignore-class', 'button-.*', 'index.html'], { cwd })
        expect(fs.readFileSync(file, 'utf8')).toBe('<div class="m:xs fg:white button-tertiary foo:bar"></div>')
        expect(unknownMessages(JSON.parse(String(error.stdout)))).toEqual([unknownMessage('foo:bar')])
      } finally {
        fs.rmSync(cwd, { recursive: true, force: true })
      }
    })

    /**
     * Prevents (#293): `--disallow-unknown-class` reporting the classes a project styles with its
     * own CSS (the entry's `.my-btn`, a component `<style>` block's `.card__title`, a class from a
     * stylesheet a source imports) as unknown, which left only a BEM-wide `--ignore-class` that
     * also passes typos. A class nothing defines (`flexx`) is still reported.
     */
    it('knows the classes the project defines in its entry, style blocks and imported CSS', () => {
      const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-unknown-defined-'))
      try {
        fs.mkdirSync(resolve(cwd, 'src'))
        fs.mkdirSync(resolve(cwd, 'node_modules/primeicons'), { recursive: true })
        fs.writeFileSync(resolve(cwd, 'src/style.css'), "@import '@stet-css/core';\n.my-btn { cursor: pointer; }\n")
        fs.writeFileSync(resolve(cwd, 'src/main.ts'), "import 'primeicons/primeicons.css'\n")
        fs.writeFileSync(resolve(cwd, 'node_modules/primeicons/primeicons.css'), '.pi-check:before { content: "x"; }\n')
        fs.writeFileSync(resolve(cwd, 'src/Card.vue'), [
          '<template>',
          '  <div class="card__title my-btn pi-check flexx">title</div>',
          '</template>',
          '',
          '<style scoped>',
          '.card__title { font-weight: 600; }',
          '</style>',
          ''
        ].join('\n'))
        const error = runFailedCLI(['lint', 'src/**/*.vue', '--disallow-unknown-class'], { cwd })
        expect(unknownMessages(JSON.parse(String(error.stdout)))).toEqual([unknownMessage('flexx')])
      } finally {
        fs.rmSync(cwd, { recursive: true, force: true })
      }
    })

    /**
     * Prevents (#293 review F1): a project-defined class passed to `@compose` linting clean while
     * the build fails on it (`Invalid @compose class`); the same class in markup stays known.
     */
    it('still reports a project-defined class passed to @compose', () => {
      const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-unknown-compose-'))
      try {
        fs.mkdirSync(resolve(cwd, 'src'))
        fs.writeFileSync(resolve(cwd, 'src/style.css'), "@import '@stet-css/core';\n.my-btn { cursor: pointer; }\n")
        fs.writeFileSync(resolve(cwd, 'src/other.css'), '.z { @compose my-btn; }\n')
        fs.writeFileSync(resolve(cwd, 'src/index.html'), '<div class="my-btn"></div>\n')
        const error = runFailedCLI(['lint', 'src/other.css', 'src/index.html', '--disallow-unknown-class'], { cwd })
        const report = JSON.parse(String(error.stdout)) as { files: { filePath: string, diagnostics: { code: string, sourceKind: string, data?: { className?: string } }[] }[] }
        expect(report.files.flatMap((file) => file.diagnostics
          .filter((diagnostic) => diagnostic.code === 'unknown-class')
          .map((diagnostic) => [basename(file.filePath), diagnostic.sourceKind, diagnostic.data?.className])))
          .toEqual([['other.css', 'compose-directive', 'my-btn']])
      } finally {
        fs.rmSync(cwd, { recursive: true, force: true })
      }
    })

    /** Prevents (#293 review F2): a Less parametric mixin definition, which Less never outputs, defining its name. */
    it('still reports a class only a Less parametric mixin names', () => {
      withVueProject('stet-css-cli-lint-unknown-less-mixin-', (cwd) => {
        fs.writeFileSync(resolve(cwd, 'src/Card.vue'), [
          '<template><div class="card-shadow card"></div></template>',
          '<style lang="less">',
          '.card-shadow(@depth) { box-shadow: 0 @depth 2px #000; }',
          '.card { .card-shadow(1px); }',
          '</style>',
          ''
        ].join('\n'))
        const error = runFailedCLI(['lint', 'src/Card.vue', '--disallow-unknown-class'], { cwd })
        expect(error.status).toBe(1)
        expect(unknownMessages(JSON.parse(String(error.stdout)))).toEqual([unknownMessage('card-shadow')])
      })
    })

    it('knows the style block classes of input read from stdin', () => {
      withVueProject('stet-css-cli-lint-unknown-defined-stdin-', (cwd) => {
        const error = runFailedCLI(['lint', '--stdin', '--stdin-filepath', 'src/Card.vue', '--disallow-unknown-class'], {
          cwd,
          input: '<template><div class="card__title flexx"></div></template>\n<style>.card__title {}</style>\n'
        })
        expect(unknownMessages(JSON.parse(String(error.stdout)))).toEqual([unknownMessage('flexx')])
      })
    })

    it('rejects an --ignore-class pattern that is not a valid regex', () => {
      withVueProject('stet-css-cli-lint-unknown-bad-regex-', (cwd) => {
        const error = runFailedCLI(['lint', 'src/**/*.vue', '--disallow-unknown-class', '--ignore-class', 'button-('], { cwd })
        expect(error.status).toBe(1)
        expect(String(error.stderr)).toContain('--ignore-class')
        expect(String(error.stderr)).toContain('button-(')
        expect(String(error.stdout)).toBe('')
      })
    })

    it('lists both options in lint help', () => {
      const output = runCLI(['lint', '--help'])
      expect(output).toContain('--disallow-unknown-class')
      expect(output).toContain('--ignore-class <regex>')
    })
  })

  it('reports manifest preflight diagnostics', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-manifest-'))
    try {
      fs.writeFileSync(resolve(cwd, 'index.css'), '@import "@stet-css/core";\n\n.btn { @compose "block"; }')
      const error = runFailedCLI(['lint'], { cwd })
      expect(error.status).toBe(1)
      const report = JSON.parse(String(error.stdout))
      expect(report.manifest.status).toBe('error')
      expect(report.files).toHaveLength(1)
      expect(report.files[0].sourceKind).toBe('manifest')
      expect(report.files[0].diagnostics).toContainEqual(expect.objectContaining({
        ruleId: 'manifest',
        code: 'manifest-loading-error',
        sourceKind: 'manifest'
      }))
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  /**
   * Vue merges a static `class` and a `:class` binding onto one element, so a bound class that
   * conflicts with a static one never switches as the binding intends (#278). Run with
   * `--rules all`, as the ticket found it; the conflict carries no fix.
   */
  it('reports a :class binding that conflicts with the static class on the same element', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-element-conflict-'))
    try {
      const conflicting = `<template>\n  <div class="cursor:pointer" :class="{ 'cursor:not-allowed': disabled }">x</div>\n</template>\n`
      const unrelated = `<template>\n  <div class="p:8px" :class="{ 'm:4px': x }">x</div>\n</template>\n`
      fs.writeFileSync(resolve(cwd, 'Conflicting.vue'), conflicting)
      fs.writeFileSync(resolve(cwd, 'Unrelated.vue'), unrelated)
      const report = JSON.parse(runCLI(['lint', '--rules', 'all', '--exit-code', 'never', 'Conflicting.vue', 'Unrelated.vue'], { cwd }))
      const byFile = Object.fromEntries(report.files.map((file: { filePath: string, diagnostics: TestDiagnostic[] }) => [
        toReportPath(report.cwd, file.filePath),
        file.diagnostics.filter((diagnostic) => diagnostic.ruleId === 'no-conflicting-classes')
      ]))
      expect(byFile['Unrelated.vue']).toEqual([])
      expect(byFile['Conflicting.vue']).toEqual([expect.objectContaining({
        code: 'conflicting-element-class',
        message: 'Class "cursor:not-allowed" from :class conflicts with static class "cursor:pointer" on the same element; one always overrides the other, so the binding cannot switch between them.',
        loc: { start: { line: 2, column: 42 }, end: { line: 2, column: 60 } }
      })])
      expect(byFile['Conflicting.vue'][0].fixes).toBeUndefined()

      runCLI(['lint', '--rules', 'all', '--fix', '--exit-code', 'never', 'Conflicting.vue'], { cwd })
      expect(fs.readFileSync(resolve(cwd, 'Conflicting.vue'), 'utf8')).toBe(conflicting)
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('fixes class-list diagnostics', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-fix-'))
    try {
      const file = resolve(cwd, 'index.html')
      fs.writeFileSync(file, '<div class="fg:white m:0.5rem"></div>')
      runCLI(['lint', '--fix', 'index.html'], { cwd })
      expect(fs.readFileSync(file, 'utf8')).toBe('<div class="m:xs fg:white"></div>')
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })

  it('does not write structural directive fixes unless explicitly allowed', () => {
    const cwd = fs.mkdtempSync(resolve(os.tmpdir(), 'stet-css-cli-lint-directive-fix-'))
    try {
      const file = resolve(cwd, 'index.css')
      fs.writeFileSync(file, '.btn { @compose contain:content; }')
      runCLI(['lint', '--fix', 'index.css'], { cwd })
      expect(fs.readFileSync(file, 'utf8')).toBe('.btn { @compose contain:content; }')

      runCLI(['lint', '--fix', '--fix-directives', 'index.css'], { cwd })
      expect(fs.readFileSync(file, 'utf8')).toBe('.btn { contain: content; }')
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true })
    }
  })
})
