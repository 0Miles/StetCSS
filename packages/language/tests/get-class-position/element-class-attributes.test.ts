import { describe, expect, it } from 'vitest'
import { getElementClassAttributes } from '../../src'
import createDoc from '../helpers/create-doc'

/** Each element's class attributes as `name=value`, with the value sliced out of the source by its range. */
function read(ext: 'vue' | 'svelte' | 'html', content: string) {
  return getElementClassAttributes(createDoc(ext, content)).map((element) => element.attributes.map((attribute) => {
    expect(content.slice(attribute.nameRange.start, attribute.nameRange.end)).toBe(attribute.name)
    return attribute.valueRange
      ? `${attribute.name}=${content.slice(attribute.valueRange.start, attribute.valueRange.end)}`
      : attribute.name
  }))
}

/**
 * The attributes Vue and Svelte merge onto one element's class list, grouped by start tag, so lint
 * can check the static `class` against the classes a binding or directive adds (#278).
 */
describe('element class attributes', () => {
  it('groups a Vue class and its :class binding by element', () => {
    expect(read('vue', `<template><div class="cursor:pointer" id="a" :class="{ 'cursor:not-allowed': disabled }"><p v-bind:class="x">t</p></div></template>`))
      .toEqual([
        ['class=cursor:pointer', `:class={ 'cursor:not-allowed': disabled }`],
        ['v-bind:class=x']
      ])
  })

  it('reads single quotes and leaves other directives and attributes out', () => {
    expect(read('vue', `<template><a class='p:8px' @class="x" v-tooltip:class="y" className="z" :style="w"></a></template>`))
      .toEqual([['class=p:8px']])
  })

  it('skips Vue scripts, comments and a raw root template', () => {
    expect(read('vue', `<script>const t = '<div class="a" :class="b">'</script><!-- <i class="c"> -->`)).toEqual([])
    expect(read('vue', `<template lang="pug">\ndiv(class="a")\n<b class="c"></b></template>`)).toEqual([])
  })

  it('reads Svelte class directives, which Vue files do not have', () => {
    expect(read('svelte', `<div class="cursor:pointer" class:cursor:not-allowed={disabled} class:list></div>`))
      .toEqual([['class=cursor:pointer', 'class:cursor:not-allowed', 'class:list']])
    expect(read('vue', `<template><div class:active={x}></div></template>`)).toEqual([])
    expect(read('svelte', `<div :class="x" class:={y}></div>`)).toEqual([])
  })

  it('leaves an unquoted value without a range', () => {
    expect(read('svelte', `<div class={on ? 'a' : 'b'}></div>`)[0][0]).toBe('class')
  })

  /**
   * Review round 1, F1: a string the binding compares or passes to a call adds no class. Vue adds
   * an object's keys, never its values, so `'d'` is none either (#294).
   */
  it('lists only the binding strings whose classes Vue adds', () => {
    const content = `<template><div :class="[{ 'a': x === 'b', c: 'd', 'e': true }, f ? 'g' : fn('h'), i && 'j', \`k\`, \`l\${m}\`]"></div></template>`
    const [binding] = getElementClassAttributes(createDoc('vue', content))[0].attributes
    expect(binding.classStringRanges?.map(({ start, end }) => content.slice(start, end))).toEqual(['a', 'e', 'g', 'j', 'k'])
    expect(getElementClassAttributes(createDoc('vue', `<template><div :class="{ 'a': "></div></template>`))[0].attributes[0].classStringRanges).toEqual([])
  })

  /** Review round 2, F2: Vue decodes the binding's character references before parsing it. */
  it('reads a binding spelled with character references at the strings as written', () => {
    const content = `<template><div :class="[n &gt; 0 &amp;&amp; 'a', { &quot;b&quot;: c &lt; d }, &#39;e&#39;]"></div></template>`
    const [binding] = getElementClassAttributes(createDoc('vue', content))[0].attributes
    expect(binding.classStringRanges?.map(({ start, end }) => content.slice(start, end))).toEqual(['a', 'b', 'e'])
  })

  it('returns nothing for other files', () => {
    expect(read('html', `<div class="a" :class="b"></div>`)).toEqual([])
  })
})
