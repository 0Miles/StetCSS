# @stet-css/cli

The command-line entry. The root command scans sources and writes extracted CSS, restarting under `--watch` when a manifest dependency changes; the `lint` and `inspect` subcommands front `@stet-css/lint` and `@stet-css/diagnostics`.

## Boundaries

- Which files and classes the root command reads, and CSS composition (`createExtractedCSS`, `resolveStylesheetSourceFiles`) → `@stet-css/stylesheet`; the root command does not glob or scan sources itself, and passes source path arguments as `sources`. Manifest entries → `@stet-css/project`.
- Lint rules → `@stet-css/lint`; inspection reports → `@stet-css/diagnostics`.

## Risks

- **Command surface**: one installed command, `stet-css` (`bin` object; `CLI_COMMAND` in `src/constants.ts` names it in help and errors), the root command, `lint` and `inspect`. `extract`, `render` and `scan` are removed and exit with an error. Add commands or aliases only when the task asks.
- **`--no-export`** prints CSS to stdout and writes no file, even with an output path set.
- **Default output** `stet.css` (`src/constants.ts`) is user-facing; change it only on request.
- **Watch**: a `resetDependencies` change closes every watcher, resets the scanner, rewrites output, and restarts watching. Source files are watched as the list `resolveStylesheetSourceFiles` returned at start; a new file is picked up after the next restart.
- **Stylesheet errors**: an entry its author must fix (a `CSSDirectiveError`, a missing import, an unreadable file) becomes `StylesheetEntryError` and is reported as its one-line message: exit 1 on a run, a logged error under `--watch`, printed only once the entry is watched again so saving the fix restarts. Any other error keeps its stack.
- **Globs**: source path arguments are normalised to `/` so Windows paths match.
- **Lint default set**: `lint` with no pattern skips `PROJECT_IGNORED_DIRECTORIES` from `@stet-css/project/sources`, the list the build walk skips, and nested git checkouts through `isProjectWalkedDirectory` (#276), whose entries the project manifest leaves out; keep both imported, not copied. Explicit patterns get no ignore list, but every pattern runs through fast-glob with `dot: false`: `**/*.vue` misses `.vitepress/theme/Layout.vue`, which only a pattern naming the dot directory reaches.

## Validation

Tests spawn the CLI from source: extend `tests/extract/` for scan, export and watch behaviour, and `tests/core.test.ts` for root options, `lint` and `inspect`.
