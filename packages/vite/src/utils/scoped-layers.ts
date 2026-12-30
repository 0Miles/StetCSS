import { readStatements } from './css-statements'

/**
 * Lightning CSS, which minifies a built CSS asset, moves `@layer` rules past others: a named block
 * into the first block or statement of the same layer, and a statement into an earlier statement,
 * unless a top-level layer block with content stands between them. It does so past a rule that has
 * layers inside, such as `@media`, and past the placeholder for the generated CSS, which looks
 * unlayered until the CSS is spliced in, and that changes the cascade (#352).
 *
 * While the asset is minified, the top-level layers of each stylesheet therefore have names of
 * their own, new ones after each such rule, and a boundary, a layer block with content, follows the
 * rule. Behind a rule with a block a boundary is valid wherever that rule was, and it cannot make a
 * later `@namespace` invalid. Both are undone afterwards.
 */
const SCOPE_PREFIX = '--stet-css-file-'
const SCOPE_SOURCE = `${SCOPE_PREFIX}[0-9a-f]{8}-\\d+`
const BOUNDARY = 'stet-css-boundary'
const SCOPE_PATTERN = new RegExp(SCOPE_SOURCE, 'g')
const SCOPED_STATEMENT_PATTERN = new RegExp(`(@layer\\s+)([^{};]*${SCOPE_SOURCE})(?=\\s*;)`, 'g')
/** A script holds an unminified boundary with escaped line breaks. */
const BOUNDARY_PATTERN = new RegExp(
  `@layer ${BOUNDARY}${SCOPE_SOURCE} { #${BOUNDARY} { --at : 0 ;? } }`.replace(/ /g, String.raw`(?:\s|\\n)*`),
  'g'
)
/** A comment, or a layer name with its escapes, in an `@layer` prelude. */
const LAYER_NAME_PATTERN = /\/\*[^]*?\*\/|(?:\\[0-9a-f]{1,6}\s?|\\[^]|[^\s,\\/])+/gi

/**
 * Keeps the layers of the stylesheet `css` apart from those of other files, and from its own ones
 * across the placeholder, the rule `slotSelector` starts. CSS without layers is left as it is.
 */
export function scopeLayers(css: string, fileKey: string, slotSelector: string) {
  if (!css.includes(slotSelector) && !/@layer/i.test(css)) return css
  let scoped = ''
  let offset = 0
  let section = 0
  for (const { start, end, name, prelude, body } of readStatements(css)) {
    const scope = `${SCOPE_PREFIX}${fileKey}-${section}`
    if (name === 'layer') {
      const nameStart = start + '@layer'.length
      const nameEnd = body === undefined ? end - 1 : end - body.length - 2
      scoped += css.slice(offset, nameStart)
        + css.slice(nameStart, nameEnd).replace(LAYER_NAME_PATTERN, (match) => match.startsWith('/*') ? match : match + scope)
      offset = nameEnd
    } else if (body !== undefined && (prelude.startsWith(slotSelector) || /@layer/i.test(body))) {
      scoped += `${css.slice(offset, end)}@layer ${BOUNDARY}${scope}{#${BOUNDARY}{--at:0}}`
      offset = end
      section++
    }
  }
  return scoped + css.slice(offset)
}

/** Undoes `scopeLayers` in any text a build emits. */
export function restoreScopedLayers(text: string) {
  if (!text.includes(SCOPE_PREFIX)) return text
  return text
    .replace(BOUNDARY_PATTERN, '')
    // A statement joined from several files can name a layer more than once.
    .replace(SCOPED_STATEMENT_PATTERN, (statement, keyword: string, scopedNames: string) => {
      const names = scopedNames.split(SCOPE_PATTERN).slice(0, -1).map((name) => name.replace(/^\s*,\s*/, ''))
      const uniqueNames = new Set(names)
      return uniqueNames.size === names.length ? statement : keyword + [...uniqueNames].join(',')
    })
    .replace(SCOPE_PATTERN, '')
}
