import { findCSSImportStatements, parseCSSImportSource } from './css-manifest-entry'
import { findCSSClosingQuote, findCSSCommentEnd, replaceCSSNestingSelector, splitCSSSelectorList } from './source'

/**
 * Lexical scanning for the classes a project defines in its own CSS: the class selectors of a
 * stylesheet, the stylesheets a source file holds, and the `.css` files a script imports. Tooling
 * only (lint's unknown-class check), so it stays off the root entry the runtime imports.
 */

/** The CSS family a stylesheet is written in; `scss` and `less` add `//` comments and interpolation. */
export type CSSDefinedClassSyntax = 'css' | 'scss' | 'less'

export interface CollectCSSClassSelectorNamesOptions {
  syntax?: CSSDefinedClassSyntax
}

/** A stylesheet held by a source file: a whole stylesheet file, or a component `<style>` block. */
export interface SourceStyleSheet {
  content: string
  syntax: CSSDefinedClassSyntax
}

/** How many selectors a nested rule resolves against its parents before it stops expanding `&`. */
const MAX_RESOLVED_SELECTORS = 256

const STYLE_SHEET_SYNTAX_BY_EXTENSION: Record<string, CSSDefinedClassSyntax> = {
  '.css': 'css',
  '.scss': 'scss',
  '.less': 'less'
}

/** Single-file component extensions whose `<style>` blocks define classes. */
const STYLE_BLOCK_EXTENSIONS = new Set(['.vue', '.svelte', '.astro'])

// quoted attribute values may contain `>`, so they are matched whole
const STYLE_BLOCK_RE = /<style\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/style>/gi
const STYLE_LANG_RE = /\blang\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i

/**
 * `import <path>`, `import s from <path>`, `import(<path>)` and `require(<path>)`, where `<path>` is
 * a quoted path ending in `.css`, also with a query. Examples here leave the quotes out: the
 * published file is scanned for import specifiers (`check:packages`).
 */
