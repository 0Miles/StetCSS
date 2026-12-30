import { join } from 'node:path'
import { expect, test } from 'vitest'
import type { PluginContext } from '../../src/core'
import { getProjectPath } from '../../src/utils/project-dir'

/**
 * Guards IDs that are no path against being read as one from the working directory, which names an
 * asset after the directory a build was started in.
 * Reverse check: leaving out the `isAbsolute` check in `getProjectPath`'s helper reds only this test.
 */
test.each(['virtual:app.css', '\0virtual:app.css'])('keeps the ID %j, which is no path', (id) => {
  const context = { config: { root: join(process.cwd(), 'nested/app') } } as PluginContext

  expect(getProjectPath(context, id)).toBe(id)
})
