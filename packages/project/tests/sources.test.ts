import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, expect, test } from 'vitest'
import { findCSSManifestEntryFiles, findCSSManifestEntryFilesSync, findStetCSSWorkspaceDirectories, findStetCSSWorkspaceDirectoriesSync } from '../src/entries'
import { loadProjectManifest } from '../src/manifest'
import { loadProjectManifestSync } from '../src/manifest-sync'
import { findProjectSourceFiles, findProjectSourceFilesSync, isProjectSourceFile, isProjectWalkedDirectory } from '../src/sources'

const roots: string[] = []

function createProject(files: string[]) {
  const root = mkdtempSync(join(tmpdir(), 'stet-css-project-sources-'))
  roots.push(root)
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), file.endsWith('.css') ? '@import "@stet-css/core";' : '<div class="block"></div>')
  }
  return root
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true })
  }
})

const sourceFiles = [
  'index.html',
  'src/pages/index.astro',
  'src/components/Card.svelte',
  'src/components/Panel.vue',
  'src/app.tsx',
  'docs/guide.mdx',
  'public/pages/about.html',
  '.vitepress/theme/Layout.vue'
]

const nonSourceFiles = [
  'node_modules/ui-kit/index.js',
  'packages/app/node_modules/ui-kit/index.js',
  'dist/index.html',
  'build/index.html',
  'out/index.html',
  'vendor/laravel/framework/welcome.php',
  '.git/hooks/post-merge.js',
  '.next/server/page.js',
  '.nuxt/app.js',
  '.output/public/index.html',
  '.svelte-kit/generated/root.js',
  '.astro/content.d.ts',
  '.vitepress/cache/deps/vue.js',
  'src/app.test.tsx',
  'src/env.d.ts',
  'README.md',
  'docs/notes.md',
  'src/pages/post.md',
  'src/styles.css',
  'src/data.json'
]

/**
 * Guards which files count as the user's own sources, the base of the static class set.
 * Breaks when a build output, dependency or cache directory is scanned (stale or foreign
 * classes reach the CSS) or when a real template is skipped (its classes lose their rules).
 * `.md` is prose, not a template (#295): `fg:red` written in a design note must not add a rule,
 * and whether it does must not depend on which documents a checkout holds; `.mdx` stays a source.
 * Lists and the single-path check are asserted on the same tree so a watcher and a full
 * build cannot disagree about one file.
 * Reverse check: dropping the `.d.ts` file rule in `src/sources.ts`, or adding `.md` back to
 * `PROJECT_SOURCE_EXTENSIONS`, turns only this test red.
 */
test('lists project source files outside dependency, build output and cache directories', async () => {
  const root = createProject([...sourceFiles, ...nonSourceFiles])

  await expect(findProjectSourceFiles(root)).resolves.toStrictEqual(
    sourceFiles.map((file) => join(root, file)).sort()
  )
  expect(findProjectSourceFilesSync(root)).toStrictEqual(sourceFiles.map((file) => join(root, file)).sort())
  for (const file of sourceFiles) {
    expect(isProjectSourceFile(join(root, file), root), file).toBe(true)
  }
  for (const file of nonSourceFiles) {
    expect(isProjectSourceFile(join(root, file), root), file).toBe(false)
  }
  expect(isProjectSourceFile(join(dirname(root), 'outside.html'), root)).toBe(false)
})

/**
 * Guards that symlinked source files and directories are read like regular ones, as the
 * CLI's glob read them before: a component shared into the project through a symlink must
 * keep its classes, and the single-path check must agree with the listing. A symlink back to
 * an ancestor must not make the walk loop.
 * Reverse check: treating every symlink as neither file nor directory turns only this test red.
 */
