import { readLayerNames, readStatements } from './css-statements'

/**
 * The build placeholder for the generated CSS, and its replacement once every entry registered.
 *
 * Vite minifies a CSS asset while it still holds the placeholder, and Lightning CSS moves each
 * named `@layer` block into the first block (or statement) of the same layer. That keeps the
 * cascade only while everything that writes to the layer is in view, so the placeholder has one
 * rule in each layer the generated CSS writes to: a layer block after the entry then lands behind
 * the rule, and the layer's generated CSS goes where the rule ended up (#352).
 */

/** The placeholder rule's selector, `#stet-css-slot`. */
export function getSlotSelector(slotCSSRule: string) {
  return slotCSSRule.slice(0, slotCSSRule.indexOf('{'))
}

/**
 * A placeholder rule. Vite names the CSS asset after its content before `generateBundle` splices
 * the generated CSS in, so the rule carries the build's digest (`createBuildDigest`): the file name
 * then changes when the spliced CSS does.
 *
 * `entryKey` tells the rules of several entries apart, in the selector too: a minifier drops a
 * rule when a later one has the same selector and properties. `layerKey` names the layer whose
 * CSS goes here; the rule without one stands for the rest.
 */
export function createSlotCSSRule(slotCSSRule: string, digest: string, entryKey = '', layerKey = '') {
  const suffix = entryKey && `-${entryKey}` + (layerKey && `-${layerKey}`)
  return `${getSlotSelector(slotCSSRule)}${entryKey && `.e${entryKey}`}{--slot:${digest}${suffix}}`
}

/**
 * Matches every placeholder rule, minified or as an unminified build prints it
 * (`#stet-css-slot {\n  --slot: h…;\n}`); its groups are the digest, entry key and layer key.
 */
function createSlotCSSRulePattern(slotCSSRule: string) {
  const selector = getSlotSelector(slotCSSRule).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`${selector}(?:\\.\\w+)?\\s*\\{\\s*--slot\\s*:\\s*(\\w+)(?:-(\\w+)(?:-(\\w+))?)?\\s*;?\\s*\\}`, 'g')
}

/** A layer path as an identifier: its hex, so any layer name survives a minifier. */
function toLayerKey(path: readonly string[]) {
  return Buffer.from(path.join('\n')).toString('hex')
}

type LayerTree = Map<string, LayerTree>

function collectLayerBlocks(css: string, tree: LayerTree = new Map()) {
  for (const { name, prelude, body } of readStatements(css)) {
    if (name !== 'layer' || body === undefined || !prelude) continue
    if (!tree.has(prelude)) tree.set(prelude, new Map())
    collectLayerBlocks(body, tree.get(prelude))
  }
  return tree
}

/** A placeholder rule in each layer `css` has a block of, nested as it nests them. */
export function createSlotLayers(slotCSSRule: string, digest: string, entryKey: string, css: string) {
  const renderLayers = (tree: LayerTree, parent: string[]): string => [...tree].map(([name, children]) => {
    const path = [...parent, name]
    return `@layer ${name}{${createSlotCSSRule(slotCSSRule, digest, entryKey, toLayerKey(path))}${renderLayers(children, path)}}`
  }).join('')
  return renderLayers(collectLayerBlocks(css), [])
}

const CONDITIONAL_RULES = new Set(['media', 'supports', 'container'])

/**
 * Takes the content of the layer blocks `layerKeys` names out of `css`, inside the conditional
 * rules it stood in. Each block leaves an `@layer` statement in `rest`, so the layer order stays.
 */
function splitLayers(css: string, layerKeys: ReadonlySet<string>) {
  const layers = new Map<string, string>()
  const take = (source: string, path: string[], conditions: string[]): string => {
    let rest = ''
    let offset = 0
    for (const { start, end, name, prelude, body } of readStatements(source)) {
      if (body === undefined) continue
      let kept: string
      if (name === 'layer') {
        const layerPath = [...path, prelude]
        const layerKey = toLayerKey(layerPath)
        if (!layerKeys.has(layerKey)) continue
        const content = take(body, layerPath, conditions).trim()
        layers.set(layerKey, (layers.get(layerKey) ?? '')
          + conditions.reduceRight((wrapped, condition) => `${condition}{${wrapped}}`, content))
        kept = `@layer ${prelude};`
      } else if (CONDITIONAL_RULES.has(name)) {
        const condition = `@${name} ${prelude}`
        const content = take(body, path, [...conditions, condition])
        if (content === body) continue
        kept = `${condition}{${content}}`
      } else {
        continue
      }
      rest += source.slice(offset, start) + kept
      offset = end
    }
    return rest + source.slice(offset)
  }
  return { rest: take(css, [], []), layers }
}

