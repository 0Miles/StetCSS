import { describe, expect, test, vi } from 'vitest'
import UtilityType from '@stet-css/schema/utility-type'
import { createCSSWithNativeDeclarations } from '@stet-css/validator'
import {
  defaultCanonicalClassNameOptions,
  defaultClassLintSettings,
  createCanonicalComposeDirectiveReport,
  createCanonicalClassesReport,
  createClassListLintReport,
  createConflictingClassesReport,
  createInvalidClassesReport,
  createSortClassesReport,
  fixStetCSSContent,
  findClassConflicts,
  findPartialClassConflicts,
  findUnapprovedRawValueClasses,
  getClassValidationIssues,
  lintStetCSSContent,
  removeClassNamesFromClassList,
  replaceClassGroupInClassList,
  replaceClassNameInClassList,
  resolveStetCSSLintRules,
  summarizeStetCSSLintFiles,
  suggestCanonicalClassGroups,
  suggestCanonicalComposeDirective,
  sortClassList,
  sortClassNames,
  suggestCanonicalClassName
} from '../src'
import { createPresetManifest } from './helpers/create-preset-manifest'

const css = createCSSWithNativeDeclarations(createPresetManifest())
const customManifest = createPresetManifest({
  settings: {
    modes: ['dark', 'midnight']
  },
  conditions: {
    tablet: {
      id: 'media',
      nodes: [{ type: 'number', value: 48, unit: 'rem' }]
    }
  },
  breakpointConditions: {
    tablet: {
      id: 'media',
      nodes: [{ type: 'number', value: 48, unit: 'rem' }]
    }
  },
  variables: [
    { namespace: 'breakpoint', key: 'tablet', name: 'breakpoint-tablet', type: 'number', value: '48rem', numeric: { value: 48, unit: 'rem' } },
    { namespace: 'spacing', key: 'card', name: 'spacing-card', type: 'number', value: '1.25rem', numeric: { value: 1.25, unit: 'rem' } }
  ],
  variants: [
    { token: '@wide', branches: [{ conditions: ['@media (min-width: 80rem)'] }] }
  ],
  utilities: [
    {
      name: 'content-auto',
      type: UtilityType.Semantic,
      layer: 'utilities',
      declarations: { 'content-visibility': 'auto' }
    },
    {
      name: 'btn',
      type: UtilityType.Semantic,
      layer: 'components',
      declarations: { display: 'block' }
    }
  ]
})
const customCSS = createCSSWithNativeDeclarations(customManifest)

/** The unknown classes no-invalid-classes reports in `content`, linted as `filePath`. */
function unknownClassNames(content: string, filePath: string) {
  return lintStetCSSContent({
    content,
    filePath,
    css,
    rules: { 'no-invalid-classes': true },
    ruleOptions: { 'no-invalid-classes': { disallowUnknownClass: true } }
  }).diagnostics
    .filter((diagnostic) => diagnostic.code === 'unknown-class')
    .map((diagnostic) => diagnostic.data?.className)
}

type PresetManifestInput = Parameters<typeof createPresetManifest>[0]
const registryFieldCSS = createCSSWithNativeDeclarations(createPresetManifest({
  variables: [
    { namespace: 'spacing', key: 'card', name: 'spacing-card', type: 'number', value: '1.25rem', numeric: { value: 1.25, unit: 'rem' } }
  ],
  keyAliases: { space: 'margin' },
  nativeValueNamespaces: [{
    properties: ['--space'],
    variableAliasRefs: ['~spacing']
  }]
} as PresetManifestInput & {
  keyAliases: Record<string, string>
  nativeValueNamespaces: { properties: string[], variableAliasRefs: string[] }[]
}))

describe('class sorting', () => {
  test('sorts known classes and keeps unknown classes last', () => {
    expect(sortClassNames(['font:1.5rem', 'fg:white', 'm:0.5rem', 'p:0.5rem', 'bg:black'], css))
      .toEqual(['m:0.5rem', 'p:0.5rem', 'font:1.5rem', 'bg:black', 'fg:white'])
    expect(sortClassNames(['mt:0', 'hello:world', 'a', 'font:error'], css))
      .toEqual(['mt:0', 'a', 'font:error', 'hello:world'])
  })

  test('sorts generated classes into readable property groups', () => {
    const classNames = [
      'font:heavy',
      'bg:black:hover',
      'px:0.75rem@sm',
      'rel',
      'grid-cols:2@md',
      'opacity:.8',
      'z:10',
      'fg:white',
      'hidden@<md',
      'text-center',
      'm:0',
      'flex',
      'p:1rem',
      'unknown-app-class',
      'w:full',
      'r:lg',
      'bg:blue-60',
      'gap:0.5rem',
      'overflow:hidden',
      'h:full',
      'transition:opacity|.2s',
      'b:1px|solid|gray-30',
      'block@dark',
      'align-items:center',
      'mt:0.5rem',
      'box-shadow:0|2px|8px|#0003',
      'font:2.5rem@xs',
      '{content:``;block;h:full;w:full;abs}::after'
    ]

    expect(sortClassNames(classNames, css)).toEqual([
      'rel',
      'z:10',
      'flex',
      'overflow:hidden',
      'align-items:center',
      'gap:0.5rem',
      'h:full',
      'w:full',
      'm:0',
      'mt:0.5rem',
      'p:1rem',
      'b:1px|solid|gray-30',
      'r:lg',
      'font:heavy',
      'text-center',
      'bg:blue-60',
      'fg:white',
      'opacity:.8',
      'box-shadow:0|2px|8px|#0003',
      'transition:opacity|.2s',
      '{content:``;block;h:full;w:full;abs}::after',
      'bg:black:hover',
      'block@dark',
      'font:2.5rem@xs',
      'px:0.75rem@sm',
      'grid-cols:2@md',
      'hidden@<md',
      'unknown-app-class'
    ])
  })

  test('deduplicates repeated classes', () => {
    expect(sortClassNames(['w:0.75rem', 'w:0.375rem@lg', 'w:0.75rem'], css))
      .toEqual(['w:0.75rem', 'w:0.375rem@lg'])
  })

  test('generates each unique class once while sorting', () => {
    const generate = vi.fn((className: string) => css.generate(className))
    const cssWithGenerateSpy = { generate } as unknown as typeof css

    expect(sortClassNames(['w:0.75rem', 'w:0.375rem@lg', 'w:0.75rem'], cssWithGenerateSpy))
      .toEqual(['w:0.75rem', 'w:0.375rem@lg'])
    expect(generate).toHaveBeenCalledTimes(2)
  })
})

describe('class list edits', () => {
  test('sorts class-list text while preserving useful whitespace and raw tokens', () => {
    expect(sortClassList('fg:white  m:0.5rem\tfg:white', css))
      .toBe('m:0.5rem  fg:white')
    expect(sortClassList('fg:white\nm:0.5rem\nfg:white', css))
      .toBe('m:0.5rem\nfg:white')
    expect(sortClassList('content:\\`\\` block', css, { unescape: '`' }))
      .toBe('block content:\\`\\`')
  })

  test('removes and replaces class-list tokens with adjacent whitespace', () => {
    expect(removeClassNamesFromClassList('a  b\tc', ['b']))
      .toBe('a\tc')
    expect(removeClassNamesFromClassList('a  a\tb', ['a']))
      .toBe('a\tb')
    expect(removeClassNamesFromClassList('a  a\tb', ['a', 'a']))
      .toBe('b')
    expect(removeClassNamesFromClassList('a\n  b\n  c', ['b']))
      .toBe('a\n  c')
    expect(replaceClassNameInClassList('content:\\\'\\\' block', 'content:\'\'', 'content:""', { unescape: '\'' }))
      .toBe('content:"" block')
    expect(replaceClassNameInClassList('content:\\`\\` block', 'content:``', 'content:none', { unescape: '`' }))
      .toBe('content:none block')
    expect(replaceClassNameInClassList('m:md block', 'm:md', 'mx:md mb:md'))
      .toBe('mx:md mb:md block')
    expect(replaceClassNameInClassList('a a b', 'a', 'c'))
      .toBe('c a b')
  })

  test('replaces grouped class-list tokens', () => {
    expect(replaceClassGroupInClassList('w:md h:md fg:red-60', ['w:md', 'h:md'], 'size:md'))
      .toBe('size:md fg:red-60')
    expect(replaceClassGroupInClassList('w:md\n  h:md\n  fg:red-60', ['w:md', 'h:md'], 'size:md'))
      .toBe('size:md\n  fg:red-60')
    expect(replaceClassGroupInClassList('w:md h:md w:md', ['w:md', 'h:md'], 'size:md'))
      .toBe('size:md w:md')
    expect(replaceClassGroupInClassList('h:md fg:red-60', ['w:md', 'h:md'], 'size:md'))
      .toBe('h:md fg:red-60')
    expect(replaceClassGroupInClassList('content:\\`\\` block', ['content:``', 'block'], 'content:none', { unescape: '`' }))
      .toBe('content:none')
  })
})

