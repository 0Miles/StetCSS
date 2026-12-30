import { createHash } from 'node:crypto'
import type { PluginContext } from '../core'
import { getProjectPath } from './project-dir'

/** The key that tells a module apart from the build's others, the same in every checkout. */
export function createFileKey(context: PluginContext, id: string) {
  return createHash('sha256').update(getProjectPath(context, id)).digest('hex').slice(0, 8)
}
