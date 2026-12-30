import { readStatements } from './css-statements'

/**
 * Lightning CSS, which minifies a built CSS asset, moves `@layer` rules past others: a named block
 * into the first block or statement of the same layer, and a statement into an earlier statement,
 * unless a top-level layer block with content stands between them. It does so past a rule that has
 * layers inside, such as `@media`, and past the placeholder for the generated CSS, which looks
 * unlayered until the CSS is spliced in, and that changes the cascade (#352). It also drops the
 * rules of a stylesheet that later ones override, which hides that the stylesheet came first.
 *
 * While the asset is minified, the top-level layers of each stylesheet therefore have names of
 * their own, new ones after each such rule. A boundary, a layer block with content, follows each
 * such rule and the last rule with a block. Behind a rule with a block a boundary is valid wherever
 * that rule was, and it cannot make a later `@namespace` invalid. Both are undone afterwards.
 */
const SCOPE_PREFIX = '--stet-css-file-'
const SCOPE_SOURCE = `${SCOPE_PREFIX}[0-9a-f]{8}-\\d+`
const BOUNDARY_ID = '#stet-css-boundary'
/** Anonymous, since the minifier joins blocks of one name and keeps every anonymous one. */
const BOUNDARY = `@layer{${BOUNDARY_ID}{--at:0}}`
const SCOPE_PATTERN = new RegExp(SCOPE_SOURCE, 'g')
const SCOPED_STATEMENT_PATTERN = new RegExp(`(@layer\\s+)([^{};]*${SCOPE_SOURCE})(?=\\s*;)`, 'g')
/** Matches a boundary; a script holds an unminified one with escaped line breaks. */
export const BOUNDARY_SOURCE = `@layer { ${BOUNDARY_ID} { --at : 0 ;? } }`.replace(/ /g, String.raw`(?:\s|\\n)*`)
const BOUNDARY_PATTERN = new RegExp(BOUNDARY_SOURCE, 'g')
/** A comment, or a layer name with its escapes, in an `@layer` prelude. */
const LAYER_NAME_PATTERN = /\/\*[^]*?\*\/|(?:\\[0-9a-f]{1,6}\s?|\\[^]|[^\s,\\/])+/gi

/**
 * Keeps the layers of the stylesheet `css` apart from those of other files, and from its own ones
 * across the placeholder, the rule `slotSelector` starts.
 */
export function scopeLayers(css: string, fileKey: string, slotSelector: string) {
  let scoped = ''
  let offset = 0
  let section = 0
  const statements = [...readStatements(css)]
  const lastBlock = statements.findLast((statement) => statement.body !== undefined)
  for (const statement of statements) {
    const { start, end, name, prelude, body } = statement
    if (name === 'layer') {
      const nameStart = start + '@layer'.length
      const nameEnd = body === undefined ? end - 1 : end - body.length - 2
      const scope = `${SCOPE_PREFIX}${fileKey}-${section}`
      scoped += css.slice(offset, nameStart)
        + css.slice(nameStart, nameEnd).replace(LAYER_NAME_PATTERN, (match) => match.startsWith('/*') ? match : match + scope)
      offset = nameEnd
    }
    if (statement === lastBlock || (name !== 'layer' && body !== undefined && (prelude.startsWith(slotSelector) || /@layer/i.test(body)))) {
      scoped += css.slice(offset, end) + BOUNDARY
      offset = end
      section++
    }
  }
  return scoped + css.slice(offset)
}

/** Restores the layer names `scopeLayers` changed, in any text a build emits. */
export function restoreLayerNames(text: string) {
  if (!text.includes(SCOPE_PREFIX)) return text
  return text
    // A statement joined from several files can name a layer more than once.
    .replace(SCOPED_STATEMENT_PATTERN, (statement, keyword: string, scopedNames: string) => {
      const names = scopedNames.split(SCOPE_PATTERN).slice(0, -1).map((name) => name.replace(/^\s*,\s*/, ''))
      const uniqueNames = new Set(names)
      return uniqueNames.size === names.length ? statement : keyword + [...uniqueNames].join(',')
    })
    .replace(SCOPE_PATTERN, '')
}

/** Undoes `scopeLayers` completely, in any text a build emits. */
export function restoreScopedLayers(text: string) {
  return restoreLayerNames(text.includes(BOUNDARY_ID) ? text.replace(BOUNDARY_PATTERN, '') : text)
}
