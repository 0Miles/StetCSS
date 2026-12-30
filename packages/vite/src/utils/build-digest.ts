import { createHash } from 'node:crypto'
import { relative } from 'node:path'
import { createExtractedCSSResult } from '@stet-css/stylesheet'
import type { PluginContext } from '../core'
import { getStylesheetSourceContext } from './extracted-css'
import { normalizeFilePath } from './path'
import { getProjectDir } from './project-dir'
import { collectProjectEntries } from './project-entries'
import { getScanner } from './scanner-context'
import { createSlotCSSRule, createSlotLayers } from './slot'

/**
 * A digest of what the generated CSS is made of, which a build puts in the placeholder so the
 * CSS asset's hashed file name follows the CSS spliced in later.
 *
 * It covers the entries `collectProjectEntries` returns, so transform order cannot change it:
 * a stylesheet transformed before a lazily loaded chunk's entry was registered still carries
 * that entry. Over-covering is harmless, since an entry the build does not import only renames
 * the asset when it changes.
 */
export async function createBuildDigest(context: PluginContext) {
  return (await readBuildCSS(context)).digest
}

/** The key that tells an entry's placeholder from another's, the same in every checkout. */
function createEntryKey(context: PluginContext, id: string) {
  const root = normalizeFilePath(getProjectDir(context) ?? process.cwd())
  const file = normalizeFilePath(id)
  const name = file.startsWith('\0') ? file : relative(root, file).replace(/\\/g, '/')
  return createHash('sha256').update(name).digest('hex').slice(0, 8)
}

/**
 * The placeholder a build puts where the entry `id` imports StetCSS. Its layers are those of the
 * CSS the digest covers, for the same reason: they must not depend on transform order.
 * `slotRule` is the rule the placeholder starts with, outside its layers.
 */
export async function createBuildPlaceholder(context: PluginContext, id: string) {
  const { digest, css } = await readBuildCSS(context)
  const entryKey = createEntryKey(context, id)
  const slotRule = createSlotCSSRule(getScanner(context).slotCSSRule, digest, entryKey)
  return { entryKey, slotRule, placeholder: slotRule + createSlotLayers(getScanner(context).slotCSSRule, digest, entryKey, css) }
}

async function readBuildCSS(context: PluginContext) {
  const projectDir = getProjectDir(context)
  const { entries, styleCSSSources } = await collectProjectEntries(context)
  const { css } = await createExtractedCSSResult({
    ...getStylesheetSourceContext(context),
    styleCSSSources
  })
  const hash = createHash('sha256').update(css)
  // Paths relative to the project, so a checkout elsewhere (another CI runner) keeps the names.
  const root = normalizeFilePath(projectDir ?? process.cwd())
  for (const [key, entry] of entries) {
    const name = relative(root, key).replace(/\\/g, '/')
    hash.update('\0' + name + '\0' + (entry.styleSource?.source ?? '') + '\0' + (entry.error ?? ''))
  }
  // An identifier, so CSS minifiers keep it as is: a leading digit would read as a number.
  return { digest: 'h' + hash.digest('hex').slice(0, 16), css }
}
