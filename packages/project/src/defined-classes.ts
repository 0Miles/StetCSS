import { existsSync, readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, extname, isAbsolute, join, resolve } from 'node:path'
import { createFileStampCache } from '@stet-css/compiler'
import {
  collectCSSClassSelectorNames,
  findCSSImportSources,
  findScriptCSSImportSources,
  getSourceStyleSheets
} from '@stet-css/lexer/defined-classes'
import { findCSSManifestEntryFilesSync } from './entries'
import { findProjectSourceFilesSync } from './sources'

/**
 * The classes a project defines in its own CSS, which lint's unknown-class check treats as known
 * (#293): classes in native selectors of
 * - the CSS entries and the `.css` files they `@import`,
 * - the `<style>` blocks of `.vue`, `.svelte` and `.astro` sources,
 * - the `.css` files sources import (`import 'primeicons/primeicons.css'`),
 * following `@import` from any of them. The CLI and the ESLint plugin both resolve through here.
 */

export interface CollectProjectDefinedClassesOptions {
  /** The CSS entry files; discovered under `projectDir` when omitted. */
  entries?: readonly string[]
}

/** What one file contributes: the classes its stylesheets define, and the `.css` files they and its script import. */
interface FileDefinitions {
  classNames: string[]
  imports: string[]
}

const EMPTY_DEFINITIONS: FileDefinitions = { classNames: [], imports: [] }

/** Stylesheets import through `@import` only; any other source may import `.css` from its script. */
const STYLE_SHEET_EXTENSIONS = new Set(['.css', '.scss', '.less'])

/** Each file's definitions, kept while the file keeps its stamp, so a re-collection reads only changed files. */
const definitionsByFile = createFileStampCache<FileDefinitions>(16384)

function readDefinitions(file: string): FileDefinitions {
  const cached = definitionsByFile.get(file)
  if (cached) return cached
  const startedAt = Date.now()
  let source: string
  try {
    source = readFileSync(file, 'utf8')
  } catch {
    // A file that disappears or cannot be read while collecting defines nothing.
    return EMPTY_DEFINITIONS
  }
  const definitions = getSourceDefinitions(source, file)
  definitionsByFile.set(file, definitions, [file], startedAt)
  return definitions
}

function getSourceDefinitions(source: string, filename: string): FileDefinitions {
  const classNames = new Set<string>()
  const imports = new Set<string>()
  for (const { content, syntax } of getSourceStyleSheets(source, filename)) {
    for (const className of collectCSSClassSelectorNames(content, { syntax })) classNames.add(className)
    for (const importSource of findCSSImportSources(content)) imports.add(importSource)
  }
  if (!STYLE_SHEET_EXTENSIONS.has(extname(filename))) {
    for (const importSource of findScriptCSSImportSources(source)) imports.add(importSource)
  }
  return { classNames: [...classNames], imports: [...imports] }
}

function isFile(file: string) {
  try {
    return statSync(file).isFile()
  } catch {
    return false
  }
}

/**
 * The `.css` file `importSource` names from `fromFile`, or `undefined` when it names no such file
 * on disk (a URL, a bundler alias such as `@/styles/a.css`, a missing package). A relative source
 * resolves against the importing file; a bare one is tried relative first, as CSS reads
 * `@import 'a.css'`, then as a package path in `node_modules`, as bundlers read `import 'pkg/a.css'`,
 * and last through Node resolution for a package that maps the path in its `exports`.
 */
export function resolveDefinedClassesImport(importSource: string, fromFile: string): string | undefined {
  const source = importSource.replace(/[?#].*$/, '').replace(/^~(?=[^/])/, '')
  if (extname(source) !== '.css' || /^[a-z][a-z0-9+.-]*:|^\/\//i.test(source) || isAbsolute(source)) return
  const directory = dirname(fromFile)
  const relativeFile = resolve(directory, source)
  if (isFile(relativeFile)) return relativeFile
  if (source.startsWith('./') || source.startsWith('../')) return
  for (let current = directory; ; current = dirname(current)) {
    const packageFile = join(current, 'node_modules', source)
    if (isFile(packageFile)) return packageFile
    if (dirname(current) === current) break
  }
  try {
    const resolved = createRequire(fromFile).resolve(source)
    return existsSync(resolved) ? resolved : undefined
  } catch {
    return undefined
  }
}

/**
 * Collects the classes the project under `projectDir` defines in its own CSS (see the module
 * comment). Each file is read again only after its stamp changes, so collecting the same project
 * again costs a directory walk and a `stat` per file.
 */
export function collectProjectDefinedClassesSync(projectDir = process.cwd(), options: CollectProjectDefinedClassesOptions = {}): Set<string> {
  const root = resolve(projectDir)
  const classNames = new Set<string>()
  const pending: string[] = []
  const queue = (imports: readonly string[], fromFile: string) => {
    for (const importSource of imports) {
      const file = resolveDefinedClassesImport(importSource, fromFile)
      if (file) pending.push(file)
    }
  }
  const add = (definitions: FileDefinitions, file: string) => {
    for (const className of definitions.classNames) classNames.add(className)
    queue(definitions.imports, file)
  }

  pending.push(...(options.entries ?? findCSSManifestEntryFilesSync(root)).map((entry) => resolve(root, entry)))
  for (const file of findProjectSourceFilesSync(root)) add(readDefinitions(file), file)

  const visited = new Set<string>()
  while (pending.length) {
    const file = pending.pop() as string
    if (visited.has(file)) continue
    visited.add(file)
    add(readDefinitions(file), file)
  }
  return classNames
}

/**
 * `definedClasses` together with the classes `source` (the text of `filename`) defines in its own
 * stylesheets: its `<style>` blocks, or the whole file for a stylesheet. Lets a linted buffer's
 * own `<style>` count before it is saved. Returns `definedClasses` itself when the source adds
 * nothing to it.
 */
export function withSourceDefinedClasses(definedClasses: ReadonlySet<string>, source: string, filename: string): ReadonlySet<string> {
  const { classNames } = getSourceDefinitions(source, filename)
  const added = classNames.filter((className) => !definedClasses.has(className))
  if (!added.length) return definedClasses
  return new Set([...definedClasses, ...added])
}