describe('lint diagnostics', () => {
  test('reports sort diagnostics with a machine-readable fix', () => {
    expect(createSortClassesReport('fg:white m:0.5rem', css)).toEqual({
      diagnostics: [{
        ruleId: 'sort-classes',
        code: 'invalid-class-order',
        message: 'Sort classes into the expected order: "m:0.5rem fg:white".',
        severity: 'warning',
        range: { start: 0, end: 17 },
        data: {
          actual: 'fg:white m:0.5rem',
          expected: 'm:0.5rem fg:white'
        },
        fix: {
          range: { start: 0, end: 17 },
          text: 'm:0.5rem fg:white',
          scope: 'class-list'
        }
      }]
    })
  })

  /**
   * Guards (#360): the conflict check took the later class as the one that applies and ignored
   * `!important`, so the fix removed the class the browser uses: `p:1rem! p:2rem` became `p:2rem`.
   *
   * Reverse check: comparing positions only in `overrides` (`src/find-class-conflicts.ts`) reddens
   * the rows where an important class comes before a normal one, and the next test; dropping
   * `rule.important` from `isImportantDeclaration` reddens the same rows only.
   */
  test.each([
    ['p:1rem! p:2rem', 'p:1rem!', 'Remove class "p:2rem"; it is overridden by important class "p:1rem!".'],
    ['p:2rem p:1rem!', 'p:1rem!', 'Remove class "p:2rem"; it is overridden by later class "p:1rem!".'],
    ['p:1rem!:hover p:2rem:hover', 'p:1rem!:hover', 'Remove class "p:2rem:hover"; it is overridden by important class "p:1rem!:hover".'],
    ['p:1rem p:2rem! p:3rem', 'p:2rem!', 'Remove classes "p:1rem p:3rem"; they are overridden by class "p:2rem!".'],
    ['p:1rem! p:2rem!', 'p:2rem!', 'Remove class "p:1rem!"; it is overridden by later class "p:2rem!".'],
    ['p:1rem p:2rem', 'p:2rem', 'Remove class "p:1rem"; it is overridden by later class "p:2rem".']
  ])('keeps the class that applies in %s', (classList, fixed, message) => {
    const { diagnostics } = createConflictingClassesReport(classList, css)
    expect(diagnostics.map((diagnostic) => [diagnostic.fix?.text, diagnostic.message])).toEqual([[fixed, message]])
  })

  /**
   * Guards (#360): of two utilities that each mark a different declaration important, neither
   * overrides the other, so removing either one changes the page.
   *
   * Reverse check: comparing one importance per class instead of one per property in `overrides`
   * (`src/find-class-conflicts.ts`) reddens only this test.
   */
  test('reports no conflict between utilities that each keep a declaration', () => {
    const manifest = createPresetManifest({
      utilities: [
        { name: 'color-first', type: UtilityType.Semantic, declarations: { color: 'red !important', margin: '0' } },
        { name: 'margin-first', type: UtilityType.Semantic, declarations: { color: 'blue', margin: '1px !important' } }
      ]
    })
    const mixedCSS = createCSSWithNativeDeclarations(manifest)
    expect(findClassConflicts(['color-first', 'margin-first'], mixedCSS)).toEqual([])
  })

  test('reports conflict diagnostics with token-relative ranges', () => {
    expect(createConflictingClassesReport('m:10px m:20px m:30px', css).diagnostics[0]?.message)
      .toBe('Remove classes "m:10px m:20px"; they are overridden by later class "m:30px".')

    // `.bt-dashed` (a semantic class) is emitted before `.border-style\:solid`, so the shorthand
    // still sets the top side to solid: the later class does not win, and the split is reported.
    const report = createConflictingClassesReport('border-style:solid bt-dashed', css)
    expect(report.diagnostics).toEqual([expect.objectContaining({
      ruleId: 'no-conflicting-classes',
      code: 'partially-conflicting-class',
      message: 'Replace "border-style:solid" with "br-solid bb-solid bl-solid"; later class "bt-dashed" overrides part of "border-style:solid".',
      severity: 'warning',
      range: { start: 0, end: 18 },
      data: {
        actual: 'border-style:solid',
        replacement: 'br-solid bb-solid bl-solid',
        conflict: 'bt-dashed'
      },
      fix: {
        range: { start: 0, end: 28 },
        text: 'br-solid bb-solid bl-solid bt-dashed',
        scope: 'class-list'
      }
    })])
    expect(JSON.parse(JSON.stringify(report))).toEqual(report)
  })

  test('reports invalid generated CSS diagnostics with class context', () => {
    expect(createInvalidClassesReport('text-decoration:bad()', css).diagnostics[0]?.message)
      .toBe('Class "text-decoration:bad()" emits invalid CSS: Invalid value for `text-decoration-color` property.')
  })

  /**
   * Prevents (#69): a class naming a mode the project did not declare crashing the report (and
   * with it ESLint `no-invalid-classes`), or being reported only when `disallowUnknownClass` is
   * on, as if it were an unknown class rather than a misconfigured one.
   * Reverse-checked: removing the `UndeclaredMode` branch in `getClassValidationIssues` reds this
   * test only (the class falls into the unknown-class gate and is not reported).
   */
  test('reports a class using an undeclared mode without the unknown-class gate', () => {
    const sepiaCSS = createCSSWithNativeDeclarations(createPresetManifest({ settings: { modes: ['sepia'] } }))
    const [diagnostic, ...rest] = createInvalidClassesReport('fg:red@dark fg:blue', sepiaCSS).diagnostics

    expect(rest).toEqual([])
    expect(diagnostic?.range).toEqual({ start: 0, end: 11 })
    expect(diagnostic?.message).toContain('"fg:red@dark"')
    expect(diagnostic?.message).toContain('mode "dark"')
    expect(diagnostic?.message).toContain('@theme dark {}')
  })

  test('reports canonical diagnostics with explicit replacements', () => {
    expect(createCanonicalClassesReport('font:16px w:md h:md', css).diagnostics.map(({ message }) => message))
      .toEqual([
        'Use canonical class "size:md" instead of "w:md h:md".',
        'Use canonical class "font:md" instead of "font:16px".'
      ])
  })

  test('keeps raw value policy opt-in in combined reports', () => {
    expect(createClassListLintReport('font:15px', css).diagnostics.map(({ code }) => code))
      .not.toContain('unapproved-raw-value')
    expect(createClassListLintReport('font:15px', css, {
      rules: { 'no-unapproved-raw-values': true }
    }).diagnostics.map(({ code }) => code))
      .toContain('unapproved-raw-value')
  })

  test('reports structural compose fixes with directive scope', () => {
    const report = createCanonicalComposeDirectiveReport('contain:content bg:blue-60:hover@sm', css)
    expect(report.diagnostics).toContainEqual(expect.objectContaining({
      ruleId: 'prefer-canonical-classes',
      code: 'prefer-native-declaration',
      data: expect.objectContaining({
        actual: 'contain:content',
        recommended: 'contain: content'
      }),
      fix: expect.objectContaining({
        scope: 'directive',
        text: expect.stringContaining('contain: content;')
      })
    }))
    expect(report.diagnostics).toContainEqual(expect.objectContaining({
      code: 'prefer-native-declaration',
      message: 'Use CSS declaration `contain: content` instead of class "contain:content".'
    }))
    expect(report.diagnostics).toContainEqual(expect.objectContaining({
      code: 'prefer-variant-block',
      message: 'Move class "bg:blue-60:hover@sm" into the canonical @compose block.'
    }))
  })
})

