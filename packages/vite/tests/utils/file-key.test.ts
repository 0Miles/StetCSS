import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { createFileKey } from '../../src/utils/file-key'

/**
 * Guards builds with IDs that cannot be the path of a file, or are that of a directory: looking for
 * the file must not fail the build, nor bring the name of the checkout into the names of assets.
 * Reverse check: calling `statSync` without `existsSync` ahead of it reds the first two; leaving out
 * `isFile` reds only the last.
 */
test.each<[string, (root: string) => string]>([
  ['longer than a file name can be', (root) => `${root}/${'x'.repeat(300)}.css`],
  ['with a null character', (root) => `${root}/\0x.css`],
  ['of the directory of the checkout, with a query', (root) => `${join(root, '../..')}?x.css`]
])('makes a key without the checkout from an ID %s', (_name, getID) => {
  const top = mkdtempSync(join(tmpdir(), 'stet-css-vite-file-key-'))
  try {
    const keys = ['one', 'two'].map((checkout) => {
      const root = join(top, checkout, 'apps/web')
      mkdirSync(root, { recursive: true })
      return createFileKey({ config: { root } } as any, getID(root), '.x { color: red; }')
    })

    expect(keys[1]).toBe(keys[0])
  } finally {
    rmSync(top, { recursive: true, force: true })
  }
})
