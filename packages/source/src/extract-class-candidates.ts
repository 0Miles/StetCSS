import { STET_CSS_VALUE_UNIT_PATTERN } from '@stet-css/lexer'
import {
  getGroupBody,
  hasBraceGroup,
  hasObjectArgument,
  hasParenthesizedArrow,
  removeBlockComments,
  removeDecorators,
  removeHTMLComments,
  removeImportCalls,
  removeImportsFrom,
  removeRequireCalls,
  removeStyleTags,
  SENTINEL_PREFIX,
  SENTINEL_SUFFIX,
  trimTrailing
} from './extraction-scans'
import { removeTemplatePlaceholders } from './template-placeholders'

/**
 * Extract class-like candidates from arbitrary source content (HTML, JSX, TS,
 * Vue, Svelte, MDX). Returns unvalidated candidate class strings; downstream
 * callers validate each candidate.
 *
 * Pipeline:
 *   1. preExclude — strip JS/HTML comments, <style> blocks, import/require;
 *      then removeTemplatePlaceholders — replace each `${…}` with the strings
 *      its expression holds and drop the class fragments touching it
 *   2. tokenize — split by whitespace into "blocks"
 *   3. for each block — split by quotation, peel out string contents
 *   4. trimString — remove leading `name=` and trailing punctuation
 *   5. needExclude — drop tokens that look like things other than classes
 *
 * Scanner implementation notes:
 *   - All regex literals are hoisted to module scope. Within a function,
 *     V8 already memoises them, but module scope makes the intent explicit
 *     and avoids accidental local rebuild.
 *   - `trimString` is iterative, so a long class with many trailing
 *     characters cannot blow the stack.
 *   - `needExclude` short-circuits via the keep checks first (a `{…}`
 *     group, `KEEP_TOKEN`, `KEEP_WXH`), then walks the reject list and the
 *     reject scans — most input fails a keep check, which skips the rest.
 *   - The CSS-unit suffix list is pulled into a constant so the giant
 *     `WxH` regex isn't an inline literal repeated through the file.
 *   - Patterns that a backtracking regex would retry from every character of
 *     a long run (brackets, tags, keywords without whitespace) are
 *     single-pass scans in `./extraction-scans`, each documented with the
 *     regex it replaces.
 */

// ─── Sentinel (placeholder for protected string literals) ────────────────────
// The printable form keeps debug output readable. Practical collisions with
// real source require the user to literally write `COMPLETE-STRING--N--`.
const SENTINEL_REGEX = /^COMPLETE-STRING--/
const RESTORE_SENTINEL = /COMPLETE-STRING--(\d+)--/g
const MANY_COMPLETE_STRINGS = 8

