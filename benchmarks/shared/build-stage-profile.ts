import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

/**
 * Splits a build's V8 CPU profile into stages by the code on each sample's call stack. Every
 * sample lands in exactly one stage, checked in this order:
 *
 * - `startup`: Node's module loader is on the stack: resolving, compiling and evaluating modules,
 *   including modules a build imports lazily.
 * - `file-io`: `node:fs` is on the stack: reads, stats and directory walks on the main thread.
 * - `engine`: `@stet-css/engine` code is on the stack.
 * - `source-extraction`: `@stet-css/source` code is on the stack, its HTML parser included.
 * - `other`: everything else: the CLI, scanner, stylesheet and compiler outside the stages
 *   above, Vite and Rolldown, garbage collection and idle time.
 */
export const buildStageIds = ['startup', 'file-io', 'engine', 'source-extraction', 'other'] as const

export type BuildStageId = typeof buildStageIds[number]

export type BuildStageTimes = Record<BuildStageId, number> & { total: number }

interface CPUProfileNode {
  id: number
  callFrame: { url: string }
  children?: number[]
}

interface CPUProfile {
  nodes: CPUProfileNode[]
  samples: number[]
  timeDeltas: number[]
}

const stageMatchers: [Exclude<BuildStageId, 'other'>, (url: string) => boolean][] = [
  ['startup', (url) => url.startsWith('node:internal/modules/')],
  ['file-io', (url) => url === 'node:fs' || url === 'node:fs/promises' || url.startsWith('node:internal/fs/')],
  ['engine', (url) => /[\\/]packages[\\/]engine[\\/]/.test(url)],
  ['source-extraction', (url) => /[\\/]packages[\\/]source[\\/]/.test(url)]
]

/** Node flags that write a profile of every thread the build runs into `directory`. */
export function createCPUProfileArgs(directory: string, intervalMicroseconds = 100) {
  return ['--cpu-prof', '--cpu-prof-dir', directory, '--cpu-prof-interval', String(intervalMicroseconds)]
}

/** Sums the stages over every `.cpuprofile` in `directory`, in milliseconds. */
export async function summarizeCPUProfileDirectory(directory: string): Promise<BuildStageTimes> {
  const files = (await readdir(directory)).filter((file) => file.endsWith('.cpuprofile'))
  if (!files.length) throw new Error(`No CPU profile was written to ${directory}.`)

  const times = createEmptyTimes()
  for (const file of files) {
    const profile = JSON.parse(await readFile(resolve(directory, file), 'utf8')) as CPUProfile
    const profileTimes = summarizeCPUProfile(profile)
    for (const key of Object.keys(times) as (keyof BuildStageTimes)[]) times[key] += profileTimes[key]
  }
  return times
}

export function summarizeCPUProfile(profile: CPUProfile): BuildStageTimes {
  const parents = new Map<number, number>()
  const urls = new Map<number, string>()
  for (const node of profile.nodes) {
    urls.set(node.id, node.callFrame.url)
    for (const child of node.children ?? []) parents.set(child, node.id)
  }

  const stageByNode = new Map<number, BuildStageId>()
  const stageOf = (nodeId: number): BuildStageId => {
    const cached = stageByNode.get(nodeId)
    if (cached) return cached

    const stack: string[] = []
    for (let id: number | undefined = nodeId; id !== undefined; id = parents.get(id)) {
      stack.push(urls.get(id) ?? '')
    }
    const stage = stageMatchers.find(([, matches]) => stack.some(matches))?.[0] ?? 'other'
    stageByNode.set(nodeId, stage)
    return stage
  }

  const times = createEmptyTimes()
  for (let index = 0; index < profile.samples.length; index++) {
    // A sample's time is the gap until the next one; the last sample reuses its own gap.
    const milliseconds = (profile.timeDeltas[index + 1] ?? profile.timeDeltas[index] ?? 0) / 1000
    times[stageOf(profile.samples[index])] += milliseconds
    times.total += milliseconds
  }
  return times
}

function createEmptyTimes(): BuildStageTimes {
  return {
    startup: 0,
    'file-io': 0,
    engine: 0,
    'source-extraction': 0,
    other: 0,
    total: 0
  }
}
