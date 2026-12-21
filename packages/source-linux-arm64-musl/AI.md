# @stet-css/source-linux-arm64-musl

Ships the linux-arm64-musl napi addon of `@stet-css/source`'s Rust extraction (#336), and nothing else. The addon, `stet-css-source.node`, is not in the repo: the CI build of `.github/workflows/source-binding.yml` makes it on a linux-arm64-musl runner, and the release's `pack` job places it here before packing.

## Boundaries

- No code. The addon comes from `crates/stet-css-source-binding` (its `AI.md`); the loader is `packages/source/src/binding.ts`.
- `os`, `cpu` and `libc` decide which machines npm installs it on, and `nativePackageName` in the loader must name this package for those machines. `scripts/source-binding-platforms.mjs` lists every platform; `scripts/source-binding-platforms.test.mjs` and `packages/source/tests/binding-packages.test.ts` fail when this package.json drifts from it.

## Validation

`bun run check:release`, `bun run check:packages` and the CI job `source-binding` (`native (linux-arm64-musl)` builds and smoke-tests the addon).