interface Slot {
  digest: string
  entryKey: string
  layerKey: string
  /** Set when the layer block around the rule holds placeholder rules only: the block's layer. */
  ownBlock?: string
}

/** A layer block that holds nothing but marks of placeholder rules. */
const MARKS_BLOCK_PATTERN = /@layer\s+([^{};]+)\{((?:\s|\0\d+\0)+)\}/g

/** The slots whose marks stand in `source`. */
function readMarkedSlots(source: string, slots: Slot[]) {
  return Array.from(source.matchAll(/\0(\d+)\0/g), (match) => slots[Number(match[1])])
}

/**
 * Puts the generated CSS into a built CSS asset, once, where its first entry stands; `digests` are
 * the digests the placeholders carried, which named the asset.
 *
 * A layer whose placeholder block a minifier joined with other blocks gets its generated CSS where
 * the placeholder rule stands in the joined block. Everything else, usually all of it, goes in as
 * it is.
 */
export function spliceGeneratedCSS(source: string, slotCSSRule: string, css: string) {
  const slots: Slot[] = []
  let marked = source.replace(createSlotCSSRulePattern(slotCSSRule), (_, digest: string, entryKey = '', layerKey = '') => {
    slots.push({ digest, entryKey, layerKey })
    return `\0${slots.length - 1}\0`
  })
  const lead = slots.find((slot) => !slot.layerKey)
  if (!lead) return { source, digests: [] }

  // Unwrap the blocks nothing was joined with, inner ones first.
  for (let previous = ''; previous !== marked;) {
    previous = marked
    marked = marked.replace(MARKS_BLOCK_PATTERN, (block, prelude: string, content: string) => {
      const blockSlots = readMarkedSlots(content, slots)
      if (!blockSlots[0]?.layerKey) return block
      for (const slot of blockSlots) slot.ownBlock = prelude.trim() + (slot.ownBlock ? `.${slot.ownBlock}` : '')
      return content
    })
  }

  // Another entry's rule stands in for a layer the first entry's placeholder lacks.
  const layerSlots = new Map<string, Slot>()
  for (const slot of [...slots.filter(({ entryKey }) => entryKey === lead.entryKey), ...slots]) {
    if (slot.layerKey && !layerSlots.has(slot.layerKey)) layerSlots.set(slot.layerKey, slot)
  }
  const joined = new Map([...layerSlots].filter(([, slot]) => !slot.ownBlock))
  const { rest, layers } = joined.size ? splitLayers(css, new Set(joined.keys())) : { rest: css, layers: new Map<string, string>() }

  const leadMark = `\0${slots.indexOf(lead)}\0`
  const leadStart = marked.indexOf(leadMark)
  const fill = (text: string) => text.replace(/\0(\d+)\0/g, (_, mark: string) => {
    const slot = slots[Number(mark)]
    return joined.get(slot.layerKey) === slot ? layers.get(slot.layerKey) ?? '' : ''
  })
  // An unwrapped block ahead of the entry stands where an earlier `@layer` statement declared its
  // layer, so it leaves a statement. One behind the entry was the placeholder's own.
  const before = marked.slice(0, leadStart).replace(/(?:\s*(?:\0\d+\0|@layer\s+[^{};]+;))+/g, (run) => {
    if (!readMarkedSlots(run, slots).some((slot) => slot.ownBlock)) return run
    const names = Array.from(run.matchAll(/\0(\d+)\0|@layer\s+([^{};]+);/g),
      ([, mark, prelude]) => mark ? [slots[Number(mark)].ownBlock ?? ''] : readLayerNames(prelude)).flat()
    return `@layer ${[...new Set(names)].filter(Boolean).join(',')};`
  })
  return {
    source: fill(before) + rest + fill(marked.slice(leadStart + leadMark.length)),
    digests: [...new Set(slots.map((slot) => slot.digest))]
  }
}
