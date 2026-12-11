import { resolve } from 'node:path'
import { bench, describe } from 'vitest'
import { generateLargeFixture, largeFixtureIds } from '../fixtures/large'
import { benchmarkFixtures } from '../fixtures/manifest'
import {
  buildStageIds,
  createCPUProfileArgs,
  summarizeCPUProfileDirectory,
  type BuildStageId
} from '../shared/build-stage-profile'
import { collectEnvironment, collectPackageVersions } from '../shared/environment'
import { validateFixtures } from '../shared/fixtures'
import { benchmarkRoot, resetDirectory } from '../shared/runner'
import { writeBenchmarkReport } from '../shared/report'
import { summarizeReportSamples } from '../shared/stats'
import {
  createLargeBuildVariants,
  createStaticBuildVariantId,
  createStaticBuildVariants,
  getLargeFixture,
  getStaticBenchmarkFixtures,
  prepareStaticWorkspace,
  runPreparedStaticBuild,
  staticBenchmarkAdapters,
  staticBuildTools
} from '../shared/static-build'
import type { BenchmarkMetric, BenchmarkReport, BenchmarkSample } from '../shared/types'

const benchOptions = {
  iterations: 1,
  retainSamples: true,
  throws: true,
  time: 1,
  warmup: false,
  warmupIterations: 0,
  warmupTime: 0
}

const stageLabels: Record<BuildStageId, string> = {
  startup: 'Startup and module loading',
  'file-io': 'File system',
  engine: 'Engine',
  'source-extraction': 'Source extraction',
  other: 'Other'
}

const metrics: BenchmarkMetric[] = [
  {
    id: 'cold-build-ms',
    label: 'Cold production build',
    unit: 'ms',
    description: 'Elapsed wall time for the first production build in a clean temp workspace.'
  },
  {
    id: 'repeat-build-ms',
    label: 'Repeat production build',
    unit: 'ms',
    description: 'Elapsed wall time for a second production build in the same temp workspace.'
  },
  {
    id: 'profiled-build-ms',
    label: 'Profiled build, sampled',
    unit: 'ms',
    description: 'CPU profile time of a third StetCSS build in the same workspace; the stage metrics split it.'
  },
  ...buildStageIds.map((stage): BenchmarkMetric => ({
    id: createStageMetricId(stage),
    label: `Stage: ${stageLabels[stage]}`,
    unit: 'ms',
    description: `Profiled build time with ${stageLabels[stage].toLowerCase()} on the call stack.`
  }))
]

let reportPromise: Promise<number> | undefined

async function writeBuildPerformanceReportOnce() {
  if (!reportPromise) {
    reportPromise = (async () => {
      const startedAt = performance.now()
      const report = await createBuildPerformanceReport()
      const output = await writeBenchmarkReport(report)

      console.log(`Wrote build performance report JSON to ${output.jsonFile}`)
      console.log(`Wrote build performance report Markdown to ${output.markdownFile}`)

      return performance.now() - startedAt
    })()
  }

  return reportPromise
}

