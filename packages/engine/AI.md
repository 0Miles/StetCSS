# @stet-css/engine

Executes `StetCSSManifest` values: class matching, value, selector, and condition parsing, rule priority and cascade layer insertion, variables, animations, and CSS text. It also holds the **built-in registries** (key aliases, native value namespaces, namespaces, selector aliases, pseudo-classes), which manifests never carry.

## Boundaries

- CSS-first authoring: `@stet-css/compiler` lowers CSS into a manifest; engine's `src/compile-manifest.ts` only builds in-memory matcher indexes from a finished manifest.
- Default tokens, variants, and utilities are preset CSS in `@stet-css/preset`; new utilities climb the utility ladder.

## Risks

- **Runtime surface**: `@stet-css/runtime` extends `StetCSS`, so `src/core.ts` and every root value export ship to browsers. Put lint, language, and compiler-only helpers in the `./inspect` or `./compiler` subpaths.
- **Manifest payload**: keep compiled indexes and caches out of `StetCSSManifest`; serializing one into it needs a browser payload measurement first.
- **Order and globals**: compiled utility order, `compareRulePriority`, layer insertion, and variable and animation token counts (seeded from `emittedGlobals`) decide the output as much as each rule's text; treat a change in any of them as a CSS output change.

## Validation

Once correctness checks pass, run `bun run --filter @stet-css/engine bench` for changes to class matching, rule creation or generation, parsing, priority sorting, layer insertion, manifest loading or compilation, or caches and indexes. Report the bench result, `dist/core.js` raw/gzip/brotli size, memory, cold-start, and runtime CPU tradeoffs, and whether CSS output or cascade order changed; for runtime-covered changes, add the likely `@stet-css/runtime` browser bundle impact.

**Parity corpus** (`tests/helpers/parity/`, run by `tests/engine-parity.test.ts`): the baseline another engine implementation (the Rust engine, #19) must match byte for byte. `corpus.ts` generates cases from the preset default manifest and reads `fixtures/engine-tests.corpus.json`, the manifests and classes the engine tests use. After adding or changing engine tests, run `bun run --filter @stet-css/engine parity:record` and commit the regenerated fixture. An implementation plugs in through `EngineImplementation` (`engine-implementation.ts`); `runParity` (`diff.ts`) compares it with `tsEngine`, per class and per case. `STET_PARITY_CORPUS=<corpus.json>` adds a corpus read from a path, such as a downstream project's, which stays out of the repo.

**rc.88 reference** (`tests/helpers/parity/rc88/`, run by `tests/engine-parity-rc88.test.ts`): the same corpus rendered by `@master/css-engine@2.0.0-rc.88`, the release StetCSS forked from, pinned with its lexer and schema as devDependencies. It renders in a worker and reports a render over its time budget as a timeout, because rc.88 has no nesting or variant branch limit. The TS engine may depart from rc.88 only where `expected-differences.ts` declares it; when a change makes a new departure on purpose, add an entry that matches its shape (not a class list) and names the commit, and the per-entry tests check it fails on its own classes. An entry's `match` sees a class's rules without those its engine writes for no class at all, such as a manifest's static variables. With `STET_PARITY_CORPUS` set, a downstream corpus is compared with rc.88 too.

**Downstream corpus** (`scripts/parity-corpus.mjs` at the repo root, not in engine: it reads the scanner, stylesheet, project and validator packages, which sit above engine): `bun run build`, then `bun run parity:corpus <projectDir> <outDir>` writes a project's corpus to `<outDir>/corpus.json`, outside the repo. It has two cases over the project's static class set: the static build (the manifest, class set and native CSS `createExtractedCSSResult` renders from, with the css-tree native declaration matcher recorded as a list while both the TS engine and rc.88 render every class, and the native keyframes as emitted animations) and the runtime (the `loadProjectManifest` manifest, no matcher). A class rc.88 has not finished within 2 seconds is skipped while recording and listed as `rc88TimedOut`; the parity run reports it as an rc.88 timeout. Then run `STET_PARITY_CORPUS=<absolute path of corpus.json> bun run --filter @stet-css/engine test -- --run tests/engine-parity.test.ts tests/engine-parity-rc88.test.ts -t "over /"` (the filter picks the two tests that name the corpus path, which skips the builtin corpus). No test runs the script; after changing it, run it on `examples/vite` and on a project with a native `@keyframes` and a class over the variant branch limit, and check that both parity tests load the corpora and pass.
