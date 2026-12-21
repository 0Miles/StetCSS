# stet-css-source

The Rust side of `@stet-css/source`: class candidate extraction. Today it holds text extraction (#333), the same as `extractClassCandidates`; HTML extraction arrives with #334. No npm package uses it until #337 switches Node extraction over.

## Boundaries

- Sits at the level of `@stet-css/source`: it may depend only on crates at that level or lower, and depends on no other `stet-css-*` crate today. The unit list it needs from `@stet-css/lexer` lives in `src/units.rs`.
- Pure library: no Node binding (#335) and no file reading.

## Files and the TS they mirror

Each Rust file gives exactly what its TS counterpart gives, so a change to a rule changes both sides in the same PR.

| Rust | TS |
| --- | --- |
| `src/extract.rs` | `packages/source/src/extract-class-candidates.ts`: pre-exclude, block split, quotation split, string peeling, `name=` and trailing trim, `needExclude`, unclosed brackets, the block cache |
| `src/scans.rs` | `packages/source/src/extraction-scans.ts` |
| `src/placeholders.rs` | `packages/source/src/template-placeholders.ts` (`removeTemplatePlaceholders` only) |
| `src/units.rs` | `STET_CSS_VALUE_UNITS` in `packages/lexer/src/units.ts` (`tests/units.rs` fails on drift) |
| `src/js.rs` | the JavaScript semantics the TS code inherits |

## Risks

- **Candidates are CSS output**: the contract is the extraction corpus, `packages/source/tests/extraction-corpus/`. `tests/corpus.rs` replays every input that reaches text extraction and must give `expected.json` exactly; re-record the corpus only for an intended CSS output change, on both sides.
- **JavaScript semantics**: the TS rules are backtracking regexes and `String.replace` calls, and the port reproduces their exact results (`tests/javascript_semantics.rs`):
  - `COMPLETE_STRING`: a quote after `\` opens nothing.
  - Fewer than eight protected strings are restored with `replace(sentinel, string)`, which expands `$&`, `$'`, `` $` `` and `$$` in the string (`'b$&c'` yields `bCOMPLETE-STRING--0--c`). Eight or more are restored by position, without that expansion.
  - `\s` is JavaScript whitespace (`src/js.rs`); only class-list splitting uses ASCII whitespace.
  - Lengths a regex counts are UTF-16 code units (`~/` paths).
  - Indices are UTF-8 bytes. Every delimiter is ASCII or a whole character, so slices fall where the TS UTF-16 slices do. A JS string with a lone surrogate cannot reach this crate unchanged: a binding converts it to UTF-8, where it becomes U+FFFD.
- **Linear time**: long runs without whitespace must stay linear, as in `packages/source/tests/extraction-time.test.ts`. `tests/extraction_time.rs` runs those shapes and the deep-nesting shapes at 20,000 within the TS budget. Two scans need care to stay linear:
  - `next_complete_string`: each kind of quote can fail to close only once, since the lookbehind rejects every later quote of that kind.
  - `remove_require_calls`: it keeps each callee's next position instead of searching again from every match.
- **Block cache**: a block's candidates depend on its text alone. `BlockCache` holds them across calls and clears at 50,000 blocks, as the TS cache does. `extract_class_candidates` uses a cache for one call only.
- **Redundant rules**: some rules cannot change any result, so breaking them in Rust fails no test, as in TS:
  - `KEEP_WXH`: every `WxH` token starts with a digit or `c`, which `KEEP_TOKEN` already keeps.
  - The three-unit minimum of the `~/` path rule: the keep checks already drop shorter tokens.

  Keep them as ported, so a rule change on the TS side maps onto them.

## Validation

`bun run check:rust` (fmt, clippy, tests for the whole workspace); while working, `cargo test -p stet-css-source`. A change to a text extraction rule also runs `packages/source`'s tests, and both sides must keep `expected.json`.
