import { test, it, expect, describe } from 'vitest'
import { expectClassPosition, readClassPositions } from './test'

test.concurrent('class in ternary operator', () => {
  const target = 'class-a'
  const contents = ['<div class={ isActive ? \'', target, '\' : inactiveClass }></div>']
  expectClassPosition(target, contents, 'svelte')
})

/**
 * ? svelte's 'class:xx={isActive}' is not supported
 */

/** #294: a `class={…}` expression adds only some of its strings; a compared one is no class. */
test.concurrent('reads only the strings a class expression adds', () => {
  expect(readClassPositions('svelte', `<div class={mode === 'block' ? 'p:8px' : 'p:4px'}></div><div class={[{ 'm:1': size === 'inline' }, ok && 'gap:2']}></div>`))
    .toEqual(['p:8px', 'p:4px', 'm:1', 'gap:2'])
})

/** Review round 1, F2: an operation on class strings passes them on, so they are read. */
test.concurrent('reads the strings an operation in a class expression passes on', () => {
  expect(readClassPositions('svelte', `<div class={['p:8px', on && 'fg:red'].filter(Boolean).join(' ')}></div>`)).toEqual(['p:8px', 'fg:red'])
})
