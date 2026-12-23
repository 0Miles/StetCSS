# stet-css-source-binding

The Node binding of `stet-css-source` (#335): one crate built two ways, a napi addon for the platforms #336 publishes and a Wasm module as the fallback. `packages/source/src/binding.ts` loads it for all of `@stet-css/source`'s text and HTML extraction (#337).

## Boundaries

- Encoding and loading only. Extraction rules live in `stet-css-source`; a rule change never touches this crate.
- napi (`napi4`, no default features) is a dependency for non-Wasm targets only. The Wasm build exports plain functions without wasm-bindgen, so the module needs no JS glue.
- Platforms: `scripts/source-binding-platforms.mjs` lists them, each with its package (`packages/source-<platform>`) and the runner that builds it. `.github/workflows/source-binding.yml` builds and smoke-tests each on its own runner (`scripts/smoke-source-binding.mjs`: the corpus text inputs and the HTML scan cases), musl in Alpine; `.cargo/config.toml` turns off the static C runtime for musl, which a cdylib cannot use. glibc builds run on Ubuntu 22.04, so the addon needs glibc 2.35 at most; the job logs the exact floor.

## Files

| File | What it holds |
| --- | --- |
| `src/lib.rs` | The two calls, and the thread's `Extractor`, kept across calls so files share the blocks they repeat. |
| `src/encode.rs` | The strings both builds return; `decodeHTMLClassScan` in `binding.ts` reads them. |
| `src/napi.rs` | `extractClassCandidates` and `scanHtmlClasses` for Node. |
| `src/wasm.rs` | `alloc`, `dealloc`, `output_ptr` and the two calls, over linear memory. |

## Risks

- **One call per file**: content in, one string out, the shape #331 measured fastest. A JS string per candidate costs more than the extraction, so keep results joined.
- **Encoding**: candidates hold no ASCII whitespace, so `\n` joins them. Script text can hold anything, so `scanHtmlClasses` writes each script's UTF-16 length before its text; a change to the format changes `encode.rs`, `decodeHTMLClassScan` and their tests together.
- **Wasm memory**: the result stays in `OUTPUT` until the next call, and memory can grow during a call, so the loader reads `memory.buffer` again after it. `alloc` takes three bytes per UTF-16 unit, the most UTF-8 needs.
- **Wasm SIMD**: `.cargo/config.toml` turns on `simd128` for the Wasm build, which every supported Node runs; without it the byte scans run one byte at a time.
- **Lone surrogates**: Node's napi string conversion and `TextEncoder` both turn one into U+FFFD before Rust sees it.

## Validation

`bun run check:rust` runs clippy for both targets and `encode.rs`'s tests. `packages/source`'s tests run the extraction corpus and `html-scan/cases.json` through the native and the Wasm path (`tests/binding.test.ts`) and the loader's fallback and error cases (`tests/binding-loader.test.ts`), against the build turbo makes first (`bun run build:source-binding`, always the release profile). Speed: the machine is noisy, so compare builds in the same round, by minimums or retired instructions (`/usr/bin/time -l`).
