import { readLayerNames, readStatements } from './css-statements'

/**
 * Lightning CSS, which minifies a built CSS asset, moves each named `@layer` block into the first
 * block or statement of the same layer. The asset still holds the placeholder for the generated
 * CSS then, which looks unlayered, so blocks would move past it and change the cascade (#352). A
 * layer name of its own per stylesheet keeps blocks of different stylesheets apart; the names are
 * restored once the asset is minified.
 */
const SCOPE_PREFIX = '--stet-css-file-'
const SCOPE_PATTERN = new RegExp(`${SCOPE_PREFIX}[0-9a-f]{8}`, 'g')

/** Gives the layers `css` names at its top level names of their own for the file `fileKey`. */
export function scopeLayers(css: string, fileKey: string) {
  let scoped = ''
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

/** Restores the layer names `scopeLayers` changed, in any text a build emits. */
export function restoreScopedLayers(text: string) {
  return text.includes(SCOPE_PREFIX) ? text.replace(SCOPE_PATTERN, '') : text
}
