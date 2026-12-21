# stet-css-source

The Rust side of `@stet-css/source`: class candidate extraction from text and HTML. Empty until #333 ports text extraction; it exists so the Cargo workspace and its checks have a member (#332).

## Boundaries

- Sits at the level of `@stet-css/source`: it may depend only on crates at that level or lower, and depends on no other `stet-css-*` crate today.
- No npm package uses it until #337 switches Node extraction over; the extraction corpus in `packages/source` stays the contract.

## Validation

`bun run check:rust` (fmt, clippy, tests for the whole workspace); while working, `cargo test -p stet-css-source`.
