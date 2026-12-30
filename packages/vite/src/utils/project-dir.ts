import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import type { PluginContext } from '../core'
import { normalizeFilePath } from './path'

/** The project root every plugin resolves against: the integration host's, or Vite's `root`. */
export function getProjectDir(context: PluginContext) {
  return context.host?.projectDir ?? context.config?.root
}

/**
 * A module ID for text that names an output file, the same in a checkout elsewhere (another CI
 * runner): its path relative to the project, with the query and the `\0` some plugins lead IDs with.
 * Whether the file exists makes no difference.
 */
export function getProjectPath(context: PluginContext, id: string) {
  const [, mark, path, query] = /^(\0?)([^?]*)([^]*)$/.exec(id)!
  return mark + getRelativePath(getProjectDir(context) ?? process.cwd(), path) + query
}

/**
 * Goes up from the project to the closest directory of `path` that holds it, and down from there as
 * `path` is written. A symlink on the way to the checkout depends on where the checkout lies, so
 * that directory is compared by its real path. One further down is part of the checkout, and where
 * it leads may not be.
 *
 * A path that shares no directory with the project, such as a virtual `/__app.css`, says nothing
 * about the checkout and stays as it is: a relative one would tell how deep the checkout lies.
 */
function getRelativePath(projectDir: string, path: string) {
  if (!isAbsolute(path)) return path
  const root = normalizeFilePath(projectDir)
  const file = resolve(path)
  let directory = dirname(file)
  while (!holds(normalizeFilePath(directory), root)) {
    const parent = dirname(directory)
    // Another drive on Windows.
    if (parent === directory) return path
    directory = parent
  }
  const shared = normalizeFilePath(directory)
  if (dirname(shared) === shared && shared !== root) return path
  return relative(root, join(shared, relative(directory, file))).replace(/\\/g, '/')
}

function holds(directory: string, path: string) {
  const name = relative(directory, path)
  return name !== '..' && !name.startsWith('..' + sep) && !isAbsolute(name)
}