test('follows symlinked source files and directories without looping', async () => {
  const root = createProject(['src/app.tsx'])
  const outside = createProject(['Shared.vue', 'kit/Inner.vue'])
  symlinkSync(join(outside, 'Shared.vue'), join(root, 'src/Shared.vue'))
  symlinkSync(join(outside, 'kit'), join(root, 'src/kit'), 'dir')
  symlinkSync(root, join(root, 'src/loop'), 'dir')

  const files = await findProjectSourceFiles(root)

  expect(files).toStrictEqual([
    join(root, 'src/Shared.vue'),
    join(root, 'src/app.tsx'),
    join(root, 'src/kit/Inner.vue')
  ])
  expect(findProjectSourceFilesSync(root)).toStrictEqual(files)
  expect(isProjectSourceFile(join(root, 'src/Shared.vue'), root)).toBe(true)
  expect(isProjectSourceFile(join(root, 'src/kit/Inner.vue'), root)).toBe(true)
})

/**
 * Guards that entry discovery skips the same directories as source discovery, so a CSS file
 * copied into a build output is never registered as a second entry.
 * Reverse check: making entry discovery skip only `node_modules` turns only this test red.
 */
test('finds CSS entries outside the same ignored directories', async () => {
  const root = createProject([
    'src/index.css',
    'build/assets/index.css',
    '.output/public/index.css',
    '.astro/index.css',
    'public/index.css'
  ])

  await expect(findCSSManifestEntryFiles(root)).resolves.toStrictEqual([
    join(root, 'public/index.css'),
    join(root, 'src/index.css')
  ])
})

/** Writes `files` (path to content) under `root`. */
function writeFiles(root: string, files: Record<string, string>) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), content)
  }
}

/**
 * The checkout layout of #276: the project root is a git repository, `.claude/worktrees/feature-x`
 * is a git worktree (its `.git` is a file) and `vendor-repo` a nested repository (its `.git` is a
 * directory). Both hold an entry whose import does not resolve, as a worktree whose dependencies
 * are not installed yet does; `packages/ui` is an ordinary subdirectory.
 */
function createProjectWithNestedCheckouts() {
  const root = createProject([])
  const brokenEntry = "@import '@stet-css/core';\n@import './node_modules/some-ui/theme.css';"
  const packageJSON = JSON.stringify({ dependencies: { '@stet-css/core': '^0.3.0' } })
  writeFiles(root, {
    '.git/HEAD': 'ref: refs/heads/main\n',
    'package.json': packageJSON,
    'src/style.css': "@import '@stet-css/core';",
    'src/App.vue': '<template><div class="block"></div></template>',
    'packages/ui/index.css': "@import '@stet-css/core';",
    'packages/ui/Card.vue': '<template><div class="flex"></div></template>',
    'packages/ui/package.json': packageJSON,
    '.claude/worktrees/feature-x/.git': 'gitdir: /repo/.git/worktrees/feature-x\n',
    '.claude/worktrees/feature-x/src/style.css': brokenEntry,
    '.claude/worktrees/feature-x/src/App.vue': '<template><div class="hidden"></div></template>',
    '.claude/worktrees/feature-x/package.json': packageJSON,
    'vendor-repo/.git/HEAD': 'ref: refs/heads/main\n',
    'vendor-repo/theme.css': brokenEntry,
    'vendor-repo/lib/page.html': '<div class="grid"></div>',
    'vendor-repo/package.json': packageJSON
  })
  return root
}

/**
 * Guards #276: a git worktree or nested repository inside the project is another project, so
 * its CSS is never an entry. Before, a worktree without `node_modules` made every manifest load
 * of the main checkout (Vite build and dev, `stet-css lint`) fail on the worktree's unresolved
 * import. Ordinary subdirectories and the root's own `.git` keep working.
 * Reverse check: making entry discovery descend into nested checkouts turns only this test red.
 */
test('treats nested git checkouts as project boundaries in entry discovery', async () => {
  const root = createProjectWithNestedCheckouts()
  const entries = [join(root, 'packages/ui/index.css'), join(root, 'src/style.css')]

  await expect(findCSSManifestEntryFiles(root)).resolves.toStrictEqual(entries)
  expect(findCSSManifestEntryFilesSync(root)).toStrictEqual(entries)
  await expect(loadProjectManifest(root)).resolves.toMatchObject({ entries })
  expect(loadProjectManifestSync(root)).toMatchObject({ entries })
})

