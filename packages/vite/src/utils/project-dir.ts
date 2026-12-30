import { dirname, isAbsolute, join, relative, sep } from 'node:path'
import type { PluginContext } from '../core'
import { normalizeFilePath } from './path'

/** The project root every plugin resolves against: the integration host's, or Vite's `root`. */
export function getProjectDir(context: PluginContext) {
  return context.host?.projectDir ?? context.config?.root
}

/**
 * The path of a stylesheet entry (its file or, for a virtual one, its module ID) relative to the
 * project, for the build digest: the same in a checkout elsewhere, such as another CI runner's.
 *
 * Goes up from the project to the closest directory of the path that holds it, and down from there
 * as the path is written. A symlink on the way to the checkout depends on where the checkout lies,
 * so that directory is compared by its real path. One further down is part of the checkout, and
 * where it leads may not be.
 *
 * A path that shares no directory with the project, such as a virtual `/__app.css`, says nothing
 * about the checkout and stays as it is: a relative one would tell how deep the checkout lies.
 */
export function getProjectPath(context: PluginContext, entryKey: string) {
  const [, path, query] = /^([^?]*)([^]*)$/.exec(entryKey)!
  const root = normalizeFilePath(getProjectDir(context) ?? process.cwd())
  let directory = dirname(path)
  while (!holds(normalizeFilePath(directory), root)) {
    const parent = dirname(directory)
    // Another drive on Windows.
    if (parent === directory) return entryKey
    directory = parent
  }
  const shared = normalizeFilePath(directory)
  if (dirname(shared) === shared && shared !== root) return entryKey
  return relative(root, join(shared, relative(directory, path))).replace(/\\/g, '/') + query
}

function holds(directory: string, path: string) {
  const name = relative(directory, path)
  return name !== '..' && !name.startsWith('..' + sep) && !isAbsolute(name)
}