describe('source content linting', () => {
  test('resolves rule presets and explicit rule sets', () => {
    expect(resolveStetCSSLintRules('no-invalid-classes')).toEqual({
      'sort-classes': false,
      'no-invalid-classes': true,
      'no-conflicting-classes': false,
      'prefer-canonical-classes': false,
      'no-unapproved-raw-values': false
    })
    expect(resolveStetCSSLintRules('recommended')).toEqual({
      'sort-classes': true,
      'no-invalid-classes': true,
      'no-conflicting-classes': true,
      'prefer-canonical-classes': true,
      'no-unapproved-raw-values': false
    })
    expect(() => resolveStetCSSLintRules('unknown-rule')).toThrow('Unknown StetCSS lint rule')
  })

  /**
   * A shorthand zeroed and then one side overridden is intentional (#297): the generated CSS emits
   * `.m\:0{margin:0}` before `.mb\:8px{margin-bottom:8px}`, so the later class always wins. A later
   * class that sets the same property as an earlier one is still a conflict.
   */
  test('reports full conflicts but not a shorthand the generated CSS lets a later side override, under the default rules', () => {
    const conflictDiagnostics = (content: string) => lintStetCSSContent({ content, filePath: '/project/index.html', css })
      .diagnostics
      .filter((diagnostic) => diagnostic.ruleId === 'no-conflicting-classes')

    expect(conflictDiagnostics('<div class="m:0 mb:8px"></div>')).toEqual([])
    expect(conflictDiagnostics('<div class="m:0 mx:-8px"></div>')).toEqual([])
    expect(conflictDiagnostics('<div class="cursor:pointer cursor:not-allowed"></div>')).toEqual([
      expect.objectContaining({
        code: 'conflicting-class',
        message: 'Remove class "cursor:pointer"; it is overridden by later class "cursor:not-allowed".'
      })
    ])
  })

  test('maps class diagnostics and safe fixes onto source ranges', () => {
    const result = lintStetCSSContent({
      content: '<div class="fg:white m:0.5rem"></div>',
      filePath: '/project/index.html',
      css
    })

    expect(result.languageId).toBe('html')
    expect(result.sourceKind).toBe('source')
    expect(result.diagnostics.every((diagnostic) => diagnostic.source === 'StetCSS')).toBe(true)
    expect(result.diagnostics).toContainEqual(expect.objectContaining({
      code: 'invalid-class-order',
      sourceKind: 'class-attribute',
      loc: {
        start: { line: 1, column: 13 },
        end: { line: 1, column: 30 }
      },
      fixes: [expect.objectContaining({
        kind: 'class-list',
        safety: 'safe',
        text: 'm:0.5rem fg:white'
      })]
    }))
    expect(fixStetCSSContent({
      content: '<div class="fg:white m:0.5rem"></div>',
      filePath: '/project/index.html',
      css
    })).toBe('<div class="m:xs fg:white"></div>')
    expect(summarizeStetCSSLintFiles([result])).toMatchObject({
      files: 1,
      warnings: result.diagnostics.length,
      safeFixes: expect.any(Number)
    })
  })

  test('lints and fixes class lists inside mdx fenced html examples', () => {
    const content = [
      '```html',
      '<button class="inline-flex align-items:center gap:0.5rem px:md py:xs r:md fg:white bg:blue-60">',
      '    Save',
      '</button>',
      '```'
    ].join('\n')
    const result = lintStetCSSContent({
      content,
      filePath: '/project/content.mdx',
      css
    })

    expect(result).toMatchObject({
      languageId: 'mdx',
      sourceKind: 'source'
    })
    expect(result.diagnostics.map((diagnostic) => diagnostic.ruleId)).toEqual([
      'sort-classes',
      'prefer-canonical-classes',
      'prefer-canonical-classes'
    ])
    expect(fixStetCSSContent({
      content,
      filePath: '/project/content.mdx',
      css
    })).toBe([
      '```html',
      '<button class="inline-flex items-center gap:xs px:md py:xs r:md bg:blue-60 fg:white">',
      '    Save',
      '</button>',
      '```'
    ].join('\n'))
  })

  test('passes rule options to source content diagnostics', () => {
    const content = [
      '```html',
      '<div class="btn font:15px w:17px"></div>',
      '```'
    ].join('\n')
    const result = lintStetCSSContent({
      content,
      filePath: '/project/content.mdx',
      css,
      rules: {
        'sort-classes': false,
        'no-conflicting-classes': false,
        'prefer-canonical-classes': false,
        'no-invalid-classes': true,
        'no-unapproved-raw-values': true
      },
      ruleOptions: {
        'no-invalid-classes': {
          disallowUnknownClass: true
        },
        'no-unapproved-raw-values': {
          allowProperties: ['width']
        }
      }
    })

    expect(result.diagnostics.map((diagnostic) => ({
      ruleId: diagnostic.ruleId,
      code: diagnostic.code,
      message: diagnostic.message
    }))).toEqual([
      {
        ruleId: 'no-invalid-classes',
        code: 'unknown-class',
        message: 'Unknown StetCSS class "btn". It is not generated by the active manifest.'
      },
      {
        ruleId: 'no-unapproved-raw-values',
        code: 'unapproved-raw-value',
        message: 'Raw value "15px" is not approved for class "font:15px". Use a token or allow the value explicitly.'
      }
    ])
  })

  test('applies source fixes until class lists are stable', () => {
    expect(fixStetCSSContent({
      content: '<div class="size:md w:md h:md block"></div>',
      filePath: '/project/index.html',
      css
    })).toBe('<div class="block size:md"></div>')
  })

  /**
   * #196: class lists in JavaScript strings were split on their source spelling, so a sort fix
   * moved a line continuation's backslash before the closing quote (an unterminated string) and
   * escaped classes were checked as written. Reverse check: dropping `scriptString` from the
   * source contexts turns both tests red. Markup attribute values hold no JavaScript escapes.
   */
  test('fixes JavaScript strings by their decoded classes and keeps their source spelling', () => {
    expect(fixStetCSSContent({
      content: 'clsx("fg:white\\\n bg:black")',
      filePath: '/project/component.ts',
      css
    })).toBe('clsx("bg:black\\\n fg:white")')
    expect(fixStetCSSContent({
      content: '<div className={clsx("fg:white\\\n bg:black")} />',
      filePath: '/project/content.mdx',
      css
    })).toBe('<div className={clsx("bg:black\\\n fg:white")} />')
  })

  test('checks escaped classes in JavaScript strings by their decoded value', () => {
    const unknownClassNames = (content: string, filePath: string) => lintStetCSSContent({
      content,
      filePath,
      css,
      rules: { 'no-invalid-classes': true },
      ruleOptions: { 'no-invalid-classes': { disallowUnknownClass: true } }
    }).diagnostics
      .filter((diagnostic) => diagnostic.code === 'unknown-class')
      .map((diagnostic) => diagnostic.data?.className)

    expect(unknownClassNames('clsx("\\x62lock")', '/project/component.ts')).toEqual([])
    expect(unknownClassNames('<div className={clsx("\\x62lock")} />', '/project/content.mdx')).toEqual([])
    expect(unknownClassNames('<div class="\\x62lock"></div>', '/project/index.html')).toEqual(['\\x62lock'])
    expect(unknownClassNames('<div className="\\x62lock" />', '/project/component.tsx')).toEqual(['\\x62lock'])
  })

  /**
   * #240: the build decodes character references in class attributes (#194), so
   * `class="block&#32;hidden"` generates `.block` and `.hidden`. Lint read the attribute as
   * written and reported `block&#32;hidden` as an unknown class the build never sees.
   * Reverse checks: dropping `characterReferences` from the source contexts reds this test and the
   * fix test below; dropping it from the compose-directive options reds the `@compose` row only.
   */
  test('checks class attributes by the classes the build reads', () => {
    for (const filePath of ['/project/index.html', '/project/App.vue', '/project/App.svelte', '/project/Page.astro']) {
      // HTML reads a numeric reference without its `;` too.
      expect(unknownClassNames('<div class="block&#32;hidden inline&#x2d;flex flex&#32grid"></div>', filePath), filePath).toEqual([])
    }
    expect(unknownClassNames('<div className="block&#32;hidden" />', '/project/component.tsx')).toEqual([])
    expect(unknownClassNames('<div :class="[\'block&#32;hidden\']"></div>', '/project/App.vue')).toEqual([])
    // A class function's string inside the binding, split by a reference, is read only decoded.
    expect(unknownClassNames('<template><div :class="[ clsx(\'&#32;hidden fg:white bg:black\') ]"></div></template>', '/project/App.vue')).toEqual([])
    // A class attribute inside a `@compose` prelude is linted as part of the directive (whose
    // own words are reported too).
    expect(unknownClassNames('@compose /* <span class="block&#32;hidden"></span> */;', '/project/index.html')).not.toContain('block&#32;hidden')
  })

  /**
   * #240: lint decodes only where the build does. Files the build extracts as plain text (PHP,
   * Pug, Markdown, MDX, unknown extensions), `<script>` text and Astro frontmatter, which it reads
   * as JavaScript, and attributes other than `class` and Vue's `:class` are read as written, so lint
   * neither passes `blockk&#32;hiddenn` as two classes nor rewrites it.
   * Reverse checks: decoding every `html` document regardless of its extension reds the PHP, Pug
   * and `.txt` rows; decoding inside `<script>` or frontmatter, or every attribute name, reds those
   * rows; closing Astro frontmatter at any `---` reds the `// --- helpers ---` row.
   */
  test('reads as written the class attributes the build reads as written', () => {
    const asWritten = ['blockk&#32;hiddenn']
    for (const filePath of ['/project/index.php', '/project/index.pug', '/project/notes.txt', '/project/content.md', '/project/content.mdx']) {
      expect(unknownClassNames('<div class="blockk&#32;hiddenn"></div>', filePath), filePath).toEqual(asWritten)
    }
    expect(unknownClassNames('<script>el.innerHTML = \'<p class="blockk&#32;hiddenn"></p>\'</script>', '/project/index.html')).toEqual(asWritten)
    expect(unknownClassNames('---\nconst html = \'<p class="blockk&#32;hiddenn"></p>\'\n---\n<div></div>', '/project/Page.astro')).toEqual(asWritten)
    // The frontmatter closes at the first `---` outside a comment or string.
    expect(unknownClassNames('---\n// --- helpers ---\nconst html = \'<b class="blockk&#32;hiddenn"></b>\'\n---\n<div></div>', '/project/Page.astro')).toEqual(asWritten)
    expect(unknownClassNames('<template><Comp className="blockk&#32;hiddenn" /></template>', '/project/App.vue')).toEqual(asWritten)
    expect(unknownClassNames('<div :class="\'blockk&#32;hiddenn\'"></div>', '/project/index.html')).toEqual(asWritten)
    // A Vue template in another language, which Vue reads as raw text.
    expect(unknownClassNames('<template lang="pug">\ndiv(id="x" class="blockk&#32;hiddenn")\n</template>', '/project/App.vue')).toEqual(asWritten)
  })

  /**
   * #294: a class binding adds its object keys, array items, ternary branches and the operands
   * `&&` and `||` yield; a string it only compares is no class on the element, so it is not
   * reported as unknown. The bound classes themselves are still checked (`is-fading`, `nope-*`).
   */
  test('checks only the strings a class binding adds', () => {
    expect(unknownClassNames(`<template>
  <div :class="{ 'is-fading': stage === 'BALL_GLOW_SHRINK' }">a</div>
  <div :class="mode === 'dock' ? 'p:8px' : 'nope-a'">b</div>
  <div :class="{ 'is-wide': mode === 'block' }">c</div>
  <div v-bind:class="[sort === 'DESC' &amp;&amp; 'nope-b', 'nope-c', list.includes('nope-d') ? 'p:4px' : '']">d</div>
</template>`, '/project/App.vue')).toEqual(['is-fading', 'nope-a', 'is-wide', 'nope-b', 'nope-c'])
    expect(unknownClassNames(`<div class={mode === 'dock' ? 'nope-a' : 'p:4px'} class:p:8px={mode === 'nope-b'}></div>`, '/project/App.svelte'))
      .toEqual(['nope-a'])
    expect(unknownClassNames(`<div class:list={[{ 'nope-a': mode === 'dock' }, mode === 'nope-b' && 'p:4px']}></div>`, '/project/Page.astro'))
      .toEqual(['nope-a'])
    // Review round 1, F2: strings an operation passes on are still checked.
    expect(unknownClassNames(`<template><div :class="'nope-a ' + (mode === 'dock' ? 'nope-b' : '')"></div></template>`, '/project/App.vue'))
      .toEqual(['nope-a', 'nope-b'])
    expect(unknownClassNames(`<div class={['nope-a', on && 'nope-b'].filter(Boolean).join(' ')}></div>`, '/project/App.svelte'))
      .toEqual(['nope-a', 'nope-b'])
    // Review round 2, F3: a parenthesised object lookup's values are checked.
    expect(unknownClassNames(`<template><div :class="({ sm: 'nope-a', lg: 'nope-b' })[size]"></div></template>`, '/project/App.vue'))
      .toEqual(['nope-a', 'nope-b'])
  })

  /**
   * #240: with decoded classes mapped back onto their source spelling, an attribute holding a
   * character reference is fixed in place: each class keeps its spelling and the reference
   * between them stays where it was. A space spelled `&#x20` without its `;` reads on into a hex
   * digit, so before a class that now starts with one (`bg:black`) it gets its `;`, or the fix
   * would join the two classes into one. Expected outputs are the fixes of the same lists written
   * without references (`fg:white bg:black` sorts to `bg:black fg:white`, `bg:black m:0.5rem` to
   * `m:0.5rem bg:black`); text the build reads as written is left alone.
   * Reverse checks: joining edited items without checking how they decode reds the `&#x20` rows;
   * checking a list the parser read as written reds the PHP rows; closing Astro frontmatter at any
   * `---` reds the Astro row.
   */
  test('fixes class attributes with character references at their source spelling', () => {
    const fix = (content: string, filePath: string) => fixStetCSSContent({
      content,
      filePath,
      css,
      // Sorting only: canonical suggestions would rewrite `m:0.5rem` to `m:xs`.
      rules: { 'sort-classes': true, 'prefer-canonical-classes': false }
    })

    expect(fix('<div class="fg:white&#32;bg:black"></div>', '/project/index.html'))
      .toBe('<div class="bg:black&#32;fg:white"></div>')
    expect(fix('<div class="fg:&#x77;hite bg:black"></div>', '/project/index.html'))
      .toBe('<div class="bg:black fg:&#x77;hite"></div>')
    expect(fix('<div className="fg:white&#32;bg:black" />', '/project/component.tsx'))
      .toBe('<div className="bg:black&#32;fg:white" />')
    expect(fix('<div :class="[\'fg:white&#32;bg:black\']"></div>', '/project/App.vue'))
      .toBe('<div :class="[\'bg:black&#32;fg:white\']"></div>')
    for (const filePath of ['/project/index.html', '/project/App.vue', '/project/App.svelte']) {
      expect(fix('<div class="bg:black&#x20m:0.5rem"></div>', filePath), filePath)
        .toBe('<div class="m:0.5rem&#x20;bg:black"></div>')
    }
    expect(fix('<div :class="[\'bg:black&#x20m:0.5rem\']"></div>', '/project/App.vue'))
      .toBe('<div :class="[\'m:0.5rem&#x20;bg:black\']"></div>')
    expect(fix('<div class="fg:white&#32;bg:black"></div>', '/project/index.php'))
      .toBe('<div class="fg:white&#32;bg:black"></div>')
    expect(fix('<script>el.innerHTML = \'<p class="fg:white&#32;bg:black"></p>\'</script><div class="fg:white&#32;bg:black"></div>', '/project/index.html'))
      .toBe('<script>el.innerHTML = \'<p class="fg:white&#32;bg:black"></p>\'</script><div class="bg:black&#32;fg:white"></div>')
    for (const [content, filePath] of [
      ['<script id="t"type="module">el.innerHTML = \'<p class="fg:white&#32;bg:black"></p>\'</script>', '/project/index.html'],
      ['<script define:vars={{ msg: \'hi\' }}>el.innerHTML = \'<p class="fg:white&#32;bg:black"></p>\'</script>', '/project/Page.astro'],
      ['---\n---\n<!-- the analytics <script> sits at the end -->\n<div class="fg:white&#32;bg:black"></div>\n<script>console.log(1)</script>', '/project/Page.astro']
    ]) {
      expect(fix(content, filePath), content).toBe(content)
    }
    const astro = (line: string) => `---\n${line}\nconst html = '<b class="fg:white&#32;bg:black"></b>'\n---\n<div></div>`
    expect(fix(astro('const rule = \'---\''), '/project/Page.astro')).toBe(astro('const rule = \'---\''))
    // A string the parser cannot decode (a line break inside quotes) is read and rebuilt as written.
    expect(fix('<?php echo clsx(\'fg:white\n  bg:black\'); ?>', '/project/index.php'))
      .toBe('<?php echo clsx(\'bg:black\n  fg:white\'); ?>')
    expect(fix('<?php echo clsx("fg:white\r\n  bg:black"); ?>', '/project/index.php'))
      .toBe('<?php echo clsx("bg:black\r\n  fg:white"); ?>')
    // Rebuilt as written, a class spelling that would end the string (a replacement holding its
    // quote, a spelling ending in a lone backslash moved before the quote) still gets no fix.
    const canonical = (content: string) => fixStetCSSContent({
      content,
      filePath: '/project/index.php',
      css,
      rules: { 'sort-classes': true, 'prefer-canonical-classes': true }
    })
    for (const content of [
      '<?php echo clsx(\'block\n  background:url(\\\'a.png\\\')|red\'); ?>',
      '<?php echo clsx("block\n  background:url(\\"a.png\\")|red"); ?>',
      '<?php echo clsx(\'bg:black\n  zz\\ fg:white\'); ?>'
    ]) {
      expect(canonical(content), content).toBe(content)
    }
  })

  /**
   * Guards that a module file is linted as script, not HTML: read as HTML, the class lists in
   * its strings are never found. Issue #192: `.mjs` fell back to HTML.
   * Reverse check: removing `.mjs` from `languageByExtension` turns only this test red.
   */
  test.each([
    ['component.mjs', 'javascript'],
    ['component.cjs', 'javascript'],
    ['component.mts', 'typescript'],
    ['component.cts', 'typescript']
  ])('lints %s as %s', (file, languageId) => {
    const result = lintStetCSSContent({
      content: 'const cls = clsx("fg:white m:0.5rem")',
      filePath: `/project/${file}`,
      css
    })
    expect(result.languageId).toBe(languageId)
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain('invalid-class-order')
  })

  /**
   * Prevents (#241): a `@compose` written without its last `;` taking the block's `}` into its
   * class list, so lint reported `invalid-class-order` over `block\n} }` and `--fix` rewrote the
   * braces. The class list stops at the `}`, as native CSS ends the last declaration there.
   * Reverse check: dropping the nested `}` stop in the lexer's `collectCSSDirectiveRanges` reds this test.
   */
  test('lints a compose directive without a trailing semicolon as its class list alone', () => {
    const content = '@layer a { .w { @compose\n  block\n} }'
    const options = { content, filePath: '/project/index.css', css }

    expect(lintStetCSSContent(options).diagnostics).toEqual([])
    expect(fixStetCSSContent({ ...options, includeDirectiveFixes: true })).toBe(content)
  })

  test('reports and applies structural compose directive fixes when allowed', () => {
    const content = '.btn { @compose contain:content; }'
    const result = lintStetCSSContent({
      content,
      filePath: '/project/index.css',
      css
    })

    expect(result.sourceKind).toBe('stylesheet')
    expect(result.diagnostics).toContainEqual(expect.objectContaining({
      code: 'prefer-native-declaration',
      sourceKind: 'compose-directive',
      fixes: [expect.objectContaining({ kind: 'directive', safety: 'structural' })]
    }))
    expect(fixStetCSSContent({
      content,
      filePath: '/project/index.css',
      css
    })).toBe(content)
    expect(fixStetCSSContent({
      content,
      filePath: '/project/index.css',
      css,
      includeDirectiveFixes: true
    })).toBe('.btn { contain: content; }')
  })

  /**
   * Fault (#197): the source path read cva variant names under `compoundVariants` and
   * `defaultVariants` as class lists, so `stetcss lint --fix` and ESLint's MDX path rewrote
   * `'primary danger'` to `'danger primary'`, changing which variant applies. Covers the oxc scan
   * (`.ts`) and the regex scan (`.mdx`).
   */
  test.each([
    ['/project/button.ts', ''],
    ['/project/content.mdx', '<div className={button} />\n\n']
  ])('leaves ignored cva keys in %s alone', (filePath, prefix) => {
    const content = prefix + [
      "export const button = cva('inline-flex', {",
      "  compoundVariants: [{ intent: 'primary danger', class: 'fg:white bg:black' }],",
      "  defaultVariants: { intent: 'primary danger' }",
      '})'
    ].join('\n')
    const rules = { 'sort-classes': true, 'no-invalid-classes': true }
    expect(lintStetCSSContent({ content, filePath, css, rules, ruleOptions: { 'no-invalid-classes': { disallowUnknownClass: true } } }).diagnostics).toEqual([])
    expect(fixStetCSSContent({ content, filePath, css, rules })).toBe(content)
    expect(fixStetCSSContent({ content, filePath, css, rules, ignoredKeys: [] })).toBe(content
      .replace("class: 'fg:white bg:black'", "class: 'bg:black fg:white'")
      .replaceAll("intent: 'primary danger'", "intent: 'danger primary'"))
  })

  /**
   * Fault (#198): text beside a runtime expression was linted as part of one class list, so
   * `stetcss lint --fix` sorted expression source into the class list (Svelte
   * `class="x {cond ? 'a b' : ''}"` became `class=": ? ''} 'a {cond b' x"`) and sorted or
   * deleted class fragments that join the expression at runtime (`x` in `` `x${on ? 'a b' : ''}` ``
   * and `flex` in `` `${on ? 'block flex' : ''}x` ``). Expression spans now bound class lists and
   * the classes touching them are fragments, neither reported nor fixed. Covers the regex scan
   * (Svelte, Vue, Astro, MDX) and the oxc scan (.tsx, .ts).
   *
   * Reverse check (language rebuilt for each): dropping the fragment skip in
   * collectClassListContexts turns the two reporting cases red (a fragment's context holds one
   * class, so its fixes stay inert); finding no expression spans turns seven regex-scan cases and
   * the Svelte reporting case red; giving oxc template expressions no neighbours turns the four
   * .tsx and .ts cases red.
   */
  const fragmentRules = {
    'sort-classes': true,
    'no-conflicting-classes': true,
    'no-invalid-classes': false,
    'prefer-canonical-classes': false
  }
  test.each([
    ['a Svelte expression in an attribute', '/project/a.svelte', `<div class="x {cond ? 'fg:white m:0.5rem' : ''}"></div>`, undefined],
    ['whole classes on both sides of a Svelte expression', '/project/a.svelte', `<div class="fg:white m:0.5rem {on ? 'a' : ''} fg:white p:0.5rem"></div>`, `<div class="m:0.5rem fg:white {on ? 'a' : ''} p:0.5rem fg:white"></div>`],
    ['Svelte fragments beside a whole list', '/project/a.svelte', '<div class="bg:{color}-50 fg:white m:0.5rem"></div>', '<div class="bg:{color}-50 m:0.5rem fg:white"></div>'],
    ['a Svelte conflict with a fragment', '/project/a.svelte', '<div class="block flex{x}"></div>', undefined],
    ['a Svelte class template', '/project/a.svelte', "<div class={`x${on ? 'fg:white m:0.5rem' : ''}`}></div>", undefined],
    ['a Vue :class template', '/project/a.vue', "<template><div :class=\"`x${on ? 'fg:white m:0.5rem' : ''}`\"></div></template>", undefined],
    ['whole classes before a Vue template expression', '/project/a.vue', '<template><div :class="`fg:white m:0.5rem ${x}`"></div></template>', '<template><div :class="`m:0.5rem fg:white ${x}`"></div></template>'],
    ['an Astro class:list template', '/project/a.astro', "<div class:list={`x${on ? 'fg:white m:0.5rem' : ''}`} />", undefined],
    ['an MDX className template', '/project/a.mdx', "<div className={`x${on ? 'fg:white m:0.5rem' : ''}`} />", undefined],
    ['a .tsx className template', '/project/d.tsx', "<div className={`x${on ? 'fg:white m:0.5rem' : ''}`} />", undefined],
    ['a .tsx conflict with a fragment', '/project/d.tsx', "<div className={`${on ? 'block flex' : ''}x`} />", undefined],
    ['whole classes after a .tsx fragment', '/project/d.tsx', "<div className={`bg:${dark ? 'black fg:white m:0.5rem' : 'white'}`} />", "<div className={`bg:${dark ? 'black m:0.5rem fg:white' : 'white'}`} />"],
    ['a .ts classList template', '/project/a.ts', "el.classList.add(`x${on ? 'fg:white m:0.5rem' : ''}`)", undefined]
  ])('leaves class fragments beside expressions alone: %s', (_, filePath, content, fixed) => {
    expect(fixStetCSSContent({ content, filePath, css, rules: fragmentRules })).toBe(fixed ?? content)
  })

  test.each([
    ['/project/a.svelte', '<div class="bg:{color}-50"></div>'],
    ['/project/d.tsx', '<div className={`bg:${color}-50`} />']
  ])('does not report class fragments in %s', (filePath, content) => {
    expect(lintStetCSSContent({
      content,
      filePath,
      css,
      rules: { 'no-invalid-classes': true },
      ruleOptions: { 'no-invalid-classes': { disallowUnknownClass: true } }
    }).diagnostics).toEqual([])
  })
})

