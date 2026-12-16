/* eslint-disable @typescript-eslint/no-unsafe-declaration-merging */
import StetCSS from './core'
import { cssEscape, findStetCSSClosingQuote, isCSSIdentChar, replaceCSSNestingSelector, replaceCSSVariableReferences } from '@stet-css/lexer'
import UtilityType, { type UtilityType as UtilityTypeValue } from '@stet-css/schema/utility-type'
import { type PropertiesHyphen } from 'csstype'
import { VALUE_DELIMITERS, CONDITION_IDENTIFIERS } from './common'
import Layer from './layer'
import type { ValueComponent, VariableValueComponent, Variable, StringValueComponent } from '@stet-css/schema/css-syntax'
import { Condition, ConditionNode, ConditionStringNode, ConditionValueNode, } from './utils/parse-condition'
import parseValue from './utils/parse-value'
import parseCondition from './utils/parse-condition'
import type { StetCSSManifestConditionIdentifier, StetCSSManifestUtilityLayerName, StetCSSManifestUtilityMatcher, StetCSSManifestVariantBranch, StetCSSManifestVariantToken } from '@stet-css/schema/manifest'
import type { CompiledUtility } from './core'
import generateCondition from './utils/generate-condition'
import parseSelector, { SelectorNode } from './utils/parse-selector'
import generateSelector from './utils/generate-selector'
import { calcRulePriority, RulePriority } from './utils/compare-rule-priority'
import collectVariableNames from './utils/collect-variable-names'
import wrapConditions from './utils/wrap-conditions'
import { createAlphaColorValue, createCSSVariableReference, normalizeEngineVariableValue } from './utils/css-variables'
import collectAnimationNames from './utils/collect-animation-names'
import { isKnownPseudoClass } from './pseudo-classes'
import { UndeclaredModeError, isUndeclaredPresetMode } from './utils/undeclared-mode'
import joinConditionNodes from './utils/join-condition-nodes'
import splitModeConjuncts from './utils/split-mode-conjuncts'

export type UtilityStateBranch = {
  selectorTemplate?: string
  selectorNodes?: SelectorNode[]
  conditions?: Partial<Record<StetCSSManifestConditionIdentifier, ConditionNode[]>>
  layer?: StetCSSManifestUtilityLayerName
  mode?: string
  key: string
  valid?: boolean
}

type ResolvedVariableAlias = {
  name: string
  variable: Variable
  negative?: boolean
}

/**
 * The most branches one class may expand to. Each stacked multi-branch variant multiplies the
 * branches before it, and every branch builds its own rule, so the expansion grows exponentially.
 */
const MAX_STATE_BRANCHES = 4096

/**
 * Each engine's resolved state branches by state token. Every class with one state token
 * (`:hover@md`) resolves the same branches, from the engine's variants, selectors, conditions and
 * modes alone, and built branches are never changed. `loadManifest` clears an engine's entry.
 */
const stateBranchCache = new WeakMap<StetCSS, Map<string, readonly UtilityStateBranch[] | undefined>>()

export function clearStateBranchCache(css: StetCSS) {
  stateBranchCache.delete(css)
}

function isVariantToken(value: string): value is StetCSSManifestVariantToken {
  return /^:{1,2}[-_a-zA-Z][-_a-zA-Z0-9]*$/.test(value) || /^@[-_a-zA-Z][-_a-zA-Z0-9]*$/.test(value)
}

/**
 * A value cut off after `:` (`flex:col`, `top:48`) parses as a top-level
 * single-colon pseudo-class ahead of any pseudo-element, so only those are
 * checked. Pseudo-elements, the pseudo-classes that qualify one
 * (`::scrollbar:horizontal`), and selectors inside `:is()` and similar
 * parentheses are left to the browser.
 */
function hasUnknownPseudoClass(nodes: SelectorNode[], css: StetCSS) {
  let qualifiesPseudoElement = false
  for (const node of nodes) {
    if (node.type === 'pseudo-element') {
      qualifiesPseudoElement = true
    } else if (node.type === 'combinator' || node.type === 'separator') {
      qualifiesPseudoElement = false
    } else if (
      node.type === 'pseudo-class'
      && !qualifiesPseudoElement
      && !isKnownPseudoClass(node.raw || ':' + node.value, css.selectors)
    ) {
      return true
    }
  }
  return false
}

/** A `>`, `+` or `~` with no compound after it; attribute selectors are blanked first (`[title="a>,b"]`). */
const DANGLING_COMBINATOR = /[>+~]\s*(?:$|[,)>+~])/

/**
 * Whether a composed selector template leaves a `>`, `+` or `~` without a compound after it:
 * `block+`, `block>+div`, `hidden:is(.a+)`, or `hidden>:dark` when the `:dark` variant's selector
 * is `.dark &` (`.dark &>`). It reads the template after variants apply, so a variant that
 * completes the combinator (`&div` in `hidden>:custom`) keeps the class.
 */
function hasDanglingCombinator(template: string) {
  return DANGLING_COMBINATOR.test(template.includes('[') ? template.replace(/\[[^\]]*\]/g, '[]') : template)
}

/**
 * A combinator node that joins compounds. `_` parses to a descendant space (`' '`), while `__`
 * keeps each `_` as a literal name character (BEM), which joins nothing.
 */
function joinsCompounds(node: SelectorNode | undefined) {
  return node?.type === 'combinator' && node.value !== '_'
}

/**
 * The start of a CSS identifier. Selector names hold only `[-a-zA-Z0-9]`, so a name that starts
 * with a digit or `-digit` (`.3s`, `1s`, `-1a`), or is a bare `-`, is not one.
 */
const SELECTOR_IDENTIFIER = /^(?:-?[a-zA-Z]|--)/

/**
 * Whether a selector node is a class, id or type selector whose name is not a CSS identifier. A
 * type selector after a literal `_` (BEM `__`) continues the name before it (`block__1`), so it
 * starts no name of its own.
 */
function hasInvalidName(node: SelectorNode, previous: SelectorNode | undefined) {
  if (!node.value) return false
  if (node.type === undefined) {
    if ('children' in node || continuesName(previous)) return false
  } else if (node.type !== 'class' && node.type !== 'id') {
    return false
  }
  return !SELECTOR_IDENTIFIER.test(node.value)
}

/** A literal `_`, which joins nothing: `__` keeps both as name characters (BEM). */
function continuesName(node: SelectorNode | undefined) {
  return node?.type === 'combinator' && node.value === '_'
}

/**
 * Whether raw selector nodes glued to a class extend it into a selector list. Text scanners read
 * code such as `hidden.length,` or `x.block*2` as classes, and `_` makes a value such as
 * `transition:all_.3s` a selector. A selector-list item needs a compound: an empty item or one of
 * only a descendant space emitted the bare class (`hidden.a,,.b`, `hidden.a,_`), except a last
 * item a `:` variant completes (`ends` is false when one follows the nodes). Every class, id and
 * type selector name must be a CSS identifier (`.3s` is not), and a universal or type selector
 * cannot follow the class inside its compound (`hidden.a,div` emitted the class
 * `.hidden\.a\,divdiv`). A literal `_` (BEM `__`) is a name character, not a combinator. Inside
 * `:of()` each item scopes the class on its own, written before it, so every item needs a compound
 * before any `>`, `+` or `~` (`:of(,.a)`, `:of(_)` left the bare class; `:of(>)` started the rule
 * with `>`; `:of(__a)` is the type selector `__a`), and `:of` needs a selector. Other pseudo-class
 * functions are left to the browser. Combinators with nothing after them are checked on the
 * composed template by `hasDanglingCombinator`.
 */
