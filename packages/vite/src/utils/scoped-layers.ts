import { readLayerNames, readStatements } from './css-statements'

/**
 * Lightning CSS, which minifies a built CSS asset, moves `@layer` rules of one stylesheet into
 * another's: a named block into the first block or statement of the same layer, and a statement
 * into an earlier statement, unless a layer block with content stands between them. The asset still
 * holds the placeholder for the generated CSS then, which looks unlayered, so rules would move past
 * it and change the cascade (#352).
 *
 * While the asset is minified, each stylesheet therefore has layer names of its own and starts with
 * a boundary, a layer block with content. Both are undone afterwards.
 */
const SCOPE_PREFIX = '--stet-css-file-'
const SCOPE_PATTERN = new RegExp(`${SCOPE_PREFIX}[0-9a-f]{8}`, 'g')
const BOUNDARY = 'stet-css-boundary'
/** A boundary without its scope; a script holds an unminified one with escaped line breaks. */
const BOUNDARY_SOURCE = `@layer ${BOUNDARY} { #${BOUNDARY} { --at : 0 ;? } }`.replace(/ /g, String.raw`(?:\s|\\n)*`)

/** Keeps the layers of the stylesheet `css` apart from those of other files. */
export function scopeLayers(css: string, fileKey: string) {
  let scoped = `@layer ${BOUNDARY + SCOPE_PREFIX + fileKey}{#${BOUNDARY}{--at:0}}`
  let offset = 0
  for (const { start, end, name, prelude, body } of readStatements(css)) {
    if (name !== 'layer') continue
    const names = readLayerNames(prelude.replace(/\/\*[^]*?\*\//g, ' '))
    if (!names.length) continue
    scoped += css.slice(offset, start)
      + `@layer ${names.map((layer) => layer + SCOPE_PREFIX + fileKey).join(', ')}`
      + (body === undefined ? ';' : ` {${body}}`)
    offset = end
  }
  return scoped + css.slice(offset)
}

/**
 * Restores the layer names, and drops the boundary of the first stylesheet only: a statement that
 * directly follows another boundary does not lead the asset, even where the minifier left nothing
 * of the stylesheets ahead of it.
 */
export function restoreLayerNames(text: string) {
  return text.replace(SCOPE_PATTERN, '').replace(new RegExp(BOUNDARY_SOURCE), '')
}

/** Undoes `scopeLayers` completely, in any text a build emits. */
export function restoreScopedLayers(text: string) {
  return text.replace(SCOPE_PATTERN, '').replace(new RegExp(BOUNDARY_SOURCE, 'g'), '')
}
