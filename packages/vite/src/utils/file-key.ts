import { createHash } from 'node:crypto'
import { existsSync, statSync } from 'node:fs'
import { basename, isAbsolute, relative, sep } from 'node:path'
import type { PluginContext } from '../core'
import { normalizeFilePath } from './path'
import { getProjectDir } from './project-dir'

/**
 * What can differ between two builds of one stylesheet: comments, which can hold a path, the line
 * ends of a checkout on Windows, and the ID Vite writes for an asset until it knows the URL, which
 * depends on the order of the build.
 */
const UNSTABLE_PATTERN = /\/\*[^]*?\*\/|\r(?=\n)|__VITE_ASSET__[\w$]+?__/g

/**
 * What tells the file of a module apart from others wherever the checkout lies: its path in the
 * project, or outside it only its name, since the way there depends on that place. An ID that names
 * no file has nothing to give: it is free text and can hold the path of the checkout in any form.
 */
function getStableFileName(context: PluginContext, id: string) {
  const [file] = id.split('?', 1)
  if (!isAbsolute(file) || !existsSync(file) || !statSync(file).isFile()) return ''
  const realFile = normalizeFilePath(file)
  const path = relative(normalizeFilePath(getProjectDir(context) ?? process.cwd()), realFile)
  return isAbsolute(path) || path.startsWith('..' + sep) ? basename(realFile) : path.replace(/\\/g, '/')
}

/**
 * The key that tells the stylesheet `id` apart from the build's others. It goes into the text Vite
 * names assets after, so it must not depend on where the checkout lies or, where anything else tells
 * two stylesheets apart, on the order of the build. A number tells the rest apart, in the order they
 * were first seen. It outlasts a build in watch mode, where stylesheets that did not change keep
 * theirs.
 */
export function createFileKey(context: PluginContext, id: string, css: string) {
  const text = getStableFileName(context, id) + '\0' + css.replace(UNSTABLE_PATTERN, '')
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 8)
  const keys = context.fileKeys ??= new Map()
  const ids = keys.get(hash) ?? new Map<string, number>()
  keys.set(hash, ids)
  if (!ids.has(id)) ids.set(id, ids.size)
  return `${hash}${ids.get(id)}`
}
