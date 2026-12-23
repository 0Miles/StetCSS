# @stet-css/source

Source class extraction helpers for StetCSS tooling.

## Installation

```bash
npm install @stet-css/source
```

## Responsibility

`@stet-css/source` extracts unvalidated StetCSS class candidates from source text and provides source-format-aware adapters for HTML and JavaScript/TypeScript syntax.

It does not validate classes, generate CSS, maintain scanner state, observe file changes, or resolve manifests. Scanner state belongs to `@stet-css/scanner`; file-change invalidation belongs to CLI/build/framework integrations; manifest resolution belongs to `@stet-css/project`.

## API

```ts
import {
  extractClassCandidates,
  extractHTMLClasses,
  extractOxcClasses,
  htmlAdapter,
  oxcAdapter,
} from '@stet-css/source'
```

### `extractClassCandidates()`

Extract raw class-like candidates from source content.

```ts
import { extractClassCandidates } from '@stet-css/source'

const candidates = extractClassCandidates(`
  element.classList.add('transition:transform|.3s', dynamicClass)
`)
```

Candidates are intentionally unvalidated. Pass them through `@stet-css/validator` or the scanner before generating CSS.

### Adapters

Use `./adapters` when a caller needs source adapter contracts without the full root API.

```ts
import { htmlAdapter, oxcAdapter } from '@stet-css/source/adapters'
```

| Adapter | Purpose |
| --- | --- |
| `htmlAdapter` | Extracts class candidates from HTML-like sources. |
| `oxcAdapter` | Extracts class candidates from JavaScript and TypeScript sources through OXC parsing. |

### Rust extraction

Text and HTML extraction run in Rust. Your package manager installs the addon for your platform as an optional dependency (`@stet-css/source-<platform>`, for macOS, Linux with glibc or musl, and Windows, on x64 and arm64). Anywhere else, or when optional dependencies are turned off, extraction uses the Wasm module in this package and gives the same candidates, a little slower.

Set `STET_CSS_SOURCE_BINDING` to `native` or `wasm` to allow only one of them.
