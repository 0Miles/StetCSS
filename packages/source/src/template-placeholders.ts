import { isASCIIWhitespace } from '@stet-css/lexer'

const QUOTES = new Set(['"', '\'', '`'])

/** The characters `.` does not match and an unterminated quoted string ends at. */
const LINE_TERMINATORS = new Set(['\n', '\r', '\u2028', '\u2029'])

/** An open template literal, or the code of an open expression with its unclosed `{` count. */
type Frame = { template: true } | { template: false, braces: number }

/** A character that joins the class touching a placeholder: neither a class-list separator nor a quote. */
function joinsClass(ch: string): boolean {
  return !isASCIIWhitespace(ch) && !QUOTES.has(ch)
}

/** Where the class fragment that ends at `index` starts, no earlier than `from`. */
function fragmentStart(content: string, from: number, index: number): number {
  while (index > from && joinsClass(content[index - 1])) index--
  return index
}

/** Where the class fragment that starts at `index` ends: before a separator, a quote or the next `${`. */
function fragmentEnd(content: string, index: number): number {
  while (index < content.length && joinsClass(content[index]) && !content.startsWith('${', index)) index++
  return index
}

/** The index after the `'` or `"` string that starts at `index`; an unterminated one ends at its line. */
function quotedStringEnd(content: string, index: number): number {
  const quote = content[index]
  for (index++; index < content.length; index++) {
    const ch = content[index]
    if (ch === quote) return index + 1
    if (LINE_TERMINATORS.has(ch)) return index
    if (ch === '\\') index++
  }
  return content.length
}

/**
 * The index of the `}` that closes the expression starting at `index`, just after its `{` (a
 * markup expression such as Astro's `class={…}`), read past the strings, braces and template
 * literals (with their own placeholders) inside it. Returns -1 when none does, or at a `${` in
 * code, which JavaScript never has there.
 */
export function findExpressionEnd(content: string, index: number): number {
  const frames: Frame[] = [{ template: false, braces: 0 }]
  for (; index < content.length; index++) {
    const ch = content[index]
    const frame = frames[frames.length - 1]
    if (frame.template) {
      if (ch === '\\') {
        index++
      } else if (ch === '`') {
        frames.pop()
      } else if (content.startsWith('${', index)) {
        frames.push({ template: false, braces: 0 })
        index++
      }
    } else if (content.startsWith('${', index)) {
      return -1
    } else if (ch === '"' || ch === '\'') {
      index = quotedStringEnd(content, index) - 1
    } else if (ch === '`') {
      frames.push({ template: true })
    } else if (ch === '{') {
      frame.braces++
    } else if (ch === '}') {
      if (frame.braces) {
        frame.braces--
      } else {
        frames.pop()
        if (!frames.length) return index
      }
    }
  }
  return -1
}

/**
 * `text`, the static text of a template literal beside its placeholders, without the class
 * fragments touching them: `before` and `after` say which of its ends a placeholder touches. Uses
 * the fragment rule of text extraction
 * (`crates/stet-css-source/src/placeholders.rs`), so a parsed template literal yields the
 * candidates text extraction finds in the same one.
 */
export function removeTemplateFragments(text: string, before: boolean, after: boolean): string {
  const start = before ? fragmentEnd(text, 0) : 0
  const end = after ? fragmentStart(text, start, text.length) : text.length
  return text.slice(start, end)
}
