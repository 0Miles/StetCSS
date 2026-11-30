import rule from '../src/rules/no-conflicting-classes'
import { jsxTester } from './testers'

jsxTester.run('collision', rule, {
  valid: [
    { code: `<div class="m:10px m:30px:hover m:40px@dark">Simple, basic</div>` },
    { code: `<div class="a c d hello:world font:error mt:0 mt:0@sm">Error class</div>` },
    { code: `<div class="mx:md ml:lg@sm"></div>` },
    { code: `<div class="mx:md m:lg"></div>` },
    // A shorthand followed by a side or axis it covers: the generated CSS emits the shorthand first,
    // so the later class always wins (#297).
    { code: `<div class="mx:md ml:lg">axis then side</div>` },
    { code: `<div class="p:md px:lg">shorthand then axis</div>` },
    { code: `<div class="m:md mt:lg">shorthand then side</div>` },
    { code: `<div class="block m:2rem font:.75rem mb:3rem"></div>` },
    { code: `<div class="mx:md ml:lg py:md pt:lg">several shorthands then sides</div>` },
    { code: `<div class="inset:md top:lg">inset</div>` },
    { code: `<div class="r:md rtl:lg">radius</div>` },
    { code: `<div class="b:1px bt:2px">border width</div>` },
    { code: `<div class="b:red-60 bt:blue-60">border color</div>` },
    { code: `<div class="b-solid bt-dashed">border style</div>` }
  ],
  invalid: [
    {
      code: `<div class="m:10px m:20px m:30px:hover m:40px@dark">collision</div>`,
      output: `<div class="m:20px m:30px:hover m:40px@dark">collision</div>`,
      errors: [
        {
          messageId: 'collisionClass',
          data: {
            message: 'Remove class "m:10px"; it is overridden by later class "m:20px".'
          }
        }
      ]
    },
    {
      code: `<div class="a c d hello:world font:error mt:0 mt:0@sm m:10px m:20px m:30px:hover m:40px@dark">Error class</div>`,
      output: `<div class="a c d hello:world font:error mt:0 mt:0@sm m:20px m:30px:hover m:40px@dark">Error class</div>`,
      errors: [
        { messageId: 'collisionClass' },
      ]
    },
    {
      code: `<div class="m:10px m:20px m:30px">last class wins</div>`,
      output: `<div class="m:30px">last class wins</div>`,
      errors: [
        { messageId: 'collisionClass' },
      ]
    },
    {
      code: `<div class="p:sm p:md px:lg">full conflict before a shorthand and its later axis</div>`,
      output: `<div class="p:md px:lg">full conflict before a shorthand and its later axis</div>`,
      errors: [
        { messageId: 'collisionClass' },
      ]
    },
    {
      code: `<div class="border-style:solid bt-dashed">shorthand emitted after its later side</div>`,
      output: `<div class="br-solid bb-solid bl-solid bt-dashed">shorthand emitted after its later side</div>`,
      errors: [
        {
          messageId: 'partialCollisionClass',
          data: {
            message: 'Replace "border-style:solid" with "br-solid bb-solid bl-solid"; later class "bt-dashed" overrides part of "border-style:solid".'
          }
        },
      ]
    }
  ]
})
