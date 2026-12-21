import { decodeStetCSSHTMLAttributeValue } from '@stet-css/lexer/character-reference'
import { Parser } from 'htmlparser2'
import { addClassStringOnce } from './class-string'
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
 * The candidates of every class attribute, in order and without repeats, and the script text to
 * extract and merge in between them. `crates/stet-css-source` gives the same scan
 * (`scan_html_classes`, #334), so script extraction stays on the JavaScript side.
 */
export interface HTMLClassScan {
  classes: string[]
  scripts: HTMLScript[]
}

export function scanHTMLClasses(content: string): HTMLClassScan {
  const classes = new Set<string>()
  const addedClassStrings = new Set<string>()
  const scripts: HTMLScript[] = []
  let scriptDepth = 0
  let scriptContent = ''

  const flushScript = () => {
    if (!scriptContent) return
    scripts.push({ at: classes.size, content: scriptContent })
    scriptContent = ''
  }

  const parser = new Parser({
    onopentag(name, attributes) {
      if (name === 'script') {
        scriptDepth++
        return
      }
      // The parser hands the value over as written; the browser reads its character references.
      const classList = attributes.class
      if (classList) {
        addClassStringOnce(classes, classList.includes('&') ? decodeStetCSSHTMLAttributeValue(classList).value : classList, addedClassStrings)
      }
    },
    ontext(text) {
      if (scriptDepth > 0) {
        scriptContent += text
      }
    },
    onclosetag(name) {
      if (name !== 'script') return
      scriptDepth = Math.max(0, scriptDepth - 1)
      if (scriptDepth === 0) flushScript()
    },
    onend() {
      flushScript()
    }
  }, {
    decodeEntities: false
  })

  parser.end(content)
  return { classes: [...classes], scripts }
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
  return mergeHTMLClassScan(source, scanHTMLClasses(content))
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
