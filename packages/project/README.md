# @stet-css/project

Utilities for loading and serializing StetCSS manifest CSS resources.

## Installation

```bash
npm install @stet-css/project
```

`@stet-css/project` is the shared project manifest boundary for CLI commands, ESLint, language tooling, and build integrations such as Vite, Next.js, Webpack, and Nuxt.

It discovers project CSS entries and StetCSS workspace roots, then delegates CSS parsing, import graph resolution, and manifest compilation to `@stet-css/compiler`. JavaScript and TypeScript config files are intentionally unsupported.

Project entry discovery only treats CSS files with a top-level `@import '@stet-css/core'` as entries. Imported `@settings`, `@theme`, and `@custom-variant` directives participate in the entry graph, but they are not independent project entries.

## Load project manifest

Use `loadProjectManifest()` when a tool should load the canonical project-level manifest for a directory.

```ts
import { loadProjectManifest, loadProjectManifestJSON } from '@stet-css/project/manifest'

const result = await loadProjectManifest('/project')
const jsonResult = await loadProjectManifestJSON('/project')
```

`loadProjectManifest()` discovers project CSS entries unless explicit `entries` are passed. It returns the compiled manifest and dependency list. `loadProjectManifestJSON()` returns JSON source for virtual JSON modules and loader output.

```ts
import { loadProjectManifestSync, loadProjectManifestJSONSync } from '@stet-css/project/manifest-sync'

const result = loadProjectManifestSync('/project')
const jsonResult = loadProjectManifestJSONSync('/project')
```

Pass `cache: true` when a long-running process loads the manifest repeatedly, such as a bundler loader per CSS module or a linter per file. The call then returns the result it last compiled for the same directory, entries and base manifest while every entry and every file it imports keeps its modification time, change time and size; any change compiles again and returns a new object. A cached result is shared, so read it without changing it.

```ts
const result = await loadProjectManifest('/project', { cache: true })
```

## Load explicit CSS resources

Use `loadManifest()` when the CSS resource path is already known and should be compiled directly.

```ts
import { loadManifest, loadManifestJSON } from '@stet-css/project/manifest'

const result = await loadManifest('/project/src/index.css')
const jsonResult = await loadManifestJSON('/project/src/index.css')
```

`loadManifest()` and `loadManifestJSON()` only accept CSS resources. They do not search the workspace and do not load JavaScript or TypeScript config files.

```ts
import { loadManifestSync, loadManifestJSONSync } from '@stet-css/project/manifest-sync'

const result = loadManifestSync('/project/src/index.css')
const jsonResult = loadManifestJSONSync('/project/src/index.css')
```

## Discover entries and workspaces

Use `@stet-css/project/entries` when tooling needs the same project entry and workspace discovery rules without loading a manifest.

```ts
import {
  findCSSManifestEntryFiles,
  findStetCSSWorkspaceDirectories,
  hasStetCSSManifestEntrypoint,
} from '@stet-css/project/entries'
```

`findCSSManifestEntryFiles(projectDir, { extensions })` searches CSS files for entry markers; pass `extensions: STYLE_ENTRY_EXTENSIONS` to include `.scss` and `.sass` stylesheet entries. `findStetCSSWorkspaceDirectories(rootDir)` creates workspace roots from discovered CSS entries and `package.json` files that declare StetCSS package dependencies. Entry discovery does not walk into a nested git checkout (see [Nested git checkouts](#nested-git-checkouts)); the workspace walk still finds a StetCSS `package.json` there, so such a package stays a workspace of its own, whose manifest loads with it as the root.

## Discover project source files

Use `@stet-css/project/sources` for the project's own source files, the base of the static class set.

```ts
import {
  findProjectSourceFiles,
  isProjectSourceFile,
} from '@stet-css/project/sources'
```

`findProjectSourceFiles(projectDir)` lists files with a source extension (`PROJECT_SOURCE_EXTENSIONS`; `.mdx` is one, `.md` is not, see [Markdown](https://github.com/0Miles/StetCSS#markdown)) outside the ignored directories (`PROJECT_IGNORED_DIRECTORIES`: dependencies such as `node_modules` and `vendor`, version control, build output and tool caches, matched by name at any depth), skipping `*.d.ts` and `*.test.*` files. Symlinked files and directories are followed, except a link back to a directory it is already inside. `isProjectSourceFile(file, projectDir)` answers the same rule for one path, and `isProjectWalkedDirectory(directory, projectDir)` answers whether the walk from `projectDir` reaches a directory. Entry and workspace discovery skip the same directories. `.gitignore` is not read.

### Nested git checkouts

A directory below the project root that holds `.git`, a directory in a nested repository or a file in a git worktree or submodule, is another project: source and entry discovery do not walk into it. Its CSS files are never entries of the outer project, so a worktree under `.claude/worktrees/` whose dependencies are not installed yet cannot break the main checkout's manifest, and its files add no classes. The project root's own `.git` changes nothing.

Git submodules are skipped by the same rule. To read classes from one, add it back with `@source` in a CSS entry, naming its source directory or a glob rather than the submodule root, so its `.git` is not read (paths are relative to the stylesheet):

```css
@import '@stet-css/core';
@source '../libs/ui-kit/src';
```

`@source` adds class sources only; a submodule's own CSS entries stay out of the outer project's manifest. A submodule with a `package.json` that depends on a StetCSS package is still found by `findStetCSSWorkspaceDirectories`, so ESLint and the language server check its files against its own manifest.

## Manifest modules

The module utilities define the manifest import contract used by official integrations. They live in `@stet-css/integration`; `@stet-css/project` owns loading and discovery.

| API | Purpose |
| --- | --- |
| `VIRTUAL_MANIFEST_ID` | Default manifest JS facade module id, `virtual:stet-css-manifest`. |
| `VIRTUAL_EMITTED_GLOBALS_ID` | Default emittedGlobals module id, `virtual:stet-css-emitted-globals`. |
| `STET_CSS_MANIFEST_QUERY` | Query suffix, `?stet-css-manifest`, used to compile one explicit CSS resource. |
| `toManifestJSON(manifest)` | Serializes a manifest object into normalized JSON source. |
| `toEmittedGlobalsModule(emittedGlobals)` | Serializes emittedGlobals variable and animation counts into an ESM default export. |
| `toVirtualDefaultManifestModulePath(context)` | Creates the virtual path for the default manifest module. |
| `toVirtualCSSManifestModulePath(context, file)` | Creates a virtual path for one explicit queried CSS resource. |

Use `virtual:stet-css-manifest` and `virtual:stet-css-emitted-globals` when application code should receive an integration's canonical project-level runtime inputs. Use `./index.css?stet-css-manifest` only when the code intentionally compiles one explicit CSS resource through the active integration.
