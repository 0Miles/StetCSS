import { describe, expect, it } from 'vitest'
import { collectStetCSSClassBindingStrings, type StetCSSScriptNode } from '../src/class-binding'

// ESTree nodes as oxc parses them, built by hand: lexer takes no parser dependency.
const str = (value: string): StetCSSScriptNode => ({ type: 'Literal', value })
const id = (name: string): StetCSSScriptNode => ({ type: 'Identifier', name })
const eq = (left: StetCSSScriptNode, right: StetCSSScriptNode): StetCSSScriptNode => ({ type: 'BinaryExpression', operator: '===', left, right })
const prop = (key: StetCSSScriptNode, value: StetCSSScriptNode, extra: object = {}): StetCSSScriptNode => ({ type: 'Property', key, value, computed: false, shorthand: false, ...extra })
const call = (callee: StetCSSScriptNode, ...args: StetCSSScriptNode[]): StetCSSScriptNode => ({ type: 'CallExpression', callee, arguments: args })

/** What each collected string names: its value, an identifier key's name, or a template's first text. */
function read(expression: StetCSSScriptNode) {
  return collectStetCSSClassBindingStrings(expression).map(({ node, call }) => {
    const text = node.type === 'Identifier'
      ? node.name
      : node.type === 'TemplateLiteral'
        ? `\`${(node.quasis as { value: { cooked: string } }[])[0].value.cooked}\``
        : node.value
    return call ? `call:${text}` : text
  })
}

describe('collectStetCSSClassBindingStrings', () => {
  /** #294: `{ 'is-fading': stage === 'BALL_GLOW_SHRINK' }` adds its key, not the compared string. */
  it('reads object keys, not the values that decide them', () => {
    expect(read({
      type: 'ObjectExpression',
      properties: [
        prop(str('is-fading'), eq(id('stage'), str('BALL_GLOW_SHRINK'))),
        prop(id('active'), id('on')),
        prop(id('shown'), id('shown'), { shorthand: true }),
        prop(str('c'), str('d')),
        prop({ type: 'ConditionalExpression', test: eq(id('x'), str('y')), consequent: str('k1'), alternate: str('k2') }, id('on'), { computed: true }),
        prop(id('variable'), id('on'), { computed: true }),
        { type: 'SpreadElement', argument: id('rest') }
      ]
    })).toEqual(['is-fading', 'active', 'shown', 'c', 'k1', 'k2'])
  })

  /** #294: `mode === 'dock' ? 'p:8px' : 'p:4px'` adds its branches, not its test. */
  it('reads both ternary branches, not the test', () => {
    expect(read({ type: 'ConditionalExpression', test: eq(id('mode'), str('dock')), consequent: str('p:8px'), alternate: str('p:4px') }))
      .toEqual(['p:8px', 'p:4px'])
  })

  it('reads the operands a logical expression yields', () => {
    const logical = (operator: string) => ({ type: 'LogicalExpression', operator, left: str(`${operator}-left`), right: str(`${operator}-right`) })
    expect(read({ type: 'ArrayExpression', elements: [logical('&&'), logical('||'), logical('??')] }))
      .toEqual(['&&-right', '||-left', '||-right', '??-left', '??-right'])
  })

  it('reads array items, nested arrays and objects, and template literals with their placeholders', () => {
    expect(read({
      type: 'ArrayExpression',
      elements: [
        str('a'),
        null,
        { type: 'ArrayExpression', elements: [str('b'), { type: 'ObjectExpression', properties: [prop(str('c'), id('on'))] }] },
        {
          type: 'TemplateLiteral',
          quasis: [{ value: { cooked: 'd ' } }, { value: { cooked: '' } }],
          expressions: [{ type: 'ConditionalExpression', test: eq(id('x'), str('no')), consequent: str('e'), alternate: str('') }]
        },
        { type: 'TSAsExpression', expression: { type: 'ParenthesizedExpression', expression: str('f') } },
        { type: 'SpreadElement', argument: { type: 'ArrayExpression', elements: [str('g')] } }
      ]
    })).toEqual(['a', 'b', 'c', '`d `', 'e', '', 'f', 'g'])
  })

  /** A call used as a class (`cn(…)`) passes its classes on; one used as a condition holds none. */
  it('marks the arguments of a call whose result the binding adds, and skips calls used as conditions', () => {
    expect(read({
      type: 'ArrayExpression',
      elements: [
        call(id('cn'), str('flex'), { type: 'LogicalExpression', operator: '&&', left: eq(id('size'), str('lg')), right: str('p:8') }),
        { type: 'ConditionalExpression', test: call({ type: 'MemberExpression', object: id('list'), property: id('includes') }, str('grid')), consequent: str('a'), alternate: str('b') },
        { type: 'ObjectExpression', properties: [prop(str('c'), call(id('has'), str('d')))] }
      ]
    })).toEqual(['call:flex', 'call:p:8', 'a', 'b', 'c'])
  })

  it('reads nothing from a value that holds no class string', () => {
    for (const expression of [id('classes'), eq(id('a'), str('b')), { type: 'Literal', value: true }, undefined, null]) {
      expect(collectStetCSSClassBindingStrings(expression)).toEqual([])
    }
  })

  it('walks a long logical chain without recursing', () => {
    let chain: StetCSSScriptNode = str('first')
    for (let index = 0; index < 100_000; index++) chain = { type: 'LogicalExpression', operator: '||', left: chain, right: id('x') }
    expect(read(chain)).toEqual(['first'])
  })
})
