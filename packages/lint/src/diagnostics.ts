import type { StetCSS } from '@stet-css/engine'
import { parseStetCSSClassList, type StetCSSClassListItem } from '@stet-css/lexer'
import type { ClassValidationOptions } from './get-class-validation-issues'
import getClassValidationIssues from './get-class-validation-issues'
import type { StetCSSClassListEditOptions } from './class-list-edits'
import {
  removeClassNamesFromClassList,
  replaceClassGroupInClassList,
  replaceClassNameInClassList,
  sortClassList
} from './class-list-edits'
import findClassConflicts, { type ClassConflict } from './find-class-conflicts'
import findElementClassConflicts from './find-element-class-conflicts'
import findPartialClassConflicts from './find-partial-class-conflicts'
import type { RawValuePolicyOptions } from './find-unapproved-raw-value-classes'
import findUnapprovedRawValueClasses from './find-unapproved-raw-value-classes'
import type { CanonicalClassNameOptions } from './suggest-canonical-class-name'
import { defaultCanonicalClassNameOptions } from './suggest-canonical-class-name'
import suggestCanonicalClassGroups from './suggest-canonical-class-groups'
import suggestCanonicalClassName from './suggest-canonical-class-name'
import suggestCanonicalComposeDirective from './suggest-canonical-compose-directive'
import {
  formatClassList,
  formatClassName,
  quoteDiagnosticValue
} from './diagnostic-format'

export type StetCSSLintRuleId =
  | 'sort-classes'
  | 'no-invalid-classes'
  | 'no-conflicting-classes'
  | 'prefer-canonical-classes'
  | 'no-unapproved-raw-values'

export type StetCSSLintDiagnosticSeverity = 'error' | 'warning'

export interface StetCSSLintRange {
  start: number
  end: number
}

export interface StetCSSLintFix {
  range: StetCSSLintRange
  text: string
  scope?: 'class-list' | 'directive'
}

export type StetCSSLintDiagnosticData = Record<string, string | number | boolean | string[] | null | undefined>

export interface StetCSSLintDiagnostic {
  ruleId: StetCSSLintRuleId
  code: string
  message: string
  severity: StetCSSLintDiagnosticSeverity
  range: StetCSSLintRange
  data?: StetCSSLintDiagnosticData
  fix?: StetCSSLintFix
}

export interface StetCSSLintReport {
  diagnostics: StetCSSLintDiagnostic[]
}

export interface StetCSSLintReportOptions extends StetCSSClassListEditOptions {
  severity?: StetCSSLintDiagnosticSeverity
}

export interface StetCSSInvalidClassesReportOptions extends StetCSSLintReportOptions, ClassValidationOptions { }

export type StetCSSConflictingClassesReportOptions = StetCSSLintReportOptions

/** One class on an element, at a range in the caller's coordinates. */
export interface StetCSSElementClass {
  className: string
  range: StetCSSLintRange
}

/** A class a binding may add to the element. */
export interface StetCSSElementAddedClass extends StetCSSElementClass {
  /** Where the class comes from, as the message names it: `:class`, `v-bind:class`, `a class: directive`. */
  origin: string
}

/** The classes one element gets from its static `class` and from the bindings that add to it. */
export interface StetCSSElementClasses {
  staticClasses: StetCSSElementClass[]
  addedClasses: StetCSSElementAddedClass[]
}

export interface StetCSSCanonicalClassesReportOptions extends StetCSSLintReportOptions, CanonicalClassNameOptions { }

export interface StetCSSUnapprovedRawValueClassesReportOptions extends StetCSSLintReportOptions, RawValuePolicyOptions { }

export interface StetCSSClassListLintReportOptions extends StetCSSInvalidClassesReportOptions, RawValuePolicyOptions, CanonicalClassNameOptions {
  rules?: Partial<Record<StetCSSLintRuleId, boolean>>
  severities?: Partial<Record<StetCSSLintRuleId, StetCSSLintDiagnosticSeverity>>
}

