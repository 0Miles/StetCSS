# @stet-css/eslint-plugin

An ESLint plugin enforcing a consistent coding style for StetCSS.

## Installation

```bash
npm install -D @stet-css/eslint-plugin
```

The recommended config is also available through `@stet-css/eslint-config`.

In Visual Studio Code, install the VS Code ESLint extension to surface these diagnostics and run sort-on-save. The StetCSS extension provides completion, hover, colors, highlighting, directive diagnostics, manifest diagnostics, and directive formatting; it does not duplicate class policy warnings by default.

## Usage

Use ESLint flat configuration:

```js
import { defineConfig } from 'eslint/config'
import css from '@stet-css/eslint-config'
import htmlParser from '@angular-eslint/template-parser'
import tsParser from '@typescript-eslint/parser'

export default defineConfig([
  {
    files: ['**/*.html'],
    languageOptions: {
      parser: htmlParser
    }
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser
    }
  },
  ...css,
  {
    rules: {
      '@stet-css/no-invalid-classes': ['error', {
        disallowUnknownClass: true
      }]
    }
  }
])
```

## Rules

### `@stet-css/sort-classes`

Sorts StetCSS classes into a consistent and logical order.

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/sort-classes': 'warn'
    }
  }
])
```

### `@stet-css/no-invalid-classes`

Disallows invalid StetCSS classes.

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/no-invalid-classes': 'error'
    }
  }
])
```

Set `disallowUnknownClass: true` to reject classes that do not match the active manifest:

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/no-invalid-classes': ['error', {
        disallowUnknownClass: true
      }]
    }
  }
])
```

Classes the project defines in its own CSS are known: classes in native selectors of the CSS entry and the `.css` files it `@import`s, of the `<style>` blocks of `.vue`, `.svelte` and `.astro` files (the linted file's own blocks as currently edited), and of the `.css` files a source imports (`import 'primeicons/primeicons.css'`). So `.card__title` in a component's `<style>`, or `.my-btn` in the entry, is not reported, while a typo such as `flexx` still is. `stet-css lint --disallow-unknown-class` reads the same classes. In a long-running ESLint, a class added to another file is picked up within five seconds.

Other classes from a component library or BEM naming are unknown to the manifest too. List them in `ignoredClasses`: each entry is a JavaScript regex source matched against the whole class name, so `'button-.*'` excludes `button-tertiary` but not `my-button-tertiary`. A matching class is never reported as unknown, but is still reported when it generates invalid CSS. `ignoredClasses` takes effect only with `disallowUnknownClass: true`; the CLI's `--ignore-class` option fills the same field.

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/no-invalid-classes': ['error', {
        disallowUnknownClass: true,
        ignoredClasses: ['button-.*', 'card__\\w+']
      }]
    }
  }
])
```

### `@stet-css/prefer-canonical-classes`

Prefers canonical StetCSS class forms, including semantic utilities, theme tokens, property aliases, composition utilities, and condition suffix order.

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/prefer-canonical-classes': 'warn'
    }
  }
])
```

For example, this rule can fix `text-align:center` to `text-center`, `font:16px` to `font:md`, `margin:md` to `m:md`, `m:1rem|1.5rem` to `m:md|lg`, `fg:var(--color-red-60)` to `fg:red-60`, `w:md h:md` to `size:md`, `mt:md mb:md` to `my:md`, and `block@dark@sm` to `block@sm@dark`.

The same canonicalization applies to unquoted `@compose` class lists. In CSS, declaration-like classes are moved to native declarations and suffixes are moved to `@variant` blocks, such as `@variant dark {}`, when the rewrite is safe.

Standalone CSS files are included by default when using `@stet-css/eslint-config`:

```js
import { defineConfig } from 'eslint/config'
import css from '@stet-css/eslint-config'

