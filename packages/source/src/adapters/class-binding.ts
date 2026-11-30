import { collectStetCSSClassBindingStrings, type StetCSSScriptNode } from '@stet-css/lexer/class-binding'
import { removeTemplateFragments } from '../template-placeholders'
import { addClassString } from './class-string'
import { parseOxcOnSourceStack } from './oxc-stack'

interface TemplateQuasi {
  value?: { cooked?: string | null, raw?: string | null }
}

/**
 * Adds the classes of a parsed class binding expression (`expression`, an ESTree node): only the
 * strings the binding adds to the element (`collectStetCSSClassBindingStrings`), so a comparison
 * operand such as `'block'` in `mode === 'block'` is no candidate. A template literal adds its
 * static text without the fragments touching its placeholders, as the OXC adapter reads one.
 */
export function addClassBindingClasses(classes: Set<string>, expression: unknown) {
  for (const { node } of collectStetCSSClassBindingStrings(expression)) {
    if (node.type === 'Identifier') {
      addClassString(classes, node.name as string)
    } else if (node.type === 'TemplateLiteral') {
      const quasis = (node.quasis as TemplateQuasi[] | undefined) ?? []
      quasis.forEach((quasi, index) => {
        const text = quasi?.value?.cooked ?? quasi?.value?.raw
        if (text) addClassString(classes, removeTemplateFragments(text, index > 0, index < quasis.length - 1))
      })
    } else {
      addClassString(classes, node.value as string)
    }
  }
}

/**
 * Parses `expression`, the source of a class binding's expression, and adds its classes as
 * `addClassBindingClasses` does. Returns false, adding nothing, when it does not parse as one
 * expression, so the caller can fall back to text extraction.
 */
export function addParsedClassBindingClasses(classes: Set<string>, source: string, expression: string): boolean {
  // Wrapped in parentheses so an object literal parses as an expression, not a block.
  const program = parseOxcOnSourceStack(`${source.split('?')[0] || source}.ts`, `(${expression}\n)`, {
    range: false,
    sourceType: 'module',
    lang: 'ts'
  })
  const body = (program as { body?: StetCSSScriptNode[] } | undefined)?.body
  if (!body || body.length !== 1 || body[0].type !== 'ExpressionStatement') return false
  addClassBindingClasses(classes, body[0].expression)
  return true
}