async function createBuildPerformanceReport(): Promise<BenchmarkReport> {
  validateFixtures(benchmarkFixtures)
  const largeFixtureNotes = describeLargeFixtures()
  const variants = [...createStaticBuildVariants(), ...createLargeBuildVariants()]
  const samples: BenchmarkSample[] = []
  const artifacts = []
  const rounds = getBuildRounds()

  for (const variant of variants) {
    const tool = staticBuildTools.find((candidate) => createStaticBuildVariantId(variant.fixtureId, candidate.id) === variant.id)
    if (!tool) throw new Error(`Missing static build tool for variant: ${variant.id}`)

    for (let round = 0; round < rounds; round++) {
      console.log(`Measuring build performance for ${variant.label}, round ${round + 1}/${rounds}`)
      const workspace = resolve(
        benchmarkRoot,
        '.results',
        'build-performance',
        'workspaces',
        variant.id,
        `round-${round}`
      )

      await prepareStaticWorkspace(workspace, variant.fixtureId, tool)
      const cold = await runPreparedStaticBuild(workspace, variant.fixtureId, tool)
      const repeat = await runPreparedStaticBuild(workspace, variant.fixtureId, tool)

      samples.push(
        {
          metricId: 'cold-build-ms',
          variantId: variant.id,
          round,
          value: cold.elapsedMs
        },
        {
          metricId: 'repeat-build-ms',
          variantId: variant.id,
          round,
          value: repeat.elapsedMs
        }
      )

      if (tool.family === 'stet') {
        const profileDirectory = resolve(benchmarkRoot, '.results', 'build-performance', 'profiles', variant.id, `round-${round}`)
        await resetDirectory(profileDirectory)
        await runPreparedStaticBuild(workspace, variant.fixtureId, tool, { nodeArgs: createCPUProfileArgs(profileDirectory) })
        const stages = await summarizeCPUProfileDirectory(profileDirectory)

        samples.push(
          { metricId: 'profiled-build-ms', variantId: variant.id, round, value: stages.total },
          ...buildStageIds.map((stage) => ({ metricId: createStageMetricId(stage), variantId: variant.id, round, value: stages[stage] }))
        )
      }

      if (round === rounds - 1) {
        artifacts.push(...repeat.artifacts)
      }
    }
  }

  const metricUnits = new Map(metrics.map((metric) => [metric.id, metric.unit]))

  return {
    schemaVersion: 1,
    suite: 'build-performance',
    generatedAt: new Date().toISOString(),
    environment: collectEnvironment(),
    packages: await collectPackageVersions([
      '@stet-css/core',
      '@stet-css/cli',
      '@stet-css/vite',
      'tailwindcss',
      '@tailwindcss/cli',
      '@tailwindcss/vite',
      'vite'
    ]),
    fixtures: getStaticBenchmarkFixtures(benchmarkFixtures),
    adapters: staticBenchmarkAdapters,
    variants,
    metrics,
    samples,
    summary: summarizeReportSamples(samples, metricUnits),
    limits: [
      'This suite measures production command elapsed time, not watch mode, HMR, browser parse, style recalculation, or interaction cost.',
      'Repeat production build means a second command execution in the same temp workspace; it is not a long-running watch rebuild.',
      'Build timings are advisory and should be compared with package versions, machine details, and raw samples.',
      'Stage metrics come from a third, CPU-profiled StetCSS build in the same workspace (`--cpu-prof`, 100 µs interval). Each sample counts once, in the first stage whose code is on its call stack: startup (Node module loader, lazy imports included), file system (`node:fs` on the main thread), engine (`@stet-css/engine`), source extraction (`@stet-css/source`), then other. The profiler adds overhead, so compare stages with each other and across runs, not with the unprofiled wall times. Asynchronous file reads finish on the libuv thread pool and count only for their main-thread part.',
      'Large fixtures are StetCSS only: the Tailwind CSS tools have no equivalent source for them.',
      ...largeFixtureNotes
    ],
    artifacts
  }
}

function createStageMetricId(stage: BuildStageId) {
  return `stage-${stage}-ms`
}

/** Checks that each large fixture regenerates byte for byte, and describes what was measured. */
function describeLargeFixtures() {
  return largeFixtureIds.map((id) => {
    const fixture = getLargeFixture(id)
    const again = generateLargeFixture(id, fixture.seed)
    if (again.sha256 !== fixture.sha256) {
      throw new Error(`Large fixture ${id} is not reproducible: seed ${fixture.seed} gave ${fixture.sha256} and then ${again.sha256}.`)
    }
    const files = Object.values(fixture.files)
    const bytes = files.reduce((total, content) => total + Buffer.byteLength(content), 0)
    return `Large fixture ${id}: seed ${fixture.seed}, ${files.length} HTML files, ${bytes.toLocaleString('en-US')} B, ${fixture.uniqueClassCount.toLocaleString('en-US')} unique classes, sha256 ${fixture.sha256}.`
  })
}

function getBuildRounds() {
  const value = Number(process.env.BENCHMARK_ROUNDS || 3)
  if (!Number.isFinite(value) || value < 1) return 3
  return Math.floor(value)
}

describe('build performance', () => {
  bench('write build performance report', async () => {
    await writeBuildPerformanceReportOnce()
  }, benchOptions)
})
