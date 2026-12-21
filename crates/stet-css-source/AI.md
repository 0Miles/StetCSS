# stet-css-source

The Rust side of `@stet-css/source`: class candidate extraction. It holds text extraction (#333), the same as `extractClassCandidates`, and HTML extraction (#334), the same as `scanHTMLClasses`. No npm package uses it until #337 switches Node extraction over.

## Boundaries

- Sits at the level of `@stet-css/source`: it may depend only on crates at that level or lower, and depends on no other `stet-css-*` crate today. What it needs from `@stet-css/lexer` lives here as private copies: the unit list (`src/units.rs`) and the HTML attribute decoder with its named references (`src/character_reference.rs`, `src/named_references.rs`). Move them into a `stet-css-lexer` crate when a second crate needs them.
- Pure library: no file reading. The Node binding is `crates/stet-css-source-binding` (#335).
- No JavaScript parser: HTML script text goes back to the caller (below).

## Files and the TS they mirror

Each Rust file gives exactly what its TS counterpart gives, so a change to a rule changes both sides in the same PR.

| Rust | TS |
| --- | --- |
| `src/extract.rs` | `packages/source/src/extract-class-candidates.ts`: pre-exclude, block split, quotation split, string peeling, `name=` and trailing trim, `needExclude`, unclosed brackets, the block cache |
| `src/scans.rs` | `packages/source/src/extraction-scans.ts` |
| `src/placeholders.rs` | `packages/source/src/template-placeholders.ts` (`removeTemplatePlaceholders` only) |
| `src/units.rs` | `STET_CSS_VALUE_UNITS` in `packages/lexer/src/units.ts` (`tests/units.rs` fails on drift) |
| `src/js.rs` | the JavaScript semantics the TS code inherits |
| `src/html/mod.rs` | `scanHTMLClasses` in `packages/source/src/adapters/html.ts`, and htmlparser2 12.0.0's `Parser` (`src/Parser.ts` in its package) |
| `src/html/tokenizer.rs` | htmlparser2 12.0.0's `Tokenizer` (`src/Tokenizer.ts`) |
| `src/character_reference.rs` | `decodeStetCSSHTMLAttributeValue` in `packages/lexer/src/character-reference.ts` (the value only, not the source ranges) |
| `src/named_references.rs` | `HTML_NAMED_REFERENCES` and `HTML_LEGACY_REFERENCE_NAMES` in `packages/lexer/src/html-named-references.ts` (`tests/named_references.rs` fails on drift) |

## HTML extraction and script text

`scan_html_classes` returns the candidates of every class attribute (`classes`, in order, without repeats) and the text of each `<script>` element (`scripts`), each with `at`: how many of `classes` come before it. The caller extracts each script's text with OXC and merges it in at `at`; `extractHTMLClasses` in `packages/source/src/adapters/html.ts` does exactly that over the TS scan, so the Node binding (#335) returns this scan and the TS side keeps the merge. A class candidate that repeats an earlier script's candidate keeps the script's place, as one set over the whole file does.

`scan_html_classes_with_cache` takes the text extraction `BlockCache` from the caller; keep one per process, as the TS extractor keeps one module-wide. `scan_html_classes_into` also takes the `ClassCandidates` to fill, whose candidates stay shared with the cache, so the binding encodes them without copying each one first.

## Risks

- **Candidates are CSS output**: the contract is the extraction corpus, `packages/source/tests/extraction-corpus/`. `tests/corpus.rs` replays every input that reaches text or HTML extraction and must give `expected.json` exactly. For HTML inputs it merges in the script candidates `html-scripts.json` records from OXC, and checks the scripts it scans against the ones recorded there. Re-record the corpus only for an intended CSS output change, on both sides.
- **htmlparser2 semantics**: the HTML port reproduces htmlparser2 12.0.0 in HTML mode with `decodeEntities: false`, state for state, including its quirks: a second open `<form>` loses its attributes, `</p>` with no open `p` opens one, `image` outside SVG is the void `img`, and an end tag or self-closing tag cut off by the end of the file hands its last character to the text (the tokenizer slices from its unset section start, -1). `packages/source/tests/html-scan/cases.json` holds one case per rule; `tests/html_scan.rs` and `packages/source/tests/html-scan.test.ts` run it on both sides, so an htmlparser2 upgrade that changes a case shows up in TS first. Comments, CDATA outside foreign content and declarations carry no text, so the port leaves out their callbacks; the doctype and bogus comment paths stay apart only to match the TS states.
- **JavaScript semantics**: the TS rules are backtracking regexes and `String.replace` calls, and the port reproduces their exact results (`tests/javascript_semantics.rs`):
  - `COMPLETE_STRING`: a quote after `\` opens nothing.
  - Fewer than eight protected strings are restored with `replace(sentinel, string)`, which expands `$&`, `$'`, `` $` `` and `$$` in the string (`'b$&c'` yields `bCOMPLETE-STRING--0--c`). Eight or more are restored by position, without that expansion.
  - `\s` is JavaScript whitespace (`src/js.rs`); only class-list splitting uses ASCII whitespace.
  - Lengths a regex counts are UTF-16 code units (`~/` paths).
  - Tag and attribute names lowercase with Unicode rules, as `toLowerCase` does.
  - Indices are UTF-8 bytes. Every delimiter is ASCII or a whole character, so slices fall where the TS UTF-16 slices do. A JS string with a lone surrogate cannot reach this crate unchanged: a binding converts it to UTF-8, where it becomes U+FFFD. The cut-off tag quirk above slices one UTF-16 unit, so after an astral character it gives U+FFFD where TS gives a lone surrogate.
- **Linear time**: long runs without whitespace must stay linear, as in `packages/source/tests/extraction-time.test.ts`. `tests/extraction_time.rs` runs those shapes and the deep-nesting shapes at 20,000 within the TS budget. Two scans need care to stay linear:
  - `next_complete_string`: each kind of quote can fail to close only once, since the lookbehind rejects every later quote of that kind.
  - `remove_require_calls`: it keeps each callee's next position instead of searching again from every match.

  The HTML tokenizer is linear. Its parser searches the open element stack as htmlparser2 does, so stray end tags under deep nesting cost depth times tags on both sides.
- **Block cache**: a block's candidates depend on its text alone. `BlockCache` holds them across calls and clears at 50,000 blocks, as the TS cache does. `extract_class_candidates` and `scan_html_classes` use a cache for one call only.
- **Speed without a rule change** (#335): a cached candidate is an `Rc<str>` that `ClassCandidates` shares instead of copying; the sets and the cache hash with `FastHasher` (`src/hash.rs`), since their keys come from the project's own files and need no flooding resistance; text with no quote skips the complete-string passes of the quotation split and the trim; `may_pre_exclude` checks every trigger in one pass; and short literal searches use `has` instead of `str::contains`, whose searcher costs more to set up than the short blocks it searches. Each is a shortcut to the result the general path gives: keep it one when a rule changes.
- **Redundant rules**: some rules cannot change any result, so breaking them in Rust fails no test, as in TS:
  - `KEEP_WXH`: every `WxH` token starts with a digit or `c`, which `KEEP_TOKEN` already keeps.
  - The three-unit minimum of the `~/` path rule: the keep checks already drop shorter tokens.
  - The doctype path of the HTML tokenizer: a bogus comment ends at the same `>`.
  - The script flush at the end of an HTML file: the parser closes every open `<script>` first.

  Keep them as ported, so a rule change on the TS side maps onto them.

## Validation

`bun run check:rust` (fmt, clippy, tests for the whole workspace); while working, `cargo test -p stet-css-source`. A change to a text or HTML extraction rule also runs `packages/source`'s tests, and both sides must keep `expected.json` and `html-scan/cases.json`.
