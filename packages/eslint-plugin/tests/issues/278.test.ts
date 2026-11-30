import noConflictingClasses from '../../src/rules/no-conflicting-classes'
import { jsxTester } from '../testers'

const svelte = {
  filename: 'test.svelte',
  languageOptions: { parser: await import('svelte-eslint-parser') }
}

const vue = {
  filename: 'test.vue',
  languageOptions: { parser: await import('vue-eslint-parser') }
}

const message = (className: string, origin: string, conflict: string) =>
  `Class "${className}" from ${origin} conflicts with static class "${conflict}" on the same element; one always overrides the other, so the binding cannot switch between them.`

/**
 * Fault: Vue merges a static `class` and a `:class` binding onto one element, and Svelte merges
 * `class` with its `class:` directives, but `no-conflicting-classes` only compared classes inside
 * one list. In the ticket's repro the `disabled` state's `cursor:not-allowed` always loses to the
 * static `cursor:pointer`, so the binding never takes effect, and nothing reported it.
 *
 * A bound class is reported at its own range when it fully conflicts with a static class (same
 * properties, same variants). It carries no fix: whether to keep the static class, the bound one,
 * or move the static one into the binding depends on intent.
 *
 * Reverse check: dropping the `VStartTag` visitor turns the four Vue cases red; dropping the
 * `SvelteStartTag` visitor turns the Svelte case red.
 */
jsxTester.run('#278 no-conflicting-classes checks a static class against bound classes', noConflictingClasses, {
  valid: [
    {
      name: 'the ticket: different properties do not conflict',
      code: `<template><div class="p:8px" :class="{ 'm:4px': x }"></div></template>`,
      ...vue
    },
    {
      name: 'a variant of the property does not conflict',
      code: `<template><div class="cursor:pointer" :class="{ 'cursor:not-allowed:disabled': x }"></div></template>`,
      ...vue
    },
    {
      name: 'a binding on a child element',
      code: `<template><div class="cursor:pointer"><i :class="{ 'cursor:not-allowed': x }"></i></div></template>`,
      ...vue
    },
    {
      name: 'an ignored key',
      code: `<template><div class="cursor:pointer" :class="{ defaultVariants: 'cursor:not-allowed' }"></div></template>`,
      ...vue
    },
    {
      // Review round 1, F1: the CLI read these as bound classes; both tools must leave them out.
      name: 'a comparison operand and a call argument in the binding',
      code: `<template><div class="flex cursor:pointer" :class="[{ 'opacity:.5': status === 'hidden' }, fn('cursor:wait')]"></div></template>`,
      ...vue
    },
    {
      name: 'a custom directive with the argument class',
      code: `<template><div class="cursor:pointer" v-tooltip:class="'cursor:not-allowed'"></div></template>`,
      ...vue
    },
    {
      name: 'a Svelte directive with other properties',
      code: '<div class="p:8px" class:m:4px={x}></div>',
      ...svelte
    },
    {
      name: 'a Svelte expression inside the static class',
      code: `<div class="cursor:pointer {on ? 'cursor:not-allowed' : ''}"></div>`,
      ...svelte
    }
  ],
  invalid: [
    {
      name: 'the ticket repro: a :class object key',
      code: `<template><div class="cursor:pointer" :class="{ 'cursor:not-allowed': disabled }">…</div></template>`,
      errors: [{
        messageId: 'elementCollisionClass',
        data: { message: message('cursor:not-allowed', ':class', 'cursor:pointer') },
        line: 1,
        column: 50,
        endColumn: 68
      }],
      ...vue
    },
    {
      name: 'a :class array item',
      code: `<template><div class="cursor:pointer" :class="['block', 'cursor:not-allowed']"></div></template>`,
      errors: [{ messageId: 'elementCollisionClass', data: { message: message('cursor:not-allowed', ':class', 'cursor:pointer') } }],
      ...vue
    },
    {
      name: 'a ternary branch in v-bind:class',
      code: `<template><div v-bind:class="on ? 'p:0' : 'cursor:not-allowed'" class="cursor:pointer"></div></template>`,
      errors: [{ messageId: 'elementCollisionClass', data: { message: message('cursor:not-allowed', 'v-bind:class', 'cursor:pointer') } }],
      ...vue
    },
    {
      name: 'each list is still checked on its own',
      code: `<template><div class="cursor:pointer" :class="{ 'm:4px m:8px': x, 'cursor:wait': y }"></div></template>`,
      output: `<template><div class="cursor:pointer" :class="{ 'm:8px': x, 'cursor:wait': y }"></div></template>`,
      errors: [
        { messageId: 'collisionClass' },
        { messageId: 'elementCollisionClass', data: { message: message('cursor:wait', ':class', 'cursor:pointer') } }
      ],
      ...vue
    },
    {
      name: 'a Svelte class directive',
      code: '<div class="cursor:pointer" class:cursor:not-allowed={disabled}></div>',
      errors: [{
        messageId: 'elementCollisionClass',
        data: { message: message('cursor:not-allowed', 'a class: directive', 'cursor:pointer') },
        column: 35,
        endColumn: 53
      }],
      ...svelte
    }
  ]
})
