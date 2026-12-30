import { lstatSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { PluginContext } from '../../src/core'
import { getProjectPath } from '../../src/utils/project-dir'

/** One way to build one checkout: `web` and `repo` are the paths as the build's IDs write them. */
interface Checkout {
  root: string
  web: string
  repo: string
}

/** The name of the row, the ID a build of the checkout has, and the text it must have everywhere. */
type Row = [name: string, id: (checkout: Checkout) => string, text: string]

let top: string
let checkouts: Checkout[]

/**
 * A monorepo at two depths, the project in `apps/web`, next to an `outside` directory that stays
 * where it is. Each is built from its own path, its real path, through a link to the repository and
 * through links to the project, near and far; the IDs come from the real and from the given path.
 */
beforeAll(() => {
  // The name of the directory itself may go through a symlink too, as on macOS.
  top = mkdtempSync(join(tmpdir(), 'stet-css-vite-project-path-'))
  const outside = join(top, 'outside')
  mkdirSync(outside)
  writeFileSync(join(outside, 'file.css'), '')
  checkouts = ['', 'a/b/c'].flatMap((depth) => {
    const place = join(top, depth)
    const repo = join(place, 'repo')
    for (const directory of ['apps/web/src', 'packages/ui', 'deep/down/here']) mkdirSync(join(repo, directory), { recursive: true })
    for (const file of ['apps/web/src/file.css', 'packages/ui/file.css']) writeFileSync(join(repo, file), '')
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

const getText = (root: string, id: string) => getProjectPath({ config: { root } } as PluginContext, id)
const getTexts = (id: Row[1]) => [...new Set(checkouts.map((checkout) => getText(checkout.root, id(checkout))))]

/**
 * Guards the text that output files are named after: were it to tell where the checkout lies, how
 * deep, or whether a symlink leads there, a build elsewhere would give the same CSS another name and
 * empty every cache (review of #352, F17, F21, F22).
 * Reverse check, each fault in `getProjectPath` with the rows it reds here: comparing an ID's
 * directories with the project as written, every ID in the checkout; resolving all of an ID's
 * directory, those behind a link out of the checkout; a relative path to any ID, `/__x.css` and
 * `/src/x.css`; taking the `\0` for a part of the path, the two with it.
 */
test.each<Row>([
  ['a file in the project', ({ web }) => join(web, 'src/file.css'), 'src/file.css'],
  ['a virtual ID in the project', ({ web }) => join(web, 'src/button.js.css'), 'src/button.js.css'],
  ['a virtual ID in a directory of the project that does not exist', ({ web }) => join(web, 'no/such/x.css'), 'no/such/x.css'],
  ['a virtual ID with a query', ({ web }) => join(web, 'src/App.vue?vue&type=style&index=1&lang.css'), 'src/App.vue?vue&type=style&index=1&lang.css'],
  ['a virtual ID with the mark of plugins', ({ web }) => `\0${join(web, 'src/button.js.css')}`, '\0src/button.js.css'],
  ['a file in a sibling package', ({ repo }) => join(repo, 'packages/ui/file.css'), '../../packages/ui/file.css'],
  ['a virtual ID in a sibling package', ({ repo }) => join(repo, 'packages/ui/button.js.css'), '../../packages/ui/button.js.css'],
  ['a marked virtual ID in a sibling package', ({ repo }) => `\0${join(repo, 'packages/ui/button.js.css')}`, '\0../../packages/ui/button.js.css'],
  ['a file behind a link out of the checkout, in the project', ({ web }) => join(web, 'linked/file.css'), 'linked/file.css'],
  ['a virtual ID behind a link out of the checkout, in the project', ({ web }) => join(web, 'linked/button.js.css'), 'linked/button.js.css'],
  ['a file behind a link out of the checkout, next to the project', ({ repo }) => join(repo, 'shared/file.css'), '../../shared/file.css'],
  ['a virtual ID behind a link out of the checkout, next to the project', ({ repo }) => join(repo, 'shared/button.js.css'), '../../shared/button.js.css'],
  ['a virtual ID behind a link out of the checkout, deep in it', ({ repo }) => join(repo, 'deep/down/here/shared/button.js.css'), '../../deep/down/here/shared/button.js.css'],
  ['the virtual ID /__x.css', () => '/__x.css', '/__x.css'],
  ['the virtual ID /src/x.css', () => '/src/x.css', '/src/x.css']
])('gives %s one text in every checkout', (_name, id, text) => {
  expect(getTexts(id)).toEqual([text])
})

/**
 * Guards IDs that are no path against being read as one from the working directory, which names an
 * asset after the directory a build was started in.
 * Reverse check: leaving out the `isAbsolute` check in `getProjectPath`'s helper reds only this test.
 */
test.each(['virtual:app.css', '\0virtual:app.css', '\0app.css'])('keeps the ID %j, which is no path', (id) => {
  for (const root of [...checkouts.map((checkout) => checkout.root), join(process.cwd(), 'nested/app'), '/']) {
    expect(getText(root, id)).toBe(id)
  }
})

/**
 * Guards the cascade: files that share a text share a file key, and Lightning CSS then joins their
 * layer blocks across whatever stands between them.
 * Reverse check: cutting the leading `../` off the text reds this test, besides the rows above whose
 * text has one.
 */
test('tells apart files of one name in different directories above the project', () => {
  for (const { root, web, repo } of checkouts) {
    const ids = [join(web, 'shared/x.css'), join(repo, 'apps/shared/x.css'), join(repo, 'shared/x.css'), '/shared/x.css']

    expect(new Set(ids.map((id) => getText(root, id))).size).toBe(ids.length)
  }
})

/** A directory at the top of the file system that is a link, `/lib` or `/etc`, for one. */
const systemLink = ['/lib', '/etc', '/tmp'].find((path) => lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink())

/**
 * The projects lie next to where the link leads, `/usr/src/app` for `/lib` in a container, so that
 * the real paths of the two share a directory. They need not exist.
 */
describe.skipIf(!systemLink)('a system directory that is a link', () => {
  const getSystemTexts = (id: string) => {
    const besides = dirname(realpathSync.native(systemLink!))
    return [...new Set(['src/app', 'src/a/b/app'].map((project) => getText(join(besides, project), id)))]
  }

  /**
   * Guards an ID in it against a path from the project, which tells how deep the project lies.
   * Reverse check: resolving all of the ID's directory in `getProjectPath` reds this one too.
   */
  test('keeps an ID in it as written', () => {
    const file = join(systemLink!, readdirSync(systemLink!)[0])
    const virtual = join(systemLink!, 'theme.js.css')

    expect(getSystemTexts(file)).toEqual([file])
    expect(getSystemTexts(virtual)).toEqual([virtual])
  })

  /** One of the limits below. */
  test.fails('gives an ID with its real path one text', () => {
    expect(getSystemTexts(join(realpathSync.native(systemLink!), 'theme.js.css'))).toHaveLength(1)
  })
})

/**
 * Guards a project at the root of the file system, as in a container without a working directory.
 * Reverse check: keeping every ID that shares only that root with the project as written reds only
 * this test, besides turning the two limits about it below around.
 */
test('gives an ID in a project at the root of the file system the text it has elsewhere', () => {
  expect(getText('/', '/src/button.js.css')).toBe('src/button.js.css')
})

/**
 * What cannot hold with the two paths alone; a change that makes one hold turns it red here, and it
 * then belongs in the table above.
 * - The real path of a directory outside the checkout that shares one with it. `/top/outside` seen
 *   from `/top/repo/apps/web` looks like a package of a repository at `/top`, whose text has to be
 *   relative.
 * - `/x.css` with the project at `/`: it is the ID of a file in the project as well.
 */
test.fails.each<[string, () => string[]]>([
  ['a file with a real path outside the checkout', () => getTexts(() => join(realpathSync.native(top), 'outside/file.css'))],
  ['a virtual ID with a real path outside the checkout', () => getTexts(() => join(realpathSync.native(top), 'outside/button.js.css'))],
  ['/__x.css, also at the root of the file system', () => [...new Set([...getTexts(() => '/__x.css'), getText('/', '/__x.css')])]],
  ['/src/x.css, also at the root of the file system', () => [...new Set([...getTexts(() => '/src/x.css'), getText('/', '/src/x.css')])]]
])('gives %s one text', (_name, texts) => {
  expect(texts()).toHaveLength(1)
})