/**
 * #278: Vue merges a static `class` and a `:class` binding onto one element, and Svelte merges
 * `class` with its `class:` directives, so a bound class that conflicts with a static one never
 * switches as the binding intends: `cursor:not-allowed` under `disabled` loses to the static
 * `cursor:pointer`. Each list alone holds no conflict, which is all the rule used to check.
 */
describe('element class conflicts', () => {
  const conflictsOnly = { rules: { 'sort-classes': false, 'no-invalid-classes': false, 'prefer-canonical-classes': false, 'no-conflicting-classes': true } }
  const lint = (filePath: string, content: string, options: Partial<Parameters<typeof lintStetCSSContent>[0]> = {}) =>
    lintStetCSSContent({ content, filePath, css, ...conflictsOnly, ...options }).diagnostics
  const repro = `<template><div class="cursor:pointer" :class="{ 'cursor:not-allowed': disabled }">x</div></template>`

  test('reports a :class key that conflicts with the static class, at the bound class', () => {
    const start = repro.indexOf('cursor:not-allowed')
    expect(lint('/project/App.vue', repro)).toEqual([{
      ruleId: 'no-conflicting-classes',
      code: 'conflicting-element-class',
      severity: 'warning',
      message: 'Class "cursor:not-allowed" from :class conflicts with static class "cursor:pointer" on the same element; one always overrides the other, so the binding cannot switch between them.',
      range: { start, end: start + 'cursor:not-allowed'.length },
      loc: { start: { line: 1, column: start + 1 }, end: { line: 1, column: start + 19 } },
      source: 'StetCSS',
      sourceKind: 'class-attribute',
      data: {
        message: 'Class "cursor:not-allowed" from :class conflicts with static class "cursor:pointer" on the same element; one always overrides the other, so the binding cannot switch between them.',
        className: 'cursor:not-allowed',
        origin: ':class',
        conflicts: ['cursor:pointer']
      }
    }])
  })

  test.each([
    ['an array item', `<template><div class="cursor:pointer" :class="['cursor:not-allowed']"></div></template>`, ':class'],
    ['a ternary branch', `<template><div :class="on ? 'p:0' : 'cursor:not-allowed'" class="cursor:pointer"></div></template>`, ':class'],
    ['a v-bind:class binding', `<template><div class="cursor:pointer" v-bind:class="{ 'cursor:not-allowed': disabled }"></div></template>`, 'v-bind:class'],
    ['the right side of && beside a comparison', `<template><div class="cursor:pointer" :class="[state === 'hidden' && 'cursor:not-allowed']"></div></template>`, ':class'],
    // Review round 2, F2: Vue decodes the binding's character references before parsing it.
    ['a binding whose condition is spelled with &gt;', `<template><div class="cursor:pointer" :class="{ 'cursor:not-allowed': n &gt; 0 }"></div></template>`, ':class'],
    ['a binding whose && is spelled with &amp;', `<template><div class="cursor:pointer" :class="[x &amp;&amp; 'cursor:not-allowed']"></div></template>`, ':class']
  ])('reports %s that conflicts with the static class', (_, content, origin) => {
    expect(lint('/project/App.vue', content).map(({ code, data }) => [code, data?.className, data?.origin, data?.conflicts])).toEqual([
      ['conflicting-element-class', 'cursor:not-allowed', origin, ['cursor:pointer']]
    ])
  })

  test('reports a Svelte class directive that conflicts with the static class, at its class name', () => {
    const content = '<div class="cursor:pointer {extra}" class:cursor:not-allowed={disabled}></div>'
    const start = content.indexOf('cursor:not-allowed')
    expect(lint('/project/App.svelte', content)).toEqual([expect.objectContaining({
      code: 'conflicting-element-class',
      range: { start, end: start + 'cursor:not-allowed'.length },
      message: 'Class "cursor:not-allowed" from a class: directive conflicts with static class "cursor:pointer" on the same element; one always overrides the other, so the binding cannot switch between them.'
    })])
  })

  test.each([
    ['different properties', '/project/App.vue', `<template><div class="p:8px" :class="{ 'm:4px': x }"></div></template>`],
    ['different variants', '/project/App.vue', `<template><div class="cursor:pointer" :class="{ 'cursor:not-allowed:disabled': x }"></div></template>`],
    ['the same class bound again', '/project/App.vue', `<template><div class="cursor:pointer" :class="{ 'cursor:pointer': x }"></div></template>`],
    ['a longhand over a shorthand', '/project/App.vue', `<template><div class="p:8px" :class="{ 'pt:0': x }"></div></template>`],
    ['a binding on another element', '/project/App.vue', `<template><div class="cursor:pointer"><i :class="{ 'cursor:not-allowed': x }"></i></div></template>`],
    ['two bound classes without a static one', '/project/App.vue', `<template><div :class="{ 'cursor:pointer': a, 'cursor:not-allowed': b }"></div></template>`],
    ['an ignored key', '/project/App.vue', `<template><div class="cursor:pointer" :class="{ defaultVariants: 'cursor:not-allowed' }"></div></template>`],
    // Review round 1, F1: strings the binding compares or passes to a call add no class.
    ['a comparison operand in the binding', '/project/App.vue', `<template><div class="flex" :class="{ 'opacity:.5': status === 'hidden' }"></div></template>`],
    ['a comparison operand in a ternary test', '/project/App.vue', `<template><div class="block" :class="display === 'inline' ? 'p:0' : 'm:0'"></div></template>`],
    ['a call argument in the binding', '/project/App.vue', `<template><div class="cursor:pointer" :class="[fn('cursor:wait')]"></div></template>`],
    ['a Svelte expression inside the static class', '/project/App.svelte', `<div class="cursor:pointer {on ? 'cursor:not-allowed' : ''}"></div>`],
    ['a Svelte directive with other properties', '/project/App.svelte', '<div class="p:8px" class:m:4px={x}></div>'],
    ['Alpine bindings in HTML', '/project/index.html', `<div class="cursor:pointer" :class="{ 'cursor:not-allowed': x }"></div>`]
  ])('does not report %s', (_, filePath, content) => {
    expect(lint(filePath, content)).toEqual([])
  })

  test('follows the rule switch and severity, and offers no fix', () => {
    expect(lint('/project/App.vue', repro, { rules: { ...conflictsOnly.rules, 'no-conflicting-classes': false } })).toEqual([])
    const [diagnostic] = lint('/project/App.vue', repro, { severities: { 'no-conflicting-classes': 'error' } })
    expect(diagnostic.severity).toBe('error')
    expect(diagnostic.fixes).toBeUndefined()
    expect(fixStetCSSContent({ content: repro, filePath: '/project/App.vue', css })).toBe(repro)
  })
})

