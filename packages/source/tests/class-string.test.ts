import { describe, expect, test } from 'vitest'
import { addClassString, extractClassCandidates, extractHTMLClasses, extractOxcClasses } from '../src'

/** The classes adding each value's `extractClassCandidates` in turn gives, in order. */
function addEach(values: string[]) {
  const classes = new Set<string>()
  for (const value of values) {
    for (const className of extractClassCandidates(value)) classes.add(className)
  }
  return [...classes]
}

const values = [
  'block mx:auto fg:red',
  'fg:red p:1rem block',
  "grid {display:grid;gap:1rem} content:'a_b'",
  'block mx:auto fg:red',
  'w:10px\th:10px\fz:1\rr:2\nm:3',
  'a b c'
]

describe('adding class strings', () => {
  test('adds what extracting each value and adding its candidates gives, in the same order', () => {
    const expected = addEach(values)
    const withoutCache = new Set<string>()
    const withCache = new Set<string>()
    const cache = new Map<string, string[]>()
    for (const value of values) {
      addClassString(withoutCache, value)
      addClassString(withCache, value, cache)
    }
    expect([...withoutCache]).toEqual(expected)
    expect([...withCache]).toEqual(expected)
  })

  test('splits on ASCII whitespace only', () => {
    expect(extractClassCandidates('w:10px\th:10px\fz:1\rr:2\nm:3  a b ')).toEqual([
      'w:10px', 'h:10px', 'z:1', 'r:2', 'm:3', 'a b'
    ])
  })

  test('HTML class attributes give the classes of each value in document order, repeated values included', () => {
    const html = values.map((value) => `<div class="${value.replaceAll('"', '&quot;')}"></div>`).join('\n')
    expect(extractHTMLClasses('page.html', html)).toEqual(addEach(values))
    // A value added to one file's classes is no reason to skip it in the next file.
    expect(extractHTMLClasses('other.html', html)).toEqual(addEach(values))
  })

  test('script strings give the classes of each string in source order, repeated strings included', () => {
    const script = values.map((value) => `use(${JSON.stringify(value)})`).join('\n')
    expect(extractOxcClasses('page.ts', script)).toEqual(addEach(values))
    expect(extractOxcClasses('other.ts', script)).toEqual(addEach(values))
  })
})