export default defineConfig([
  ...css
])
```

Direct plugin users can add `css.configs.stylesheet` from `@stet-css/eslint-plugin` alongside the recommended config.

You can disable specific canonicalization families:

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/prefer-canonical-classes': ['warn', {
        preferStaticUtilities: true,
        preferThemeTokens: true,
        preferPropertyAliases: true,
        preferVariableReferences: true,
        preferMultiValueTokens: true,
        preferCompositionUtilities: true,
        preferConditionOrder: true,
        preferNativeDeclarationsInCompose: true,
        preferVariantBlocksInCompose: true
      }]
    }
  }
])
```

### `@stet-css/no-conflicting-classes`

Disallows classes that emit the same CSS declaration properties for the same variant.

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/no-conflicting-classes': 'warn'
    }
  }
])
```

When two classes conflict, the later class is treated as the effective one and the fix removes the earlier class. An important class (`p:1rem!`) is effective over a normal one wherever it is written, so the fix keeps it.

A spacing, physical inset, radius, or border width/color/style shorthand followed by a class that sets only some of its sides, such as `m:0 mb:8px` or `r:md rtl:lg`, is not reported when the generated CSS emits the shorthand's rule first: the later class then always wins, so the list does what it says. When the generated CSS emits the later class first, the shorthand overrides it and the rule reports the shorthand; the fix preserves the surviving declarations by splitting it, such as `border-style:solid bt-dashed` to `br-solid bb-solid bl-solid bt-dashed`.

The rule also compares an element's static `class` with the classes bound onto the same element: Vue's `:class` or `v-bind:class` (object keys, array items, ternary branches) and Svelte's `class:` directives. A bound class that conflicts with a static one, as in `class="cursor:pointer" :class="{ 'cursor:not-allowed': disabled }"`, is reported at the bound class, because one always overrides the other whatever the condition. This report has no fix: which class to keep depends on intent.

### `@stet-css/no-unapproved-raw-values`

Disallows raw values in token-backed utilities unless they are explicitly allowed. This rule is opt-in team policy and is not enabled by the recommended config.

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    rules: {
      '@stet-css/no-unapproved-raw-values': ['warn', {
        allowProperties: ['width', 'height'],
        allowedPatterns: ['^var\\(', '^calc\\(']
      }]
    }
  }
])
```

For example, this rule reports `font:15px`, `m:17px`, and `fg:#123456` when those values are not theme tokens. It does not autofix because there may be no safe token replacement.

## Settings

Settings live under the `@stet-css` settings key:

```js
import { defineConfig } from 'eslint/config'

export default defineConfig([
  {
    settings: {
      '@stet-css': {
        classAttributes: ['class', 'className'],
        classFunctions: ['clsx', 'classList.add'],
        classDeclarations: ['classes'],
        ignoredKeys: ['compoundVariants', 'defaultVariants']
      }
    }
  }
])
```

| Setting | Type | Description |
| --- | --- | --- |
| `classAttributes` | `string[]` | Element attributes containing class strings. |
| `classFunctions` | `string[]` | Function names whose arguments should be checked. |
| `classDeclarations` | `string[]` | Variable/member names whose declarations should be checked. |
| `ignoredKeys` | `string[]` | Object keys ignored during checking. Defaults include variant metadata keys. |

The rules check classes against the manifest: the utilities, tokens, and variants your project defines. ESLint reads it from the project's CSS entry, the CSS file that imports `@stet-css/core`, which is the same source your build uses; in a monorepo, each package uses its own CSS entry. A file is checked against the default preset when its project has no CSS entry, or when the file is not saved to disk yet. To change what the rules accept, edit the CSS entry; there is no ESLint setting for it.

## Related docs

See [`examples/eslint`](https://github.com/0Miles/StetCSS/tree/main/examples/eslint) for a working setup and the [`@stet-css/eslint-config`](https://github.com/0Miles/StetCSS/tree/main/packages/eslint-config#readme) README for the shared config.

## Credits
This plugin is heavily inspired by the awesome [eslint-plugin-tailwindcss](https://github.com/francoismassart/eslint-plugin-tailwindcss). We want to thank for their initial work, which served as the foundation for this project. While significant modifications have been made, the core ideas and concepts from A Plugin have been instrumental in developing this plugin.