const defaultSeverityByRule: Record<StetCSSLintRuleId, StetCSSLintDiagnosticSeverity> = {
  'sort-classes': 'warning',
  'no-invalid-classes': 'error',
  'no-conflicting-classes': 'warning',
  'prefer-canonical-classes': 'warning',
  'no-unapproved-raw-values': 'warning'
}

function createReport(diagnostics: StetCSSLintDiagnostic[] = []): StetCSSLintReport {
  return { diagnostics }
}

function resolveSeverity(ruleId: StetCSSLintRuleId, severity?: StetCSSLintDiagnosticSeverity) {
  return severity || defaultSeverityByRule[ruleId]
}

function wholeClassListRange(classList: string): StetCSSLintRange {
  return { start: 0, end: classList.length }
}

function wholeClassListFix(classList: string, text: string): StetCSSLintFix | undefined {
  return classList === text
    ? undefined
    : {
      range: wholeClassListRange(classList),
      text,
      scope: 'class-list'
    }
}

function parseClassList(classList: string, options: StetCSSClassListEditOptions = {}) {
  return parseStetCSSClassList(classList, {
    preserveSpaces: true,
    ...options
  })
}

function classItems(items: StetCSSClassListItem[]) {
  return items.filter((item) => item.type === 'class')
}

function classValues(items: StetCSSClassListItem[]) {
  return classItems(items).map((item) => item.token)
}

function createClassItemQueues(items: StetCSSClassListItem[]) {
  const queues = new Map<string, StetCSSClassListItem[]>()
  for (const item of classItems(items)) {
    const queue = queues.get(item.token)
    if (queue) {
      queue.push(item)
    } else {
      queues.set(item.token, [item])
    }
  }
  return queues
}

function findClassItem(items: StetCSSClassListItem[], className: string) {
  return classItems(items).find((item) => item.token === className)
}

function toRange(item: StetCSSClassListItem | undefined, fallback: StetCSSLintRange): StetCSSLintRange {
  return item
    ? { start: item.start, end: item.end }
    : fallback
}

function formatFullConflictMessage(conflicts: ClassConflict[], removedClassNames: string[], keptClassNames: string[]) {
  const removedPlural = removedClassNames.length !== 1
  const keptPlural = keptClassNames.length !== 1
  const importantCount = conflicts.filter(({ important }) => important).length
  const keptReason = !importantCount ? 'later ' : importantCount === conflicts.length ? 'important ' : ''
  return [
    `Remove ${removedPlural ? 'classes' : 'class'} ${formatClassList(removedClassNames)}`,
    `${removedPlural ? 'they are' : 'it is'} overridden by ${keptReason}${keptPlural ? 'classes' : 'class'} ${formatClassList(keptClassNames)}.`
  ].join('; ')
}

function formatPartialConflictMessage(actual: string, replacement: string, conflict: string) {
  return `Replace ${formatClassName(actual)} with ${formatClassList(replacement)}; later class ${formatClassName(conflict)} overrides part of ${formatClassName(actual)}.`
}

function formatElementConflictMessage(className: string, origin: string, conflicts: string[]) {
  const plural = conflicts.length !== 1
  return `Class ${formatClassName(className)} from ${origin} conflicts with static ${plural ? 'classes' : 'class'} ${formatClassList(conflicts)} on the same element; one always overrides the other, so the binding cannot switch between them.`
}

function formatCanonicalClassMessage(actual: string, recommended: string) {
  return `Use canonical class ${formatClassName(recommended)} instead of ${formatClassList(actual)}.`
}

function formatCanonicalComposeMessage(actual: string, recommended: string, kind: string) {
  if (kind === 'native-declaration') {
    return `Use CSS declaration \`${recommended}\` instead of class ${formatClassName(actual)}.`
  }
  if (kind === 'variant-block') {
    return `Move class ${formatClassName(actual)} into the canonical @compose block.`
  }
  return formatCanonicalClassMessage(actual, recommended)
}

