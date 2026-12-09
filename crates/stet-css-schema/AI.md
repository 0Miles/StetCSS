# stet-css-schema

The Rust side of `@stet-css/schema`: the manifest contracts the Rust engine reads. Empty until #307 adds the types; it exists so the Cargo workspace and its checks have a member (#305).

## Boundaries

- Depends on no other `stet-css-*` crate; `stet-css-lexer` and `stet-css-engine` depend on it.

## Validation

`bun run check:rust` (fmt, clippy, tests for the whole workspace); while working, `cargo test -p stet-css-schema`.
