import { test, it, expect, describe } from 'vitest'
import dedent from 'ts-dedent'
import createDoc from '../helpers/create-doc'
import { expectClassPosition, getClassPosition, readClassPositions } from './test'

test.concurrent('class in class array', () => {
  const target = 'class-a'
  const contents = ['<div :class="[ isActive && `', target, '` ]"></div>']
  expectClassPosition(target, contents, 'vue')
})

test.concurrent('class in object syntax', () => {
  const target = 'class-a'
  const contents = ['<div :class="{ \'', target, '\': isActive }"></div>']
  expectClassPosition(target, contents, 'vue')
})

test.concurrent('class in ternary operator', () => {
  const target = 'class-a'
  const contents = ['<div :class="isActive ? \'', target, '\' : inactiveClass"></div>']
  expectClassPosition(target, contents, 'vue')
})

test.concurrent('class in v-bind', () => {
  const target = 'class-a'
  const contents = ['<div v-bind:class="{ active: isActive, \'', target, '\': hasError }"></div>']
  expectClassPosition(target, contents, 'vue')
})

test.concurrent('multiple :class assignments', () => {
  const target = 'a'
  const contents = [dedent`
    <template>
    <div>
      <h1 :class="{ 'red': isRed, 'bold': isBold }">Hello, Vue!</h1>
      <p :class="[colorClass, { 'italic `, target, dedent`': isItalic }]">This is a sample Vue template.</p>
    </div>
    </template>
  `]
  expectClassPosition(target, contents, 'vue')
})

/**
 * #294: a binding adds its object keys, array items, ternary branches and the operands `&&` and
 * `||` yield, and a call's arguments there; a string it compares or uses as an object value is no
 * class, neither in the document nor at the cursor.
 */
test.concurrent('reads only the strings a class binding adds', () => {
  const content = dedent`
    <template>
      <div :class="{ 'is-fading': stage === 'BALL_GLOW_SHRINK' }">a</div>
      <div :class="mode === 'dock' ? 'p:8px' : 'p:4px'">b</div>
      <div v-bind:class="[list.includes('grid') ? 'fg:red' : '', { 'm:1': x !== 'inline', c: 'd' }, on &amp;&amp; 'gap:2', cn('flex')]"></div>
    </template>
  `
  expect(readClassPositions('vue', content)).toEqual(['is-fading', 'p:8px', 'p:4px', 'fg:red', 'm:1', 'gap:2', 'flex'])
  const doc = createDoc('vue', content)
  expect(getClassPosition(doc, doc.positionAt(content.indexOf('dock') + 1))).toBeUndefined()
})

test.concurrent('reads every string of a class binding that does not parse', () => {
  expect(readClassPositions('vue', `<div :class="{ 'p:8px' }"></div>`)).toEqual(['p:8px'])
})

/** Review round 1, F2: an operation on class strings passes them on, so they are read. */
test.concurrent('reads the strings an operation in a class binding passes on', () => {
  expect(readClassPositions('vue', `<div :class="'p:8 ' + (on ? 'fg:red' : '')"></div>`)).toEqual(['p:8', 'fg:red'])
  expect(readClassPositions('vue', `<div :class="[{ sm: 'p:4', lg: 'p:8' }[size], (mode === 'dock' ? 'gap:2' : '').trim()]"></div>`))
    .toEqual(['p:4', 'p:8', 'gap:2'])
})

/** Review round 2, F3: a parenthesised or cast object lookup picks one of its values. */
test.concurrent('reads the values a parenthesised object lookup picks from', () => {
  expect(readClassPositions('vue', `<div :class="({ sm: 'p:4px', lg: 'p:8px' })[size]"></div>`)).toEqual(['p:4px', 'p:8px'])
  expect(readClassPositions('vue', `<div :class="({ sm: 'p:4px', lg: 'p:8px' } as Record<string, string>)[size]"></div>`)).toEqual(['p:4px', 'p:8px'])
})