export function createSortClassesReport(
  classList: string,
  css: StetCSS,
  options: StetCSSLintReportOptions = {}
): StetCSSLintReport {
  const items = parseClassList(classList, options)
  if (classItems(items).length <= 1) return createReport()

  const fixedText = sortClassList(classList, css, options)
  const fix = wholeClassListFix(classList, fixedText)
  if (!fix) return createReport()

  const actual = classValues(items).join(' ')
  const expected = classValues(parseClassList(fixedText, options)).join(' ')
  return createReport([{
    ruleId: 'sort-classes',
    code: 'invalid-class-order',
    message: `Sort classes into the expected order: ${formatClassList(expected)}.`,
    severity: resolveSeverity('sort-classes', options.severity),
    range: wholeClassListRange(classList),
    data: {
      actual,
      expected
    },
    fix
  }])
}

export function createInvalidClassesReport(
  classList: string,
  css: StetCSS,
  options: StetCSSInvalidClassesReportOptions = {}
): StetCSSLintReport {
  const items = parseClassList(classList, options)
  const diagnostics: StetCSSLintDiagnostic[] = []

  for (const item of classItems(items)) {
    const issues = getClassValidationIssues(item.token, css, {
      disallowUnknownClass: options.disallowUnknownClass,
      ignoredClasses: options.ignoredClasses,
      definedClasses: options.definedClasses
    })
    for (const issue of issues) {
      diagnostics.push({
        ruleId: 'no-invalid-classes',
        code: issue.kind === 'invalid' ? 'invalid-class' : 'unknown-class',
        message: issue.message,
        severity: resolveSeverity('no-invalid-classes', options.severity),
        range: { start: item.start, end: item.end },
        data: {
          className: issue.className,
          kind: issue.kind,
          message: issue.message
        }
      })
    }
  }

  return createReport(diagnostics)
}

export function createConflictingClassesReport(
  classList: string,
  css: StetCSS,
  options: StetCSSConflictingClassesReportOptions = {}
): StetCSSLintReport {
  const items = parseClassList(classList, options)
  const values = classValues(items)
  const fallbackRange = wholeClassListRange(classList)
  const severity = resolveSeverity('no-conflicting-classes', options.severity)
  const conflicts = findClassConflicts(values, css)

  if (conflicts.length) {
    const classNamesToRemove = conflicts.map(({ className }) => className)
    const keptClassNames = [...new Set(conflicts.flatMap(({ conflicts }) => conflicts))]
    const fixedText = removeClassNamesFromClassList(classList, classNamesToRemove, options)
    const firstClassItem = findClassItem(items, classNamesToRemove[0])
    const message = formatFullConflictMessage(conflicts, classNamesToRemove, keptClassNames)
    return createReport([{
      ruleId: 'no-conflicting-classes',
      code: 'conflicting-class',
      message,
      severity,
      range: toRange(firstClassItem, fallbackRange),
      data: {
        message,
        classNames: classNamesToRemove,
        conflicts: keptClassNames,
        removed: classNamesToRemove.join(' '),
        kept: keptClassNames.join(' ')
      },
      fix: wholeClassListFix(classList, fixedText)
    }])
  }

  const partialConflicts = findPartialClassConflicts(values, css)
  if (!partialConflicts.length) return createReport()

  let fixedText = classList
  for (const conflict of partialConflicts) {
    fixedText = replaceClassNameInClassList(fixedText, conflict.className, conflict.replacement, options)
  }

  const queues = createClassItemQueues(items)
  const diagnostics: StetCSSLintDiagnostic[] = []
  for (const conflict of partialConflicts) {
    const classItem = queues.get(conflict.className)?.shift()
    diagnostics.push({
      ruleId: 'no-conflicting-classes',
      code: 'partially-conflicting-class',
      message: formatPartialConflictMessage(conflict.className, conflict.replacement, conflict.conflict),
      severity,
      range: toRange(classItem, fallbackRange),
      data: {
        actual: conflict.className,
        replacement: conflict.replacement,
        conflict: conflict.conflict
      },
      fix: wholeClassListFix(classList, fixedText)
    })
  }

  return createReport(diagnostics)
}

