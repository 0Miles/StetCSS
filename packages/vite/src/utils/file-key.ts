import { createHash } from 'node:crypto'
import { relative } from 'node:path'
import type { PluginContext } from '../core'
import { normalizeFilePath } from './path'
import { getProjectDir } from './project-dir'

/** The key that tells a module apart from the build's others, the same in every checkout. */
export function createFileKey(context: PluginContext, id: string) {
  const root = normalizeFilePath(getProjectDir(context) ?? process.cwd())
  const file = normalizeFilePath(id)
  const name = file.startsWith('\0') ? file : relative(root, file).replace(/\\/g, '/')
  return createHash('sha256').update(name).digest('hex').slice(0, 8)
}
