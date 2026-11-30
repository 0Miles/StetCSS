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
   * Whether the binding adds it only through an operation on it, which decides what reaches the
   * element: a call's argument (`cn('p:8', size)`), the value a method is called on
   * (`[…].join(' ')`), an operand of `+`, an object lookup's value, or a node the reading does
   * not model (an arrow function's body). It is a class candidate, but not known to be on the
   * element as written.
   */
  derived: boolean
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

/** `node` without the parentheses, `as`, `satisfies` and `!` wrapped around it. */
function unwrapExpression(node: unknown): unknown {
  while (isScriptNode(node) && WRAPPED_EXPRESSIONS.has(node.type)) node = node.expression
  return node
}

/** Nodes whose value holds no class string: names, numbers, booleans and types. */
const CLASSLESS_NODES = new Set([
  'Identifier',
  'PrivateIdentifier',
  'ThisExpression',
  'Super',
  'MetaProperty',
  'UnaryExpression',
  'UpdateExpression',
  'RegExpLiteral'
])

/** Fields of a node that hold no expression: positions, parents, comments and type annotations. */
const NON_CHILD_FIELDS = new Set([
  'type',
  'start',
  'end',
  'range',
  'loc',
  'parent',
  'metadata',
  'leadingComments',
  'trailingComments',
  'typeAnnotation',
  'returnType',
  'typeParameters',
  'typeArguments'
])

/** The expression nodes a node holds, for a node the reading does not model. */
function getChildNodes(node: StetCSSScriptNode): unknown[] {
  const children: unknown[] = []
  for (const field in node) {
    if (NON_CHILD_FIELDS.has(field)) continue
    const value = node[field]
    if (Array.isArray(value)) {
      for (const item of value) if (isScriptNode(item)) children.push(item)
    } else if (isScriptNode(value)) {
      children.push(value)
    }
  }
  return children
}

/**
 * The strings in a class binding's expression (Vue `:class`, Svelte `class={…}`, Astro
 * `class:list={…}`) whose classes the binding adds, as Vue's `normalizeClass` and clsx read the
 * value: a string; the items of an array; the keys of an object (its values are conditions);
 * both branches of a ternary; the operands `&&`, `||` and `??` can yield (the right of `&&`,
 * both sides of the others); the placeholders of a template literal. Marked `derived`, the
 * strings an operation in any of those places passes on: a call's arguments, the value a method
 * is called on, the operands of `+`, the values an object lookup picks from, and every string of
 * a node the reading does not model (`items.map((i) => …)`), read the same way.
 *
 * Anything else holds no class: a comparison or arithmetic operand (`mode === 'block'`), a
 * ternary test, the left of `&&`, an object value, a member name, or an argument of a call used
 * as one of those (`list.includes('x')`). Strings come in source order.
 */
export function collectStetCSSClassBindingStrings(expression: unknown): StetCSSClassBindingString[] {
  const strings: StetCSSClassBindingString[] = []
  // A node shared by two parents, or a cycle through a field such as a scope, is read once.
  const seen = new WeakSet<object>()
  // An explicit stack, so a long `a || b || …` chain cannot overflow the JavaScript stack.
  // `key` marks a non-computed object key, which names its class whatever its node type.
  const stack: { node: unknown, derived: boolean, key?: boolean }[] = [{ node: expression, derived: false }]
  while (stack.length) {
    const { node, derived, key } = stack.pop()!
    if (!isScriptNode(node) || seen.has(node)) continue
    seen.add(node)
    if (key) {
      strings.push({ node, derived })
      continue
    }
    // Pushed in reverse, so they come off the stack in source order.
    const visit = (children: unknown[], inDerived = derived) => {
      for (let index = children.length - 1; index >= 0; index--) stack.push({ node: children[index], derived: inDerived })
    }
    if (WRAPPED_EXPRESSIONS.has(node.type)) {
      visit([node.expression])
      continue
    }
    if (CLASSLESS_NODES.has(node.type) || node.type.startsWith('TS')) continue
    switch (node.type) {
      case 'Literal':
        if (typeof node.value === 'string') strings.push({ node, derived })
        break
      case 'TemplateLiteral':
        strings.push({ node, derived })
        visit((node.expressions as unknown[] | undefined) ?? [])
        break
      case 'ConditionalExpression':
        visit([node.consequent, node.alternate])
        break
      case 'LogicalExpression':
        visit(node.operator === '&&' ? [node.right] : [node.left, node.right])
        break
      case 'BinaryExpression':
        // `'p:8 ' + (on ? 'fg:red' : '')` joins its operands; a comparison yields a boolean.
        if (node.operator === '+') visit([node.left, node.right], true)
        break
      case 'ArrayExpression':
        visit((node.elements as unknown[] | undefined) ?? [])
        break
      case 'SpreadElement':
        visit([node.argument])
        break
      case 'CallExpression': {
        // `[…].filter(Boolean).join(' ')`: the method's result comes from the value it is called on.
        const callee = node.callee
        const receiver = isScriptNode(callee) && callee.type === 'MemberExpression' ? [callee.object] : []
        visit([...receiver, ...((node.arguments as unknown[] | undefined) ?? [])], true)
        break
      }
      case 'MemberExpression': {
        // `{ sm: 'p:4', lg: 'p:8' }[size]` picks one of the object's values; its keys are names.
        // Also when parenthesised or cast: `({ … } as Record<string, string>)[size]`.
        const object = unwrapExpression(node.object)
        if (isScriptNode(object) && object.type === 'ObjectExpression') {
          const values = ((object.properties as unknown[] | undefined) ?? [])
            .map((property) => isScriptNode(property) ? property.type === 'Property' ? property.value : property : undefined)
          visit(values, true)
        } else {
          visit([object], true)
        }
        break
      }
      case 'ObjectExpression': {
        const properties = (node.properties as unknown[] | undefined) ?? []
        for (let index = properties.length - 1; index >= 0; index--) {
          const property = properties[index]
          if (!isScriptNode(property)) continue
          if (property.type === 'SpreadElement') {
            // `{ ...{ 'p:8': on } }` adds the keys of the object it spreads.
            stack.push({ node: property.argument, derived })
            continue
          }
          if (property.type !== 'Property') continue
          const propertyKey = property.key
          if (property.computed) {
            // `{ [on ? 'a' : 'b']: x }`: the key is an expression whose value names the class.
            stack.push({ node: propertyKey, derived })
          } else if (isScriptNode(propertyKey) && (propertyKey.type === 'Identifier' || propertyKey.type === 'Literal' && typeof propertyKey.value === 'string')) {
            stack.push({ node: propertyKey, derived, key: true })
          }
        }
        break
      }
      default:
        // A node the reading does not model, such as an arrow function, `new` or a tagged
        // template: its strings may reach the element, so they are read as candidates.
        visit(getChildNodes(node), true)
    }
  }
  return strings
}