/**
 * `no-conflicting-classes` across the lists one element merges: each class a binding may add
 * that fully conflicts with a static class is reported at the added class. Which of the two applies
 * follows the generated CSS, not the binding's condition, and which one to keep depends on intent,
 * so there is no fix. Ranges are passed through in the caller's coordinates.
 */
export function createElementConflictingClassesReport(
  element: StetCSSElementClasses,
  css: StetCSS,
  options: Pick<StetCSSLintReportOptions, 'severity'> = {}
): StetCSSLintReport {
  if (!element.staticClasses.length || !element.addedClasses.length) return createReport()
  const severity = resolveSeverity('no-conflicting-classes', options.severity)
  const conflicts = findElementClassConflicts(
    element.staticClasses.map(({ className }) => className),
    element.addedClasses.map(({ className }) => className),
    css
  )
  return createReport(conflicts.map(({ index, className, conflicts }) => {
    const { origin, range } = element.addedClasses[index]
    const message = formatElementConflictMessage(className, origin, conflicts)
    return {
      ruleId: 'no-conflicting-classes',
      code: 'conflicting-element-class',
      message,
      severity,
      range: { start: range.start, end: range.end },
      data: {
        message,
        className,
        origin,
        conflicts
      }
    }
  }))
}

export function createCanonicalClassesReport(
  classList: string,
  css: StetCSS,
  options: StetCSSCanonicalClassesReportOptions = {}
): StetCSSLintReport {
  const resolvedOptions = {
    ...defaultCanonicalClassNameOptions,
    ...options
  }
  const items = parseClassList(classList, options)
  const values = classValues(items)
  const fallbackRange = wholeClassListRange(classList)
  const severity = resolveSeverity('prefer-canonical-classes', options.severity)
  const groupSuggestions = suggestCanonicalClassGroups(values, css, resolvedOptions)
  const coveredClassNames = new Set(groupSuggestions.flatMap((suggestion) => suggestion.classNames))
  const diagnostics: StetCSSLintDiagnostic[] = []
  let fixedText = classList

  for (const suggestion of groupSuggestions) {
    const firstClassItem = findClassItem(items, suggestion.classNames[0])
    fixedText = replaceClassGroupInClassList(fixedText, suggestion.classNames, suggestion.recommended, options)
    diagnostics.push({
      ruleId: 'prefer-canonical-classes',
      code: 'prefer-canonical-class',
      message: formatCanonicalClassMessage(suggestion.classNames.join(' '), suggestion.recommended),
      severity,
      range: toRange(firstClassItem, fallbackRange),
      data: {
        actual: suggestion.classNames.join(' '),
        recommended: suggestion.recommended
      }
    })
  }

  for (const item of classItems(items)) {
    if (coveredClassNames.has(item.token)) continue
    const recommended = suggestCanonicalClassName(item.token, css, resolvedOptions)
    if (!recommended) continue
    fixedText = replaceClassNameInClassList(fixedText, item.token, recommended, options)
    diagnostics.push({
      ruleId: 'prefer-canonical-classes',
      code: 'prefer-canonical-class',
      message: formatCanonicalClassMessage(item.token, recommended),
      severity,
      range: { start: item.start, end: item.end },
      data: {
        actual: item.token,
        recommended
      }
    })
  }

  const fix = wholeClassListFix(classList, fixedText)
  for (const diagnostic of diagnostics) {
    diagnostic.fix = fix
  }
  return createReport(diagnostics)
}

