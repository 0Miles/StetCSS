import { createHash } from 'node:crypto'
import { relative } from 'node:path'
import type { PluginContext } from '../core'
import { normalizeFilePath } from './path'
import { getProjectDir } from './project-dir'

/** The key that tells a module apart from the build's others, the same in every checkout. */
export function createFileKey(context: PluginContext, id: string) {
  const [, path, query] = /^([^?]*)([^]*)$/.exec(id)!
  const root = normalizeFilePath(getProjectDir(context) ?? process.cwd())
  const name = id.startsWith('\0') ? path : relative(root, normalizeFilePath(path)).replace(/\\/g, '/')
  return createHash('sha256').update(name + query).digest('hex').slice(0, 8)
}