describe('class conflicts', () => {
  test('finds classes with matching declarations and variants', () => {
    expect(findClassConflicts(['m:10px', 'm:20px', 'm:30px:hover', 'm:40px@dark'], css))
      .toEqual([
        { className: 'm:10px', conflicts: ['m:20px'] }
      ])
  })

  test('ignores invalid classes', () => {
    expect(findClassConflicts(['a', 'hello:world', 'm:10px', 'm:20px'], css))
      .toEqual([
        { className: 'm:10px', conflicts: ['m:20px'] }
      ])
  })

  /**
   * Guards #81: the build keeps a group's valid declarations, so
   * `{display:banana;bg:red}` still sets `background-color` and a later
   * `bg:blue` overrides it. Lint must see the same declarations the build emits.
   *
   * Reverse check: making `generate-valid-rules.ts` drop the reduced group
   * reddens only this test in lint.
   */
  test('compares the valid declarations of a group with an invalid one', () => {
    expect(findClassConflicts(['{display:banana;bg:red}', 'bg:blue'], css))
      .toEqual([
        { className: '{display:banana;bg:red}', conflicts: ['bg:blue'] }
      ])
  })

  test('keeps the last conflicting class', () => {
    expect(findClassConflicts(['m:sm', 'm:md', 'm:lg'], css))
      .toEqual([
        { className: 'm:sm', conflicts: ['m:lg'] },
        { className: 'm:md', conflicts: ['m:lg'] }
      ])
  })
})

