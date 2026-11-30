import {
  createStetCSSInspectionReport,
  type StetCSSInspectionDiagnostic,
  type StetCSSInspectionReport
} from '@stet-css/diagnostics'
import path from 'node:path'

export interface InspectOptions {
  cwd?: string
  format?: 'json' | 'stylish'
  classes?: string
  includeCss?: boolean
  exitCode?: 'diagnostics' | 'never'
  maxWarnings?: string | number
  scannerDiagnostics?: boolean
}

function parseMaxWarnings(value: string | number | undefined) {
  if (value === undefined) return Number.POSITIVE_INFINITY
  const maxWarnings = Number(value)
  return Number.isFinite(maxWarnings) && maxWarnings >= 0 ? maxWarnings : 0
}

function formatDiagnostic(diagnostic: StetCSSInspectionDiagnostic) {
  return `${diagnostic.severity.toUpperCase()} ${diagnostic.code}: ${diagnostic.message}`
}

function formatMissingCSS(report: StetCSSInspectionReport) {
  return `Missing CSS: ${report.missingCSS.missing.length}/${report.missingCSS.checked.length}`
}

function formatStylish(report: StetCSSInspectionReport) {
  const lines = [
    `Scanned ${report.summary.files} files, ${report.summary.stylesheets} stylesheet entries.`,
    `Classes: ${report.scanner.counts.valid} valid, ${report.scanner.counts.invalid} invalid.`,
    `CSS: ${report.css.bytes} bytes.`
  ]
  if (report.missingCSS.checked.length) {
    lines.push(formatMissingCSS(report))
  }
  for (const diagnostic of report.diagnostics) {
    lines.push(formatDiagnostic(diagnostic))
  }
  return `${lines.join('\n')}\n`
}

/** One line per checked class, in the order given, then the missing count. */
function formatClassChecks(report: StetCSSInspectionReport) {
  const results = [...report.missingCSS.present, ...report.missingCSS.missing]
  const lines = report.missingCSS.checked.flatMap((className) => {
    const result = results.find((item) => item.className === className)
    return result ? [`${result.status.toUpperCase()} ${className} (${result.reason})`] : []
  })
  lines.push(formatMissingCSS(report))
  return `${lines.join('\n')}\n`
}

/**
 * The diagnostics a run reports on. A stylish class check leaves out the project's scanner
 * class diagnostics unless `--scanner-diagnostics` asks for them; its other diagnostics, such as
 * a broken entry that makes the classes be judged by the default manifest, still count.
 */
function getReportedDiagnostics(report: StetCSSInspectionReport, classesOnly: boolean) {
  return classesOnly
    ? report.diagnostics.filter((diagnostic) => diagnostic.code !== 'invalid-scanner-class')
    : report.diagnostics
}

function outputReport(report: StetCSSInspectionReport, format: 'json' | 'stylish', classesOnly: boolean) {
  if (classesOnly) {
    process.stdout.write(formatClassChecks(report))
    for (const diagnostic of getReportedDiagnostics(report, classesOnly)) {
      if (diagnostic.code !== 'missing-css') process.stderr.write(`${formatDiagnostic(diagnostic)}\n`)
    }
  } else if (format === 'stylish') {
    process.stdout.write(formatStylish(report))
  } else {
    console.log(JSON.stringify(report, null, 2))
  }
}

export default async function runInspect(specifiedSourcePaths: string[] = [], options: InspectOptions = {}) {
  const cwd = path.resolve(options.cwd || process.cwd())
  const format = options.format || 'json'
  const exitCode = options.exitCode || 'diagnostics'
  const report = await createStetCSSInspectionReport({
    cwd,
    patterns: specifiedSourcePaths.length ? specifiedSourcePaths : undefined,
    classes: options.classes,
    includeCss: Boolean(options.includeCss)
  })

  const classesOnly = format === 'stylish' && report.missingCSS.checked.length > 0 && !options.scannerDiagnostics
  outputReport(report, format, classesOnly)
  const diagnostics = getReportedDiagnostics(report, classesOnly)
  const errors = diagnostics.filter((diagnostic) => diagnostic.severity === 'error').length
  const warnings = diagnostics.filter((diagnostic) => diagnostic.severity === 'warning').length
  if (exitCode !== 'never' && (errors || warnings > parseMaxWarnings(options.maxWarnings))) {
    process.exitCode = 1
  }
  return report
}
