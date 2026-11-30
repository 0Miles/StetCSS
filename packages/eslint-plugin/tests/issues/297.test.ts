import noConflictingClasses from '../../src/rules/no-conflicting-classes'
import { jsxTester } from '../testers'

const vue = {
  filename: 'test.vue',
  languageOptions: { parser: await import('vue-eslint-parser') }
}

/**
 * Fault: `no-conflicting-classes` reported a shorthand zeroed and then one side overridden, as in
 * `m:0 mb:8px`, asking for `mx:0 mt:0 mb:8px`. The list is intentional and the generated CSS
 * honours it: `.m\:0{margin:0}` is emitted before `.mb\:8px{margin-bottom:8px}`, so the later class
 * always wins.
 *
 * A shorthand followed by some of its sides is reported only when the generated CSS emits the
 * shorthand after them, so the shorthand would override them. A later class setting the same
 * property is still a full conflict.
 *
 * Reverse check: dropping the generated-order check in `@stet-css/lint` turns the valid cases red.
 */
jsxTester.run('#297 no-conflicting-classes accepts a shorthand the generated CSS lets a later side override', noConflictingClasses, {
  valid: [
    {
      name: 'the ticket: margin zeroed, then the bottom side',
      code: `<template><div class="m:0 mb:8px">x</div></template>`,
      ...vue
    },
    {
      name: 'the ticket: margin zeroed, then the inline axis',
      code: `<template><div class="m:0 mx:-8px">x</div></template>`,
      ...vue
    }
  ],
  invalid: [
    {
      name: 'the same property set twice is still a conflict',
      code: `<template><div class="cursor:pointer cursor:not-allowed">x</div></template>`,
      output: `<template><div class="cursor:not-allowed">x</div></template>`,
      errors: [{ messageId: 'collisionClass' }],
      ...vue
    },
    {
      name: 'a shorthand emitted after its later side still overrides it',
      code: `<template><div class="border-style:solid bt-dashed">x</div></template>`,
      output: `<template><div class="br-solid bb-solid bl-solid bt-dashed">x</div></template>`,
      errors: [{ messageId: 'partialCollisionClass' }],
      ...vue
    }
  ]
})
