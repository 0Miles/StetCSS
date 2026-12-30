import { createHash } from 'node:crypto'
import { createExtractedCSSResult } from '@stet-css/stylesheet'
import type { PluginContext } from '../core'
import { getStylesheetSourceContext } from './extracted-css'
import { getProjectPath } from './project-dir'
import { collectProjectEntries } from './project-entries'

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
  const { entries, styleCSSSources } = await collectProjectEntries(context)
  const { css } = await createExtractedCSSResult({
    ...getStylesheetSourceContext(context),
    styleCSSSources
  })
  const hash = createHash('sha256').update(css)
  for (const [key, entry] of entries) {
    hash.update('\0' + getProjectPath(context, key) + '\0' + (entry.styleSource?.source ?? '') + '\0' + (entry.error ?? ''))
  }
  // An identifier, so CSS minifiers keep it as is: a leading digit would read as a number.
  return 'h' + hash.digest('hex').slice(0, 16)
}