describe('partial class conflicts', () => {
  /**
   * Each shorthand's rule sorts before the side's rule in the generated CSS (shorthand before
   * longhand, semantic `b-solid` before `bt-dashed` by name), so the later class always wins.
   */
  test('ignores a later side the generated CSS orders after the shorthand', () => {
    for (const classNames of [
      ['m:0', 'mb:8px'],
      ['m:0', 'mx:-8px'],
      ['m:0:hover', 'mb:8px:hover'],
      ['margin:0', 'margin-bottom:8px'],
      ['mx:md', 'ml:lg'],
      ['p:md', 'px:lg'],
      ['m:md', 'mt:lg'],
      ['p:md', 'pl:lg'],
      ['inset:md', 'top:lg'],
      ['inset:md@sm', 'top:lg@sm'],
      ['r:md', 'rtl:lg'],
      ['border-radius:.375rem', 'border-top-left-radius:.5rem'],
      ['b:1px', 'bt:2px'],
      ['border-width:1px', 'border-top-width:2px'],
      ['b:red-60', 'bt:blue-60'],
      ['border-color:red-60', 'border-left-color:blue-60'],
      ['b-solid', 'bt-dashed'],
      ['border-style:solid', 'border-bottom-style:dotted']
    ]) {
      expect(findPartialClassConflicts(classNames, css), classNames.join(' ')).toEqual([])
    }
  })

  /**
   * `bt-dashed` is a semantic class and `border-style:solid` a shorthand, so `.bt-dashed` is emitted
   * first and the shorthand still sets the top side: the order is read from each class's own rule,
   * not from its canonical spelling `b-solid`, which would sort first.
   */
  test('splits a shorthand whose rule the generated CSS orders after the later side', () => {
    expect(findPartialClassConflicts(['border-style:solid', 'bt-dashed'], css)).toEqual([
      { className: 'border-style:solid', replacement: 'br-solid bb-solid bl-solid', conflict: 'bt-dashed' }
    ])
    expect(findPartialClassConflicts(['border-style:solid', 'bl-dashed'], css)).toEqual([
      { className: 'border-style:solid', replacement: 'bt-solid br-solid bb-solid', conflict: 'bl-dashed' }
    ])
    expect(findPartialClassConflicts(['border-style:solid', 'bt-dashed@sm'], css)).toEqual([])
  })

  test('ignores different variants and fully overridden classes', () => {
    expect(findPartialClassConflicts(['mx:md', 'ml:lg@sm'], css)).toEqual([])
    expect(findPartialClassConflicts(['mx:md', 'mx:lg'], css)).toEqual([])
    expect(findPartialClassConflicts(['mx:md', 'm:lg'], css)).toEqual([])
  })

  test('ignores unsupported partial conflict families', () => {
    expect(findPartialClassConflicts(['b:1px', 'bt:2px@sm'], css)).toEqual([])
    expect(findPartialClassConflicts(['b:1px', 'b:2px'], css)).toEqual([])
    expect(findPartialClassConflicts(['b:1px', 'bx:2px'], css)).toEqual([])
    expect(findPartialClassConflicts(['ix:md', 'ixs:lg'], css)).toEqual([])
    expect(findPartialClassConflicts(['r:md|lg', 'rtl:xl'], css)).toEqual([])
    expect(findPartialClassConflicts(['unknown-class', 'btn'], css)).toEqual([])
  })
})

describe('class validation issues', () => {
  test('reports invalid generated CSS', () => {
    expect(getClassValidationIssues('text-decoration:bad()', css)).toMatchObject([
      { kind: 'invalid', className: 'text-decoration:bad()' }
    ])
  })

  test('reports unknown classes only when requested', () => {
    expect(getClassValidationIssues('unknown-class', css)).toEqual([])
    expect(getClassValidationIssues('unknown-class', css, { disallowUnknownClass: true })).toEqual([
      {
        kind: 'unknown',
        className: 'unknown-class',
        message: 'Unknown StetCSS class "unknown-class". It is not generated by the active manifest.'
      }
    ])
    expect(getClassValidationIssues('unknown-class', css, { disallowUnknownClass: true, displayClassName: 'raw-class' })[0]?.message)
      .toBe('Unknown StetCSS class "raw-class". It is not generated by the active manifest.')
  })

  /**
   * Prevents: a leftover spacing `x` class (#162) being reported differently from any other class
   * the manifest does not generate. `padding:4x` is invalid native CSS, so `p:4x` generates no
   * CSS: silent by default, and the generic unknown-class message under `disallowUnknownClass`.
   * No dedicated "x was removed" diagnostic exists (#4 ruling, precedent #17).
   * Reverse-checked: restoring the `<number>x` → base-unit conversion in the engine (rebuilt) reds
   * only the `disallowUnknownClass` assertion.
   */
  test('treats a leftover spacing x class as an unknown class', () => {
    expect(getClassValidationIssues('p:4x', css)).toEqual([])
    expect(getClassValidationIssues('p:4x', css, { disallowUnknownClass: true })).toEqual([
      {
        kind: 'unknown',
        className: 'p:4x',
        message: 'Unknown StetCSS class "p:4x". It is not generated by the active manifest.'
      }
    ])
  })

  /**
   * Prevents: a project that mixes component-library or BEM classes (`button-tertiary`) with
   * StetCSS having every such class reported once `disallowUnknownClass` is on, with no way to
   * exclude them (#277). Each `ignoredClasses` entry is a regex source matched against the whole
   * class name, like `ignoredKeys`; it silences only unknown-class reports.
   */
  test('skips unknown classes matching an ignoredClasses pattern', () => {
    const options = { disallowUnknownClass: true, ignoredClasses: ['button-.*', 'card__\\w+'] }
    expect(getClassValidationIssues('button-tertiary', css, options)).toEqual([])
    expect(getClassValidationIssues('card__title', css, options)).toEqual([])
    // Whole-name match: a pattern matching only part of the class does not exclude it.
    expect(getClassValidationIssues('my-button-tertiary', css, options)).toEqual([
      {
        kind: 'unknown',
        className: 'my-button-tertiary',
        message: 'Unknown StetCSS class "my-button-tertiary". It is not generated by the active manifest.'
      }
    ])
    expect(getClassValidationIssues('card__title--big', css, options)).toHaveLength(1)
  })

  /**
   * Prevents (#293): classes the project defines in its own CSS (an entry's `.my-btn`, a component
   * `<style>` block's `.card__title`) being reported as unknown. Only the exact names are known: a
   * typo next to them (`flexx`) and a class nothing defines keep their report, which an
   * `ignoredClasses` pattern wide enough for BEM would not.
   */
  test('skips unknown classes the project defines', () => {
    const options = { disallowUnknownClass: true, definedClasses: new Set(['card__title', 'my-btn']) }
    expect(getClassValidationIssues('card__title', css, options)).toEqual([])
    expect(getClassValidationIssues('my-btn', css, options)).toEqual([])
    expect(getClassValidationIssues('flexx', css, options)).toEqual([
      {
        kind: 'unknown',
        className: 'flexx',
        message: 'Unknown StetCSS class "flexx". It is not generated by the active manifest.'
      }
    ])
    expect(getClassValidationIssues('card__title--big', css, options)).toHaveLength(1)
    expect(getClassValidationIssues('text-decoration:bad()', css, { ...options, definedClasses: new Set(['text-decoration:bad()']) })).toMatchObject([
      { kind: 'invalid', className: 'text-decoration:bad()' }
    ])
  })

  /**
   * Prevents (#293 review F1): `@compose` takes StetCSS classes only, and the build fails on a class
   * the project defines in native CSS (`Invalid @compose class`), so `definedClasses` must not
   * silence it there, while the same class in markup stays known.
   */
  test('keeps reporting a defined class passed to @compose as unknown', () => {
    const ruleOptions = { 'no-invalid-classes': { disallowUnknownClass: true, definedClasses: new Set(['my-btn']) } }
    expect(lintStetCSSContent({
      content: '.z { @compose my-btn; }\n',
      filePath: '/project/src/other.css',
      css,
      rules: { 'no-invalid-classes': true },
      ruleOptions
    }).diagnostics
      .filter((diagnostic) => diagnostic.code === 'unknown-class')
      .map((diagnostic) => [diagnostic.sourceKind, diagnostic.data?.className])).toEqual([['compose-directive', 'my-btn']])
    expect(lintStetCSSContent({
      content: '<div class="my-btn"></div>',
      filePath: '/project/index.html',
      css,
      rules: { 'no-invalid-classes': true },
      ruleOptions
    }).diagnostics.filter((diagnostic) => diagnostic.code === 'unknown-class')).toEqual([])
  })

  test('passes definedClasses from content rule options to class lists', () => {
    const content = '<template>\n  <div class="card__title my-btn flexx">title</div>\n</template>\n'
    expect(lintStetCSSContent({
      content,
      filePath: '/project/src/Card.vue',
      css,
      rules: { 'no-invalid-classes': true },
      ruleOptions: { 'no-invalid-classes': { disallowUnknownClass: true, definedClasses: new Set(['card__title', 'my-btn']) } }
    }).diagnostics
      .filter((diagnostic) => diagnostic.code === 'unknown-class')
      .map((diagnostic) => diagnostic.data?.className)).toEqual(['flexx'])
  })

  test('keeps reporting invalid CSS for classes matching an ignoredClasses pattern', () => {
    expect(getClassValidationIssues('text-decoration:bad()', css, { disallowUnknownClass: true, ignoredClasses: ['text-decoration:.*'] })).toMatchObject([
      { kind: 'invalid', className: 'text-decoration:bad()' }
    ])
  })

  test('applies ignoredClasses through lintStetCSSContent ruleOptions', () => {
    const result = lintStetCSSContent({
      content: '<div class="button-tertiary foo:bar"></div>',
      filePath: 'index.html',
      css,
      rules: { 'no-invalid-classes': true },
      ruleOptions: { 'no-invalid-classes': { disallowUnknownClass: true, ignoredClasses: ['button-.*'] } }
    })
    expect(result.diagnostics.map((diagnostic) => diagnostic.message)).toEqual([
      'Unknown StetCSS class "foo:bar". It is not generated by the active manifest.'
    ])
  })

  test('escapes quoted class names in diagnostic messages', () => {
    expect(getClassValidationIssues('unknown:"value"', css, { disallowUnknownClass: true })[0]?.message)
      .toBe('Unknown StetCSS class "unknown:\\"value\\"". It is not generated by the active manifest.')
    expect(createInvalidClassesReport('unknown:\\\"value\\\"', css, { disallowUnknownClass: true, unescape: '"' }).diagnostics[0]?.message)
      .toBe('Unknown StetCSS class "unknown:\\"value\\"". It is not generated by the active manifest.')
  })
})

