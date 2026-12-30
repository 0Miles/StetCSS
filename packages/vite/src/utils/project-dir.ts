import { existsSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import type { PluginContext } from '../core'
import { normalizeFilePath } from './path'

/** The project root every plugin resolves against: the integration host's, or Vite's `root`. */
export function getProjectDir(context: PluginContext) {
  return context.host?.projectDir ?? context.config?.root
}

/**
 * A module ID for text that names an output file: relative to the project, query included, so a
 * checkout elsewhere (another CI runner) gives the same. An ID that names no file and shares no
 * directory with the project, such as a virtual `/__app.css`, says nothing about the checkout and
 * stays as it is: a relative path to it would tell how deep the checkout lies.
 */
export function getProjectPath(context: PluginContext, id: string) {
  const [, path, query] = /^([^?]*)([^]*)$/.exec(id)!
  return getRelativePath(getProjectDir(context) ?? process.cwd(), path) + query
}

/** The project can be reached through a symlink, and `path` can go through it or not. */
function getRelativePath(projectDir: string, path: string) {
  const root = normalizeFilePath(projectDir)
  if (existsSync(path)) return toRelativePath(root, normalizeFilePath(path))
  if (!isAbsolute(path)) return path
  const inside = [root, resolve(projectDir)]
    .map((from) => toRelativePath(from, path))
    .find((name) => !isAbsolute(name) && !name.startsWith('../'))
  if (inside !== undefined) return inside
  const realPath = resolveMissingPath(path)
  return sharesTopDirectory(root, realPath) ? toRelativePath(root, realPath) : path
}

/** The real path of a file that may not exist: that of the closest directory that does, and the rest. */
function resolveMissingPath(path: string): string {
  const directory = dirname(path)
  return existsSync(path) || directory === path
    ? normalizeFilePath(path)
    : join(resolveMissingPath(directory), basename(path))
}

function toRelativePath(root: string, path: string) {
  return relative(root, path).replace(/\\/g, '/')
}

function sharesTopDirectory(root: string, path: string) {
  const [rootTop, pathTop] = [root, path].map((each) => each.replace(/\\/g, '/').split('/', 2).join('/'))
  return rootTop === pathTop
}