const SCRIPT_CSS_IMPORT_RE = /\b(?:import|from|require)\s*\(?\s*(['"])([^'"\r\n]+?\.css)(?:[?#][^'"\r\n]*)?\1/g

function isPreprocessed(syntax: CSSDefinedClassSyntax | undefined) {
  return syntax === 'scss' || syntax === 'less'
}

/** The end of the `#{…}` or `@{…}` interpolation opening at `index`, past its closing brace. */
function findInterpolationEnd(source: string, index: number) {
  let depth = 0
  for (let cursor = index + 1; cursor < source.length; cursor++) {
    const char = source[cursor]
    if (char === '"' || char === '\'') {
      cursor = findCSSClosingQuote(source, cursor, char)
    } else if (char === '{') {
      depth++
    } else if (char === '}' && --depth === 0) {
      return cursor + 1
    }
  }
  return source.length
}

/**
 * The index past the escape, string, comment or interpolation starting at `index`, or `index`.
 * `//` comments and `#{…}`/`@{…}` interpolation exist only in a preprocessed syntax; a `//` inside
 * parentheses stays text there, as in an unquoted `url(//host/image.png)`.
 */
function skipOpaque(source: string, index: number, preprocessed: boolean, parenDepth: number) {
  const char = source[index]
  const next = source[index + 1]
  if (char === '\\') return Math.min(index + 2, source.length)
  if (char === '"' || char === '\'') return findCSSClosingQuote(source, index, char) + 1
  if (char === '/' && next === '*') return findCSSCommentEnd(source, index)
  if (preprocessed) {
    if (char === '/' && next === '/' && parenDepth === 0) {
      const end = source.indexOf('\n', index)
      return end === -1 ? source.length : end
    }
    if ((char === '#' || char === '@') && next === '{') return findInterpolationEnd(source, index)
  }
  return index
}

/** `text` with its comments replaced by a space, strings and everything else kept. */
function stripComments(text: string, preprocessed: boolean) {
  let output = ''
  let parenDepth = 0
  for (let index = 0; index < text.length; index++) {
    const skipped = skipOpaque(text, index, preprocessed, parenDepth)
    if (skipped !== index) {
      const isComment = text[index] === '/' && (text[index + 1] === '*' || text[index + 1] === '/')
      output += isComment ? ' ' : text.slice(index, skipped)
      index = skipped - 1
      continue
    }
    const char = text[index]
    if (char === '(') parenDepth++
    else if (char === ')') parenDepth = Math.max(0, parenDepth - 1)
    output += char
  }
  return output
}

function isHexDigit(char: string | undefined) {
  return Boolean(char && /[0-9a-fA-F]/.test(char))
}

function isNameChar(char: string | undefined) {
  return Boolean(char && (/[-_a-zA-Z0-9]/.test(char) || char.charCodeAt(0) >= 0x80))
}

/**
 * Reads the class name after the `.` at `index - 1`: name characters and CSS escapes, decoded
 * (`md\:flex` is `md:flex`, `\31 0` is `10`). `undefined` when no name starts there (a digit, or
 * `-` then a digit) or when interpolation continues it, which leaves the name unknown.
 */
function readClassName(selector: string, index: number) {
  let name = ''
  let cursor = index
  while (cursor < selector.length) {
    const char = selector[cursor]
    if (char === '\\') {
      const next = selector[cursor + 1]
      if (next === undefined || next === '\n') break
      if (isHexDigit(next)) {
        let hex = ''
        cursor++
        while (hex.length < 6 && isHexDigit(selector[cursor])) hex += selector[cursor++]
        if (/\s/.test(selector[cursor] || '')) cursor++
        const codePoint = Number.parseInt(hex, 16)
        name += codePoint && codePoint <= 0x10FFFF ? String.fromCodePoint(codePoint) : '�'
        continue
      }
      name += next
      cursor += 2
      continue
    }
    if (!isNameChar(char)) break
    name += char
    cursor++
  }
  const raw = selector.slice(index, cursor)
  if (!name || /^-?[0-9]/.test(raw) || raw === '-') return { name: undefined, end: cursor }
  if ((selector[cursor] === '#' || selector[cursor] === '@') && selector[cursor + 1] === '{') return { name: undefined, end: cursor }
  return { name, end: cursor }
}

/**
 * Adds the class names of one selector: each `.name` outside strings, comments and `[…]`. In Less
 * a name followed by `(` is a parametric mixin (`.shadow(@depth) { … }`), which Less never outputs.
 */
function addSelectorClassNames(selector: string, names: Set<string>, syntax: CSSDefinedClassSyntax | undefined) {
  const preprocessed = isPreprocessed(syntax)
  let bracketDepth = 0
  for (let index = 0; index < selector.length; index++) {
    const skipped = skipOpaque(selector, index, preprocessed, 0)
    if (skipped !== index) {
      index = skipped - 1
      continue
    }
    const char = selector[index]
    if (char === '[') bracketDepth++
    else if (char === ']') bracketDepth = Math.max(0, bracketDepth - 1)
    else if (char === '.' && !bracketDepth) {
      const { name, end } = readClassName(selector, index + 1)
      if (name && !(syntax === 'less' && selector[end] === '(')) names.add(name)
      index = end - 1
    }
  }
}

/**
 * The selectors a style rule's prelude resolves to under its parent rule's selectors: each `&`
 * replaced by each parent selector, so `&__title` under `.card` is `.card__title`. A selector
 * without `&` keeps its own classes; the parent's were taken when the parent opened.
 */
function resolveNestedSelectors(selectors: string[], parents: readonly string[]) {
  if (!parents.length) return selectors
  const resolved: string[] = []
  for (const selector of selectors) {
    if (resolved.length >= MAX_RESOLVED_SELECTORS) {
      resolved.push(selector)
      continue
    }
    let nested = false
    for (const parent of parents) {
      const replaced = replaceCSSNestingSelector(selector, parent)
      if (replaced === undefined) break
      nested = true
      resolved.push(replaced)
    }
    if (!nested) resolved.push(selector)
  }
  return resolved
}

/**
 * The class names a stylesheet defines in its style rule selectors, in first-seen order: `.card`
 * and `.card .title`, also inside `@media` or other at-rule blocks, inside `:is()`, `:not()` and
 * `:global()`, and through nesting, where `&__title` under `.card` defines `card__title`.
 * At-rule preludes (`@variant`, `@media`) and declarations define none, nor do attribute
 * selectors, classes continued by SCSS or Less interpolation (`.icon-#{$name}`), or Less
 * parametric mixin definitions (`.shadow(@depth) { … }`).
 */
export function collectCSSClassSelectorNames(source: string, options: CollectCSSClassSelectorNamesOptions = {}): string[] {
  const preprocessed = isPreprocessed(options.syntax)
  const names = new Set<string>()
  const enclosing: (readonly string[])[] = []
  let parents: readonly string[] = []
  let statementStart = 0
  let parenDepth = 0
  for (let index = 0; index < source.length; index++) {
    const skipped = skipOpaque(source, index, preprocessed, parenDepth)
    if (skipped !== index) {
      index = skipped - 1
      continue
    }
    const char = source[index]
    if (char === '(' || char === '[') {
      parenDepth++
    } else if (char === ')' || char === ']') {
      parenDepth = Math.max(0, parenDepth - 1)
    } else if (parenDepth) {
      continue
    } else if (char === ';') {
      statementStart = index + 1
    } else if (char === '{') {
      const prelude = stripComments(source.slice(statementStart, index), preprocessed).trim()
      enclosing.push(parents)
      if (prelude && !prelude.startsWith('@')) {
        const selectors = resolveNestedSelectors(splitCSSSelectorList(prelude), parents)
        for (const selector of selectors) addSelectorClassNames(selector, names, options.syntax)
        parents = selectors
      }
      statementStart = index + 1
    } else if (char === '}') {
      parents = enclosing.pop() ?? []
      statementStart = index + 1
    }
  }
  return [...names]
}

/**
 * The import sources of a stylesheet's top-level `@import` statements, as written
 * (`@import './card.css'` and `@import url(card.css) layer(x)` both give the path).
 */
export function findCSSImportSources(source: string): string[] {
  const sources: string[] = []
  for (const { statement } of findCSSImportStatements(source)) {
    const importSource = parseCSSImportSource(statement)
    if (importSource) sources.push(importSource)
  }
  return sources
}

function getStyleBlockSyntax(attributes: string): CSSDefinedClassSyntax | undefined {
  const match = STYLE_LANG_RE.exec(attributes)
  const lang = (match?.[1] || match?.[2] || match?.[3] || 'css').toLowerCase()
  return lang === 'css' || lang === 'scss' || lang === 'less' ? lang : undefined
}

function getExtension(filename: string) {
  const name = filename.replace(/[?#].*$/, '')
  const dot = name.lastIndexOf('.')
  return dot > name.lastIndexOf('/') && dot > name.lastIndexOf('\\') ? name.slice(dot).toLowerCase() : ''
}

/**
 * The stylesheets `source` holds, by `filename`'s extension: a `.css`, `.scss` or `.less` file is
 * one; a `.vue`, `.svelte` or `.astro` component holds its CSS-family `<style>` blocks (`lang`
 * css, scss or less; css when absent); any other file holds none.
 */
export function getSourceStyleSheets(source: string, filename: string): SourceStyleSheet[] {
  const extension = getExtension(filename)
  const syntax = STYLE_SHEET_SYNTAX_BY_EXTENSION[extension]
  if (syntax) return [{ content: source, syntax }]
  if (!STYLE_BLOCK_EXTENSIONS.has(extension)) return []
  const styleSheets: SourceStyleSheet[] = []
  for (const match of source.matchAll(STYLE_BLOCK_RE)) {
    const blockSyntax = getStyleBlockSyntax(match[1])
    if (blockSyntax) styleSheets.push({ content: match[2], syntax: blockSyntax })
  }
  return styleSheets
}

/**
 * The `.css` files a script imports, as written and without a query: the quoted `.css` path of a
 * side-effect import, an import with bindings, a dynamic `import()` or a `require()` call (the
 * tests list the spellings). Found by pattern on the raw text, so a commented-out import counts too.
 */
export function findScriptCSSImportSources(source: string): string[] {
  const sources: string[] = []
  for (const match of source.matchAll(SCRIPT_CSS_IMPORT_RE)) {
    if (!sources.includes(match[2])) sources.push(match[2])
  }
  return sources
}
