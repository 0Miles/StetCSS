/** Skips whitespace and comments from `index`. */
export function skipTrivia(css: string, index: number) {
  for (;;) {
    while (/\s/.test(css[index] || '')) index++
    if (!css.startsWith('/*', index)) return index
    const end = css.indexOf('*/', index + 2)
    index = end === -1 ? css.length : end + 2
  }
}

/** An unquoted URL up to its `)`: one token, in which quotes and `/*` mean nothing. */
const UNQUOTED_URL_PATTERN = /url\(\s*(?!["'\s])[^\\)]*(?:\\[^][^\\)]*)*\)/iy

/** The index past the escape, string, comment or unquoted URL that starts at `index`, or `index` when none does. */
function skipOpaque(css: string, index: number) {
  const char = css[index]
  if (char === '\\') return index + 2
  if (char === '"' || char === '\'') {
    for (index++; index < css.length && css[index] !== char; index++) {
      if (css[index] === '\\') index++
    }
    return index + 1
  }
  if (char === '/' && css[index + 1] === '*') {
    const end = css.indexOf('*/', index + 2)
    return end === -1 ? css.length : end + 2
  }
  if ((char === 'u' || char === 'U') && !/[\w-]/.test(css[index - 1] || '')) {
    UNQUOTED_URL_PATTERN.lastIndex = index
    if (UNQUOTED_URL_PATTERN.test(css)) return UNQUOTED_URL_PATTERN.lastIndex
  }
  return index
}

export interface CSSStatement {
  start: number
  end: number
  /** The at-rule name, or `''` for a style rule. */
  name: string
  /** What stands between the at-rule name and the block or `;`. */
  prelude: string
  /** The block's content; unset for a statement that ends with `;`. */
  body?: string
}

/** The statement that starts at `start`, or `undefined` when it does not close. */
export function readStatement(css: string, start: number): CSSStatement | undefined {
  const name = css[start] === '@' ? /^[\w-]*/.exec(css.slice(start + 1, start + 65))![0] : ''
  const preludeStart = name ? start + 1 + name.length : start
  let parens = 0
  let braces = 0
  let open = -1
  for (let index = preludeStart; index < css.length; index++) {
    const skipped = skipOpaque(css, index)
    if (skipped !== index) {
      index = skipped - 1
      continue
    }
    const char = css[index]
    if (char === '{') {
      if (braces++ === 0) open = index
    } else if (char === '}') {
      if (braces === 0) return
      if (--braces === 0) {
        return { start, end: index + 1, name: name.toLowerCase(), prelude: css.slice(preludeStart, open).trim(), body: css.slice(open + 1, index) }
      }
    } else if (braces) {
      continue
    } else if (char === '(') {
      parens++
    } else if (char === ')') {
      parens--
    } else if (char === ';' && parens === 0) {
      return { start, end: index + 1, name: name.toLowerCase(), prelude: css.slice(preludeStart, index).trim() }
    }
  }
}

/** The statements at the top level of `css`, up to one that does not close. */
export function* readStatements(css: string) {
  for (let index = skipTrivia(css, 0); index < css.length;) {
    const statement = readStatement(css, index)
    if (!statement) return
    yield statement
    index = skipTrivia(css, statement.end)
  }
}
