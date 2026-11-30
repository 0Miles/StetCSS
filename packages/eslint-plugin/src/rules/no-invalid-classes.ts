import defineVisitors from '../utils/define-visitors'
import resolveContext, { resolveDefinedClasses } from '../utils/resolve-context'
import createRule from '../create-rule'
import { noInvalidClassesOptionsSchema } from '../settings-schema'
import { createInvalidClassesReport } from '@stet-css/lint'
import reportLintDiagnostics from '../utils/report-lint-diagnostics'
import defineSourceVisitors, { shouldUseSourceVisitors } from '../utils/define-source-visitors'

export default createRule({
  name: 'no-invalid-classes',
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow invalid StetCSS classes'
    },
    messages: {
      invalidClass: '{{message}}',
      disallowUnknownClass: '{{message}}',
    },
    fixable: null,
    schema: [noInvalidClassesOptionsSchema]
  },
  defaultOptions: [],
  create: function (context) {
    const { options, settings, css } = resolveContext(context)
    const definedClasses = options.disallowUnknownClass ? resolveDefinedClasses(context) : undefined
    if (shouldUseSourceVisitors(context)) {
      return defineSourceVisitors({
        context,
        settings,
        css,
        ruleId: 'no-invalid-classes',
        ruleOptions: {
          disallowUnknownClass: options.disallowUnknownClass,
          ignoredClasses: options.ignoredClasses,
          definedClasses
        }
      })
    }
    return defineVisitors({ context, settings }, (node, resolved) => {
      reportLintDiagnostics(
        context,
        node,
        resolved,
        createInvalidClassesReport(resolved.raw, css, {
          ...resolved.options,
          disallowUnknownClass: options.disallowUnknownClass,
          ignoredClasses: options.ignoredClasses,
          definedClasses
        }).diagnostics
      )
    })
  }
})
