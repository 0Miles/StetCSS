import { getSourceBinding } from '../binding'
import { extractOxcClasses } from './oxc'
import type { SourceAdapter } from './types'

export const HTML_SOURCE_EXT = /\.html?(?:\?|$)/

/** The text of a `<script>` element, taken when its outermost one closes. */
export interface HTMLScript {
  /** How many of `HTMLClassScan.classes` come before this script's candidates. */
  at: number
  content: string
}

/**
 * What the Rust HTML scan gives (`scan_html_classes` in `crates/stet-css-source`): the candidates of
 * every class attribute, in order and without repeats, and the script text OXC extracts here, to
 * merge in between them.
 */
export interface HTMLClassScan {
  classes: string[]
  scripts: HTMLScript[]
}

/**
 * Class attribute and script candidates in the order the file holds them: each script's
 * candidates go in at its `at`, and a candidate seen before keeps its first place.
 */
export function mergeHTMLClassScan(source: string, { classes, scripts }: HTMLClassScan): string[] {
  if (!scripts.length) return classes
  const merged = new Set<string>()
  let from = 0
  for (const { at, content } of scripts) {
    for (let index = from; index < at; index++) merged.add(classes[index])
    from = at
    for (const className of extractOxcClasses(`${source}.js`, content)) {
      if (className) merged.add(className)
    }
  }
  for (let index = from; index < classes.length; index++) merged.add(classes[index])
  return [...merged]
}

export function extractHTMLClasses(source: string, content: string): string[] {
  return mergeHTMLClassScan(source, getSourceBinding().scanHTMLClasses(content))
}

export function htmlAdapter(): SourceAdapter {
  return {
    name: 'html',
    test: HTML_SOURCE_EXT,
    async extract({ source, content }) {
      return extractHTMLClasses(source, content)
    }
  }
}