function isSelectorSuffix(nodes: SelectorNode[], ends: boolean, ofList = false): boolean {
  /** Whether the current list item has a compound; outside `:of()` the first item is the class. */
  let itemHasCompound = !ofList
  for (let index = 0; index < nodes.length; index++) {
    const node = nodes[index]
    const previous = nodes[index - 1]
    if (hasInvalidName(node, previous)) return false
    if (node.type === 'separator') {
      if (!itemHasCompound) return false
      itemHasCompound = false
      continue
    }
    if (node.type === 'combinator' && !continuesName(node)) {
      if (ofList && !itemHasCompound && node.value !== ' ') return false
      continue
    }
    itemHasCompound = true
    if (node.type === 'universal') {
      if (!ofList && !joinsCompounds(previous)) return false
    } else if (node.type === undefined && node.value) {
      if (!ofList && !joinsCompounds(previous) && !continuesName(previous)) return false
    } else if (node.value === 'of' && (node.type === 'pseudo-class' || node.type === 'pseudo-element')) {
      if (!node.children?.length || !isSelectorSuffix(node.children, true, true)) return false
    }
  }
  return itemHasCompound || !ofList && !ends
}

/** Signs that end a class value, or a group item's value, and start its selector or at-rule. */
const CLASS_VALUE_END_SIGNS = new Set(['!', '*', '>', '+', '~', ':', '[', '@', '_'])

/** Functions whose arguments may hold empty items: `var(--x,)`, `env(a,)`, unquoted `url(a,)`. */
const OPAQUE_ARGUMENT_FUNCTIONS = new Set(['var', 'env', 'attr', 'url', 'inherit'])

/** A name character: ASCII word characters, `-`, and any non-ASCII character (`--fé`, `--色`). */
function isNameCharacter(char: string) {
  return char >= '\u0080' || isCSSIdentChar(char)
}

/**
 * The text before `(` can hold more than the function name: an operator in `calc()`
 * (`100%+var`), or in a group the item key and earlier items (`fg:red;bg:var`). The function is
 * its last name, read backwards so a long class stays linear; non-ASCII characters belong to
 * the name (`--fé`). An escaped character never reaches here: the value's parse ends the text
 * before `(` at it.
 */
function hasOpaqueArguments(functionName: string) {
  let start = functionName.length
  while (start && isNameCharacter(functionName[start - 1])) start--
  const name = functionName.slice(start)
  return OPAQUE_ARGUMENT_FUNCTIONS.has(name) || name.startsWith('--')
}

/** A key a raw group item can write as a declaration: `top`, `-webkit-x`. */
const PROPERTY_NAME = /^-{0,2}[a-zA-Z_][-\w]*$/

/** A custom property key, whose name may hold non-ASCII and escaped characters: `--色`, `--x\.y`, `--1x`. */
const CUSTOM_PROPERTY_NAME = /^--(?:[-\w\u0080-\uffff]|\\[\s\S])*$/

/**
 * Whether a function in the text, a raw group item, has an empty list item: `url(,.a)`,
 * `env(a,)`. Unlike the group's own parse, it exempts no function. Quoted text is skipped, and
 * `|` is a space, not an item.
 */
function hasEmptyFunctionArgument(text: string) {
  const lists: { hasComma: boolean, itemHasValue: boolean }[] = []
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const list = lists[lists.length - 1]
    if (char === ')') {
      if (list?.hasComma && !list.itemHasValue) return true
      lists.pop()
    } else if (char === ',') {
      if (!list) continue
      if (!list.itemHasValue) return true
      list.hasComma = true
      list.itemHasValue = false
    } else {
      if (list && char !== '|') list.itemHasValue = true
      if (char === '(') lists.push({ hasComma: false, itemHasValue: false })
      else if (char === '\'' || char === '"') i = findStetCSSClosingQuote(text, i, char)
    }
  }
  return false
}

/**
 * Whether a comma list, a value's top level or a function's arguments, has an empty item:
 * `red,`, `,red`, `a,,b` or `rgb(1,2,)`. Native CSS drops such a declaration, so `fg:red,`
 * emitted dead CSS and its theme variables. `|` spaces are not items (`a,|b` is `a, b`).
 */
function hasEmptyListItem(valueComponents: ValueComponent[]) {
  let hasComma = false
  let itemHasValue = false
  for (const valueComponent of valueComponents) {
    if (valueComponent.type !== 'separator') {
      itemHasValue = true
    } else if (valueComponent.value === ',') {
      if (!itemHasValue) return true
      hasComma = true
      itemHasValue = false
    }
  }
  return hasComma && !itemHasValue
}

function matchesPatternUtilityName(className: string, name: string) {
  if (!className.startsWith(name)) return false
  const next = className[name.length]
  return next === undefined || next === '!' || next === '*' || next === '>' || next === '+'
    || next === '~' || next === ':' || next === '[' || next === '@' || next === '_' || next === '.'
}

function getPatternUtilityMatch(className: string, matcher: StetCSSManifestUtilityMatcher) {
  if (matcher.type !== 'pattern') return
  for (const value of matcher.values) {
    const name = matcher.prefix + value
    if (matchesPatternUtilityName(className, name)) {
      return {
        classValue: value,
        emittedValue: matcher.valueMap?.[value] || value,
        length: name.length
      }
    }
  }
}

function getUtilityPatternMatch(className: string, utility: CompiledUtility) {
  for (const matcher of utility.matchers) {
    const match = getPatternUtilityMatch(className, matcher)
    if (match) return match
  }
}

function getExactUtilityDefinitionMatch(className: string, utility: CompiledUtility) {
  for (const matcher of utility.matchers) {
    if (matcher.type === 'static' && matchesPatternUtilityName(className, matcher.name)) {
      return {
        length: matcher.name.length
      }
    }
  }
}

const ANIMATION_REFERENCE_PROPERTIES = new Set(['animation', 'animation-name'])
const CLASS_ALPHA_NUMBER = /^(?:0|1|0?\.\d+|1\.0+|0\.0+)$/

function utilityMayReferenceAnimations(utility: CompiledUtility) {
  const emit = utility.emit
  switch (emit.type) {
    case 'declarations':
      return emit.declarations.some((property) => ANIMATION_REFERENCE_PROPERTIES.has(property))
    case 'property':
      return ANIMATION_REFERENCE_PROPERTIES.has(emit.property)
    case 'template':
      return Object.keys(emit.declarations).some((property) => ANIMATION_REFERENCE_PROPERTIES.has(property))
    case 'static':
      return emit.rules.some((rule) =>
        Object.keys(rule.declarations).some((property) => ANIMATION_REFERENCE_PROPERTIES.has(property))
      )
    default:
      return false
  }
}

function parseClassAlpha(value: string) {
  if (!CLASS_ALPHA_NUMBER.test(value)) return
  const alpha = Number(value)
  return alpha >= 0 && alpha <= 1 ? alpha : undefined
}

function isColorNamespace(namespace: string | undefined) {
  return namespace === 'color' || namespace?.startsWith('color-')
}

function getVariableAliasRefNamespace(ref: string) {
  return ref[0] === '=' || ref[0] === '~' ? ref.slice(1) : ref
}

/**
 * A state token split into its selector and its stacked conditions. In the selector an escaped
 * `\@` is a name character, as in plain CSS (`.a\@sm` is one class), and starts no condition; the
 * conditions after the first unescaped `@` split at every `@` (`@sm\@md` is `@sm` and `@md`).
 */
function splitStateToken(stateToken: string) {
  for (let index = 0; index < stateToken.length; index++) {
    const char = stateToken[index]
    if (char === '\\') {
      index++
    } else if (char === '@') {
      return [stateToken.slice(0, index), ...stateToken.slice(index + 1).split('@')]
    }
  }
  return [stateToken]
}

/**
 * `template` with each nesting `&` replaced by `selector`, once per item when `selector` is a list:
 * `&:hover` over `.a &,.b &` is `.a &:hover,.b &:hover`, not `.a &,.b &:hover`, which left
 * `.a &` without the state. An escaped `\&` or an `&` in a string stays (`replaceCSSNestingSelector`).
 */
function replaceSelectorNesting(template: string, selector: string) {
  const items = splitSelectorList(selector)
  return items.length > 1
    ? items.map((item) => replaceCSSNestingSelector(template, item) ?? template).join(',')
    : replaceCSSNestingSelector(template, selector) ?? template
}

/** `selectorTemplate` without its nesting `&`s, for parsing the selector nodes it adds. */
function removeSelectorNesting(selectorTemplate: string) {
  return replaceCSSNestingSelector(selectorTemplate, '') ?? selectorTemplate
}

