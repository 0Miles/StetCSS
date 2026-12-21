import { SELECTOR_COMBINATORS } from '../common'
import type StetCSS from '../core'
import parsePair from './parse-pair'

export declare type SelectorLiteralNode = {
  type?: 'attribute' | 'pseudo-class' | 'pseudo-element' | 'class' | 'universal' | 'id'
  raw?: string
  value?: string
  children?: SelectorNode[]
}

export declare type SelectorSeparatorNode = {
  type: 'separator'
  raw?: string
  value: string
}

export declare type SelectorCombinatorNode = {
  type: 'combinator'
  raw?: string
  value: string
}

export declare type SelectorNode = SelectorLiteralNode | SelectorCombinatorNode | SelectorSeparatorNode

/**
 * A name, a combinator or a delimiter. An escaped character (`\:`, `\.`, `\_`) belongs to the name
 * and stays escaped, as in plain CSS: `.literal\:first` is one class, not `.literal` with the
 * `:first` alias.
 */
const SELECTOR_REGEX = new RegExp(`(?:[a-zA-Z0-9-]|\\\\[\\s\\S])+|([${SELECTOR_COMBINATORS.join('')}#.:,*])|(a-zA-Z0-9-)`, 'g')
const LEGACY_PSEUDO_ELEMENTS = new Set(['before', 'after', 'first-letter', 'first-line'])
/**
 * An attribute selector body that ends in a quoted value, `_` and a case flag. A class holds no
 * space, so `_` stands for the one before the flag (`[data-x="a"_i]` is `[data-x="a" i]`). Every
 * other `_` stays as written: inside the string, and after an unquoted value, where native CSS
 * reads `a_i` as one identifier.
 */
const ATTRIBUTE_CASE_FLAG_REGEX = /^([^"']*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'))_([is])$/i

export default function parseSelector(token: string, css: StetCSS, isRaw = true) {
  const resolve = (eachToken: string): SelectorNode[] => {
    const nodes: SelectorNode[] = []
    let currentPrefix = ''
    let tokenIndex = 0

    for (const match of eachToken.matchAll(SELECTOR_REGEX)) {
      const raw = match[0]
      tokenIndex += raw.length

      if (raw === ':' || raw === '.' || raw === '#') {
        currentPrefix += raw
        continue
      }

      let type: SelectorNode['type'] | undefined
      let value = raw
      const definedNodes = css.selectors.get(currentPrefix + raw)

      if (definedNodes) {
        const firstNode = definedNodes[definedNodes.length - 1]
        nodes.push(definedNodes.length === 1 && firstNode.type
          ? { ...firstNode, raw: currentPrefix + raw }
          : { children: definedNodes, raw: currentPrefix + raw }
        )
        currentPrefix = ''
        continue
      }

      if (SELECTOR_COMBINATORS.includes(raw)) {
        type = 'combinator'
        if (raw === '_') {
          const nextRawValue = eachToken[tokenIndex]
          const prevRawValue = eachToken[tokenIndex - raw.length - 1]
          if (prevRawValue !== '_' && nextRawValue !== '_') {
            value = ' ' // support BEM __
          }
        }
      } else if (raw === ',') {
        type = 'separator'
      } else if (raw === '*') {
        type = 'universal'
      } else if (currentPrefix === ':') {
        type = LEGACY_PSEUDO_ELEMENTS.has(raw) ? 'pseudo-element' : 'pseudo-class'
      } else if (currentPrefix === '::') {
        type = 'pseudo-element'
      } else if (currentPrefix === '.') {
        type = 'class'
      } else if (currentPrefix === '#') {
        type = 'id'
      }

      nodes.push({
        value,
        ...(isRaw && { raw: currentPrefix + raw }),
        ...(type && { type }),
      })
      currentPrefix = ''
    }

    return nodes
  }

  const pair = (eachToken: string, nodes: SelectorNode[] = []): SelectorNode[] => {
    const paired = parsePair(eachToken)
    if (paired) {
      let { pre, body, post } = paired
      let name: string | undefined

      if (body) {
        const lastColonIndex = pre.lastIndexOf(':')
        if (lastColonIndex !== -1) {
          // Walk back through any leading `:` (so `::foo(args)` keeps
          // both colons in `name`, not just the last one).
          let nameStart = lastColonIndex
          while (nameStart > 0 && pre[nameStart - 1] === ':') {
            nameStart--
          }
          name = pre.slice(nameStart)
          pre = pre.slice(0, nameStart)
        }
      }

      if (pre) nodes.push(...pair(pre))
      if (body) {
        const children = pair(body)
        if (name) {
          // A name with no selector characters (`:$` in `:$(x)`) resolves to no node: keep it as
          // written, as a pseudo-class no selector list knows, so a class using it is invalid.
          const node: SelectorLiteralNode = resolve(name)[0] as SelectorLiteralNode | undefined
            ?? { type: 'pseudo-class', value: name.replace(/^:+/, ''), ...(isRaw && { raw: name }) }
          if (children.length) node.children = children
          nodes.push(node)
        } else {
          nodes.push(...children)
        }
      }
      if (post) nodes.push(...pair(post))
      return nodes
    }

    const attrPaired = parsePair(eachToken, '[', ']')
    if (attrPaired) {
      const { pre, body, post } = attrPaired
      if (pre) nodes.push(...pair(pre))
      nodes.push({
        value: body.replace(ATTRIBUTE_CASE_FLAG_REGEX, '$1 $2'),
        type: 'attribute',
        ...(isRaw && { raw: `[${body}]` }),
      })
      if (post) nodes.push(...pair(post))
      return nodes
    }

    return resolve(eachToken)
  }

  return pair(token)
}