describe('raw value policy', () => {
  test('reports raw values in token-backed utilities', () => {
    expect(findUnapprovedRawValueClasses(['font:15px', 'm:17px', 'fg:#123456'], css)).toEqual([
      { className: 'font:15px', key: 'font', value: '15px', properties: ['font-size'] },
      { className: 'm:17px', key: 'm', value: '17px', properties: ['margin'] },
      { className: 'fg:#123456', key: 'fg', value: '#123456', properties: ['color'] }
    ])
  })

  test('ignores token, static, invalid, unknown, and component classes', () => {
    const componentCSS = createCSSWithNativeDeclarations(createPresetManifest({
      utilities: [
        {
          name: 'btn',
          type: UtilityType.Semantic,
          layer: 'components',
          declarations: { display: 'block' }
        }
      ]
    }))
    expect(findUnapprovedRawValueClasses([
      'font:md',
      'm:md',
      'm:md|lg',
      'fg:red-60',
      'text-center',
      'font:error',
      'unknown-class',
      'btn'
    ], componentCSS)).toEqual([])
  })

  test('allows raw values by property, key, pattern, or full opt-out', () => {
    expect(findUnapprovedRawValueClasses(['w:50%'], css, { allowProperties: ['width'] })).toEqual([])
    expect(findUnapprovedRawValueClasses(['w:50%'], css, { allowProperties: ['w'] })).toEqual([])
    expect(findUnapprovedRawValueClasses(['m:calc(1rem+1px)'], css, { allowedPatterns: ['^calc\\('] })).toEqual([])
    expect(findUnapprovedRawValueClasses(['font:15px'], css, { allowRawValues: true })).toEqual([])
  })

  test('applies raw value allowed patterns to individual multi-value segments', () => {
    expect(findUnapprovedRawValueClasses(['m:md|calc(1rem+1px)', 'm:calc(1rem+1px)|md'], css, {
      allowedPatterns: ['^calc\\(']
    })).toEqual([])
    expect(findUnapprovedRawValueClasses(['m:md|17px', 'm:calc(1rem+1px)|18px', 'm:19px|20px'], css, {
      allowedPatterns: ['^calc\\(']
    })).toEqual([
      { className: 'm:md|17px', key: 'm', value: '17px', properties: ['margin'] },
      { className: 'm:calc(1rem+1px)|18px', key: 'm', value: '18px', properties: ['margin'] },
      { className: 'm:19px|20px', key: 'm', value: '19px|20px', properties: ['margin'] }
    ])
  })

  test('uses active manifest tokens without treating registry fields as token namespaces', () => {
    expect(findUnapprovedRawValueClasses(['m:card', 'm:17px'], customCSS)).toEqual([
      { className: 'm:17px', key: 'm', value: '17px', properties: ['margin'] }
    ])
    expect(findUnapprovedRawValueClasses(['--space:17px'], registryFieldCSS)).toEqual([])
  })
})

describe('canonical class suggestions', () => {
  test('suggests static utilities, theme tokens, and property aliases', () => {
    expect(suggestCanonicalClassName('text-align:center:hover@sm', css)).toBe('text-center:hover@sm')
    expect(suggestCanonicalClassName('font:16px', css)).toBe('font:md')
    expect(suggestCanonicalClassName('margin:md', css)).toBe('m:md')
  })

  test('suggests static utility aliases from generated declarations', () => {
    expect(suggestCanonicalClassName('position:relative', css)).toBe('rel')
    expect(suggestCanonicalClassName('display:none', css)).toBe('hidden')
    expect(suggestCanonicalClassName('visibility:hidden', css)).toBe('invisible')
    expect(suggestCanonicalClassName('height:100vh', css)).toBe('vh')
    expect(suggestCanonicalClassName('width:100vw', css)).toBe('vw')
    expect(suggestCanonicalClassName('aspect-ratio:1/1', css)).toBe('square')
  })

  test('suggests multi-value theme tokens', () => {
    expect(suggestCanonicalClassName('m:1rem|1.5rem', css)).toBe('m:md|lg')
    expect(suggestCanonicalClassName('p:.5rem|1rem', css)).toBe('p:xs|md')
    expect(suggestCanonicalClassName('r:.25rem|.375rem', css)).toBe('r:sm|md')
  })

  test('suggests theme tokens from CSS variable references', () => {
    expect(suggestCanonicalClassName('m:var(--spacing-md)', css)).toBe('m:md')
    expect(suggestCanonicalClassName('r:var(--radius-md)', css)).toBe('r:md')
    expect(suggestCanonicalClassName('fg:var(--color-red-60)', css)).toBe('fg:red-60')
  })

  test('suggests canonical condition suffix order', () => {
    expect(suggestCanonicalClassName('block@dark@sm', css)).toBe('block@sm@dark')
    expect(suggestCanonicalClassName('block:hover@dark@sm', css)).toBe('block:hover@sm@dark')
    expect(suggestCanonicalClassName('block!@dark@sm', css)).toBe('block!@sm@dark')
    expect(suggestCanonicalClassName('font:16px@dark@sm', css)).toBe('font:md@sm@dark')
    expect(suggestCanonicalClassName('text-align:center@dark@sm', css)).toBe('text-center@sm@dark')
  })

  test('combines condition order independently with canonical suggestion options', () => {
    expect(suggestCanonicalClassName('font:16px@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferConditionOrder: false
    })).toBe('font:md@dark@sm')
    expect(suggestCanonicalClassName('font:16px@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferThemeTokens: false
    })).toBe('font:16px@sm@dark')
    expect(suggestCanonicalClassName('font:16px@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferConditionOrder: false,
      preferThemeTokens: false
    })).toBeUndefined()
    expect(suggestCanonicalClassName('margin:md@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferPropertyAliases: false
    })).toBe('margin:md@sm@dark')
    expect(suggestCanonicalClassName('m:var(--spacing-md)@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferVariableReferences: false
    })).toBe('m:var(--spacing-md)@sm@dark')
    expect(suggestCanonicalClassName('m:1rem|1.5rem@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferMultiValueTokens: false
    })).toBe('m:1rem|1.5rem@sm@dark')
  })

  test('uses custom manifest modes, breakpoints, tokens, and utilities', () => {
    expect(suggestCanonicalClassName('block@midnight@tablet', customCSS)).toBe('block@tablet@midnight')
    expect(suggestCanonicalClassName('m:1.25rem@midnight@tablet', customCSS)).toBe('m:card@tablet@midnight')
    expect(suggestCanonicalClassName('content-visibility:auto', customCSS)).toBe('content-auto')
  })

  test('does not treat custom variants or component utilities as utilities-only canonical targets', () => {
    expect(customCSS.generate('block@midnight@wide')).toHaveLength(1)
    expect(suggestCanonicalClassName('block@midnight@wide', customCSS)).toBeUndefined()
    expect(suggestCanonicalClassName('btn@midnight@tablet', customCSS)).toBeUndefined()
  })

  test('ignores manifest-carried key alias and native namespace registry fields', () => {
    expect(suggestCanonicalClassName('margin:card', registryFieldCSS)).toBe('m:card')
    expect(suggestCanonicalClassName('--space:card', registryFieldCSS)).toBeUndefined()
  })

  test('does not suggest partial multi-value or unknown variable tokens', () => {
    expect(suggestCanonicalClassName('m:1rem|1.125rem', css)).toBeUndefined()
    expect(suggestCanonicalClassName('m:var(--spacing-unknown)', css)).toBeUndefined()
  })

  test('does not suggest unsafe condition or selector suffix order', () => {
    expect(suggestCanonicalClassName('block@sm:hover', css)).toBeUndefined()
    expect(suggestCanonicalClassName('block:focus:hover', css)).toBeUndefined()
    expect(suggestCanonicalClassName('block@start@sm', css)).toBeUndefined()
    expect(suggestCanonicalClassName('block@print@sm', css)).toBeUndefined()
    expect(suggestCanonicalClassName('block@supports(display:grid)@sm', css)).toBeUndefined()
    expect(suggestCanonicalClassName('font:error@dark@sm', css)).toBeUndefined()
    expect(suggestCanonicalClassName('unknown-class@dark@sm', css)).toBeUndefined()
  })

  test('respects canonical suggestion options', () => {
    expect(suggestCanonicalClassName('display:block', css, {
      ...defaultCanonicalClassNameOptions,
      preferStaticUtilities: false
    })).toBeUndefined()
    expect(suggestCanonicalClassName('font:16px', css, {
      ...defaultCanonicalClassNameOptions,
      preferThemeTokens: false
    })).toBeUndefined()
    expect(suggestCanonicalClassName('margin:md', css, {
      ...defaultCanonicalClassNameOptions,
      preferPropertyAliases: false
    })).toBeUndefined()
    expect(suggestCanonicalClassName('m:var(--spacing-md)', css, {
      ...defaultCanonicalClassNameOptions,
      preferVariableReferences: false
    })).toBeUndefined()
    expect(suggestCanonicalClassName('m:1rem|1.5rem', css, {
      ...defaultCanonicalClassNameOptions,
      preferMultiValueTokens: false
    })).toBeUndefined()
    expect(suggestCanonicalClassName('block@dark@sm', css, {
      ...defaultCanonicalClassNameOptions,
      preferConditionOrder: false
    })).toBeUndefined()
  })

  test('does not suggest component-layer semantic utilities', () => {
    const componentCSS = createCSSWithNativeDeclarations(createPresetManifest({
      utilities: [
        {
          name: 'btn',
          type: UtilityType.Semantic,
          layer: 'components',
          declarations: { display: 'block' }
        }
      ]
    }))
    expect(suggestCanonicalClassName('btn', componentCSS)).toBeUndefined()
    expect(suggestCanonicalClassName('btn@dark@sm', componentCSS)).toBeUndefined()
  })
})

