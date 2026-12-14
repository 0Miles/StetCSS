import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import fg from 'fast-glob'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { isPlainPathPattern, listPlainPathFiles } from '../src/fast-glob'
import { resolveStylesheetScopeFiles } from '../src/sources'

vi.mock('../src/fast-glob', async (importOriginal) => {
  const original = await importOriginal<typeof import('../src/fast-glob')>()
  return { ...original, loadFastGlob: vi.fn(original.loadFastGlob) }
})

const { loadFastGlob } = await import('../src/fast-glob')

let root: string

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'stet-css-stylesheet-plain-path-'))
  mkdirSync(join(root, 'dir/sub'), { recursive: true })
  for (const file of ['a.html', 'dir/b.html', 'dir/sub/c.html', '.hidden.html']) writeFileSync(join(root, file), '<i class="block"></i>')
  symlinkSync('a.html', join(root, 'link.html'))
  symlinkSync('nowhere.html', join(root, 'broken.html'))
  symlinkSync('dir', join(root, 'linked-dir'))
})

afterAll(() => {
  rmSync(root, { recursive: true, force: true })
})

/** What a call gives, or the code of the error it throws. */
function outcome(list: () => string[]) {
  try {
    return [...list()].sort()
  } catch (error) {
    return `throws ${(error as NodeJS.ErrnoException).code}`
  }
}

const plainPatterns = [
  'a.html', 'dir/b.html', 'dir/sub/c.html', '.hidden.html', 'link.html', 'broken.html', 'dir', 'linked-dir',
  'linked-dir/b.html', 'missing.html', 'a.html/x', 'dir/missing/x.html'
]

/**
 * Plain path patterns skip fast-glob (#320), so they must list what `fg.sync` lists: files and
 * symlinks to files, never directories, missing paths or broken links, and a thrown ENOTDIR.
 */
test.each(plainPatterns)('lists what fast-glob lists for the plain path %s', (pattern) => {
  expect(outcome(() => listPlainPathFiles([pattern], root))).toEqual(outcome(() => fg.sync([pattern], { cwd: root })))
})

test('lists what fast-glob lists for several plain paths at once', () => {
  const patterns = plainPatterns.filter((pattern) => pattern !== 'a.html/x')
  expect(outcome(() => listPlainPathFiles(patterns, root))).toEqual(outcome(() => fg.sync(patterns, { cwd: root })))
})

test('treats as plain only paths fast-glob reads as static', () => {
  for (const pattern of plainPatterns) {
    expect(isPlainPathPattern(pattern)).toBe(true)
    expect(fg.isDynamicPattern(pattern)).toBe(false)
  }
  // Static to fast-glob too, but outside the plain subset: fast-glob still lists these.
  for (const pattern of ['', './a.html', 'dir/../a.html', 'a b.html', 'dir//b.html', 'é.html', '/a.html']) {
    expect(isPlainPathPattern(pattern)).toBe(false)
  }
  for (const pattern of ['*.html', 'dir/**', 'a.{html,vue}', '[ab].html', '!a.html', '@(a).html', 'a\\.html']) {
    expect(isPlainPathPattern(pattern)).toBe(false)
  }
})

test('a scope that names only files never loads fast-glob', async () => {
  vi.mocked(loadFastGlob).mockClear()
  const files = await resolveStylesheetScopeFiles({ projectDir: root, sources: ['a.html', 'dir/b.html'], include: ['link.html'] })
  expect(files).toEqual([join(root, 'a.html'), join(root, 'dir/b.html'), join(root, 'link.html')])
  expect(loadFastGlob).not.toHaveBeenCalled()

  // A glob or a directory still goes through fast-glob.
  expect(await resolveStylesheetScopeFiles({ projectDir: root, sources: ['dir'] }))
    .toEqual([join(root, 'dir/b.html'), join(root, 'dir/sub/c.html')])
  expect(loadFastGlob).toHaveBeenCalled()
})
