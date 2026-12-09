/**
 * The engine parity corpus: manifests and the class names to render against them. Every engine
 * implementation (the TS engine today, the Rust engine and its Node binding later) renders the
 * same corpus, and `diff.ts` compares the results.
 *
 * A corpus is plain JSON so a non-JS engine can read it and so a downstream project's corpus can
 * be read from a path without entering the repo (`loadParityCorpus`).
 */
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import defaultManifestJSON from '@stet-css/preset/default-manifest.json' with { type: 'json' }
import {
  flattenStetCSSManifestVariables,
  groupStetCSSManifestVariables,
  type StetCSSManifest,
  type StetCSSManifestUtility
} from '@stet-css/schema/manifest'
import type { StetCSSEmittedGlobals } from '../../../src/emitted-globals'
import { builtinKeyAliases } from '../../../src/key-aliases'
import { builtinNativeValueNamespaces } from '../../../src/native-value-namespaces'
import { builtinSelectorAliases } from '../../../src/selector-aliases'

export const defaultManifest = defaultManifestJSON as unknown as StetCSSManifest

/**
 * The native declaration matcher as data, because a matcher function cannot cross into another
 * engine. Absent means no matcher (the engine cannot tell native properties apart); `'all'`
 * answers yes to every declaration; a list answers yes to exactly those `[property, value]`
 * pairs and no to anything else.
 */
export type ParityNativeDeclarations = 'all' | [property: string, value: string][]

/**
 * A list written as runs of the preset default list (`{ $from: [start, end) }`, `$flat` for the
 * default variables with their derived `name` and `type`) and new items.
 */
export type ParityListPatch = ({ $from: [start: number, end: number], $flat?: true } | unknown)[]

/**
 * A manifest stored whole, or as its difference from the preset default manifest: top-level keys
 * replaced (`set`) or removed (`unset`), and the utilities, variants, and each variables
 * namespace written as patches of the default lists, since tests mostly add to them.
 */
export type ParityManifestEntry =
  | { manifest: StetCSSManifest }
  | {
    extends: 'preset-default'
    set?: Partial<StetCSSManifest>
    unset?: (keyof StetCSSManifest)[]
    patch?: {
      utilities?: ParityListPatch
      variants?: ParityListPatch
      variables?: Record<string, ParityListPatch>
    }
  }

export interface ParityCase {
  /** Names the case in failure messages. */
  name: string
  /** `preset-default`, or a key of `ParityCorpus.manifests`. */
  manifest: string
  native?: ParityNativeDeclarations
  emittedGlobals?: StetCSSEmittedGlobals
  classNames: string[]
}

export interface ParityCorpus {
  manifests: Record<string, ParityManifestEntry>
  cases: ParityCase[]
}