export function createCanonicalComposeDirectiveReport(
  classList: string,
  css: StetCSS,
  options: StetCSSCanonicalClassesReportOptions = {}
): StetCSSLintReport {
  const result = suggestCanonicalComposeDirective(classList, css, {
    ...defaultCanonicalClassNameOptions,
    ...options
  })
  if (!result) return createReport()
  if (!result.structuralChange) return createCanonicalClassesReport(classList, css, options)

  const items = parseClassList(classList, options)
  const fallbackRange = wholeClassListRange(classList)
  const severity = resolveSeverity('prefer-canonical-classes', options.severity)
  const fix = result.replacement
    ? {
      range: wholeClassListRange(classList),
      text: result.replacement,
      scope: 'directive' as const
    }
    : undefined

  return createReport(result.suggestions.map((suggestion) => {
    const firstClassItem = findClassItem(items, suggestion.classNames[0]) || classItems(items)[0]
    const diagnostic: StetCSSLintDiagnostic = {
      ruleId: 'prefer-canonical-classes',
      code: suggestion.kind === 'class' ? 'prefer-canonical-class' : `prefer-${suggestion.kind}`,
      message: formatCanonicalComposeMessage(suggestion.actual, suggestion.recommended, suggestion.kind),
      severity,
      range: toRange(firstClassItem, fallbackRange),
      data: {
        actual: suggestion.actual,
        recommended: suggestion.recommended,
        kind: suggestion.kind
      },
      fix
    }
    return diagnostic
  }))
}

export function createUnapprovedRawValueClassesReport(
  classList: string,
  css: StetCSS,
  options: StetCSSUnapprovedRawValueClassesReportOptions = {}
): StetCSSLintReport {
  const items = parseClassList(classList, options)
  const values = classValues(items)
  const severity = resolveSeverity('no-unapproved-raw-values', options.severity)
  const issues = findUnapprovedRawValueClasses(values, css, options)
  const diagnostics: StetCSSLintDiagnostic[] = []

  for (const issue of issues) {
    const classItem = findClassItem(items, issue.className)
    if (!classItem) continue
    diagnostics.push({
      ruleId: 'no-unapproved-raw-values',
      code: 'unapproved-raw-value',
      message: `Raw value ${quoteDiagnosticValue(issue.value)} is not approved for class ${formatClassName(issue.className)}. Use a token or allow the value explicitly.`,
      severity,
      range: { start: classItem.start, end: classItem.end },
      data: {
        className: issue.className,
        value: issue.value,
        key: issue.key,
        properties: issue.properties
      }
    })
  }

  return createReport(diagnostics)
}

export function createClassListLintReport(
  classList: string,
  css: StetCSS,
  options: StetCSSClassListLintReportOptions = {}
): StetCSSLintReport {
  const rules: Record<StetCSSLintRuleId, boolean> = {
    'sort-classes': true,
    'no-invalid-classes': true,
    'no-conflicting-classes': true,
    'prefer-canonical-classes': true,
    'no-unapproved-raw-values': false,
    ...options.rules
  }
  const withRuleSeverity = <T extends StetCSSLintReportOptions>(ruleId: StetCSSLintRuleId, ruleOptions: T): T => ({
    ...ruleOptions,
    severity: options.severities?.[ruleId] || ruleOptions.severity || defaultSeverityByRule[ruleId]
  })
  const reports = [
    rules['sort-classes'] && createSortClassesReport(classList, css, withRuleSeverity('sort-classes', options)),
    rules['no-invalid-classes'] && createInvalidClassesReport(classList, css, withRuleSeverity('no-invalid-classes', options)),
    rules['no-conflicting-classes'] && createConflictingClassesReport(classList, css, withRuleSeverity('no-conflicting-classes', options)),
    rules['prefer-canonical-classes'] && createCanonicalClassesReport(classList, css, withRuleSeverity('prefer-canonical-classes', options)),
    rules['no-unapproved-raw-values'] && createUnapprovedRawValueClassesReport(classList, css, withRuleSeverity('no-unapproved-raw-values', options))
  ].filter((report): report is StetCSSLintReport => Boolean(report))

  return createReport(reports.flatMap((report) => report.diagnostics))
}
