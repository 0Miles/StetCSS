import { readStatement, skipTrivia } from './css-statements'

/**
 * A host source declares the layers written before its kept `@import` statements in `@layer`
 * statements ahead of them. Vite's build finalizes each CSS asset by hoisting every `@import` to
 * its start, past those statements, which declares the imports' layers first. These helpers record
 * the statements a build host source leads with and move them back ahead of the hoisted imports.
 */

/** The at-rule `name` without a block that starts at `index`, if one does. */
function readAtStatement(css: string, index: number, name: 'charset' | 'import' | 'layer') {
  if (css[index] !== '@') return
  const statement = readStatement(css, index)
  return statement?.name === name && statement.body === undefined ? statement : undefined
}

/**
 * The `@layer` statements that follow each other from `index`, as the one statement a minifier may
 * have joined them in: a layer counts where it is first named.
 */
function readLayerStatements(css: string, index: number) {
  const names = new Set<string>()
  let end = index
  for (let statement = readAtStatement(css, index, 'layer'); statement; statement = readAtStatement(css, index, 'layer')) {
    for (const name of statement.prelude.split(',')) {
      if (name.trim()) names.add(name.trim())
    }
    end = statement.end
    index = skipTrivia(css, end)
  }
  return { names: [...names], end, next: index }
}

/** The layers a host source declares ahead of a kept `@import`, separated by commas. */
export function collectLayersBeforeImports(hostSource: string) {
  const { names, next } = readLayerStatements(hostSource, skipTrivia(hostSource, 0))
  return names.length && readAtStatement(hostSource, next, 'import') ? names.join(',') : undefined
}

/**
 * Moves the `@layer` statements that directly follow the hoisted `@import` statements at the start
 * of a built CSS asset back ahead of them, when they declare the layers a host source led with
 * (`hostLayers`, from `collectLayersBeforeImports`). Other CSS is left as it is.
 * `placeholderPattern`, a sticky pattern, matches what entries without a kept `@import` leave in
 * the asset: such entries can come first.
 *
 * `leadingLayers`, the layers every entry wrote before `@import '@stet-css/core'`, are declared
 * first in the statement moved: a host source lists only its own entry's layers, while the
 * CSS spliced in after the imports leads with every entry's (#250).
 */
export function restoreLayerStatementsBeforeImports(
  css: string,
  hostLayers: ReadonlySet<string>,
  placeholderPattern: RegExp,
  leadingLayers: readonly string[] = []
) {
  if (!hostLayers.size) return css
  let index = skipTrivia(css, 0)
  const charset = readAtStatement(css, index, 'charset')
  if (charset) index = skipTrivia(css, charset.end)
  const importsStart = index
  for (let statement = readAtStatement(css, index, 'import'); statement; statement = readAtStatement(css, index, 'import')) {
    index = skipTrivia(css, statement.end)
  }
  if (index === importsStart) return css
  for (placeholderPattern.lastIndex = index; placeholderPattern.test(css); placeholderPattern.lastIndex = index) {
    index = skipTrivia(css, placeholderPattern.lastIndex)
  }
  const { names, end } = readLayerStatements(css, index)
  if (!hostLayers.has(names.join(','))) return css
  return css.slice(0, importsStart)
    + `@layer ${[...new Set([...leadingLayers, ...names])].join(',')};`
    + css.slice(importsStart, index)
    + css.slice(end)
}