/** Top-level items of a selector list; escaped commas (`.a\,b`) and commas in strings, `()` and `[]` stay. */
function splitSelectorList(selector: string) {
  const items: string[] = []
  let quote = ''
  let depth = 0
  let start = 0
  for (let index = 0; index < selector.length; index++) {
    const char = selector[index]
    if (char === '\\') {
      index++
    } else if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === '\'') {
      quote = char
    } else if (char === '(' || char === '[') {
      depth++
    } else if (char === ')' || char === ']') {
      if (depth) depth--
    } else if (char === ',' && !depth) {
      items.push(selector.slice(start, index))
      start = index + 1
    }
  }
  items.push(selector.slice(start))
  return items
}

function composeSelectorTemplate(current: string | undefined, next: string | undefined) {
  if (!next || next === '&') return current
  return current ? replaceSelectorNesting(next, current) : next
}

function cloneConditions(conditions?: Partial<Record<StetCSSManifestConditionIdentifier, ConditionNode[]>>) {
  if (!conditions) return
  const cloned: Partial<Record<StetCSSManifestConditionIdentifier, ConditionNode[]>> = {}
  for (const id of CONDITION_IDENTIFIERS) {
    const nodes = conditions[id]
    if (nodes?.length) cloned[id] = [...nodes]
  }
  return cloned
}

/** `undefined` when the condition cannot join the same at-rule's query (see `joinConditionNodes`). */
function mergeConditionNodeMap(
  current: Partial<Record<StetCSSManifestConditionIdentifier, ConditionNode[]>> | undefined,
  condition: Condition
) {
  const nodes = joinConditionNodes(condition.id, current?.[condition.id], condition.nodes)
  if (!nodes) return
  const merged = cloneConditions(current) || {}
  merged[condition.id] = nodes
  return merged
}

function mergeBranch(base: UtilityStateBranch, branch: StetCSSManifestVariantBranch, css: StetCSS, key: string): UtilityStateBranch {
  let conditions = cloneConditions(base.conditions)
  let joinable = true
  const merge = (condition: Condition) => {
    const merged = mergeConditionNodeMap(conditions, condition)
    if (merged) conditions = merged
    else joinable = false
  }
  for (const condition of branch.conditionNodes || []) {
    merge(condition as Condition)
  }
  if (!branch.conditionNodes?.length) {
    for (const condition of branch.conditions || []) {
      merge(parseCondition(condition, css))
    }
  }
  const layer = branch.layer || base.layer
  const valid = base.valid !== false && joinable && !(base.layer && branch.layer && base.layer !== branch.layer)
  if (branch.selectorNodes?.length && !branch.selector) {
    return {
      ...base,
      key: base.key + key,
      selectorNodes: branch.selectorNodes as SelectorNode[],
      ...(conditions ? { conditions } : {}),
      ...(layer ? { layer } : {}),
      valid
    }
  }
  return {
    ...base,
    key: base.key + key,
    selectorTemplate: composeSelectorTemplate(base.selectorTemplate, branch.selector),
    ...(conditions ? { conditions } : {}),
    ...(layer ? { layer } : {}),
    valid
  }
}

function findClosingParen(value: string, start: number) {
  let depth = 0
  let quote = ''
  for (let index = start; index < value.length; index++) {
    const char = value[index]
    // An escaped character is never a quote or a parenthesis: `:is(.a\))` closes at the last `)`.
    if (char === '\\') {
      index++
      continue
    }
    if (quote) {
      if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === '\'') {
      quote = char
      continue
    }
    if (char === '(') depth++
    if (char === ')') {
      depth--
      if (depth === 0) return index
    }
  }
  return -1
}

interface CoreMathData {
  name?: string
  wrapArguments?: boolean
}

function splitTopLevelArguments(value: string) {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < value.length; i++) {
    const char = value[i]
    if (char === '(') {
      depth++
    } else if (char === ')') {
      depth--
    } else if (char === ',' && depth === 0) {
      parts.push(value.slice(start, i), char)
      start = i + 1
    }
  }
  parts.push(value.slice(start))
  return parts
}

function hasTopLevelOperator(value: string) {
  let depth = 0
  for (let i = 0; i < value.length; i++) {
    const char = value[i]
    if (char === '(') {
      depth++
    } else if (char === ')') {
      depth--
    } else if (depth === 0 && (char === '+' || char === '-' || char === '*' || char === '/')) {
      let previousIndex = i - 1
      while (value[previousIndex] === ' ') previousIndex--
      const previousChar = value[previousIndex]
      if ((char === '+' || char === '-') && (!previousChar || previousChar === '(' || previousChar === ',' || previousChar === ' ')) {
        continue
      }
      return true
    }
  }
  return false
}