/** A case with its manifest resolved: what an engine implementation receives. */
export interface ResolvedParityCase extends Omit<ParityCase, 'manifest'> {
  manifestName: string
  manifest: StetCSSManifest
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

type Run = { $from: [number, number], $flat?: true }

function isRun(item: unknown): item is Run {
  return typeof item === 'object' && item !== null && '$from' in item
}

/**
 * The default variables with the fields `flattenStetCSSManifestVariables` derives (`name`,
 * `type`), which manifests rebuilt through `groupStetCSSManifestVariables` carry.
 */
function getFlatDefaultVariables() {
  return groupStetCSSManifestVariables(flattenStetCSSManifestVariables(defaultManifest.variables)) ?? {}
}

function decodeList(base: readonly unknown[], patch: ParityListPatch, flatBase: readonly unknown[] = base) {
  return patch.flatMap((item) => isRun(item)
    ? clone((item.$flat ? flatBase : base).slice(item.$from[0], item.$from[1]))
    : [clone(item)])
}

function encodeList(base: readonly unknown[], target: readonly unknown[], flatBase?: readonly unknown[]): ParityListPatch {
  const positions = new Map<string, { index: number, flat?: true }[]>()
  const index = (list: readonly unknown[], flat?: true) => list.forEach((item, position) => {
    const key = JSON.stringify(item)
    positions.set(key, [...positions.get(key) ?? [], { index: position, ...flat && { flat } }])
  })
  index(base)
  if (flatBase) index(flatBase, true)
  const patch: ParityListPatch = []
  let run: Run | undefined
  for (const item of target) {
    const found = positions.get(JSON.stringify(item))
    const next = run && found?.find(({ index, flat }) => index === run!.$from[1] && flat === run!.$flat)
    if (run && next) {
      run.$from[1]++
    } else if (found) {
      run = { $from: [found[0].index, found[0].index + 1], ...found[0].flat && { $flat: true as const } }
      patch.push(run)
    } else {
      run = undefined
      patch.push(item)
    }
  }
  return patch
}

export function decodeManifest(entry: ParityManifestEntry): StetCSSManifest {
  if ('manifest' in entry) return clone(entry.manifest)
  const base = defaultManifest
  const manifest = clone(base) as unknown as Record<string, unknown>
  for (const key of entry.unset ?? []) delete manifest[key]
  for (const [key, value] of Object.entries(clone(entry.set ?? {}))) manifest[key] = value
  const { utilities, variants, variables } = entry.patch ?? {}
  if (utilities) manifest.utilities = decodeList(base.utilities ?? [], utilities)
  if (variants) manifest.variants = decodeList(base.variants ?? [], variants)
  if (variables) {
    const flatVariables = getFlatDefaultVariables()
    manifest.variables = Object.fromEntries(Object.entries(variables)
      .map(([namespace, patch]) => [namespace, decodeList(base.variables?.[namespace] ?? [], patch, flatVariables[namespace])]))
  }
  return manifest as unknown as StetCSSManifest
}

/** The smaller of the two entries that decode back to exactly `manifest`, key order included. */
export function encodeManifest(manifest: StetCSSManifest): ParityManifestEntry {
  const whole: ParityManifestEntry = { manifest }
  const base = defaultManifest as unknown as Record<string, unknown>
  const target = manifest as unknown as Record<string, unknown>
  const set: Record<string, unknown> = {}
  const patch: NonNullable<Extract<ParityManifestEntry, { extends: string }>['patch']> = {}
  const unset = Object.keys(base).filter((key) => !(key in target)) as (keyof StetCSSManifest)[]
  for (const [key, value] of Object.entries(target)) {
    if (JSON.stringify(value) === JSON.stringify(base[key])) continue
    if ((key === 'utilities' || key === 'variants') && Array.isArray(value) && Array.isArray(base[key])) {
      patch[key] = encodeList(base[key] as unknown[], value)
    } else if (key === 'variables' && value && base.variables && key in base) {
      const baseVariables = base.variables as Record<string, unknown[]>
      const flatVariables = getFlatDefaultVariables()
      patch.variables = Object.fromEntries(Object.entries(value as Record<string, unknown[]>)
        .map(([namespace, list]) => [namespace, encodeList(baseVariables[namespace] ?? [], list, flatVariables[namespace])]))
    } else {
      set[key] = value
    }
  }
  const delta: ParityManifestEntry = {
    extends: 'preset-default',
    ...Object.keys(set).length && { set: set as Partial<StetCSSManifest> },
    ...unset.length && { unset },
    ...Object.keys(patch).length && { patch }
  }
  const exact = JSON.stringify(decodeManifest(delta)) === JSON.stringify(manifest)
  return exact && JSON.stringify(delta).length < JSON.stringify(whole).length ? delta : whole
}

export function resolveParityCorpus(corpus: ParityCorpus): ResolvedParityCase[] {
  return corpus.cases.map(({ manifest: manifestName, ...parityCase }) => {
    let manifest: StetCSSManifest
    if (manifestName === 'preset-default') {
      manifest = clone(defaultManifest)
    } else {
      const entry = corpus.manifests[manifestName]
      if (!entry) throw new Error(`parity case "${parityCase.name}" names unknown manifest "${manifestName}"`)
      manifest = decodeManifest(entry)
    }
    return { ...parityCase, manifestName, manifest }
  })
}

/**
 * Reads a corpus from a JSON file. A manifest entry may also be `{ "path": "<file>" }`, a
 * manifest JSON file relative to the corpus file, which is how a downstream project points at
 * the manifest its own CSS entry compiles to.
 */
export function loadParityCorpus(path: string): ParityCorpus {
  const corpus = JSON.parse(readFileSync(path, 'utf8')) as {
    manifests?: Record<string, ParityManifestEntry | { path: string }>
    cases: ParityCase[]
  }
  const manifests: Record<string, ParityManifestEntry> = {}
  for (const [name, entry] of Object.entries(corpus.manifests ?? {})) {
    manifests[name] = 'path' in entry
      ? { manifest: JSON.parse(readFileSync(resolve(dirname(path), entry.path), 'utf8')) as StetCSSManifest }
      : entry
  }
  return { manifests, cases: corpus.cases }
}

/** What the engine tests render, recorded by `record.vitest.config.ts`. */
export function loadEngineTestsCorpus(): ParityCorpus {
  return loadParityCorpus(fileURLToPath(new URL('./fixtures/engine-tests.corpus.json', import.meta.url)))
}

/** Sample values for a value matcher, by the utility's `kind`. */
const valueSamples: Record<string, string[]> = {
  number: ['0', '16', '-4', '.5', '1.5rem', '50%', 'calc(100%-2rem)', 'clamp(1rem,2vw,3rem)', 'var(--x)', 'auto', 'inherit'],
  color: ['#fff', '#00000080', 'rgb(0|0|0/.5)', 'oklch(70%|0.1|200)', 'currentColor', 'transparent', 'var(--x)'],
  image: ['url(a.png)', 'linear-gradient(red,blue)', 'none'],
  none: ['auto', 'none', 'inherit', '1', 'a|b', 'var(--x)']
}

/** Variant and selector suffixes, each appended to one class of every utility. */
const variantSuffixes = [
  '!',
  ':hover',
  ':hover:focus-visible',
  ':not(:first)',
  ':nth-child(2n+1)',
  ':is(.a,.b)',
  ':has(>img)',
  '::before',
  '::placeholder',
  '::scrollbar',
  ':first',
  ':even',
  ':rtl',
  '_div',
  '>li',
  '+div',
  '~p',
  '_:where(.a)',
  '.active',
  '[data-on]',
  '@sm',
  '@<md',
  '@>=lg',
  '@sm&<xl',
  '@>=600px',
  '@print',
  '@!print',
  '@print&landscape',
  '@screen,print',
  '@motion',
  '@reduce-motion',
  '@container(w>=20rem)',
  '@supports(display:grid)',
  '@base',
  '@component',
  '@utility',
  '@start',
  '@layer(components)',
  '!:hover@sm',
  ':hover@md&landscape',
  '::after:hover@<lg@print',
  '_li:first@sm',
  '@sm@motion'
]

function sampleVariableKeys(manifest: StetCSSManifest, ref: string) {
  const namespace = ref.replace(/^~/, '')
  const variables = manifest.variables?.[namespace] ?? []
  const picks = new Set([0, Math.floor(variables.length / 2), variables.length - 1])
  return [...picks].filter((index) => index >= 0 && index < variables.length).map((index) => variables[index].key ?? variables[index].name)
    .filter((key): key is string => Boolean(key))
}

/** Every class form a preset utility accepts, at least one class per matcher. */
export function sampleUtilityClasses(manifest: StetCSSManifest, utility: StetCSSManifestUtility): string[] {
  const classNames: string[] = []
  for (const matcher of utility.matchers) {
    switch (matcher.type) {
      case 'static':
        classNames.push(matcher.name)
        break
      case 'pattern':
        for (const value of matcher.values) classNames.push(matcher.prefix + value)
        break
      case 'variable':
        for (const key of matcher.keys) {
          for (const ref of utility.variableAliasRefs ?? []) {
            for (const variableKey of sampleVariableKeys(manifest, ref)) classNames.push(`${key}:${variableKey}`)
          }
        }
        break
      case 'value':
        for (const key of matcher.keys) {
          for (const value of valueSamples[utility.kind ?? 'none']) classNames.push(`${key}:${value}`)
        }
        break
      case 'key':
        for (const key of matcher.keys) classNames.push(`${key}:auto`, `${key}:12px|8px`)
        break
      default:
        matcher satisfies never
    }
  }
  return classNames
}

function unique(classNames: Iterable<string>) {
  return [...new Set(classNames)]
}

/**
 * The cases generated from the preset default manifest: every utility, the built-in key aliases,
 * native value namespaces and selector aliases, every variant, and combinations of them with
 * selectors, conditions, variables, animations, `!`, groups, and nested variants.
 */
export function createPresetCorpus(): ParityCorpus {
  const manifest = defaultManifest
  const utilities = manifest.utilities ?? []
  const utilityClasses = unique(utilities.flatMap((utility) => sampleUtilityClasses(manifest, utility)))
  const firstClassOfEachUtility = unique(utilities.map((utility) => sampleUtilityClasses(manifest, utility)[0]).filter(Boolean))

  const nativeClasses = unique([
    ...Object.keys(builtinKeyAliases).flatMap((alias) => [`${alias}:auto`, `${alias}:1rem`, `${alias}:2`]),
    ...builtinNativeValueNamespaces.flatMap(({ properties, variableAliasRefs }) => properties.flatMap((property) => [
      `${property}:4`,
      ...variableAliasRefs.flatMap((ref) => sampleVariableKeys(manifest, ref).slice(0, 1).map((key) => `${property}:${key}`))
    ])),
    'display:flex',
    'content:"a|b"',
    '--custom:1px',
    '--custom:var(--x,red)'
  ])

  const variantClasses = unique([
    ...(manifest.variants ?? []).map(({ token }) => `block${token}`),
    ...Object.keys(manifest.breakpointConditions ?? {}).flatMap((name) => [`block@${name}`, `block@<${name}`, `block@>=${name}`]),
    ...Object.keys(manifest.containerConditions ?? {}).map((name) => `block@container-${name}`),
    ...Object.keys(manifest.conditions ?? {}).map((name) => `block@${name}`),
    ...Object.keys(builtinSelectorAliases).map((alias) => `block${alias}`)
  ])

  const combinationClasses = unique(firstClassOfEachUtility.flatMap((className) => variantSuffixes.map((suffix) => className + suffix)))

  const variableAndAnimationClasses = unique([
    ...(manifest.variables?.animate ?? []).flatMap(({ key }) => [`animate:${key}`, `animate:${key}@sm`, `animate:${key}:hover`]),
    ...Object.keys(manifest.animations ?? {}).flatMap((name) => [`animation:${name}|1s`, `animation:${name}|1s|infinite@motion`, `@${name}|2s`]),
    'animation-name:fade',
    'fg:red-60',
    'bg:blue-50/.5',
    'bg:neutral-30/50',
    'b:1px|solid|stone-40',
    'shadow:md',
    'shadow:md@sm',
    'font:sans',
    'font:2xl',
    'gap:md',
    'p:md|lg',
    'w:calc(var(--h)|/|var(--w)*100%)',
    'bg:linear-gradient(current,black)',
    'fg:red-60:hover@md&landscape'
  ])

  const groupClasses = [
    '{fg:red;bg:blue}',
    '{fg:red;bg:blue}:hover',
    '{fg:red;bg:blue}@sm',
    '{fg:red;bg:blue}:hover@md&landscape',
    '{block;fg:red}:hocus@touch',
    '{color:black!;bb:2px|solid}',
    '{bg:neutral-30/50}',
    '{animate:fade;fg:red-60}@motion',
    '{--x:1px;w:var(--x)}',
    '{p:md;m:lg}_li',
    '{top:48;left:0}',
    '{fg:red,;bg:blue}',
    '{fg:red}!',
    'text-center_td:not(:first)',
    'pb:2rem:not(:last)'
  ]

  const all = unique([...utilityClasses, ...nativeClasses, ...variantClasses, ...combinationClasses, ...variableAndAnimationClasses, ...groupClasses])

  // Static variables are written with every stylesheet, so each class renders on top of them,
  // as in a project whose theme declares `@theme static`.
  const staticVariablesManifest: StetCSSManifest = {
    ...manifest,
    variables: {
      ...manifest.variables,
      '': [
        ...manifest.variables?.[''] ?? [],
        { key: 'brand', value: '#22ac38', static: true },
        { key: 'brand-dark', value: '#17962c', static: true }
      ]
    }
  }
  const staticVariablesClasses = unique([
    ...variantSuffixes.map((suffix) => 'block' + suffix),
    ...groupClasses,
    'block>',
    'block>>li',
    'fg:brand',
    'bg:brand-dark:hover'
  ])

  return {
    manifests: { 'preset-static-variables': encodeManifest(staticVariablesManifest) },
    cases: [
      { name: 'preset/utilities', manifest: 'preset-default', classNames: utilityClasses },
      { name: 'preset/native', manifest: 'preset-default', native: 'all', classNames: nativeClasses },
      { name: 'preset/variants', manifest: 'preset-default', classNames: variantClasses },
      { name: 'preset/combinations', manifest: 'preset-default', classNames: combinationClasses },
      { name: 'preset/variables-and-animations', manifest: 'preset-default', classNames: variableAndAnimationClasses },
      { name: 'preset/groups', manifest: 'preset-default', classNames: groupClasses },
      { name: 'preset/all-native', manifest: 'preset-default', native: 'all', classNames: all },
      {
        name: 'preset/emitted-globals',
        manifest: 'preset-default',
        emittedGlobals: {
          variables: { 'color-red-60': 1, 'color-blue-50': 1, 'animate-fade': 1, 'spacing-md': 2 },
          animations: { fade: 1, ping: 1 }
        },
        classNames: variableAndAnimationClasses
      },
      { name: 'preset/static-variables', manifest: 'preset-static-variables', classNames: staticVariablesClasses }
    ]
  }
}

/** The corpus `bun run check` compares: the preset cases, then what the engine tests render. */
export function createBuiltinParityCorpus(): ParityCorpus {
  const preset = createPresetCorpus()
  const engineTestsCorpus = loadEngineTestsCorpus()
  return {
    manifests: { ...preset.manifests, ...engineTestsCorpus.manifests },
    cases: [...preset.cases, ...engineTestsCorpus.cases]
  }
}