describe('canonical class group suggestions', () => {
  test('suggests size composition utilities', () => {
    expect(suggestCanonicalClassGroups(['w:md', 'h:md'], css)).toEqual([
      { classNames: ['w:md', 'h:md'], recommended: 'size:md' }
    ])
    expect(suggestCanonicalClassGroups(['width:md', 'height:md'], css)).toEqual([
      { classNames: ['width:md', 'height:md'], recommended: 'size:md' }
    ])
    expect(suggestCanonicalClassGroups(['w:1rem', 'h:1rem'], css)).toEqual([
      { classNames: ['w:1rem', 'h:1rem'], recommended: 'size:1rem' }
    ])
    expect(suggestCanonicalClassGroups(['w:md:hover', 'h:md:hover'], css)).toEqual([
      { classNames: ['w:md:hover', 'h:md:hover'], recommended: 'size:md:hover' }
    ])
  })

  test('suggests min and max size composition utilities', () => {
    expect(suggestCanonicalClassGroups(['min-w:md', 'min-h:md'], css)).toEqual([
      { classNames: ['min-w:md', 'min-h:md'], recommended: 'min-size:md' }
    ])
    expect(suggestCanonicalClassGroups(['max-w:md', 'max-h:md'], css)).toEqual([
      { classNames: ['max-w:md', 'max-h:md'], recommended: 'max-size:md' }
    ])
  })

  test('suggests spacing axis composition utilities', () => {
    expect(suggestCanonicalClassGroups(['mt:md', 'mb:md'], css)).toEqual([
      { classNames: ['mt:md', 'mb:md'], recommended: 'my:md' }
    ])
    expect(suggestCanonicalClassGroups(['ml:md', 'mr:md'], css)).toEqual([
      { classNames: ['ml:md', 'mr:md'], recommended: 'mx:md' }
    ])
    expect(suggestCanonicalClassGroups(['pt:md', 'pb:md'], css)).toEqual([
      { classNames: ['pt:md', 'pb:md'], recommended: 'py:md' }
    ])
    expect(suggestCanonicalClassGroups(['pl:md', 'pr:md'], css)).toEqual([
      { classNames: ['pl:md', 'pr:md'], recommended: 'px:md' }
    ])
    expect(suggestCanonicalClassGroups(['mt:md:hover@sm', 'mb:md:hover@sm'], css)).toEqual([
      { classNames: ['mt:md:hover@sm', 'mb:md:hover@sm'], recommended: 'my:md:hover@sm' }
    ])
  })

  test('suggests spacing axis composition after canonicalization', () => {
    expect(suggestCanonicalClassGroups(['margin-top:md', 'margin-bottom:md'], css)).toEqual([
      { classNames: ['margin-top:md', 'margin-bottom:md'], recommended: 'my:md' }
    ])
    expect(suggestCanonicalClassGroups(['padding-left:1rem', 'padding-right:1rem'], css)).toEqual([
      { classNames: ['padding-left:1rem', 'padding-right:1rem'], recommended: 'px:md' }
    ])
    expect(suggestCanonicalClassGroups(['mt:md@dark@sm', 'mb:md@dark@sm'], css)).toEqual([
      { classNames: ['mt:md@dark@sm', 'mb:md@dark@sm'], recommended: 'my:md@sm@dark' }
    ])
  })

  test('does not suggest unsafe composition groups', () => {
    expect(suggestCanonicalClassGroups(['w:md', 'h:lg'], css)).toEqual([])
    expect(suggestCanonicalClassGroups(['w:md', 'h:md@sm'], css)).toEqual([])
    expect(suggestCanonicalClassGroups(['w:error', 'h:md'], css)).toEqual([])
    expect(suggestCanonicalClassGroups(['mt:md', 'mb:lg'], css)).toEqual([])
    expect(suggestCanonicalClassGroups(['mt:md', 'mb:md@sm'], css)).toEqual([])
    expect(suggestCanonicalClassGroups(['mt:error', 'mb:md'], css)).toEqual([])
    expect(suggestCanonicalClassGroups(['w:md', 'h:md'], css, {
      ...defaultCanonicalClassNameOptions,
      preferCompositionUtilities: false
    })).toEqual([])
  })
})

describe('canonical compose directive suggestions', () => {
  test('keeps canonical utilities and extracts native declarations', () => {
    expect(suggestCanonicalComposeDirective('text-align:center contain:content', css)).toEqual({
      suggestions: [
        {
          actual: 'text-align:center',
          recommended: 'text-center',
          classNames: ['text-align:center'],
          kind: 'class'
        },
        {
          actual: 'contain:content',
          recommended: 'contain: content',
          classNames: ['contain:content'],
          kind: 'native-declaration'
        }
      ],
      structuralChange: true,
      replacement: '@compose text-center;\ncontain: content;'
    })
  })

  /**
   * Prevents: the canonical `@compose` rewrite turning `block@dark` or `hidden@light` into the
   * removed `@dark {}` / `@light {}` blocks, which the compiler rejects, so applying the
   * suggestion breaks the build.
   * Reverse-checked: `if (token === 'dark') return '@dark'` in `variantKeyword` reds this test plus
   * the matching ESLint `prefer-canonical-classes` autofix case.
   */
  test('extracts variant suffixes into variant blocks', () => {
    expect(suggestCanonicalComposeDirective('bg:blue-60:hover@sm block@dark hidden@light', css)).toEqual({
      suggestions: [
        {
          actual: 'bg:blue-60:hover@sm',
          recommended: '&:hover { @variant sm { @compose bg:blue-60; } }',
          classNames: ['bg:blue-60:hover@sm'],
          kind: 'variant-block'
        },
        {
          actual: 'block@dark',
          recommended: '@variant dark { @compose block; }',
          classNames: ['block@dark'],
          kind: 'variant-block'
        },
        {
          actual: 'hidden@light',
          recommended: '@variant light { @compose hidden; }',
          classNames: ['hidden@light'],
          kind: 'variant-block'
        }
      ],
      structuralChange: true,
      replacement: '&:hover { @variant sm { @compose bg:blue-60; } }\n@variant dark { @compose block; }\n@variant light { @compose hidden; }'
    })
  })

  test('extracts important native declarations', () => {
    expect(suggestCanonicalComposeDirective('contain:content!', css)).toEqual({
      suggestions: [
        {
          actual: 'contain:content!',
          recommended: 'contain: content !important',
          classNames: ['contain:content!'],
          kind: 'native-declaration'
        }
      ],
      structuralChange: true,
      replacement: 'contain: content !important;'
    })
  })

  test('does not extract token-backed, semantic, or alias classes as native declarations', () => {
    expect(suggestCanonicalComposeDirective('font:16px block width:10px', css, {
      ...defaultCanonicalClassNameOptions,
      preferThemeTokens: false,
      preferStaticUtilities: false,
      preferPropertyAliases: false
    })).toBeUndefined()
  })

  test('reports duplicate native declarations without autofix', () => {
    expect(suggestCanonicalComposeDirective('contain:content contain:none', css)).toEqual({
      suggestions: [
        {
          actual: 'contain:content',
          recommended: 'contain: content',
          classNames: ['contain:content'],
          kind: 'native-declaration'
        },
        {
          actual: 'contain:none',
          recommended: 'contain: none',
          classNames: ['contain:none'],
          kind: 'native-declaration'
        }
      ],
      structuralChange: true
    })
  })
})

test('exports default lint target settings', () => {
  expect(defaultClassLintSettings.classAttributes).toEqual(['class', 'className'])
  expect(defaultClassLintSettings.classFunctions).toContain('clsx')
  expect(defaultClassLintSettings.ignoredKeys).toContain('compoundVariants')
})
