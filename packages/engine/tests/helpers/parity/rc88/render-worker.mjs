/**
 * Renders parity requests with the rc.88 engine (`@master/css-engine@2.0.0-rc.88`, the release
 * StetCSS forked from) inside a worker thread, so `rc88-engine.ts` can stop a render that never
 * ends: rc.88 has no class nesting or variant branch limit, and some corpus classes take it
 * seconds or minutes.
 *
 * Messages in: `{ type: 'use', request }` keeps the manifest, native declarations and
 * emittedGlobals of one request; `{ type: 'render', id, classNames }` renders those classes into
 * a fresh engine and answers `{ id, stylesheet }` in the shape `engine-implementation.ts` defines.
 * Posts `{ type: 'ready' }` once rc.88 is loaded, so loading never counts against a render.
 * Plain JS so Node runs it without a transform.
 */
import { parentPort } from 'node:worker_threads'
import { Layer, MasterCSS as Rc88 } from '@master/css-engine'

/** @type {{ manifest: object, native?: 'all' | [string, string][], emittedGlobals?: object } | undefined} */
let current

function createNativeDeclarationMatcher(native) {
  if (native === undefined) return
  if (native === 'all') return () => true
  const accepted = new Set(native.map(([property, value]) => property + '\0' + value))
  return ({ property, value }) => accepted.has(property + '\0' + value)
}

/** Reads `text` first: the getter sorts `rules` into output order in place, as the TS engine's does. */
function snapshot(css) {
  const text = css.text
  const rules = []
  for (const entry of css.rules) {
    if (entry instanceof Layer) {
      for (const rule of entry.rules) rules.push({ layer: entry.name, text: rule.text })
    } else {
      rules.push({ layer: null, text: entry.text })
    }
  }
  return { rules, css: text }
}

function render(classNames) {
  let css
  try {
    css = Rc88.create({
      manifest: current.manifest,
      emittedGlobals: current.emittedGlobals && structuredClone(current.emittedGlobals),
      nativeDeclarationMatcher: createNativeDeclarationMatcher(current.native)
    })
    css.ensureClassRules(...classNames)
    return snapshot(css)
  } catch (error) {
    return {
      ...css ? snapshot(css) : { rules: [], css: '' },
      error: error instanceof Error ? `${error.name}: ${error.message}` : String(error)
    }
  }
}

parentPort.postMessage({ type: 'ready' })
parentPort.on('message', (message) => {
  if (message.type === 'use') {
    current = message.request
  } else {
    parentPort.postMessage({ id: message.id, stylesheet: render(message.classNames) })
  }
})
