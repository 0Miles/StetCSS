# @stet-css/validator

Validate generated StetCSS classes and rules.

## Installation

```bash
npm install @stet-css/validator
```

`@stet-css/validator` validates CSS rules generated from StetCSS classes, including at-rules, selectors, and declarations. It is a Node.js package used by extraction and linting workflows.

## API

### `isClassValid()`

Validates whether a string is a valid StetCSS class.

```ts
import { isClassValid } from '@stet-css/validator'

isClassValid('text-center')
// => true

isClassValid('love:css')
// => false
```

Signature:

```ts
isClassValid(syntax: string, css?: StetCSS): boolean
```

### Validating against a project's manifest

Without `css`, every function here judges a class by the preset's default manifest. It does not read the project's CSS entry, so a class built from the entry's `@theme` tokens or `@utilities` is reported as invalid even though the build emits it. Given this entry:

```css
@import '@stet-css/core';
@theme { --color-brand: #22ac38; }
@utilities { shadow-card { box-shadow: 0 2px 4px rgb(0 0 0 / .2); } }
```

load the project's manifest with `loadProjectManifest()` from `@stet-css/project`, which compiles the project's CSS entries as the build does, and pass it through `createCSSWithNativeDeclarations()`:

```ts
import { createCSSWithNativeDeclarations, isClassValid } from '@stet-css/validator'
import { loadProjectManifest } from '@stet-css/project/manifest'

const { manifest } = await loadProjectManifest('/path/to/project')
const css = createCSSWithNativeDeclarations(manifest)

isClassValid('fg:brand')
// => false: the default manifest has no `brand` color
isClassValid('fg:brand', css)
// => true
isClassValid('shadow-card', css)
// => true
isClassValid('hover:bg:red', css)
// => false: a variant goes after the value, as in `bg:red:hover`
```

Create `css` once and reuse it for every class; `generateValidRules()` and `validate()` take it the same way. From the command line, `stet-css inspect --classes` checks classes against the project's manifest without code (see the [CLI](../cli)).

### `generateValidRules()`

Validates a class and returns generated rules.

```ts
import { generateValidRules } from '@stet-css/validator'

generateValidRules('text-center')
// => [{...}]

generateValidRules('love:css')
// => []
```

Signature:

```ts
generateValidRules(syntax: string, css?: StetCSS): Rule[]
```

### `validate()`

Validates a class and returns syntax errors.

```ts
import { validate } from '@stet-css/validator'

validate('text-center')
// => []

validate('love:css')
// => [SyntaxError]
```

Signature:

```ts
validate(syntax: string, css?: StetCSS): SyntaxError[]
```
