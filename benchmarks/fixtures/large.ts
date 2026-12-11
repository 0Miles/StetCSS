import { createHash } from 'node:crypto'
import { staticFixtureSources } from './static'
import type { BenchmarkFixtureId } from '../shared/types'

/**
 * Synthetic multi-file projects for StetCSS build timing: the static fixtures' classes plus
 * seeded numeric, color, state and breakpoint variants, spread over many HTML pages. The
 * workload matches the large-200 and large-2000 workspaces #304 profiled.
 */
export const largeFixtureIds = [
  'large-200',
  'large-2000'
] satisfies BenchmarkFixtureId[]

export type LargeFixtureId = typeof largeFixtureIds[number]

export interface LargeFixtureShape {
  id: LargeFixtureId
  /** HTML pages written under `src/`. */
  files: number
  /** Numeric values run from 0 to `span - 1`; a wider span means more unique classes. */
  span: number
}

export interface LargeFixtureWorkspace {
  id: LargeFixtureId
  seed: number
  /** Workspace-relative path to content, every path under `src/`. */
  files: Record<string, string>
  uniqueClassCount: number
  /** Hash over the sorted paths and their contents. */
  sha256: string
}

export const largeFixtureSeed = 1
export const largeFixtureElementsPerFile = 60
export const largeFixtureExpectedCSSMarkers = ['text-center']

export const largeFixtureShapes = [
  { id: 'large-200', files: 200, span: 12 },
  { id: 'large-2000', files: 2000, span: 48 }
] satisfies LargeFixtureShape[]

const keys = ['p', 'px', 'py', 'm', 'mt', 'mb', 'w', 'h', 'min-w', 'max-w', 'gap', 'font', 'r', 'top', 'left', 'inset', 'lh', 'letter-spacing', 'grid-cols', 'z']
const colorKeys = ['bg', 'fg', 'border-color', 'outline-color']
const colors = ['blue', 'red', 'green', 'slate', 'gray', 'amber', 'violet', 'pink', 'cyan', 'orange']
const states = ['', ':hover', ':focus', ':active', '@sm', '@md', '@lg', ':hover@md', '@dark']
const otherKeys = ['transform', 'box-shadow', 'font-family']

export function isLargeFixtureId(id: BenchmarkFixtureId): id is LargeFixtureId {
  return (largeFixtureIds as BenchmarkFixtureId[]).includes(id)
}

export function getLargeFixtureShape(id: LargeFixtureId): LargeFixtureShape {
  const shape = largeFixtureShapes.find((candidate) => candidate.id === id)
  if (!shape) throw new Error(`Large benchmark fixture is not implemented: ${id}`)
  return shape
}

/** Pure: the same id and seed always give the same files. */
export function generateLargeFixture(id: LargeFixtureId, seed = largeFixtureSeed): LargeFixtureWorkspace {
  const { files: fileCount, span } = getLargeFixtureShape(id)
  const random = createRandom(seed)
  const pick = <T>(values: T[]) => values[Math.floor(random() * values.length)]
  const vocabulary = collectStaticVocabulary()
  const uniqueClasses = new Set<string>()
  const files: Record<string, string> = {}

  const createClass = () => {
    const roll = random()
    if (roll < 0.45) return pick(vocabulary)
    const state = pick(states)
    if (roll < 0.75) return `${pick(keys)}:${Math.floor(random() * span)}px${state}`
    if (roll < 0.92) return `${pick(colorKeys)}:${pick(colors)}-${(1 + Math.floor(random() * 9)) * 10}${state}`
    return `${pick(otherKeys)}:${pick([`translate(${Math.floor(random() * span)}px)`, '0|1px|2px|black/.2', 'inherit'])}${state}`
  }

  for (let file = 0; file < fileCount; file++) {
    let html = '<!doctype html><html><body>\n'
    for (let element = 0; element < largeFixtureElementsPerFile; element++) {
      const classes = Array.from({ length: 4 + Math.floor(random() * 8) }, createClass)
      for (const className of classes) uniqueClasses.add(className)
      html += `<div class="${classes.join(' ')}">item ${element}</div>\n`
    }
    files[`src/page-${file}.html`] = `${html}</body></html>\n`
  }

  return {
    id,
    seed,
    files,
    uniqueClassCount: uniqueClasses.size,
    sha256: hashFiles(files)
  }
}

export function hashFiles(files: Record<string, string>) {
  const hash = createHash('sha256')
  for (const path of Object.keys(files).sort()) {
    hash.update(path).update('\0').update(files[path]).update('\0')
  }
  return hash.digest('hex')
}

function collectStaticVocabulary() {
  const classes = staticFixtureSources.flatMap((fixture) => [...fixture.stetHtml.matchAll(/class="([^"]+)"/g)]
    .flatMap((match) => match[1].split(/\s+/)))
  return [...new Set(classes)].filter(Boolean)
}

/** Park–Miller minimal standard generator: small, seedable and stable across runtimes. */
function createRandom(seed: number) {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}
