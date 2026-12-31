# @stet-css/cli

StetCSS CLI.

## Installation

```bash
npm install -D @stet-css/cli
```

The package installs one command, `stet-css`: run `npx stet-css` in a project that has it installed, or `npx @stet-css/cli` without installing. There are no alias commands such as `mcss`.

## Commands

### `npx @stet-css/cli [source paths]`

Scan source files, detect StetCSS classes, generate CSS rules, and write the generated CSS file.

```bash
npx @stet-css/cli index.html main.js
```

When no source paths are passed, the CLI reads the project's own source files: files under the current directory with a source extension (`.html`, `.js`, `.ts`, `.tsx`, `.vue`, `.svelte`, `.astro`, `.mdx`, and similar; not `.md`, see [Markdown](https://github.com/0Miles/StetCSS#markdown)), outside dependency (`node_modules`, `vendor`), version control, build output (`build`, `dist`, `out`, `.next`, `.nuxt`, `.output`, `.svelte-kit`, `.astro`, ...) and cache directories at any depth, and excluding `*.d.ts` and `*.test.*` files. A directory below the current directory that holds `.git` (a nested repository, git worktree or submodule) is another project and is not read. Symlinked files and directories are followed. A CSS entry's `@source` adds files, including files in those directories, and `@source not` removes them; a path without glob characters that names a directory covers everything under it. Source path arguments replace the project's own source files; `@source` and `@source not` still apply.

```bash
npx @stet-css/cli
```

Options:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `-o, --output <path>` | `string` | `stet.css` | Generated CSS output path. |
| `-v, --verbose <level>` | `number` | `1` | Logging level: `0` is silent, `1` reports the written file and watched config changes, `2` also lists each file read. With `--no-export` the log goes to stderr, so stdout is only CSS. |
| `-w, --watch` | `boolean` | `false` | Watch files and rebuild continuously. |

### `npx @stet-css/cli lint [source paths]`

Run machine-readable StetCSS diagnostics for agents, MCP servers, editor tools, and native CI checks. JavaScript and VS Code projects should still use ESLint as the main human lint workflow; this command is a native preflight surface that shares the same class policy engine.

```bash
npx @stet-css/cli lint index.html main.js
```

With no source paths, `lint` checks files under the current directory with a source extension or a `.css`, `.scss` or `.less` extension. It skips the same dependency, build output and cache directories as the root command, the nested git checkouts the root command skips (directories below the current directory that hold `.git`), and also every directory whose name starts with `.`, including ones the root command reads such as `.storybook`. Source paths are glob patterns matched against files: they are not filtered by those directories, so `lint "dist/**/*.js"` checks build output, but a glob segment does not match a leading `.`, so reach `.storybook` with a pattern that names it (`".storybook/**/*.tsx"`). A bare directory such as `lint dist` matches no files, lints nothing and exits 0.

Use JSON output for tools:

```bash
cat src/App.tsx | npx @stet-css/cli lint --exit-code never --stdin --stdin-filepath src/App.tsx
```

Options:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `--stdin` | `boolean` | `false` | Read one source buffer from stdin. |
| `--stdin-filepath <path>` | `string` | `stdin.html` | File path used to infer the stdin language. |
| `--fix` | `boolean` | `false` | Apply safe class-list fixes to files. |
| `--fix-dry-run` | `boolean` | `false` | Return fix proposals without writing files. |
| `--fix-directives` | `boolean` | `false` | Allow structural directive fixes when `--fix` writes files. |
| `--format <format>` | `json` or `stylish` | `json` | Print machine-readable diagnostics or human-readable output. |
| `--rules <rules>` | comma list | recommended | Select lint rules, `recommended`, or `all`. |
| `--disallow-unknown-class` | `boolean` | `false` | Report classes the active manifest does not generate (`no-invalid-classes`), the same as the ESLint rule option `disallowUnknownClass`. |
| `--ignore-class <regex>` | `string`, repeatable | none | Never report a class matching this regex as unknown, the same as the ESLint rule option `ignoredClasses`. |
| `--exit-code <mode>` | `diagnostics` or `never` | `diagnostics` | Control whether diagnostics set a non-zero exit code. |
| `--max-warnings <number>` | `number` | none | Exit with a non-zero status when warnings exceed this count. |

`--fix` writes UTF-8 files only. A file in another encoding, such as Latin-1 or UTF-16, is left as it is and named on stderr.

By default `lint` reports a class only when it generates invalid CSS: a class that generates no CSS at all, such as `foo:bar`, a variant written first (`hover:bg:red-100`) or a leftover `x` spacing unit (`px:2x`), passes silently. Add `--disallow-unknown-class` to report each of them as `Unknown StetCSS class`, both when linting and in the report written after `--fix`:

```bash
npx @stet-css/cli lint "src/**/*.vue" --rules all --disallow-unknown-class
```

