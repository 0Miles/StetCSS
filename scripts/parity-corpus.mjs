// `bun run parity:corpus <projectDir> <outDir>`: writes the engine parity corpus of a downstream
// project (#304), so the parity tests can compare engines over the classes a real project writes:
//
//   STET_PARITY_CORPUS=<outDir>/corpus.json bun run --filter @stet-css/engine test -- --run tests/engine-parity-rc88.test.ts
//
// It reads the project the way its builds do: the CSS entries, the static class set (the
// project's own sources plus the entries' `@source`, `@safelist` and `@blocklist`), and two cases
// over that class set, in the format `loadParityCorpus`
// (packages/engine/tests/helpers/parity/corpus.ts) reads:
//
// - "static build (css-tree native declarations)": what `createExtractedCSS` renders. The
//   manifest it renders with, the css-tree native declaration matcher written as the list of
//   declarations it accepted while both the TS engine and the rc.88 engine rendered every class,
//   and the native CSS's keyframes as emitted animations.
// - "runtime (no native matcher)": what the runtime renders, with the manifest the build plugins
//   hand it (`loadProjectManifest`).
//
// It writes `corpus.json` and the two manifests it points at into `<outDir>`.
// The corpus belongs to the project: keep it out of this repo. It reads the packages' `dist`, so
// run `bun run build` first.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { cssTreeNativeDeclarationMatcher } from '@stet-css/validator/native-declaration'

/** How long rc.88 may render one class: it has no nesting or variant branch limit. */
const RC88_CLASS_BUDGET = 2000

async function importRc88() {
  const require = createRequire(fileURLToPath(new URL('../packages/engine/package.json', import.meta.url)))
  const { default: Rc88 } = await import(pathToFileURL(require.resolve('@master/css-engine')).href)
  return Rc88
}

/**
 * Records the declarations css-tree accepts while `render` runs, keyed so a declaration asked
 * twice is listed once.
 */
function createRecordingMatcher(accepted) {
  return (declaration) => {
    const yes = cssTreeNativeDeclarationMatcher(declaration)
    if (yes) accepted.set(declaration.property + '\0' + declaration.value, [declaration.property, declaration.value])
    return yes
  }
}

if (!isMainThread) {
  // Renders with rc.88 from `workerData.start` on, posting what each class made css-tree accept,
  // so the main thread can stop a class that never finishes and go on after it.
  const { manifest, emittedGlobals, classNames, start } = workerData
  const Rc88 = await importRc88()
  parentPort.postMessage({ ready: true })
  for (let index = start; index < classNames.length; index++) {
    const accepted = new Map()
    try {
      Rc88.create({
        manifest,
        emittedGlobals: emittedGlobals && structuredClone(emittedGlobals),
        nativeDeclarationMatcher: createRecordingMatcher(accepted)
      }).ensureClassRules(classNames[index])
    } catch {
      // A class rc.88 throws on still asked what it asked; the parity run reports the throw.
    }
    parentPort.postMessage({ index, accepted: [...accepted.values()] })
  }
  parentPort.postMessage({ done: true })
} else {
  await main()
}

/**
 * Renders every class with rc.88 in a worker, adding what css-tree accepted to `accepted`. A class
 * still rendering after `RC88_CLASS_BUDGET` is skipped and returned; the parity run reports it as
 * an rc.88 timeout.
 */
async function recordRc88(request, accepted) {
  const timedOut = []
  let start = 0
  while (start < request.classNames.length) {
    start = await new Promise((resolveStart, reject) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: { ...request, start } })
      let next = start
      let timer
      let stopped = false
      const stop = (nextStart) => {
        stopped = true
        clearTimeout(timer)
        void worker.terminate()
        resolveStart(nextStart)
      }
      // Armed once rc.88 has loaded, so loading never counts against a class.
      const arm = () => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          timedOut.push(request.classNames[next])
          stop(next + 1)
        }, RC88_CLASS_BUDGET)
      }
      worker.on('error', (error) => {
        stopped = true
        clearTimeout(timer)
        reject(error)
      })
      worker.on('message', (message) => {
        if (stopped) return
        if (message.done) return stop(request.classNames.length)
        if (!message.ready) {
          for (const declaration of message.accepted) accepted.set(declaration[0] + '\0' + declaration[1], declaration)
          next = message.index + 1
        }
        arm()
      })
    })
  }
  return timedOut
}

