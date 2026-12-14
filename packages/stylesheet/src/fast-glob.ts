import { statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import type FastGlob from 'fast-glob'

const require = createRequire(import.meta.url)
let fastGlob: typeof FastGlob | undefined

/**
 * fast-glob, loaded on first use: loading it takes about 20 ms, and a build whose source
 * patterns are all plain paths never needs it (#320).
 */
export function loadFastGlob(): typeof FastGlob {
  return fastGlob ??= require('fast-glob') as typeof FastGlob
}

const PLAIN_SEGMENT = /^[\w.-]+$/

/**
 * A relative path of ASCII word characters, dots and dashes, with no empty, `.` or `..`
 * segment. fast-glob reads such a pattern as static: none of its characters makes a pattern
 * dynamic.
 */
export function isPlainPathPattern(pattern: string) {
  return pattern.split('/').every((segment) => PLAIN_SEGMENT.test(segment) && segment !== '.' && segment !== '..')
}

/**
 * `fg.sync(patterns, { cwd })` for plain path patterns, as a set: fast-glob stats a static
 * pattern, following symlinks, and lists it when it names a file. A missing path lists nothing;
 * any other error, such as a file used as a directory, throws, as fast-glob's does.
 */
export function listPlainPathFiles(patterns: string[], cwd: string) {
  const files: string[] = []
  for (const pattern of patterns) {
    let isFile: boolean
    try {
      isFile = statSync(resolve(cwd, pattern)).isFile()
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
      throw error
    }
    if (isFile) files.push(pattern)
  }
  return files
}