// ─── Hoisted regexes ─────────────────────────────────────────────────────────
const COMPLETE_STRING = /((?<!\\)["'`])(?:\\\1|(?:(?!\1))[\S\s])*(?<!\\)\1/g
const NON_QUOTE_RUN = /[^"'`]+/g
const SPLIT_SENTINEL_TEXT = 'SPLIT_BY_THIS'

const TRIM_LEADING = /^[^:@~(]*(?<!@>?)=/

const PRE_EXCLUDE_LINE_COMMENT = /\/\/.*/g

// "Keep this token" patterns OR'd into one — cheaper than three separate
// `.match()` calls. A `{...}` group is the fourth keep pattern, checked by
// `hasBraceGroup`.
const KEEP_TOKEN = /(?:^[\w\-()]+:\S+)|(?:^[\w-]+\(\S+\))|(?:^[\w-]+)/

// CSS unit suffix used by the `WxH` shorthand recognizer.
const KEEP_WXH = new RegExp(`^(?:calc\\(.*\\)|\\d+(?:${STET_CSS_VALUE_UNIT_PATTERN})?)x(?:calc\\(.*\\)|\\d+(?:${STET_CSS_VALUE_UNIT_PATTERN})?)$`)

// Reject the token when any of these match. Listed in order of frequency in
// real codebases, so the loop short-circuits earlier on average. Two more
// reject rules run after the list as scans: `hasObjectArgument` and
// `hasParenthesizedArrow`.
const REJECT_PATTERNS: RegExp[] = [
  /;$/,
  /<\w+>|<\/\w+>/,
  /\$\{/,
  /\{\{/,
  /^@(?:ts-[^\s]+|charset|import|namespace|media|supports|document|page|font-face|keyframes|counter-style|font-feature-values|property|layer|[^/]+\/.*)$/,
  /^~\/.+.\w+$/,
  /^\$\(.*/,
  /^\w+:\/\//,
  /:\[/,
  /\*\*/,
  /function\(/,
]

// ─── Helpers ────────────────────────────────────────────────────────────────

interface ProtectedContent {
  content: string
  strings: string[]
  restoreAll: boolean
}

function findCompleteString(content: string): string[] | null {
  return content?.match(COMPLETE_STRING)
}

function replaceCompleteString(content: string, completeStrings: string[]): string {
  for (let i = 0; i < completeStrings.length; i++) {
    content = content.replace(completeStrings[i], SENTINEL_PREFIX + i + SENTINEL_SUFFIX)
  }
  return content
}

function protectCompleteStrings(content: string): ProtectedContent | undefined {
  const completeStrings = findCompleteString(content)
  if (!completeStrings) return
  if (completeStrings.length < MANY_COMPLETE_STRINGS) {
    return {
      content: replaceCompleteString(content, completeStrings),
      strings: completeStrings,
      restoreAll: false
    }
  }
  let index = 0
  return {
    content: content.replace(COMPLETE_STRING, () => SENTINEL_PREFIX + index++ + SENTINEL_SUFFIX),
    strings: completeStrings,
    restoreAll: true
  }
}

function restoreAllCompleteStrings(content: string, strings: string[]): string {
  return content.replace(RESTORE_SENTINEL, (match, index: string) => strings[Number(index)] ?? match)
}

function restoreCompleteStrings(protectedContent: ProtectedContent): string {
  if (protectedContent.restoreAll) {
    return restoreAllCompleteStrings(protectedContent.content, protectedContent.strings)
  }
  let content = protectedContent.content
  for (let i = 0; i < protectedContent.strings.length; i++) {
    content = content.replace(SENTINEL_PREFIX + i + SENTINEL_SUFFIX, protectedContent.strings[i])
  }
  return content
}

function keepCompleteStringAndProcessContent(
  content: string,
  process: (content: string) => string
): string {
  const protectedContent = protectCompleteStrings(content)
  if (!protectedContent) return process(content)
  return restoreCompleteStrings({
    ...protectedContent,
    content: process(protectedContent.content)
  })
}

function splitStringByQuotation(content: string): string[] {
  const blocks = keepCompleteStringAndProcessContent(
    content,
    c => (c.match(NON_QUOTE_RUN) ?? []).join(SPLIT_SENTINEL_TEXT)
  ).split(SPLIT_SENTINEL_TEXT)
  return blocks
}

/**
 * Iteratively strip a leading `name=` prefix and trailing punctuation. The
 * loop reaches the same fixed point without stack growth on long inputs.
 */
function trimString(content: string): string {
  while (true) {
    const before = content
    content = keepCompleteStringAndProcessContent(
      content,
      c => trimTrailing(c.replace(TRIM_LEADING, ''))
    )
    if (before === content || !content) return content
  }
}

function peelCompleteString(content: string): Set<string> {
  const strings = new Set<string>()
  // Local regex per invocation: a /g flag carries lastIndex state, and
  // recursive calls would otherwise corrupt the outer iteration. Cheaper
  // than save/restore because the outer instance can stay constant.
  const stringRegex = /((?<!\\)["'`])((?:\\\1|(?:(?!\1))[\S\s])*)((?<!\\)\1)/g
  let m: RegExpExecArray | null
  while ((m = stringRegex.exec(content)) !== null) {
    if (m.index === stringRegex.lastIndex) {
      stringRegex.lastIndex++
    }
    const inner = m[2]
    strings.add(inner)
    const nested = peelCompleteString(inner)
    for (const s of nested) strings.add(s)
  }
  return strings
}

// Run in this order: each step sees what the earlier ones left.
const PRE_EXCLUDE_STEPS: ((content: string) => string)[] = [
  removeBlockComments,
  removeHTMLComments,
  c => c.replace(PRE_EXCLUDE_LINE_COMMENT, ''),
  removeStyleTags,
  removeImportsFrom,
  removeImportCalls,
  removeRequireCalls,
  removeDecorators
]

/**
 * Text without a match passes `preExclude` and `removeTemplatePlaceholders` unchanged, so it skips
 * them (#319): comments need `/*`, `//` or `<!--`; a style element needs `<style`; the import and
 * require removals need `import` or `require`; a decorator needs a line starting with `export`,
 * `function` or `class`; a placeholder needs `${`. A quote is on the list too: protecting and
 * restoring strings moves a string to sentinel-like text written before it.
 */
const MAY_PRE_EXCLUDE = /["'`]|\/[*/]|<!--|<style|\$\{|import|require|\n(?:export|function|class)/

function preExclude(content: string): string {
  return keepCompleteStringAndProcessContent(
    content,
    c => PRE_EXCLUDE_STEPS.reduce((result, step) => step(result), c)
  )
}

function needExclude(content: string): boolean {
  if (!content) return true
  // Structural keep-or-reject: if no keep pattern matches, this string
  // doesn't look like a class.
  if (!hasBraceGroup(content) && !KEEP_TOKEN.test(content) && !KEEP_WXH.test(content)) return true
  if (SENTINEL_REGEX.test(content)) return true
  for (let i = 0; i < REJECT_PATTERNS.length; i++) {
    if (REJECT_PATTERNS[i].test(content)) return true
  }
  return hasObjectArgument(content) || hasParenthesizedArrow(content)
}

function checkToExclude(content: string): boolean {
  const protectedContent = protectCompleteStrings(content)
  const checkContent = protectedContent?.content ?? content
  const groupBody = getGroupBody(checkContent)
  if (groupBody !== undefined) {
    // The engine skips empty declarations, as from a trailing `;` (`{pl:8px;}`), so they decide
    // nothing; a group with no declaration at all generates nothing.
    const declarations = groupBody.split(';').filter(Boolean)
    return !declarations.length || declarations.some(needExclude)
  }
  return needExclude(checkContent) || hasUnclosedBrackets(content)
}

function hasUnclosedBrackets(content: string): boolean {
  const stack: string[] = []
  for (let i = 0; i < content.length; i++) {
    const ch = content[i]
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch)
    } else if (ch === ')' || ch === ']' || ch === '}') {
      const left = stack.pop()
      if (
        ch === ')' && left !== '(' ||
        ch === ']' && left !== '[' ||
        ch === '}' && left !== '{'
      ) {
        return true
      }
    }
  }
  return stack.length > 0
}

/**
 * Most text repeats blocks: the same classes on many elements and in many files. Each block's
 * candidates depend on the block alone, so they are cached across calls. The cache clears when it
 * fills, which bounds memory in long-running hosts such as the language server and dev servers.
 */
const BLOCK_CACHE_LIMIT = 50_000
const blockCandidates = new Map<string, readonly string[]>()

/**
 * The candidates one whitespace-free block yields, in order, after exclusion. Excluding a
 * candidate depends on the candidate alone, so filtering each block before merging keeps the
 * order a merge-then-filter gives.
 */
function extractBlockCandidates(block: string): readonly string[] {
  const cached = blockCandidates.get(block)
  if (cached) return cached
  const candidates = new Set<string>()
  for (const splitResult of splitStringByQuotation(block)) {
    candidates.add(trimString(splitResult))
  }
  for (const peelResult of peelCompleteString(block)) {
    for (const splitResult of splitStringByQuotation(peelResult)) {
      candidates.add(trimString(splitResult))
    }
  }
  const kept: string[] = []
  for (const candidate of candidates) {
    if (candidate && !checkToExclude(candidate)) kept.push(candidate)
  }
  if (blockCandidates.size >= BLOCK_CACHE_LIMIT) blockCandidates.clear()
  blockCandidates.set(block, kept)
  return kept
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Adds the candidates `content` yields to `classes`, in order. Adding each block's candidates
 * straight to the caller's set gives the order `extractClassCandidates` then adding gives: a class
 * already in the set keeps its place either way.
 */
export function addClassCandidates(classes: Set<string>, content: string) {
  if (MAY_PRE_EXCLUDE.test(content)) content = removeTemplatePlaceholders(preExclude(content))
  // Split on ASCII whitespace only, as the DOM splits a class list: a no-break space joins classes.
  // The loop splits as `splitASCIIWhitespace` from the lexer does, without its array.
  let start = -1
  for (let index = 0; index <= content.length; index++) {
    const code = index < content.length ? content.charCodeAt(index) : 32
    if (code === 32 || code === 9 || code === 10 || code === 12 || code === 13) {
      if (start >= 0) {
        for (const candidate of extractBlockCandidates(content.slice(start, index))) classes.add(candidate)
        start = -1
      }
    } else if (start < 0) {
      start = index
    }
  }
}

export function extractClassCandidates(content: string): string[] {
  const classCandidates = new Set<string>()
  addClassCandidates(classCandidates, content)
  return [...classCandidates]
}
