import { createHash } from 'node:crypto'
import type { PluginContext } from '../core'

/**
 * What a stylesheet can hold besides its CSS: comments and whitespace, which minifiers drop, and the
 * ID Vite writes for an asset until it knows the URL, which depends on the order of the build.
 */
const NO_CONTENT_PATTERN = /\/\*[^]*?\*\/|\s+|__VITE_ASSET__[\w$]+?__/g

/**
 * The key that tells the stylesheet `id` apart from the build's others. It goes into the text Vite
 * names assets after, so it comes from the content, never from the ID, which can hold the path of
 * the checkout in any form. A number tells stylesheets of one content apart, in the order they were
 * first seen. It outlasts a build in watch mode, where stylesheets that did not change keep theirs.
 */
export function createFileKey(context: PluginContext, id: string, css: string) {
  const hash = createHash('sha256').update(css.replace(NO_CONTENT_PATTERN, '')).digest('hex').slice(0, 8)
  const keys = context.fileKeys ??= new Map()
  const ids = keys.get(hash) ?? new Map<string, number>()
  keys.set(hash, ids)
  if (!ids.has(id)) ids.set(id, ids.size)
  return `${hash}${ids.get(id)}`
}
