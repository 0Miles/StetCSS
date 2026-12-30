import { lstatSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'
import type { PluginContext } from '../../src/core'
import { getProjectPath } from '../../src/utils/project-dir'

/** One way to build one checkout: `web` and `repo` are the paths as the keys of its entries write them. */
interface Checkout {
  root: string
  web: string
  repo: string
}

/** The name of the row, the entry key a build of the checkout has, and the text it must have everywhere. */
type Row = [name: string, key: (checkout: Checkout) => string, text: string]

let top: string
let checkouts: Checkout[]

/**
 * A monorepo at two depths, the project in `apps/web`, next to an `outside` directory that stays
 * where it is. Each is built from its own path, its real path, through a link to the repository and
 * through links to the project, near and far; the keys come from the real and from the given path.
 */
beforeAll(() => {
  // The name of the directory itself may go through a symlink too, as on macOS.
  top = mkdtempSync(join(tmpdir(), 'stet-css-vite-project-path-'))
  const outside = join(top, 'outside')
  mkdirSync(outside)
  checkouts = ['', 'a/b/c'].flatMap((depth) => {
    const place = join(top, depth)
    const repo = join(place, 'repo')
    for (const directory of ['apps/web/src', 'packages/ui', 'deep/down/here']) mkdirSync(join(repo, directory), { recursive: true })
    for (const link of ['apps/web/linked', 'shared', 'deep/down/here/shared']) symlinkSync(outside, join(repo, link), 'junction')
    const repoLink = join(place, 'repo-link')
    const webLink = join(place, 'web-link')
    const farWebLink = join(place, 'links/of/web')
    mkdirSync(dirname(farWebLink), { recursive: true })
    symlinkSync(repo, repoLink, 'junction')
    for (const link of [webLink, farWebLink]) symlinkSync(join(repo, 'apps/web'), link, 'junction')
    const realRepo = realpathSync.native(repo)
    const real = { web: join(realRepo, 'apps/web'), repo: realRepo }
    return [
      { root: real.web, ...real },
      { root: join(repo, 'apps/web'), ...real },
      { root: join(repo, 'apps/web'), web: join(repo, 'apps/web'), repo },
      { root: join(repoLink, 'apps/web'), ...real },
      { root: join(repoLink, 'apps/web'), web: join(repoLink, 'apps/web'), repo: repoLink },
      ...[webLink, farWebLink].flatMap((root) => [{ root, ...real }, { root, web: root, repo }])
    ]
  })
})

afterAll(() => rmSync(top, { recursive: true, force: true }))

const getText = (root: string, key: string) => getProjectPath({ config: { root } } as PluginContext, key)
const getTexts = (key: Row[1]) => [...new Set(checkouts.map((checkout) => getText(checkout.root, key(checkout))))]

/**
 * Guards the build digest, which names output files, for entries that are files and for virtual ones:
 * were the text to tell where the checkout lies, how deep, or whether a symlink leads there, a build
 * elsewhere would give the same CSS another name and empty every cache (review of #352, F17, F21).
 * Reverse check, each fault in `getProjectPath` with the rows it reds here: comparing an entry's
 * directories with the project as written, every entry in the checkout; resolving all of its
 * directory, those behind a link out of the checkout; a relative path to any entry, `/__x.css` and
 * `/src/x.css`; leaving out the query, the one with it.
 */
test.each<Row>([
  ['an entry in the project', ({ web }) => join(web, 'src/x.css'), 'src/x.css'],
  ['an entry in a directory that does not exist', ({ web }) => join(web, 'no/such/x.css'), 'no/such/x.css'],
  ['an entry with a query', ({ web }) => join(web, 'src/App.vue?vue&type=style&index=1&lang.css'), 'src/App.vue?vue&type=style&index=1&lang.css'],
  ['an entry in a sibling package', ({ repo }) => join(repo, 'packages/ui/x.css'), '../../packages/ui/x.css'],
  ['a virtual entry behind a link out of the checkout, in the project', ({ web }) => join(web, 'linked/x.js.css'), 'linked/x.js.css'],
  ['a virtual entry behind a link out of the checkout, next to the project', ({ repo }) => join(repo, 'shared/x.js.css'), '../../shared/x.js.css'],
  ['a virtual entry behind a link out of the checkout, deep in it', ({ repo }) => join(repo, 'deep/down/here/shared/x.js.css'), '../../deep/down/here/shared/x.js.css'],
  ['the virtual entry /__x.css', () => '/__x.css', '/__x.css'],
  ['the virtual entry /src/x.css', () => '/src/x.css', '/src/x.css']
])('gives %s one text in every checkout', (_name, key, text) => {
  expect(getTexts(key)).toEqual([text])
})

/** A directory at the top of the file system that is a link, `/lib` or `/etc`, for one. */
const systemLink = ['/lib', '/etc', '/tmp'].find((path) => lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())

/**
 * The projects lie next to where the link leads, `/usr/src/app` for `/lib` in a container, so that
 * the real paths of the two share a directory. They need not exist.
 * Guards a virtual entry in it against a path from the project, which tells how deep that lies.
 * Reverse check: resolving all of the entry's directory in `getProjectPath` reds this one too.
 */
test.skipIf(!systemLink)('keeps a virtual entry in a system directory that is a link as written', () => {
  const besides = dirname(realpathSync.native(systemLink!))
  const key = join(systemLink!, 'theme.js.css')

  expect(['src/app', 'src/a/b/app'].map((project) => getText(join(besides, project), key))).toEqual([key, key])
})

/**
 * Guards a project at the root of the file system, as in a container without a working directory.
 * Reverse check: keeping every entry that shares only that root with the project as written reds
 * only this test, besides turning the limit about it below around.
 */
test('gives an entry in a project at the root of the file system the text it has elsewhere', () => {
  expect(getText('/', '/src/x.css')).toBe('src/x.css')
})

/**
 * What cannot hold with the two paths alone; a change that makes one hold turns it red here, and it
 * then belongs in the table above.
 * - A path outside the checkout that shares a directory with it. `/top/outside` seen from
 *   `/top/repo/apps/web` looks like a package of a repository at `/top`, whose text has to be relative.
 * - `/x.css` with the project at `/`: it is the path of a file in the project as well.
 */
test.fails.each<[string, () => string[]]>([
  ['an entry outside the checkout', () => getTexts(() => join(realpathSync.native(top), 'outside/x.css'))],
  ['/__x.css, also at the root of the file system', () => [...new Set([...getTexts(() => '/__x.css'), getText('/', '/__x.css')])]]
])('gives %s one text', (_name, texts) => {
  expect(texts()).toHaveLength(1)
})
