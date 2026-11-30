import { test, it, expect, describe } from 'vitest'
import dedent from 'ts-dedent'
import { expectClassPosition, readClassPositions } from './test'

test.concurrent('class in ternary operator', () => {
  const target = 'class-a'
  const contents = ['<div class:list={ isActive ? \'', target, '\' : inactiveClass }></div>']
  expectClassPosition(target, contents, 'astro')
})

test.concurrent('mixed class assignment formats', () => {
  const target = ''
  const contents = [dedent`
    <div
    class:list={[
      "text-center",
      { hidden: true },
      ["block fg:blue"],
      {
        "text-center `, target, dedent`": false,
        },
      ]}
    >
    </div>
  `]
  expectClassPosition(target, contents, 'astro')
})

/** #294: a `class={…}` or `class:list={…}` expression adds only some of its strings. */
test.concurrent('reads only the strings a class expression adds', () => {
  expect(readClassPositions('astro', `<div class={mode === 'block' ? 'p:8px' : 'p:4px'}></div><div class:list={[{ 'w:1': mode === 'flex' }, 'm:1']}></div>`))
    .toEqual(['p:8px', 'p:4px', 'w:1', 'm:1'])
})