/**
 * Guards that a StetCSS package in a nested git checkout (a submodule or nested repository)
 * stays a workspace of its own: ESLint and the language server load its manifest with it as the
 * root, so its files are checked against its own theme rather than the root's, which leaves its
 * entries out. Both the async and the sync walk must agree.
 * Reverse check: stopping either workspace walk at nested checkouts turns only this test red.
 */
test('keeps the packages of nested git checkouts as their own workspaces', async () => {
  const root = createProjectWithNestedCheckouts()
  const workspaces = [
    root,
    join(root, '.claude/worktrees/feature-x'),
    join(root, 'packages/ui'),
    join(root, 'vendor-repo')
  ]

  await expect(findStetCSSWorkspaceDirectories(root)).resolves.toStrictEqual(workspaces)
  expect(findStetCSSWorkspaceDirectoriesSync(root)).toStrictEqual(workspaces)
})

/**
 * Guards #276 for the class set: sources inside a nested git checkout (worktree or repository)
 * never feed the project's classes, and the single-path check a dev watcher uses agrees, so a
 * file saved in a worktree neither adds its classes nor triggers a rebuild of the main checkout.
 * Reverse check: making source discovery descend into nested checkouts turns only this test red
 * in this package (and the stylesheet's nested checkout class-set test, which reads this walk).
 */
test('skips sources inside nested git checkouts', async () => {
  const root = createProjectWithNestedCheckouts()
  const sources = ['packages/ui/Card.vue', 'src/App.vue']
  const nestedSources = ['.claude/worktrees/feature-x/src/App.vue', 'vendor-repo/lib/page.html']

  await expect(findProjectSourceFiles(root)).resolves.toStrictEqual(sources.map((file) => join(root, file)))
  expect(findProjectSourceFilesSync(root)).toStrictEqual(sources.map((file) => join(root, file)))
  for (const file of sources) {
    expect(isProjectSourceFile(join(root, file), root), file).toBe(true)
  }
  for (const file of nestedSources) {
    expect(isProjectSourceFile(join(root, file), root), file).toBe(false)
  }
  // A nested checkout read as a project of its own keeps its sources.
  expect(isProjectSourceFile(join(root, 'vendor-repo/lib/page.html'), join(root, 'vendor-repo'))).toBe(true)
})

/**
 * Guards the walk check callers use to decide whether a directory is already read from another
 * one (Nuxt layers as extra project directories): a directory at or under a nested checkout is
 * not reached, so a layer that is a git submodule is still read as its own project.
 * Reverse check: ignoring nested checkouts in `isProjectWalkedDirectory` turns this test and the
 * single-path check of the source test above red (`isProjectSourceFile` asks it), and the
 * stylesheet's nested checkout class-set test.
 */
test('does not walk into nested git checkouts', () => {
  const root = createProjectWithNestedCheckouts()

  expect(isProjectWalkedDirectory(root, root)).toBe(true)
  expect(isProjectWalkedDirectory(join(root, 'packages/ui'), root)).toBe(true)
  expect(isProjectWalkedDirectory(join(root, 'vendor-repo'), root)).toBe(false)
  expect(isProjectWalkedDirectory(join(root, 'vendor-repo/lib'), root)).toBe(false)
  expect(isProjectWalkedDirectory(join(root, '.claude/worktrees/feature-x/src'), root)).toBe(false)
  expect(isProjectWalkedDirectory(join(root, 'vendor-repo/lib'), join(root, 'vendor-repo'))).toBe(true)
  expect(isProjectWalkedDirectory(join(root, 'dist'), root)).toBe(false)
  expect(isProjectWalkedDirectory(dirname(root), root)).toBe(false)
})
