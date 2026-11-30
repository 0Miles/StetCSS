/** A node of an ESTree-shaped script AST, as oxc and the Svelte compiler give it. */
export interface StetCSSScriptNode {
  type: string
  [key: string]: unknown
}

/** A string in a class binding's expression whose classes the binding adds to the element. */
export interface StetCSSClassBindingString {
  /**
   * A string `Literal` or a `TemplateLiteral`, whose text holds the classes, or the non-computed
   * `Identifier` key of an object property, whose name is the class.
   */
  node: StetCSSScriptNode
  /**
   * Whether it reaches the element through a call whose result the binding adds
   * (`cn('p:8', size)`): the call decides what it returns, so it is a class candidate, but not
   * known to be on the element as written.
   */
  call: boolean
}

function isScriptNode(value: unknown): value is StetCSSScriptNode {
  return !!value && typeof value === 'object' && typeof (value as { type?: unknown }).type === 'string'
}

const WRAPPED_EXPRESSIONS = new Set([
  'ParenthesizedExpression',
  'ChainExpression',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion'
])

/**
 * The strings in a class binding's expression (Vue `:class`, Svelte `class={…}`, Astro
 * `class:list={…}`) whose classes the binding adds, as Vue's `normalizeClass` and clsx read the
 * value: a string; the items of an array; the keys of an object (its values are conditions);
 * both branches of a ternary; the operands `&&`, `||` and `??` can yield (the right of `&&`,
 * both sides of the others); the placeholders of a template literal; and the arguments of a call
 * in any of those places, marked `call`. Anything else holds no class: a comparison operand, a
 * ternary test, the left of `&&`, an object value, or an argument of a call used as one of
 * those (`list.includes('x')`). Strings come in source order.
 */
export function collectStetCSSClassBindingStrings(expression: unknown): StetCSSClassBindingString[] {
  const strings: StetCSSClassBindingString[] = []
  // An explicit stack, so a long `a || b || …` chain cannot overflow the JavaScript stack.
  // `key` marks a non-computed object key, which names its class whatever its node type.
  const stack: { node: unknown, call: boolean, key?: boolean }[] = [{ node: expression, call: false }]
  while (stack.length) {
    const { node, call, key } = stack.pop()!
    if (!isScriptNode(node)) continue
    if (key) {
      strings.push({ node, call })
      continue
    }
    // Pushed in reverse, so they come off the stack in source order.
    const visit = (children: unknown[], inCall = call) => {
      for (let index = children.length - 1; index >= 0; index--) stack.push({ node: children[index], call: inCall })
    }
    if (WRAPPED_EXPRESSIONS.has(node.type)) {
      visit([node.expression])
      continue
    }
    switch (node.type) {
      case 'Literal':
        if (typeof node.value === 'string') strings.push({ node, call })
        break
      case 'TemplateLiteral':
        strings.push({ node, call })
        visit((node.expressions as unknown[] | undefined) ?? [])
        break
      case 'ConditionalExpression':
        visit([node.consequent, node.alternate])
        break
      case 'LogicalExpression':
        visit(node.operator === '&&' ? [node.right] : [node.left, node.right])
        break
      case 'ArrayExpression':
        visit((node.elements as unknown[] | undefined) ?? [])
        break
      case 'SpreadElement':
        visit([node.argument])
        break
      case 'CallExpression':
        visit((node.arguments as unknown[] | undefined) ?? [], true)
        break
      case 'ObjectExpression': {
        const properties = (node.properties as unknown[] | undefined) ?? []
        for (let index = properties.length - 1; index >= 0; index--) {
          const property = properties[index]
          if (!isScriptNode(property) || property.type !== 'Property') continue
          const propertyKey = property.key
          if (property.computed) {
            // `{ [on ? 'a' : 'b']: x }`: the key is an expression whose value names the class.
            stack.push({ node: propertyKey, call })
          } else if (isScriptNode(propertyKey) && (propertyKey.type === 'Identifier' || propertyKey.type === 'Literal' && typeof propertyKey.value === 'string')) {
            stack.push({ node: propertyKey, call, key: true })
          }
        }
        break
      }
    }
  }
  return strings
}
