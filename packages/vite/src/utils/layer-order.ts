import { readStatement, skipTrivia } from './css-statements'

/**
 * A host source declares the layers written before its kept `@import` statements in `@layer`
 * statements ahead of them. Vite's build finalizes each CSS asset by hoisting every `@import` to
 * its start, past those statements, which declares the imports' layers first. These helpers record
 * the statements a build host source leads with and move them back ahead of the hoisted imports.
 */

/** Names of a `@layer` statement, normalized so the written and the minified form compare equal. */
function normalizeLayerNames(prelude: string) {
  return prelude.split(',').map((name) => name.trim()).filter(Boolean).join(',')
}

interface LayerStatement {
  start: number
  end: number
  names: string
}

/** The at-rule `name` without a block that starts at `index`, if one does. */
function readAtStatement(css: string, index: number, name: 'charset' | 'import' | 'layer') {
  if (css[index] !== '@') return
  const statement = readStatement(css, index)
  return statement?.name === name && statement.body === undefined ? statement : undefined
}

function readLayerStatements(css: string, index: number) {
  const statements: LayerStatement[] = []
  for (let statement = readAtStatement(css, index, 'layer'); statement; statement = readAtStatement(css, index, 'layer')) {
    statements.push({ start: statement.start, end: statement.end, names: normalizeLayerNames(statement.prelude) })
    index = skipTrivia(css, statement.end)
  }
  return { statements, end: index }
}

/** The `@layer` statements a host source declares ahead of a kept `@import`, by their names. */
export function collectLayerStatementsBeforeImports(hostSource: string) {
  const { statements, end } = readLayerStatements(hostSource, skipTrivia(hostSource, 0))
  return readAtStatement(hostSource, end, 'import') ? statements.map((statement) => statement.names) : []
}

/**
 * Moves the `@layer` statements that directly follow the hoisted `@import` statements at the start
 * of a built CSS asset back ahead of them, when they are statements a host source led with
 * (`hostStatements`, from `collectLayerStatementsBeforeImports`). Other CSS is left as it is.
 * `placeholderPattern`, a sticky pattern, matches what entries without a kept `@import` leave in
 * the asset: such entries can come first.
 *
 * `leadingLayers`, the layers every entry wrote before `@import '@stet-css/core'`, are declared
 * first in the first statement moved: a host source lists only its own entry's layers, while the
 * CSS spliced in after the imports leads with every entry's (#250).
 */
export function restoreLayerStatementsBeforeImports(
  css: string,
  hostStatements: ReadonlySet<string>,
  placeholderPattern: RegExp,
  leadingLayers: readonly string[] = []
) {
  if (!hostStatements.size) return css
  let index = skipTrivia(css, 0)
  const charset = readAtStatement(css, index, 'charset')
  if (charset) index = skipTrivia(css, charset.end)
  const importsStart = index
  for (let statement = readAtStatement(css, index, 'import'); statement; statement = readAtStatement(css, index, 'import')) {
    index = skipTrivia(css, statement.end)
  }
  if (index === importsStart) return css
  const importsEnd = index
  for (placeholderPattern.lastIndex = index; placeholderPattern.test(css); placeholderPattern.lastIndex = index) {
    index = skipTrivia(css, placeholderPattern.lastIndex)
  }
  const moved = readLayerStatements(css, index).statements
  const hostCount = moved.findIndex((statement) => !hostStatements.has(statement.names))
  const restored = hostCount === -1 ? moved : moved.slice(0, hostCount)
  if (!restored.length) return css
  const restoredEnd = restored[restored.length - 1].end
  const [first, ...rest] = restored
  const firstNames = [...new Set([...leadingLayers, ...first.names.split(',')])].join(',')
  return css.slice(0, importsStart)
    + (firstNames === first.names ? css.slice(first.start, first.end) : `@layer ${firstNames};`)
    + rest.map((statement) => css.slice(statement.start, statement.end)).join('')
    + css.slice(importsStart, first.start)
    + css.slice(restoredEnd)
}
