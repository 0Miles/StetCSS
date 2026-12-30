import { existsSync } from 'node:fs'
import { relative, resolve } from 'node:path'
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
  const projectDir = getProjectDir(context) ?? process.cwd()
  let name = path
  if (existsSync(path)) name = toRelativePath(normalizeFilePath(projectDir), normalizeFilePath(path))
  else if (sharesTopDirectory(resolve(projectDir), path)) name = toRelativePath(resolve(projectDir), path)
  return name + query
}

function toRelativePath(root: string, path: string) {
  return relative(root, path).replace(/\\/g, '/')
}

function sharesTopDirectory(root: string, path: string) {
  const [rootTop, pathTop] = [root, path].map((each) => each.replace(/\\/g, '/').split('/', 2).join('/'))
  return rootTop === pathTop
}
