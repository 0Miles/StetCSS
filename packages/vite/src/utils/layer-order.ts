import { type CSSStatement, readLayerNames, readStatement, skipTrivia } from './css-statements'

/**
 * A host source declares the layers written before its kept `@import` statements in `@layer`
 * statements ahead of them. Vite's build finalizes each CSS asset by hoisting every `@import` to
 * its start, past those statements, which declares the imports' layers first. These helpers mark
 * the statements a build host source leads with and declare their layers ahead of the hoisted
 * imports again.
 *
 * The mark is a layer name of its own, listed first: a CSS minifier folds the statement's other
 * names into the blocks of the same layers, so the statement itself may not survive.
 */
const HOST_LAYER_PREFIX = 'stet-css-host-'

function isLayerStatement(statement: CSSStatement | undefined): statement is CSSStatement {
  return statement?.name === 'layer' && statement.body === undefined
}

/**
 * Marks the `@layer` statements a host source declares ahead of a kept `@import` as those of
 * `entryKey`, and records the layers they declare in `hostLayers`. Other sources stay as they are.
 */
export function markHostLayers(hostSource: string, entryKey: string, hostLayers: Map<string, string[]>) {
  const start = skipTrivia(hostSource, 0)
  const names: string[] = []
  let end = start
  for (let statement = readStatement(hostSource, end); isLayerStatement(statement); statement = readStatement(hostSource, end)) {
    names.push(...readLayerNames(statement.prelude))
    end = skipTrivia(hostSource, statement.end)
  }
  if (!names.length || readStatement(hostSource, end)?.name !== 'import') return hostSource
  const mark = HOST_LAYER_PREFIX + entryKey
  hostLayers.set(mark, [...new Set(names)])
  return `${hostSource.slice(0, start)}@layer ${mark}, ${names.join(', ')};\n${hostSource.slice(end)}`
}

/**
 * Declares the layers of the host source that directly follows the hoisted `@import` statements at
 * the start of a built CSS asset ahead of them, and removes every mark. When another stylesheet's
 * CSS precedes the host source, the imports' layers still come first.
 *
 * `leadingLayers`, the layers every entry wrote before `@import '@stet-css/core'`, are declared
 * first: a host source lists only its own entry's layers, while the CSS spliced in after the
 * imports leads with every entry's (#250).
 */
export function restoreHostLayers(css: string, hostLayers: ReadonlyMap<string, string[]>, leadingLayers: readonly string[] = []) {
  if (!hostLayers.size || !css.includes(HOST_LAYER_PREFIX)) return css
  let index = skipTrivia(css, 0)
  const charset = readStatement(css, index)
  if (charset?.name === 'charset') index = skipTrivia(css, charset.end)
  const importsStart = index
  for (let statement = readStatement(css, index); statement?.name === 'import'; statement = readStatement(css, index)) {
    index = skipTrivia(css, statement.end)
  }
  const following = index === importsStart ? undefined : readStatement(css, index)
  if (isLayerStatement(following)) {
    const [mark, ...names] = readLayerNames(following.prelude)
    const layers = hostLayers.get(mark)
    if (layers) {
      const declared = [...new Set([...leadingLayers, ...layers])]
      const others = names.filter((name) => !declared.includes(name))
      css = css.slice(0, importsStart)
        + `@layer ${declared.join(',')};`
        + css.slice(importsStart, index)
        + (others.length ? `@layer ${others.join(',')};` : '')
        + css.slice(skipTrivia(css, following.end))
    }
  }
  return css.replace(/@layer\s+([^{};]*);/g, (statement, prelude: string) => {
    if (!prelude.includes(HOST_LAYER_PREFIX)) return statement
    const names = readLayerNames(prelude).filter((name) => !name.startsWith(HOST_LAYER_PREFIX))
    return names.length ? `@layer ${names.join(',')};` : ''
  })
}