function wrapCalcArguments(value: string) {
  return splitTopLevelArguments(value).map((part) => {
    if (part === ',') return part
    const trimmed = part.trim()
    if (!trimmed || /^(?:calc|clamp|min|max|var)\(/.test(trimmed) || !hasTopLevelOperator(trimmed)) {
      return part
    }
    const leadingWhitespace = part.match(/^\s*/)![0]
    const trailingWhitespace = part.match(/\s*$/)![0]
    return `${leadingWhitespace}calc(${trimmed})${trailingWhitespace}`
  }).join('')
}

export class Utility {
  native?: CSSRule
  nodes?: UtilityRuleNode[]
  readonly conditions?: Partial<Record<StetCSSManifestConditionIdentifier, ConditionNode[]>>
  readonly priority!: RulePriority
  readonly type: UtilityTypeValue = UtilityType.Normal
  readonly declarations?: PropertiesHyphen
  readonly declarationRules?: { declarations: PropertiesHyphen, conditions?: string[], selector?: string }[]
  readonly layer!: Layer
  readonly layerName: StetCSSManifestUtilityLayerName
  explicitLayerName?: StetCSSManifestUtilityLayerName
  readonly valid: boolean = true
  animationNames?: Set<string>
  variableNames?: Set<string>
  readonly branchIndex?: number
  readonly branchCount: number = 1
  /**
   * Every branch of a class that expands to more than one, resolved once by its first rule and
   * handed to the rest so each branch does not resolve them all again.
   */
  readonly stateBranches?: readonly UtilityStateBranch[]
  readonly selectorTemplate?: string
  variantBranchKey?: string
  invalidValueSyntax = false
  constructor(
    public readonly name: string,
    public css: StetCSS,
    public readonly registeredUtility: CompiledUtility,
    public fixedClass?: string,
    mode?: string,
    branchIndex = 0,
    stateBranches?: readonly UtilityStateBranch[]
  ) {
    this.branchIndex = branchIndex
    this.mode = mode as string
    this.layerName = registeredUtility.layer || 'utilities'
    const {
      name: _registeredName,
      key: _key,
      layer: _layer,
      conditions: _sourceConditions,
      ...runtimeUtility
    } = registeredUtility
    Object.assign(this, runtimeUtility)
    const { id, type } = registeredUtility
    this.type = type!

    // 1. value / selectorToken
    let stateToken = ''

    const exactUtilityMatch = getExactUtilityDefinitionMatch(name, registeredUtility)
    if (exactUtilityMatch) {
      stateToken = name.slice(exactUtilityMatch.length)
    } else {
      let valueToken: string | undefined
      const patternMatch = getUtilityPatternMatch(name, registeredUtility)
      if (patternMatch) {
        valueToken = patternMatch.emittedValue
        stateToken = name.slice(patternMatch.length)
        this.keyToken = name.slice(0, patternMatch.length - patternMatch.classValue.length)
      } else if (id.endsWith('()')) {
        valueToken = name
      } else if (id === 'group') {
        valueToken = name
      } else {
        const indexOfColon = name.indexOf(':')
        this.keyToken = name.slice(0, indexOfColon + 1)
        valueToken = name.slice(indexOfColon + 1)
      }
      this.valueComponents = []
      const parsedValueIndex = this.parseValues(this.valueComponents, 0, valueToken, '', '', undefined, false,
        utilityMayReferenceAnimations(registeredUtility) ? Array.from(this.css.animations.keys()) : []
      )
      if (this.invalidValueSyntax) {
        this.valid = false
        return
      }
      this.valueToken = valueToken.slice(0, parsedValueIndex)
      if (!patternMatch) {
        stateToken = valueToken.slice(parsedValueIndex)
      } else if (parsedValueIndex !== valueToken.length) {
        stateToken = valueToken.slice(parsedValueIndex) + stateToken
      }
    }

    // 2. !important
    if (stateToken[0] === '!') {
      this.important = true
      stateToken = stateToken.slice(1)
    }

    this.stateToken = stateToken
    if (stateToken.includes('@')) {
      for (const stackToken of splitStateToken(stateToken).slice(1)) {
        for (const conditionToken of splitModeConjuncts(stackToken, css, `Class "${this.name}"`).tokens) {
          if (!css.modes.includes(conditionToken)) this.conditionToken = (this.conditionToken || '') + '@' + conditionToken
        }
      }
    }

    if (!stateBranches) {
      let branchesByToken = stateBranchCache.get(css)
      if (!branchesByToken) stateBranchCache.set(css, branchesByToken = new Map())
      if (branchesByToken.has(stateToken)) {
        stateBranches = branchesByToken.get(stateToken)
      } else {
        // A token that throws (an undeclared mode) is not stored, so each class reports itself.
        stateBranches = this.resolveStateBranches(stateToken)
        branchesByToken.set(stateToken, stateBranches)
      }
      if (stateBranches && stateBranches.length > 1) this.stateBranches = stateBranches
    }
    if (!stateBranches) {
      this.branchCount = 0
      this.valid = false
      return
    }
    this.branchCount = stateBranches.length
    const stateBranch = stateBranches[branchIndex]
    if (!stateBranch) {
      this.valid = false
      return
    }
    if (stateBranch.mode) this.mode = stateBranch.mode
    if (stateBranch.selectorNodes?.length) this.selectorNodes = stateBranch.selectorNodes
    if (stateBranch.selectorTemplate) this.selectorTemplate = stateBranch.selectorTemplate
    // Shared with the class's other rules: the steps below replace conditions instead of changing them.
    if (stateBranch.conditions) this.conditions = stateBranch.conditions
    if (stateBranch.valid === false) this.valid = false
    this.variantBranchKey = stateBranch.key

    if (this.mode && css.settings.modeTrigger === 'media') {
      const atComp = {
        name: 'prefers-color-scheme',
        value: this.mode
      } as ConditionStringNode
      const media = joinConditionNodes('media', this.conditions?.media, [atComp])
      if (media) {
        this.conditions = { ...this.conditions, media }
      } else {
        this.valid = false
      }
    }

    if (this.conditions?.layer && this.conditions.layer.length > 1) {
      this.valid = false
    }
    if (stateBranch.layer) {
      if (this.explicitLayerName && this.explicitLayerName !== stateBranch.layer) {
        this.valid = false
      }
      this.layerName = stateBranch.layer
      this.explicitLayerName = stateBranch.layer
    }
    const onlyNode = this.conditions?.layer?.length === 1 && this.conditions.layer[0] as ConditionValueNode
    if (onlyNode) {
      const layerName = String(onlyNode.value)
      if (layerName === 'base' || layerName === 'defaults' || layerName === 'components' || layerName === 'utilities') {
        this.layerName = layerName
        this.explicitLayerName = layerName
        this.conditions = { ...this.conditions, layer: undefined }
      }
    }
    this.layer = css.getUtilityLayer(this.layerName)

    // 7. value
    let newValue: string
    if (this.valueComponents) {
      newValue = this.resolveValue(this.valueComponents, '', [], false)
      if (this.invalidValueSyntax) {
        this.valid = false
        return
      }
      const dynamicDeclarationRules = this.emitDynamicDeclarationRules(newValue)
      if (dynamicDeclarationRules) {
        this.declarations = dynamicDeclarationRules[0]?.declarations
        if (
          dynamicDeclarationRules.length > 1
          || dynamicDeclarationRules.some(({ conditions, selector }) => conditions?.length || selector)
        ) {
          this.declarationRules = dynamicDeclarationRules
        }
      } else {
        const declarations = this.emitDynamicDeclarations(newValue)
        this.declarations = declarations
        if (declarations && registeredUtility.conditions?.length) {
          this.declarationRules = [{ declarations, conditions: registeredUtility.conditions }]
        }
      }
    } else {
      const declarationRules = registeredUtility.emit.type === 'static'
        ? registeredUtility.emit.rules.map(({ declarations, conditions, selector }) => ({
          declarations: declarations as PropertiesHyphen,
          conditions,
          selector
        }))
        : []
      this.declarations = declarationRules[0]?.declarations
      if (declarationRules.length > 1 || declarationRules.some(({ conditions, selector }) => conditions?.length || selector)) {
        this.declarationRules = declarationRules
      }
    }

    const declarationRules = this.declarationRules || (this.declarations ? [{ declarations: this.declarations }] : [])

    if (!declarationRules.some(({ declarations }) => Object.entries(declarations ?? {}).length)) {
      this.valid = false
    } else {
      for (const { declarations } of declarationRules) {
        const variableNames = collectVariableNames(declarations, this.css.variables)
        if (variableNames) {
          for (const variableName of variableNames) {
            if (this.variableNames) {
              this.variableNames.add(variableName)
            } else {
              this.variableNames = new Set([variableName])
            }
          }
        }
        const animationNames = collectAnimationNames(declarations, {
          animationNames: this.css.animations.keys(),
          variables: this.css.variables,
          variableNames
        })
        if (animationNames) {
          for (const animationName of animationNames) {
            if (this.animationNames) {
              this.animationNames.add(animationName)
            } else {
              this.animationNames = new Set([animationName])
            }
          }
        }
      }
      this.priority = calcRulePriority(this)
      if (declarationRules.length > 1) {
        this.nodes = declarationRules.map(({ declarations, conditions, selector }) =>
          new UtilityRuleNode(this, declarations, conditions, selector)
        )
      }
    }
  }

  resolveVariableAlias(variableName: string): ResolvedVariableAlias | undefined {
    const variable = this.variables?.get(variableName) || this.css.variables.get(variableName)
    if (variable) {
      return {
        name: variable.name ?? variableName,
        variable
      }
    }

    if (variableName[0] !== '-') return
    const positiveVariableName = variableName.slice(1)
    const positiveVariable = this.variables?.get(positiveVariableName) || this.css.variables.get(positiveVariableName)
    if (positiveVariable?.type !== 'number') return

    return {
      name: positiveVariable.name ?? positiveVariableName,
      variable: positiveVariable,
      negative: true
    }
  }

  canUseAlpha(variable?: Variable) {
    if (variable?.type === 'number' || variable?.numeric) return false
    if (this.registeredUtility.variableAliasRefs?.some((ref) => isColorNamespace(getVariableAliasRefNamespace(ref)))) return true
    if (variable?.namespace) return isColorNamespace(variable.namespace)
    return false
  }

  resolveDynamicDeclarationValue(value: string | number | null | (string | number | null)[], newValue: string) {
    if (value === null) return newValue
    return Array.isArray(value)
      ? value.map((eachValue) => eachValue === null ? newValue : eachValue).join('')
      : value
  }

  resolveDynamicDeclarations(declarations: PropertiesHyphen, newValue: string) {
    const resolved: Record<string, string | number> = {}
    for (const propertyName in declarations) {
      resolved[propertyName] = this.resolveDynamicDeclarationValue(
        declarations[propertyName as keyof PropertiesHyphen] as string | number | null | (string | number | null)[],
        newValue
      )
    }
    return resolved as PropertiesHyphen
  }

  emitDynamicDeclarationRules(newValue: string) {
    const emit = this.registeredUtility.emit
    if (emit.type !== 'static') return
    return emit.rules.map(({ declarations, conditions, selector }) => ({
      declarations: this.resolveDynamicDeclarations(declarations as PropertiesHyphen, newValue),
      conditions,
      selector
    }))
  }

  emitDynamicDeclarations(newValue: string): PropertiesHyphen | undefined {
    const emit = this.registeredUtility.emit
    switch (emit.type) {
      case 'declarations': {
        const declarations: Record<string, string> = {}
        for (const property of emit.declarations) {
          declarations[property] = newValue
        }
        return declarations as PropertiesHyphen
      }
      case 'template': {
        const declarations: Record<string, string | number> = {}
        for (const propertyName in emit.declarations) {
          const propertyValue = emit.declarations[propertyName as keyof PropertiesHyphen]
          declarations[propertyName] = propertyValue == null
            ? newValue
            : Array.isArray(propertyValue)
              ? propertyValue.map((value) => value == null ? newValue : value).join('')
              : propertyValue
        }
        return declarations as PropertiesHyphen
      }
      case 'group':
        return this.emitGroupDeclarations(newValue)
      case 'property':
        return {
          [emit.property]: newValue
        } as PropertiesHyphen
      case 'static':
        return
    }
  }

  emitGroupDeclarations(value: string): PropertiesHyphen {
    const declarations: Record<string, unknown> = {}
    const addProp = (propertyName: string) => {
      const indexOfColon = propertyName.indexOf(':')
      if (indexOfColon !== -1) {
        const propName = propertyName.slice(0, indexOfColon)
        declarations[propName] = propertyName.slice(indexOfColon + 1).replace(/\|/g, ' ')
      }
    }
    const handleRule = (rule: Utility) => {
      const ruleDeclarations = rule.declarations as Record<string, unknown>
      for (const propertyName in ruleDeclarations) {
        let propertyValue = String(ruleDeclarations[propertyName])
        const important = 'important' in rule && rule.important
        if ((important || rule.css.settings.important) && !propertyValue.endsWith('!important')) {
          propertyValue += '!important'
        }
        declarations[propertyName] = propertyValue
      }

      if (rule.animationNames) {
        if (!this.animationNames) this.animationNames = new Set()
        for (const eachKeyframeName of rule.animationNames) {
          this.animationNames.add(eachKeyframeName)
        }
      }

      if (rule.variableNames) {
        if (this.variableNames) {
          for (const eachVariableName of rule.variableNames) {
            this.variableNames.add(eachVariableName)
          }
        } else {
          this.variableNames = new Set(rule.variableNames)
        }
      }
    }

    const names: string[] = []
    let currentName = ''
    const addName = () => {
      if (currentName) {
        names.push(currentName.replace(/ /g, '|'))
        currentName = ''
      }
    }

    let i = 1;
    (function analyze(end: string) {
      for (; i < value.length; i++) {
        const char = value[i]

        if (!end) {
          if (char === ';') {
            addName()
            continue
          }
          if (char === '}') {
            break
          }
        }

        currentName += char

        if (end === char) {
          if (end === '\'' || end === '"') {
            let count = 0
            for (let j = currentName.length - 2; ; j--) {
              if (currentName[j] !== '\\') {
                break
              }
              count++
            }
            if (count % 2) {
              continue
            }
          }

          break
        } else if (char in VALUE_DELIMITERS && (end !== '\'' && end !== '"')) {
          i++
          analyze(VALUE_DELIMITERS[char as keyof typeof VALUE_DELIMITERS])
        }
      }
    })('')

    addName()

    for (const eachName of names) {
      const rules = this.css.generateGroupItem(eachName, this.mode)
      if (!rules || !rules.length && this.holdsEmptyArgumentInState(eachName)) {
        // One item with an invalid value invalidates the group, as it does a single class.
        this.invalidValueSyntax = true
        return {}
      }
      if (rules.length) {
        for (const eachRule of rules) {
          handleRule(eachRule)
        }
      } else {
        addProp(eachName)
      }
    }

    return declarations as PropertiesHyphen
  }

  /**
   * Whether a group item that generates nothing holds an empty function argument after a first
   * `:` that starts a state, not a value: after a key that names no property, whether it cannot
   * (`block>div:url(,.a)`, a nested group's `{bg:blue}:url(,)`) or the native declaration
   * matcher says so (`block:url(,.a)`, `hidden:env(a,)`). The group's own parse cannot tell these
   * keys from properties and exempts `url()` and the like after any item's first `:`; an item
   * whose key names a property is a raw declaration and keeps the exemption
   * (`flex-wrap:var(--x,)`), though `flex-wrap` is a class too.
   */
  private holdsEmptyArgumentInState(item: string) {
    const indexOfColon = item.indexOf(':')
    if (indexOfColon === -1 || !hasEmptyFunctionArgument(item)) return false
    const key = item.slice(0, indexOfColon)
    if (CUSTOM_PROPERTY_NAME.test(key)) return false
    if (!PROPERTY_NAME.test(key)) return true
    return !(this.css.namesNativeProperty(key) ?? this.classNamesItsProperty(key))
  }

  /**
   * Without a native declaration matcher, whether `key` names a property, judged by the class
   * `key` alone, since the engine holds no property list: a key that is no class keeps the
   * benefit of the doubt (`grid-template-columns`), and a class names a property when it sets
   * that property or a `key-*` longhand of it (`flex-wrap`, `container` setting
   * `container-type`), not when it sets another (`block`, `hidden` setting `display`). A property
   * whose class sets another (`flex`, `grid`) is read as a state, as at the base.
   */
  private classNamesItsProperty(key: string) {
    const rules = this.css.generateGroupItem(key, this.mode)
    if (!rules?.length) return true
    const longhandPrefix = key + '-'
    return rules.some((rule) => Object.keys(rule.declarations ?? {})
      .some((property) => property === key || property.startsWith(longhandPrefix)))
  }

  /** The branches a state token selects; `undefined`, leaving the class invalid, past `MAX_STATE_BRANCHES`. */
  resolveStateBranches(stateToken: string): UtilityStateBranch[] | undefined {
    const [selectorToken = '', ...stackTokens] = splitStateToken(stateToken)
    const conditionTokens: string[] = []
    let expressible = true
    for (const stackToken of stackTokens) {
      const { tokens, inexpressibleMode } = splitModeConjuncts(stackToken, this.css, `Class "${this.name}"`)
      if (inexpressibleMode !== undefined) expressible = false
      conditionTokens.push(...tokens)
    }
    const conditionBranchCounts: number[] = []
    for (const conditionToken of conditionTokens) {
      if (this.css.modes.includes(conditionToken)) continue
      const variantBranches = this.css.resolveVariant(`@${conditionToken}` as StetCSSManifestVariantToken)
      if (variantBranches) conditionBranchCounts.push(variantBranches.length)
    }
    let branches = this.applySelectorTokenBranches([{ key: '' }], selectorToken, conditionBranchCounts)
    if (!branches) return

    for (const conditionToken of conditionTokens) {
      if (this.css.modes.includes(conditionToken)) {
        branches = branches.map((branch) => ({
          ...branch,
          mode: conditionToken,
          key: branch.key + '@' + conditionToken
        }))
        continue
      }

      const variantToken = `@${conditionToken}` as StetCSSManifestVariantToken
      const variantBranches = this.css.resolveVariant(variantToken)
      if (variantBranches) {
        branches = branches.flatMap((branch) =>
          variantBranches.map((variantBranch, index) =>
            mergeBranch(branch, variantBranch, this.css, `${variantToken}#${index}`)
          )
        )
        continue
      }

      if (isUndeclaredPresetMode(conditionToken, this.css)) {
        throw new UndeclaredModeError(`Class "${this.name}"`, conditionToken, this.css.modes)
      }

      const condition = parseCondition(conditionToken, this.css)
      branches = branches.map((branch) => {
        const conditions = mergeConditionNodeMap(branch.conditions, condition)
        return {
          ...branch,
          key: branch.key + '@' + conditionToken,
          ...(conditions ? { conditions } : { valid: false })
        }
      })
    }

    if (!expressible) branches = branches.map((branch) => ({ ...branch, valid: false }))
    return branches.length ? branches : [{ key: '' }]
  }

  /**
   * The branches after a selector token. `undefined` when its variants, followed by variants of
   * `laterBranchCounts` branches, expand past `MAX_STATE_BRANCHES`; the count comes first, so an
   * over-limit class builds no branch.
   */
  applySelectorTokenBranches(branches: UtilityStateBranch[], selectorToken: string, laterBranchCounts: readonly number[] = []): UtilityStateBranch[] | undefined {
    const segments = selectorToken ? this.splitSelectorToken(selectorToken) : []
    let branchCount = branches.length
    for (const segment of segments) {
      if (typeof segment !== 'string' && (branchCount *= segment.variantBranches.length) > MAX_STATE_BRANCHES) return
    }
    for (const count of laterBranchCounts) {
      if ((branchCount *= count) > MAX_STATE_BRANCHES) return
    }

    for (let segmentIndex = 0; segmentIndex < segments.length; segmentIndex++) {
      const segment = segments[segmentIndex]
      if (typeof segment === 'string') {
        const rawNodes = parseSelector(segment, this.css)
        const rawSelector = generateSelector(rawNodes, '&')
        const invalid = hasUnknownPseudoClass(rawNodes, this.css)
          || !isSelectorSuffix(rawNodes, segmentIndex === segments.length - 1)
        branches = branches.map((branch) => {
          const selectorTemplate = composeSelectorTemplate(branch.selectorTemplate, rawSelector)
          return {
            ...branch,
            ...(invalid ? { valid: false } : {}),
            key: branch.key + segment,
            selectorTemplate,
            selectorNodes: parseSelector((branch.selectorTemplate
              ? removeSelectorNesting(selectorTemplate || '')
              : segment), this.css)
          }
        })
        continue
      }

      const { token, variantBranches, suffix } = segment
      branches = branches.flatMap((branch) =>
        variantBranches.map((variantBranch, branchIndex) => {
          const selector = variantBranch.selector && suffix
            ? variantBranch.selector + suffix
            : variantBranch.selector
          const merged = mergeBranch(branch, { ...variantBranch, ...(selector ? { selector } : {}) }, this.css, `${token}#${branchIndex}${suffix}`)
          const selectorTemplate = merged.selectorTemplate
          return {
            ...merged,
            ...(selectorTemplate
              ? { selectorNodes: parseSelector(removeSelectorNesting(selectorTemplate), this.css) }
              : {})
          }
        })
      )
    }
    if (!segments.length) return branches
    return branches.map((branch) => branch.selectorTemplate && hasDanglingCombinator(branch.selectorTemplate)
      ? { ...branch, valid: false }
      : branch)
  }

  /** A selector token as its raw selector text and its `:` variants, in order. */
  private splitSelectorToken(selectorToken: string) {
    const segments: (string | { token: StetCSSManifestVariantToken, variantBranches: StetCSSManifestVariantBranch[], suffix: string })[] = []
    const selectorVariantTokens = [...this.css.variants.keys()]
      .filter((token) => token.startsWith(':'))
      .sort((a, b) => b.length - a.length)
    let index = 0
    let raw = ''
    const flushRaw = () => {
      if (raw) segments.push(raw)
      raw = ''
    }

    while (index < selectorToken.length) {
      // An escaped character belongs to the selector name: `.a\:dk` never starts the `:dk` variant.
      if (selectorToken[index] === '\\') {
        raw += selectorToken.slice(index, index + 2)
        index += 2
        continue
      }
      if (selectorToken[index] === '(') {
        const end = findClosingParen(selectorToken, index)
        if (end !== -1) {
          raw += selectorToken.slice(index, end + 1)
          index = end + 1
          continue
        }
      }

      const matchedToken = selectorVariantTokens.find((token) => {
        if (!selectorToken.startsWith(token, index)) return false
        const next = selectorToken[index + token.length]
        return next === undefined || next === '(' || !/[-_a-zA-Z0-9]/.test(next)
      })
      if (!matchedToken || !isVariantToken(matchedToken)) {
        raw += selectorToken[index++]
        continue
      }

      const variantBranches = this.css.resolveVariant(matchedToken)
      if (!variantBranches) {
        raw += selectorToken[index++]
        continue
      }

      flushRaw()
      index += matchedToken.length
      let suffix = ''
      if (selectorToken[index] === '(') {
        const end = findClosingParen(selectorToken, index)
        if (end !== -1) {
          suffix = selectorToken.slice(index, end + 1)
          index = end + 1
        }
      }
      segments.push({ token: matchedToken, variantBranches, suffix })
    }

    flushRaw()
    return segments
  }

  get text() {
    if (!this.valid) return ''
    if (this.nodes) {
      return this.nodes.map(({ text }) => text).join('')
    }
    if (this.declarationRules) {
      return this.declarationRules.map(({ declarations, conditions, selector }) => this.createRuleText(declarations, conditions, selector)).join('')
    }
    return this.createRuleText(this.declarations!)
  }

  createRuleText(declarations: PropertiesHyphen, conditions?: string[], selector?: string) {
    const propertiesText: string[] = []
    for (const propertyName in declarations) {
      const propertyValue = declarations[propertyName as keyof PropertiesHyphen]
      const propertyText = propertyName + ':' + String(propertyValue)
      propertiesText.push(
        propertyText + (((this.important || this.css.settings.important) && !propertyText.endsWith('!important')) ? '!important' : '')
      )
    }
    let text = this.createSelectorText(selector) + '{' + propertiesText.join(';') + '}'
    if (this.conditions !== undefined)
      CONDITION_IDENTIFIERS.forEach(id => {
        const nodes = this.conditions?.[id]
        if (!nodes) return
        text = generateCondition({ id, nodes }) + '{' + text + '}'
      })
    return wrapConditions(text, conditions)
  }

  get selectorText() {
    return this.createSelectorText()
  }

  createSelectorText(selector?: string) {
    let pre = ''
    if (this.css.settings.scope) {
      pre = this.css.settings.scope + ' ' + pre
    }
    if (this.mode) {
      const modeSelector = this.css.getModeSelector(this.mode)
      if (modeSelector) {
        pre = modeSelector + ' ' + pre
      }
    }
    const body = pre + '.' + cssEscape(this.fixedClass ?? this.name)
    let base = this.selectorTemplate
      ? body
      : this.selectorNodes
        ? generateSelector(this.selectorNodes, body)
        : body
    if (this.selectorTemplate) {
      base = replaceCSSNestingSelector(this.selectorTemplate, base) ?? this.selectorTemplate
    }
    return selector
      ? replaceSelectorNesting(selector, base)
      : base
  }

  resolveValue = (valueComponents: ValueComponent[], unit: string, bypassVariableNames: string[], bypassParsing: boolean) => {
    let currentValue = ''
    const addVariableName = (variableName: string) => {
      if (this.variableNames) {
        this.variableNames.add(variableName)
      } else {
        this.variableNames = new Set([variableName])
      }
    }
    const formatResolvedInlineNumber = (value: number) => {
      const parsedValue = this.parseValue(value, unit)
      return parsedValue.type === 'number'
        ? String(parsedValue.value) + (parsedValue.unit || '')
        : parsedValue.value
    }
    const resolveInlineVariable = (variable: Variable, stack: string[] = []): string => {
      const stackIndex = stack.indexOf(variable.name)
      if (stackIndex !== -1) {
        throw new Error(`Circular inline variable reference: ${[...stack.slice(stackIndex), variable.name].join(' -> ')}`)
      }
      if (variable.value === undefined) {
        return createCSSVariableReference(variable.name)
      }
      const nextStack = [...stack, variable.name]
      const value = variable.type === 'number' && typeof variable.value === 'number' && !bypassParsing
        ? formatResolvedInlineNumber(variable.value)
        : normalizeEngineVariableValue(variable.value)
      return replaceCSSVariableReferences(value, (variableName) => {
        const dependency = this.css.variables.get(variableName)
        if (!dependency) return
        if (dependency.inline) {
          return resolveInlineVariable(dependency, nextStack)
        }
        if (!bypassVariableNames.includes(variableName)) {
          addVariableName(variableName)
        }
      })
    }
    const negateResolvedValue = (value: string) => `calc(${value} * -1)`
    for (const eachValueComponent of valueComponents) {
      switch (eachValueComponent.type) {
        case 'function': {
          if (eachValueComponent.name === '$') {
            this.invalidValueSyntax = true
            break
          }
          if (!eachValueComponent.bypassTransform && eachValueComponent.name === 'calc') {
            currentValue += eachValueComponent.token = eachValueComponent.text = this.resolveMathFunction(
              this.stringifyValueComponents(eachValueComponent.children),
              bypassVariableNames
            )
          } else if (!eachValueComponent.bypassTransform && eachValueComponent.name === 'clamp') {
            currentValue += eachValueComponent.token = eachValueComponent.text = this.resolveMathFunction(
              this.stringifyValueComponents(eachValueComponent.children),
              bypassVariableNames,
              { name: 'clamp', wrapArguments: true }
            )
          } else {
            currentValue += eachValueComponent.token = eachValueComponent.text = eachValueComponent.name
              + eachValueComponent.symbol
              + this.resolveValue(eachValueComponent.children, unit, bypassVariableNames, bypassParsing)
              + VALUE_DELIMITERS[eachValueComponent.symbol as keyof typeof VALUE_DELIMITERS]
          }
          break
        }
        case 'variable':
          const resolvedVariableAlias = this.resolveVariableAlias(eachValueComponent.name)
          const variable = resolvedVariableAlias?.variable
          const variableName = resolvedVariableAlias?.name ?? eachValueComponent.name
          const negative = eachValueComponent.negative || resolvedVariableAlias?.negative
          const resolveFallback = () => {
            if (!eachValueComponent.fallback) return
            const fallbackComponents: ValueComponent[] = []
            this.parseValues(fallbackComponents, 0, eachValueComponent.fallback, unit, '', undefined, bypassParsing, bypassVariableNames)
            return this.resolveValue(fallbackComponents, unit, bypassVariableNames, bypassParsing)
          }
          const emitVariable = (variable?: Variable) => {
            if (variable?.type === 'number' && eachValueComponent.alpha === undefined) {
              if (negative) return negateResolvedValue(createCSSVariableReference(variable.name))
              if (!bypassParsing) return createCSSVariableReference(variable.name)
            }
            return createCSSVariableReference(variableName, eachValueComponent.alpha, resolveFallback())
          }
          if (variable?.inline) {
            const inlineValue = resolveInlineVariable(variable)
            currentValue += eachValueComponent.text = eachValueComponent.alpha === undefined
              ? negative ? negateResolvedValue(inlineValue) : inlineValue
              : createAlphaColorValue(inlineValue, eachValueComponent.alpha)
          } else if (variable) {
            addVariableName(variableName)
            currentValue += eachValueComponent.text = emitVariable(variable)
          } else {
            currentValue += eachValueComponent.text = emitVariable()
          }
          break
        case 'separator':
          currentValue += eachValueComponent.text ? eachValueComponent.text : (eachValueComponent.text = eachValueComponent.value)
          break
        case 'number':
          currentValue += eachValueComponent.text = eachValueComponent.value + (eachValueComponent.unit || '')
          break
        default:
          currentValue += eachValueComponent.text = eachValueComponent.value
          break
      }
    }
    return currentValue
  }

  stringifyValueComponents(valueComponents: ValueComponent[]) {
    let text = ''
    for (const component of valueComponents) {
      switch (component.type) {
        case 'function':
          text += component.name
            + component.symbol
            + this.stringifyValueComponents(component.children)
            + VALUE_DELIMITERS[component.symbol as keyof typeof VALUE_DELIMITERS]
          break
        case 'separator':
          text += component.value
          break
        case 'variable':
          text += component.token || '$' + component.name
          break
        case 'number':
          text += component.token || String(component.value) + (component.unit || '')
          break
        default:
          text += component.token || component.value
          break
      }
    }
    return text
  }

  resolveMathFunction(value: string, bypassVariableNames: string[], data?: CoreMathData) {
    const functionName = data?.name ?? 'calc'
    const valueComponents: ValueComponent[] = []
    let i = 0

    const anaylzeDeeply = (
      currentValueComponents: ValueComponent[],
      bypassHandlingSeparator: boolean,
      parentBypassParsing: boolean
    ) => {
      const isChildHandler = valueComponents !== currentValueComponents
      const unparsedValueComponents: StringValueComponent[] = []
      let bypassParsing = false
      let hasUnit = false
      let current = ''
      const clear = (separator: string, prefix = '', suffix = '') => {
        if (current) {
          if (!bypassParsing && !parentBypassParsing) {
            const valueComponent = { ...this.parseValue(current), token: current }
            if (
              !hasUnit
              && isNaN(+current)
              && valueComponent.type === 'number'
            ) {
              hasUnit = true
            }

            if (isChildHandler) {
              const newValueComponent = { type: 'string', value: current, token: current } as const
              unparsedValueComponents.push(newValueComponent)
              currentValueComponents.push(newValueComponent)
            } else {
              currentValueComponents.push(valueComponent)
            }
          } else {
            currentValueComponents.push({ type: 'string', value: current, token: current })
          }

          current = ''
        }

        if (separator) {
          if (prefix && value[i - 1] === ' ') {
            prefix = ''
          }
          if (suffix && value[i + 1] === ' ') {
            suffix = ''
          }
          if (bypassHandlingSeparator) {
            currentValueComponents.push({ type: 'separator', value: separator, text: separator, token: separator })
          } else {
            currentValueComponents.push({ type: 'separator', value: separator, text: prefix + separator + suffix, token: separator })
          }
        }
        bypassParsing = false
      }

      for (; i < value.length; i++) {
        const char = value[i]
        if (char === '(') {
          const symbolResult = /^([+-])/.exec(current)
          if (symbolResult) {
            currentValueComponents.push({ type: 'string', value: symbolResult[1], token: symbolResult[1] })
          }
          const nestedFunctionName = symbolResult ? current.slice(1) : current
          const newValueComponent: ValueComponent = {
            type: 'function',
            name: nestedFunctionName,
            symbol: char,
            children: [],
            bypassTransform: nestedFunctionName === 'calc',
            token: current
          }
          currentValueComponents.push(newValueComponent)
          current = ''
          i++
          if (nestedFunctionName === '$') {
            this.invalidValueSyntax = true
          }
          const nestedIsVarFunction = nestedFunctionName === 'var'
          const childHasUnit = anaylzeDeeply(
            newValueComponent.children,
            nestedIsVarFunction,
            bypassParsing || nestedIsVarFunction
          ) || nestedFunctionName === 'var'
          if (childHasUnit) {
            hasUnit = true
          }
        } else if (char === ')') {
          clear('')
          if (hasUnit) {
            for (const eachUnparsedValueComponent of unparsedValueComponents) {
              Object.assign(eachUnparsedValueComponent, this.parseValue(eachUnparsedValueComponent.value))
            }
          }
          return hasUnit
        } else if (char === ',') {
          clear(char, '', ' ')
        } else if (char === ' ') {
          clear(char)
        } else {
          const previousChar = value[i - 1]
          switch (char) {
            case '+':
              if (!current && previousChar !== ')') {
                current += char
              } else {
                clear(char, ' ', ' ')
              }
              break
            case '-':
              if (!current && previousChar !== ')') {
                current += char
              } else {
                clear(char, ' ', ' ')
              }
              break
            case '*':
              clear(char, ' ', ' ')
              break
            case '/':
              clear(char, ' ', ' ')
              bypassParsing = true
              break
            default:
              current += char
              break
          }
        }
      }
      clear('')
    }
    anaylzeDeeply(valueComponents, false, false)

    let resolvedValue = this.resolveValue(valueComponents, '', bypassVariableNames, true)
    if (data?.wrapArguments) {
      resolvedValue = wrapCalcArguments(resolvedValue)
    }
    return functionName + '(' + resolvedValue + ')'
  }

  parseValues = (
    currentValueComponents: ValueComponent[],
    i: number,
    value: string,
    unit: string,
    endSymbol: string,
    parentFunctionName?: string,
    bypassParsing = false,
    bypassVariableNames: string[] = [],
    opaqueArguments?: boolean
  ) => {
    const root = parentFunctionName === undefined
    const isVarFunction = !root
      && parentFunctionName.endsWith('var')
    const checkIsString = (value: string) => value === '\'' || value === '"'
    const isString = checkIsString(endSymbol)
    const separators = [',']
    if (this.registeredUtility.separators?.length) {
      separators.push(...this.registeredUtility.separators)
    }

    let currentValue = ''
    const parse = () => {
      if (currentValue) {
        let handled = false
        if (this.registeredUtility.emit.type !== 'group' && (!isVarFunction || currentValueComponents.length)) {
          const pushVariable = (variableName: string, alpha?: string, token = currentValue, negative?: boolean) => {
            const valueComponent: VariableValueComponent = { type: 'variable', name: variableName, variable: this.css.variables.get(variableName), token }
            if (alpha !== undefined) {
              const parsedAlpha = parseClassAlpha(alpha)
              if (parsedAlpha === undefined || !this.canUseAlpha(valueComponent.variable)) {
                this.invalidValueSyntax = true
                return
              }
              valueComponent.alpha = parsedAlpha
            }
            if (negative) valueComponent.negative = true
            currentValueComponents.push(valueComponent)
          }
          const handleVariable = (variableName: string, alpha?: string) => {
            const resolvedVariableAlias = this.resolveVariableAlias(variableName)
            if (resolvedVariableAlias && (!resolvedVariableAlias.negative || alpha === undefined)) {
              const { name, negative } = resolvedVariableAlias
              if (!bypassVariableNames.includes(name)) {
                if (alpha !== undefined && !this.canUseAlpha(resolvedVariableAlias.variable)) {
                  this.invalidValueSyntax = true
                  return
                }
                handled = true
                pushVariable(name, alpha, currentValue, negative)
              }
            }
          }
          if (/^\$[a-zA-Z0-9-]+(?:\/[^\/]+)?$/.test(currentValue)) {
            const [raw, alpha] = currentValue.slice(1).split('/')
            handleVariable(raw, alpha)
            if (!handled && !bypassVariableNames.includes(raw)) {
              if (alpha !== undefined && !this.canUseAlpha()) {
                this.invalidValueSyntax = true
                return
              }
              handled = true
              pushVariable(raw, alpha)
            }
          } else {
            handleVariable(currentValue)
            if (!handled) {
              const slashIndex = currentValue.indexOf('/')
              if (slashIndex !== -1 && currentValue.indexOf('/', slashIndex + 1) !== -1) {
                const colorName = currentValue.slice(0, slashIndex)
                if (this.resolveVariableAlias(colorName)) this.invalidValueSyntax = true
              } else if (slashIndex !== -1) {
                const colorName = currentValue.slice(0, slashIndex)
                const alpha = currentValue.slice(slashIndex + 1)
                handleVariable(colorName, alpha)
              }
            }
          }
        }

        if (!handled) {
          if (bypassParsing) {
            currentValueComponents.push({ type: 'string', value: currentValue, token: currentValue })
          } else {
            const parsedValue = this.parseValue(currentValue, unit)
            currentValueComponents.push({ ...parsedValue, token: currentValue })
          }
        }

        currentValue = ''
      }
    }
    // In a group's braces, where in its item the text read so far stands. Only an item's value
    // may hold `var()` and the like with empty arguments; in a selector (`{fg:red:url(,.a)}`,
    // `{fg:red>url(,.a)}`) or at-rule (`{fg:red@env(a,)}`) an opaque name is checked like any
    // other. The value ends where a class value does: at `:`, `@`, `!*>+~[_`, a `.` before no digit
    // or a `#` after a value (`valueHasText`).
    const groupBlock = endSymbol === '}' && this.registeredUtility.emit.type === 'group'
    let itemPosition: 'key' | 'value' | 'state' = 'key'
    let valueHasText = false
    // Whether these arguments may hold empty items, decided once from the function name, when
    // first needed, and passed down to unnamed parentheses (`calc((1,))` is checked) so they do
    // not read a long name again.
    let argumentsAreOpaque = opaqueArguments
    const isOpaque = () => argumentsAreOpaque ??= hasOpaqueArguments(parentFunctionName ?? '')
    const checkFunctionArguments = () => {
      if (
        !root
        && endSymbol === ')'
        && hasEmptyListItem(currentValueComponents)
        && !isOpaque()
      ) this.invalidValueSyntax = true
    }

    for (; i < value.length; i++) {
      const val = value[i]
      if (val === endSymbol) {
        if (isString) {
          let count = 0
          for (let j = currentValue.length - 1; ; j--) {
            if (currentValue[j] !== '\\')
              break

            count++
          }
          if (count % 2) {
            currentValue += val
            continue
          } else {
            parse()
          }
        } else {
          parse()
          checkFunctionArguments()
        }

        return i
      } else if (!isString && val in VALUE_DELIMITERS) {
        const functionName = currentValue
        if (val === '(' && functionName === '$') {
          this.invalidValueSyntax = true
          return value.length
        }
        const newValueComponent: ValueComponent[][0] = { type: 'function', name: functionName, symbol: val, children: [], token: '' }
        currentValueComponents.push(newValueComponent)
        currentValue = ''
        const outsideItemValue = groupBlock && itemPosition !== 'value'
        i = this.parseValues(
          newValueComponent.children,
          ++i,
          value,
          unit,
          VALUE_DELIMITERS[val as keyof typeof VALUE_DELIMITERS],
          outsideItemValue ? '' : functionName || parentFunctionName || '',
          bypassParsing || functionName === 'calc',
          undefined,
          outsideItemValue ? false : functionName ? undefined : isOpaque()
        )
        valueHasText = true
      } else if ((val === '|' || val === ' ') && endSymbol !== '}' && (!isString || parentFunctionName === 'path')) {
        parse()
        currentValueComponents.push({ type: 'separator', value: ' ', token: val })
      } else {
        if (!isString) {
          if (val === '.') {
            if (isNaN(+value[i + 1])) {
              if (root)
                break
            } else if (value[i - 1] === '-') {
              currentValue += '0'
            }
          } else if (separators.includes(val)) {
            parse()
            currentValueComponents.push({
              type: 'separator',
              value: val,
              text: (val === ',' ? '' : ' ') + val + (val === ',' ? '' : ' '),
              token: val
            })
            valueHasText = false
            continue
          } else if (
            root
            && (
              val === '#' && (currentValue || currentValueComponents.length && currentValueComponents[currentValueComponents.length - 1]['type'] !== 'separator')
              || CLASS_VALUE_END_SIGNS.has(val)
            )
          ) {
            break
          }
        }
        if (groupBlock) {
          if (val === ';') {
            itemPosition = 'key'
          } else if (itemPosition === 'key') {
            if (val === ':') {
              itemPosition = 'value'
              valueHasText = false
            } else if (val === '@') {
              itemPosition = 'state'
            }
          } else if (itemPosition === 'value') {
            if (
              CLASS_VALUE_END_SIGNS.has(val)
              || val === '.' && isNaN(+value[i + 1])
              || val === '#' && valueHasText
            ) {
              itemPosition = 'state'
            } else {
              valueHasText = val !== '|' && val !== ' '
            }
          }
        }
        currentValue += val
      }
    }
    parse()
    if (root) {
      if (hasEmptyListItem(currentValueComponents)) this.invalidValueSyntax = true
    } else {
      // The class ended inside a function, which is closed for it: `fg:rgb(1,` is `rgb(1,)`.
      checkFunctionArguments()
      // A group closes at its own level; in `{fg:rgb(}` the open `rgb(` takes the group's `}`.
      if (groupBlock) this.invalidValueSyntax = true
    }
    return i
  }

  parseValue(token: string | number, unit = '') {
    return parseValue(token, unit)
  }

  get key(): string {
    return (this.fixedClass ? this.fixedClass + ' ' : '') + this.name + (this.variantBranchKey ? '\0' + this.variantBranchKey : '')
  }
}

export class UtilityRuleNode {
  native?: CSSRule

  constructor(
    public readonly rule: Utility,
    public readonly declarations: PropertiesHyphen,
    public readonly conditions?: string[],
    public readonly selector?: string
  ) { }

  get text() {
    return this.rule.createRuleText(this.declarations, this.conditions, this.selector)
  }
}

export interface Utility extends Omit<CompiledUtility, 'name' | 'layer' | 'conditions'> {
  token: string
  selectorNodes?: SelectorNode[]
  important: boolean
  direction: string
  mode: string
  unitToken: string
  keyToken: string
  valueToken: string
  stateToken: string
  conditionToken: string
  valueComponents: ValueComponent[]
}
