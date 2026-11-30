import type { RuleContext } from '@typescript-eslint/utils/ts-eslint'
import type { StetCSSElementAddedClass, StetCSSElementClass, StetCSSElementClasses } from '@stet-css/lint'
import resolveClassNode, { type ResolvedClassNode } from './resolve-class-node'
import withVisitClassNode from './with-visit-class-node'
import type { Settings } from '../settings'

function toElementClasses(resolved: ResolvedClassNode | undefined): StetCSSElementClass[] {
  return resolved?.classNodes.map((node) => ({
    className: node.value,
    range: { start: node.range[0], end: node.range[1] }
  })) ?? []
}

function createIgnoredKeysRegex(settings: Settings) {
  return settings.ignoredKeys?.length ? new RegExp(`^(?:${settings.ignoredKeys.join('|')})$`) : undefined
}

/**
 * The classes one Vue element gets from its static `class` and from a `:class` or `v-bind:class`
 * binding, which Vue merges onto it. The binding's strings are read as the rule reads them
 * elsewhere (object keys, arrays, ternaries; ignored keys skipped).
 */
export function collectVueElementClasses(
  startTag: any,
  context: RuleContext<any, any[]>,
  settings: Settings
): StetCSSElementClasses {
  const staticClasses: StetCSSElementClass[] = []
  const addedClasses: StetCSSElementAddedClass[] = []
  const ignoredKeys = createIgnoredKeysRegex(settings)
  for (const attribute of startTag.attributes ?? []) {
    if (!attribute.directive) {
      if (attribute.key?.name === 'class' && attribute.value?.type === 'VLiteral' && !staticClasses.length) {
        staticClasses.push(...toElementClasses(resolveClassNode(attribute.value, context)))
      }
      continue
    }
    if (attribute.key?.name?.name !== 'bind' || attribute.key.argument?.type !== 'VIdentifier' || attribute.key.argument.name !== 'class') continue
    if (attribute.value?.type !== 'VExpressionContainer') continue
    const origin = context.sourceCode.text.slice(attribute.key.range[0], attribute.key.range[1])
    withVisitClassNode((_, resolved) => {
      addedClasses.push(...toElementClasses(resolved).map((item) => ({ ...item, origin })))
    }, context, ignoredKeys)(attribute.value.expression)
  }
  return { staticClasses, addedClasses }
}

/**
 * The classes one Svelte element gets from the static text of its `class` and from its `class:`
 * directives, which Svelte toggles on the same element. Expressions inside `class` are left out.
 */
export function collectSvelteElementClasses(
  startTag: any,
  context: RuleContext<any, any[]>
): StetCSSElementClasses {
  const staticClasses: StetCSSElementClass[] = []
  const addedClasses: StetCSSElementAddedClass[] = []
  let readClass = false
  for (const attribute of startTag.attributes ?? []) {
    if (attribute.type === 'SvelteAttribute' && attribute.key?.name === 'class' && !readClass) {
      readClass = true
      attribute.value.forEach((value: any, index: number) => {
        if (value.type !== 'SvelteLiteral') return
        const previous = attribute.value[index - 1]
        const next = attribute.value[index + 1]
        staticClasses.push(...toElementClasses(resolveClassNode(value, context, {
          before: !!previous && previous.type !== 'SvelteLiteral',
          after: !!next && next.type !== 'SvelteLiteral'
        })))
      })
      continue
    }
    if (attribute.type === 'SvelteDirective' && attribute.kind === 'Class') {
      const name = attribute.key?.name
      if (typeof name?.name !== 'string' || !name.name) continue
      addedClasses.push({
        className: name.name,
        range: { start: name.range[0], end: name.range[0] + name.name.length },
        origin: 'a class: directive'
      })
    }
  }
  return { staticClasses, addedClasses }
}
