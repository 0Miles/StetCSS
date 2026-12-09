/**
 * Global setup of `record.vitest.config.ts`. Before the engine tests run it hands every test file
 * a directory to record into (`record-setup.ts`); after they pass it merges what each file saw
 * into `fixtures/engine-tests.corpus.json`.
 *
 * Cases are keyed by manifest, native declaration matcher and emittedGlobals. A manifest is
 * stored as its difference from the preset default manifest, and a native declaration matcher
 * as the declarations it said yes to.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { TestProject } from 'vitest/node'
import type { RecordedSession } from './record-setup'
import { defaultManifest, encodeManifest, type ParityCase, type ParityCorpus, type ParityManifestEntry } from './corpus'

declare module 'vitest' {
  export interface ProvidedContext {
    parityRecordDir: string
  }
}

const outFile = fileURLToPath(new URL('./fixtures/engine-tests.corpus.json', import.meta.url))

interface PendingCase extends ParityCase {
  answers: Map<string, boolean>
  classSet: Set<string>
}

export function mergeRecordedSessions(files: { testFile: string, sessions: RecordedSession[] }[]): ParityCorpus {
  const defaultManifestText = JSON.stringify(defaultManifest)
  const manifests: Record<string, ParityManifestEntry> = {}
  const manifestIds = new Map<string, string>()
  const cases = new Map<string, PendingCase>()

  for (const { testFile, sessions } of files) {
    const fileName = testFile.replace(/\.test\.ts$/, '')
    for (const session of sessions) {
      let manifestId = manifestIds.get(session.manifest)
      if (!manifestId) {
        if (session.manifest === defaultManifestText) {
          manifestId = 'preset-default'
        } else {
          manifestId = `${fileName}#${Object.keys(manifests).length}`
          manifests[manifestId] = encodeManifest(JSON.parse(session.manifest))
        }
        manifestIds.set(session.manifest, manifestId)
      }
      const key = [manifestId, session.matcherSource ?? 'none', JSON.stringify(session.emittedGlobals ?? null)].join('\n')
      let entry = cases.get(key)
      if (!entry) {
        entry = {
          name: `engine-tests/${manifestId === 'preset-default' ? `preset-default@${fileName}` : manifestId}`,
          manifest: manifestId,
          classNames: [],
          answers: new Map(),
          classSet: new Set()
        }
        if (session.matcherSource !== undefined) entry.native = []
        if (session.emittedGlobals) entry.emittedGlobals = session.emittedGlobals
        cases.set(key, entry)
      }
      for (const className of session.classNames) entry.classSet.add(className)
      for (const [declaration, answer] of Object.entries(session.nativeAnswers)) entry.answers.set(declaration, answer)
    }
  }

  return {
    manifests,
    cases: [...cases.values()].map(({ answers, classSet, ...parityCase }, index) => ({
      ...parityCase,
      name: `${parityCase.name}/${index}`,
      classNames: [...classSet],
      ...parityCase.native && {
        native: [...answers]
          .filter(([, answer]) => answer)
          .map(([declaration]) => declaration.split('\0') as [string, string])
          .sort(([a, b], [c, d]) => a.localeCompare(c) || b.localeCompare(d))
      }
    }))
  }
}

export default function setup(project: TestProject) {
  const recordDir = mkdtempSync(join(tmpdir(), 'stet-parity-'))
  project.provide('parityRecordDir', recordDir)

  return () => {
    try {
      const files = readdirSync(recordDir).sort().map((file) => ({
        testFile: file.replace(/\.json$/, ''),
        sessions: JSON.parse(readFileSync(join(recordDir, file), 'utf8')) as RecordedSession[]
      }))
      if (!files.length) throw new Error('no engine test recorded anything')
      const corpus = mergeRecordedSessions(files)
      writeFileSync(outFile, JSON.stringify(corpus, null, 1) + '\n')
      const classCount = corpus.cases.reduce((count, { classNames }) => count + classNames.length, 0)
      console.log(`parity corpus: ${corpus.cases.length} cases, ${Object.keys(corpus.manifests).length} custom manifests, ${classCount} classes -> ${outFile}`)
    } finally {
      rmSync(recordDir, { recursive: true, force: true })
    }
  }
}