Classes the project defines in its own CSS are known: classes in native selectors of the CSS entry and the `.css` files it `@import`s, of the `<style>` blocks of `.vue`, `.svelte` and `.astro` files, and of the `.css` files a source imports (`import 'primeicons/primeicons.css'`). So `.card__title` in a component's `<style>`, or `.my-btn` in the entry, is not reported, while a typo such as `flexx` still is. The ESLint rule reads the same classes. An `@compose` argument is still reported, because `@compose` accepts StetCSS classes only. A Less parametric mixin (`.shadow(@depth) { … }`) defines no class, because Less never outputs it.

Other classes that come from a component library or BEM naming are unknown to the manifest too. Exclude them with `--ignore-class`, once per pattern. Each value is a JavaScript regex matched against the whole class name, so `button-.*` excludes `button-tertiary` but not `my-button-tertiary`. A matching class is still reported when it generates invalid CSS, and `--ignore-class` has no effect without `--disallow-unknown-class`:

```bash
npx @stet-css/cli lint --disallow-unknown-class --ignore-class "button-.*" --ignore-class "card__\w+"
```

The JSON report uses `version: 1`. Tooling can rely on the top-level `version`, `cwd`, `manifest`, `files`, and `summary` fields. Diagnostic `data` objects may gain additional fields as StetCSS reports become more precise.

### `npx @stet-css/cli inspect [source paths]`

Inspect scanner state, managed stylesheet entries, generated CSS size, and explicit missing CSS checks. This command is for MCP servers, AI agents, build diagnostics, and support tooling that need machine-readable extraction state, not class policy linting.

```bash
npx @stet-css/cli inspect --classes "btn card" --format json --exit-code never
```

Use `--classes` to ask whether specific class names are present in the generated CSS path. The report explains each checked class as `generated`, `native-css` (an entry's native CSS has a rule for it), `safelist`, `invalid`, `blocklisted`, or `not-detected`.

#### Validate classes

To check whether a few classes work in this project, run `inspect --classes` with `--format stylish`. Classes are judged by the manifest the project's CSS entries compile to, with their `@theme` tokens and `@utilities`, as the build judges them:

```bash
npx stet-css inspect --classes "fg:brand shadow-card hover:bg:red" --format stylish
```

```txt
PRESENT fg:brand (generated)
PRESENT shadow-card (generated)
MISSING hover:bg:red (invalid)
Missing CSS: 1/3
```

The output lists only the checked classes, one line each in the order given, and the command exits 1 when any of them is missing. The project's scanner diagnostics, such as `invalid-scanner-class` for every other invalid class in its sources, are left out and do not count towards `--max-warnings`; add `--scanner-diagnostics` to print the full stylish report instead. Stylesheet entry errors and warnings still go to stderr and still set the exit code, because a broken entry makes the classes be judged by the default manifest.

A class is checked against the classes the scanned sources use: one no source uses yet is `MISSING ... (not-detected)` whether or not it is valid. Write it into a source file first and run the check again, or, from code, validate it with [`isClassValid()` and the project's manifest](../validator#validating-against-a-projects-manifest).

The JSON report includes:

| Field | Description |
| --- | --- |
| `inputs` | Source patterns, resolved files, and explicit classes checked by this run. |
| `scanner` | Global scanner class sets, counts, safelist/blocklist counts, and reset dependencies. |
| `stylesheets` | Managed CSS entries, dependency metadata, warnings, and entry loading errors. |
| `css` | Generated CSS byte size, emitted global counts, and optional CSS text. |
| `missingCSS` | Present and missing results for `--classes`. |
| `files` | Per-file scanner discoveries for latent, valid, and invalid classes. |
| `diagnostics` | Machine-readable `scanner`, `stylesheet`, and `missing-css` diagnostics. |
| `summary` | File, stylesheet, diagnostic, error, warning, missing CSS, and invalid class totals. |

The JSON report uses `version: 1`. Tooling can rely on the top-level `version`, `cwd`, `inputs`, `scanner`, `stylesheets`, `css`, `missingCSS`, `files`, `diagnostics`, and `summary` fields. Nested diagnostic `data` and stylesheet details may evolve unless documented for a specific diagnostic code.

Options:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `--classes <classes>` | whitespace list | none | Class names to verify against scanner state and generated CSS. |
| `--include-css` | `boolean` | `false` | Include generated CSS text in the JSON report. |
| `--format <format>` | `json` or `stylish` | `json` | Print machine-readable diagnostics or human-readable output. |
| `--exit-code <mode>` | `diagnostics` or `never` | `diagnostics` | Control whether diagnostics set a non-zero exit code. |
| `--max-warnings <number>` | `number` | none | Exit with a non-zero status when warnings exceed this count. |
| `--scanner-diagnostics` | `boolean` | `false` | With `--classes` and `--format stylish`, print the full report with scanner diagnostics instead of only the checked classes. The JSON report always includes them. |

## Related docs

- [Scanner package](../scanner)