async function main() {
  const [projectArg, outArg] = process.argv.slice(2)
  if (!projectArg || !outArg) {
    console.error('usage: bun run parity:corpus <projectDir> <outDir>')
    process.exit(1)
  }
  const projectDir = resolve(projectArg)
  const outDir = resolve(outArg)

  const [{ default: CSSScanner }, stylesheet, { findCSSManifestEntryFiles }, { loadProjectManifest }, { StetCSS }] = await Promise.all([
    import('@stet-css/scanner'),
    import('@stet-css/stylesheet'),
    import('@stet-css/project/entries'),
    import('@stet-css/project/manifest'),
    import('@stet-css/engine')
  ])

  // The entries as the `stet-css` CLI registers them (packages/cli/src/scan.ts).
  const scanner = new CSSScanner({}, projectDir)
  await scanner.init()
  const styleCSSSources = new Map()
  const entries = await findCSSManifestEntryFiles(projectDir)
  if (!entries.length) throw new Error(`no StetCSS entry found in ${projectDir}`)
  for (const entry of entries) {
    await stylesheet.registerStyleCSSSource(scanner, styleCSSSources, entry, readFileSync(entry, 'utf8'), { projectDir })
  }

  // The static build: the manifest, class set and native CSS `createExtractedCSS` renders from.
  // It registers the native CSS's keyframes as emitted animations before it renders a class
  // (`renderCompiledManifestCSS`, packages/stylesheet/src/render.ts).
  const extracted = await stylesheet.createExtractedCSSResult({ scanner, styleCSSSources, projectDir })
  const classNames = [...extracted.classNames].sort()
  const animationNames = [...new Set([...extracted.nativeCSS.matchAll(/@keyframes\s+(-?[_a-zA-Z][-_a-zA-Z0-9]*)/g)].map(([, name]) => name))]
  const emittedGlobals = animationNames.length
    ? { animations: Object.fromEntries(animationNames.map((name) => [name, 1])) }
    : undefined

  // The runtime: the manifest the build plugins hand it (the Vite manifest module).
  const { manifest: runtimeManifest } = await loadProjectManifest(projectDir, { entries })

  // The css-tree matcher as data: every declaration it accepted for either engine, so both
  // replay the same answers from the list.
  const accepted = new Map()
  const ts = StetCSS.create({ manifest: extracted.manifest, emittedGlobals: structuredClone(emittedGlobals), nativeDeclarationMatcher: createRecordingMatcher(accepted) })
  for (const className of classNames) ts.ensureClassRules(className)
  const rc88TimedOut = await recordRc88({ manifest: extracted.manifest, emittedGlobals, classNames }, accepted)

  const name = basename(projectDir)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'static-build.manifest.json'), JSON.stringify(extracted.manifest))
  writeFileSync(join(outDir, 'runtime.manifest.json'), JSON.stringify(runtimeManifest))
  writeFileSync(join(outDir, 'corpus.json'), JSON.stringify({
    manifests: {
      [`${name}/static-build`]: { path: 'static-build.manifest.json' },
      [`${name}/runtime`]: { path: 'runtime.manifest.json' }
    },
    cases: [
      {
        name: `${name} static build (css-tree native declarations)`,
        manifest: `${name}/static-build`,
        native: [...accepted.values()],
        ...emittedGlobals && { emittedGlobals },
        classNames
      },
      { name: `${name} runtime (no native matcher)`, manifest: `${name}/runtime`, classNames }
    ]
  }))
  console.log(JSON.stringify({
    corpus: join(outDir, 'corpus.json'),
    entries,
    classNames: classNames.length,
    nativeAccepted: accepted.size,
    emittedAnimations: animationNames,
    rc88TimedOut
  }, null, 2))
}
