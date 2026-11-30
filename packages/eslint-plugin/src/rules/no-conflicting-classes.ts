import defineVisitors from '../utils/define-visitors'
import resolveContext from '../utils/resolve-context'
import createRule from '../create-rule'
import { createConflictingClassesReport, createElementConflictingClassesReport, type StetCSSElementClasses } from '@stet-css/lint'
import reportLintDiagnostics, { messageIdByCode, stringifyLintDiagnosticMessageData } from '../utils/report-lint-diagnostics'
import defineSourceVisitors, { shouldUseSourceVisitors } from '../utils/define-source-visitors'
import { collectSvelteElementClasses, collectVueElementClasses } from '../utils/collect-element-classes'

export default createRule({
  name: 'no-conflicting-classes',
  meta: {
    type: 'layout',
    docs: {
      description: 'Disallow conflicting StetCSS classes'
    },
    messages: {
      collisionClass: '{{message}}',
      partialCollisionClass: '{{message}}',
      elementCollisionClass: '{{message}}',
    },
    fixable: 'code',
    schema: []
  },
  defaultOptions: [],
  create(context) {
    const { settings, css } = resolveContext(context)
    if (shouldUseSourceVisitors(context)) {
      return defineSourceVisitors({ context, settings, css, ruleId: 'no-conflicting-classes' })
    }
    // A bound class that conflicts with the element's static `class` (#278); no fix, since which
    // one to keep depends on intent.
    const reportElement = (node: any, element: StetCSSElementClasses) => {
      for (const diagnostic of createElementConflictingClassesReport(element, css).diagnostics) {
        context.report({
          node,
          loc: {
            start: context.sourceCode.getLocFromIndex(diagnostic.range.start),
            end: context.sourceCode.getLocFromIndex(diagnostic.range.end)
          },
          messageId: messageIdByCode[diagnostic.code] as 'elementCollisionClass',
          data: stringifyLintDiagnosticMessageData(diagnostic)
        })
      }
    }
    return defineVisitors({ context, settings }, (node, resolved) => {
      reportLintDiagnostics(
        context,
        node,
        resolved,
        createConflictingClassesReport(resolved.raw, css, resolved.options).diagnostics
      )
    }, {
      VStartTag: (node: any) => reportElement(node, collectVueElementClasses(node, context, settings)),
      SvelteStartTag: (node: any) => reportElement(node, collectSvelteElementClasses(node, context))
    } as any)
  },
})
