import { removeSourceRanges } from '@stet-css/lexer'
import { getStetCSSAstroFrontmatter, getStetCSSAstroMarkupElements } from '@stet-css/lexer/astro'
import { decodeStetCSSHTMLAttributeValue } from '@stet-css/lexer/character-reference'
import { extractClassCandidates } from '../extract-class-candidates'
import { findExpressionEnd } from '../template-placeholders'
import { addParsedClassBindingClasses } from './class-binding'
import { extractOxcClasses, extractParsedOxcClasses } from './oxc'
import type { SourceAdapter, SourceAdapterInput } from './types'

// A static `class` attribute: quoted, or unquoted up to the characters that end an unquoted value.
const STATIC_CLASS_ATTRIBUTE = /(?<=\s)class\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`{]+))/g

// The start of a `class={…}` or `class:list={…}` expression attribute, through its `{`.
const CLASS_BINDING = /(?<=\s)class(?::list)?\s*=\s*\{/g

export const ASTRO_SOURCE_EXT = /\.astro(?:\?|$)/

function add(classes: Set<string>, classNames: string[]) {
  for (const className of classNames) {
    if (className) classes.add(className)
  }
}

// TypeScript's "A 'return' statement can only be used within a function body."
const RETURN_OUTSIDE_FUNCTION = 'TS(1108)'

/** Splits a component into its frontmatter script and its markup, as the Astro compiler does. */
function extractFrontmatter(content: string) {
  const frontmatter = getStetCSSAstroFrontmatter(content)
  if (!frontmatter) return { frontmatter: '', markup: content }
  return {
    frontmatter: content.slice(frontmatter.start, frontmatter.end),
    markup: content.slice(frontmatter.markupStart)
  }
}

/**
 * Astro compiles the frontmatter into the body of an async render function,
 * so it may `await` at the top level and `return` early. oxc parses such a
 * `return` into the program and only reports where it stands.
 */
function extractFrontmatterClasses(source: string, frontmatter: string) {
  return extractParsedOxcClasses(`${source}.ts`, frontmatter, {
    sourceType: 'module',
    allowsError: error => error.labels.length === 1 &&
      !!error.codeframe?.includes(RETURN_OUTSIDE_FUNCTION) &&
      frontmatter.slice(error.labels[0]!.start, error.labels[0]!.end) === 'return'
  })
}

/**
 * The Astro compiler decodes the character references in a static attribute value as the browser
 * does. Extracts every static class attribute written with a reference by its decoded value and
 * removes it from the markup, so the markup text extraction does not read it as written.
 */
function extractDecodedClassAttributes(classes: Set<string>, markup: string) {
  return markup.replace(STATIC_CLASS_ATTRIBUTE, (attribute, doubleQuoted?: string, singleQuoted?: string, unquoted?: string) => {
    const value = doubleQuoted ?? singleQuoted ?? unquoted!
    if (!value.includes('&')) return attribute
    add(classes, extractClassCandidates(decodeStetCSSHTMLAttributeValue(value).value))
    return ''
  })
}

/**
 * Extracts every `class={…}` and `class:list={…}` expression by the strings it adds to the element
 * (`addParsedClassBindingClasses`), so a comparison operand such as `'block'` in
 * `mode === 'block'` is no candidate, and removes it from the markup, so the markup text
 * extraction does not read it as written. An expression that does not parse stays in the markup.
 */
function extractClassBindings(classes: Set<string>, markup: string, source: string) {
  let result = ''
  let cursor = 0
  for (const match of markup.matchAll(CLASS_BINDING)) {
    // Inside an expression already read, such as JSX in one.
    if (match.index < cursor) continue
    const start = match.index + match[0].length
    const end = findExpressionEnd(markup, start)
    if (end < 0 || !addParsedClassBindingClasses(classes, source, markup.slice(start, end))) continue
    result += markup.slice(cursor, match.index) + ' '
    cursor = end + 1
  }
  return result + markup.slice(cursor)
}

export function extractAstroClasses(source: string, content: string): string[] {
  const classes = new Set<string>()
  const { frontmatter, markup } = extractFrontmatter(content)

  if (frontmatter) {
    add(classes, extractFrontmatterClasses(source, frontmatter))
  }

  const { scripts, elements } = getStetCSSAstroMarkupElements(markup)
  for (const script of scripts) {
    // Astro processes every `<script>` but `is:inline` ones as TypeScript; an
    // inline script is plain JavaScript, which parses as TypeScript as well.
    add(classes, extractOxcClasses(`${source}.ts`, markup.slice(script.start, script.end)))
  }
  // The markup text: the markup without its script and style elements.
  const template = extractClassBindings(classes, extractDecodedClassAttributes(classes, removeSourceRanges(markup, elements)), source)
  add(classes, extractClassCandidates(template))

  return [...classes]
}

export function astroAdapter(): SourceAdapter {
  return {
    name: 'astro',
    test: ASTRO_SOURCE_EXT,
    async extract({ source, content }: SourceAdapterInput) {
      return extractAstroClasses(source, content)
    }
  }
}
