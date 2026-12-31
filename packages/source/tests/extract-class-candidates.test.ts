import { expect, test } from 'vitest'
import { extractClassCandidates, extractSourceClassCandidates } from '../src'

test.concurrent('extracts class candidates from mixed source strings', () => {
  const source = `
    import styles from './style.css'
    const cls = "fg:red hover:bg:blue"
    const nested = { class: 'content:"a;b" bg:url("/logo.png")' }
  `

  expect(extractClassCandidates(source)).toEqual([
    'const',
    'cls',
    'fg:red',
    'hover:bg:blue',
    'nested',
    'class',
    'content:"a;b"',
    'a;b',
    'bg:url("/logo.png")'
  ])
})

/**
 * Guards (#359): the `=` of an attribute selector read as the one of a leading `name=`, so
 * `block[data-x=a]` was cut to `a]` and dropped, and its rule was missing from the build. Every
 * adapter reads class lists through this extraction.
 * Reverse check: `trim_leading` in `crates/stet-css-source/src/extract.rs` taking the last `=`
 * whatever brackets it sits in reddens these rows and the corpus cases that hold the same classes.
 */
test.concurrent.each([
  ['page.html', '<p class="block[data-x=a] flex[aria-expanded=\'true\']">'],
  ['page.vue', '<template><p class="block[data-x=a] flex[aria-expanded=\'true\']" /></template>'],
  ['page.svelte', '<p class="block[data-x=a] flex[aria-expanded=\'true\']"></p>'],
  ['page.astro', '<p class="block[data-x=a] flex[aria-expanded=\'true\']"></p>'],
  ['page.tsx', 'export default () => <p className="block[data-x=a] flex[aria-expanded=\'true\']" />'],
  ['page.php', '<p class="block[data-x=a] flex[aria-expanded=\'true\']"></p>']
])('keeps attribute selector classes in %s', async (source, content) => {
  const candidates = await extractSourceClassCandidates({ source, content })
  expect(candidates).toEqual(expect.arrayContaining(['block[data-x=a]', "flex[aria-expanded='true']"]))
})

/**
 * Text with no quote, comment, style element, import, require, decorator or placeholder skips the
 * pre-exclude passes (#319). Each case holds exactly one of those, so the pass it needs still runs.
 */
test.concurrent.each([
  ['a block comment', 'a /* b */ c', ['a', 'c']],
  ['a line comment', 'a // b\nc', ['a', 'c']],
  ['an HTML comment', 'a <!-- b --> c', ['a', 'c']],
  ['a style element', 'a <style> b </style> c', ['a', 'c']],
  // Restoring protected strings puts the first string where sentinel-like text stood.
  ['a quote', "a COMPLETE-STRING--0-- b 'x'", ['a', 'x', 'b']],
  ['a double quote', 'a COMPLETE-STRING--0-- b "x"', ['a', 'x', 'b']],
  ['a backtick', 'a COMPLETE-STRING--0-- b `x`', ['a', 'x', 'b']],
  ['a placeholder', 'a ${b} grid-${c} d', ['a', 'd']],
  ['an import call', 'a import(b) c', ['a', 'c']],
  ['a require call', 'a require(b) c', ['a', 'c']],
  ['a decorator', 'a @b\nclass c', ['a', 'c']],
  ['a slash alone, which needs no pass', 'a/b c', ['a/b', 'c']]
])('runs the pre-exclude pass for text with %s', (_, content, candidates) => {
  expect(extractClassCandidates(content)).toEqual(candidates)
})

test.concurrent('keeps grouped class candidates before downstream validation', () => {
  expect(extractClassCandidates('<div class="{fg:red;bg:blue}" data-id="${id}"></div>')).toEqual([
    '{fg:red;bg:blue}'
  ])
})

/**
 * The engine skips empty declarations in a group, so `{pl:8px;}` generates what `{pl:8px}` does.
 * An empty one used to count as a declaration to exclude, which dropped the class from builds
 * without a runtime (#340). A group with an excluded declaration stays dropped either way.
 */
test.concurrent('keeps groups with empty declarations, as from a trailing semicolon', () => {
  const kept = ['{pl:8px;pr:12px;}_.a', '{pl:8px;}_.a', '{pl:8px;pr:12px;}:hover', '{pl:8px;pr:12px;}>div', '{pl:8px;pr:12px;}@sm', '{;pl:8px;;pr:12px}', '{pl:8px;pr:12px}_.a']
  const dropped = ['{pl:8px;$token:1rem}', '{pl:8px;$token:1rem;}', '{;}']

  expect(extractClassCandidates(`<div class="${[...kept, ...dropped].join(' ')}"></div>`)).toEqual(kept)
})

test.concurrent('keeps native custom property declarations without legacy dollar assignments', () => {
  expect(extractClassCandidates('<div class="--token:1rem $token:1rem"></div>')).toEqual([
    '--token:1rem'
  ])
})

test.concurrent('drops trailing punctuation and rejects parenthesized arrows', () => {
  expect(extractClassCandidates('<div class="fg:red.:#= a(b:c)=>d bg:blue"></div>')).toEqual([
    'fg:red',
    'bg:blue'
  ])
})
