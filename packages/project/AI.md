# @stet-css/project

Resolves a project's manifest: discovers **entry** CSS files, finds workspace roots and packages, and loads manifests by delegating to `@stet-css/compiler`, reporting dependency paths for watch and HMR.

## Boundaries

- Entry discovery belongs here alone: scanner, ESLint, the language server, and individual integrations rely on this package instead of discovering entries themselves.
- Which files are the project's own sources (`./sources`: source extensions and ignored directories) belongs here too; entry discovery skips the same directories. `@stet-css/stylesheet` builds the static class set on top of it.
- CSS import graphs and directive parsing: `@stet-css/compiler`.
- Which classes the project defines in its own CSS (`./defined-classes`, #293): the CLI's and the ESLint plugin's unknown-class check both read them here; the scanners they use (class selectors, style blocks, script `.css` imports) are `@stet-css/lexer/defined-classes`.
- Virtual module ids and `?stet-css-manifest` request helpers: `@stet-css/integration`.

## Risks

- **Source extensions** (`PROJECT_SOURCE_EXTENSIONS`) decide which files feed static CSS; adding or removing one changes CSS output. `.md` is out (#295): its prose turned into rules, and the CSS followed whichever documents a checkout held. `.mdx` stays; `@stet-css/astro` adds Astro's Markdown pages through the Vite plugin host's `include`, and other projects use `@source`.
- **Ignored directories** (`PROJECT_IGNORED_DIRECTORIES`) decide both which CSS files can be entries and which files feed static CSS; adding or removing one changes CSS output.
- **Nested git checkouts** (#276): below the root, a directory holding `.git` (file or directory) is another project; source and entry discovery stop there (`src/checkout.ts`), while the workspace walk still finds its StetCSS `package.json` so it stays its own workspace for ESLint and the language server, and `isProjectWalkedDirectory` answers the same rule per path for `isProjectSourceFile` and the stylesheet's extra project directories. The root's own `.git` changes nothing.
- **Entry markers**: discovery checks only a top-level `@import "@stet-css/core"`; imported files and package CSS files are never independent entries.
- **Dependencies** come from compiler results, never from hardcoded package CSS filenames. `onDependency` names each stylesheet the compile reaches before it reads it, also when the load fails, and again on a cache hit; the language server watches through it.
- **CSS only**: manifests load from `.css` files; JavaScript/TypeScript manifest loading is intentionally unsupported.
- **Entry extensions**: discovery reads `.css` by default (`CSS_MANIFEST_ENTRY_EXTENSIONS`), which manifest loading needs. Static CSS builds pass `extensions: STYLE_ENTRY_EXTENSIONS` to also find `.scss` and `.sass` entries; markers there still need their semicolon.
- **Caches** (#202): entry discovery still lists every directory on each call but rereads a CSS file only when its stamp (mtime, ctime, size) changed; `loadProjectManifest({ cache: true })` reuses a compiled manifest while every entry and imported file keeps its stamp (`src/manifest-cache.ts`). Both use `createFileStampCache` from `@stet-css/compiler`. A cached result is shared between callers, so nothing may mutate it.
- **Load results**: `loadManifest()` and `loadProjectManifest()` return the compile result (`manifest` plus `dependencies`); read `.manifest` when that is all a call site needs.
- **Defined classes** (`collectProjectDefinedClassesSync`): classes in native selectors of the entries and the `.css` they `@import`, of `.vue`/`.svelte`/`.astro` `<style>` blocks, and of the `.css` sources import, following `@import` from each. A class read here is never reported unknown, so reading too widely hides typos; keep to what the ruling on #293 lists (no new syntax or config). Each file's result is kept by stamp in a `createFileStampCache`; the source walk (`findProjectSourceFilesSync`) runs on every call.
- **Manifest loading** feeds the CLI, ESLint, language server, VS Code, diagnostics, and the Vite, Webpack, Next, and Nuxt integrations, so a behaviour change here crosses packages.
