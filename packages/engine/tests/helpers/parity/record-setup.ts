/**
 * Setup file of `record.vitest.config.ts`: records what the engine tests ask of the engine: every manifest an
 * engine loads, the emittedGlobals it starts from, the answers its native declaration matcher
 * gave, and every class name it generated. `record-global.ts` merges what each test file wrote
 * into `fixtures/engine-tests.corpus.json`.
 *
 * Only top-level generation calls are recorded: group items and other nested calls are the
 * engine's own work, which replaying the outer class reproduces.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { afterAll, beforeAll, expect, inject } from 'vitest'
import StetCSS, { type NativeCSSDeclarationMatcher } from '../../../src/core'
import type { StetCSSEmittedGlobals } from '../../../src/emitted-globals'
import type { StetCSSManifest } from '@stet-css/schema/manifest'

export interface RecordedSession {
  manifest: string
  emittedGlobals?: StetCSSEmittedGlobals
  matcherSource?: string
  nativeAnswers: Record<string, boolean>
  classNames: string[]
}

interface Recorder {
  session: RecordedSession
}

const outDir = inject('parityRecordDir')
const sessions: RecordedSession[] = []
const recorders = new WeakMap<StetCSS, Recorder>()
let depth = 0
let testFile = 'unknown'

type EngineInternals = StetCSS & {
  options: { nativeDeclarationMatcher?: NativeCSSDeclarationMatcher }
}

if (outDir) {
  type Generate = (this: StetCSS, className: string, ...rest: unknown[]) => unknown
  const proto = StetCSS.prototype as unknown as {
    loadManifest(this: EngineInternals, manifest: StetCSSManifest): unknown
    registerEmittedGlobals(this: StetCSS, emittedGlobals?: StetCSSEmittedGlobals): unknown
    generate: Generate
    createRule: Generate
    createRules: Generate
  }

  const loadManifest = proto.loadManifest
  proto.loadManifest = function (this: EngineInternals, manifest: StetCSSManifest) {
    const previous = recorders.get(this)
    const matcher = this.options.nativeDeclarationMatcher
    const session: RecordedSession = {
      manifest: JSON.stringify(manifest),
      emittedGlobals: previous?.session.emittedGlobals,
      matcherSource: matcher?.toString(),
      nativeAnswers: previous?.session.matcherSource === matcher?.toString() ? previous?.session.nativeAnswers ?? {} : {},
      classNames: []
    }
    if (matcher && !(matcher as { recorded?: boolean }).recorded) {
      const recording: NativeCSSDeclarationMatcher & { recorded?: boolean } = (declaration) => {
        const answer = matcher(declaration)
        const current = recorders.get(this)?.session
        if (current) current.nativeAnswers[declaration.property + '\0' + declaration.value] = answer
        return answer
      }
      recording.recorded = true
      this.options.nativeDeclarationMatcher = recording
    }
    sessions.push(session)
    recorders.set(this, { session })
    return loadManifest.call(this, manifest)
  }

  const registerEmittedGlobals = proto.registerEmittedGlobals
  proto.registerEmittedGlobals = function (this: StetCSS, emittedGlobals?: StetCSSEmittedGlobals) {
    const recorder = recorders.get(this)
    if (recorder && emittedGlobals) {
      recorder.session.emittedGlobals = JSON.parse(JSON.stringify(this.emittedGlobals)) as StetCSSEmittedGlobals
    }
    const result = registerEmittedGlobals.call(this, emittedGlobals)
    if (recorder && emittedGlobals) {
      recorder.session.emittedGlobals = JSON.parse(JSON.stringify(this.emittedGlobals)) as StetCSSEmittedGlobals
    }
    return result
  }

  for (const method of ['generate', 'createRule', 'createRules'] as const) {
    const original = proto[method]
    proto[method] = function (this: StetCSS, className: string, ...rest: unknown[]) {
      if (depth === 0) {
        recorders.get(this)?.session.classNames.push(className)
      }
      depth++
      try {
        return original.call(this, className, ...rest)
      } finally {
        depth--
      }
    }
  }

  beforeAll(() => {
    testFile = basename(expect.getState().testPath ?? 'unknown')
  })

  afterAll(() => {
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, testFile + '.json'), JSON.stringify(sessions.filter((session) => session.classNames.length)))
  })
}
