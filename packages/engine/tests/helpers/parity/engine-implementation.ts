/**
 * The contract every engine implementation renders the parity corpus through, and the TS
 * engine's adapter. The input and output are plain data so the Rust engine (through its Node
 * binding or Wasm) can implement `render` without sharing objects with the TS engine.
 */
import type { StetCSSManifest } from '@stet-css/schema/manifest'
import StetCSS, { type NativeCSSDeclarationMatcher } from '../../../src/core'
import type { StetCSSEmittedGlobals } from '../../../src/emitted-globals'
import Layer from '../../../src/layer'
import type { ParityNativeDeclarations } from './corpus'

export interface EngineParityRequest {
  manifest: StetCSSManifest
  native?: ParityNativeDeclarations
  emittedGlobals?: StetCSSEmittedGlobals
  classNames: string[]
}

/** One rule of the output; `layer` is `null` for a rule outside every layer (keyframes). */
export interface EngineParityRule {
  layer: string | null
  text: string
}

/** The rules in output order and the CSS text they make; `error` when rendering threw. */
export interface EngineParityStylesheet {
  rules: EngineParityRule[]
  css: string
  error?: string
}

export interface EngineParityOutput {
  /** Each class rendered alone into a fresh engine, in request order. */
  classes: ({ className: string } & EngineParityStylesheet)[]
  /** Every class of the request rendered together into one engine, in request order. */
  stylesheet: EngineParityStylesheet
}

export interface EngineImplementation {
  name: string
  render(request: EngineParityRequest): EngineParityOutput | Promise<EngineParityOutput>
}

export function createNativeDeclarationMatcher(native: ParityNativeDeclarations | undefined): NativeCSSDeclarationMatcher | undefined {
  if (native === undefined) return
  if (native === 'all') return () => true
  const accepted = new Set(native.map(([property, value]) => property + '\0' + value))
  return ({ property, value }) => accepted.has(property + '\0' + value)
}

function errorText(error: unknown) {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error)
}

function snapshot(css: StetCSS): EngineParityStylesheet {
  const text = css.text
  const rules: EngineParityRule[] = []
  for (const entry of css.rules) {
    if (entry instanceof Layer) {
      for (const rule of entry.rules) rules.push({ layer: entry.name, text: rule.text })
    } else {
      rules.push({ layer: null, text: entry.text })
    }
  }
  return { rules, css: text }
}

function renderInto(request: EngineParityRequest, classNames: string[]): EngineParityStylesheet {
  let css: StetCSS | undefined
  try {
    css = StetCSS.create({
      manifest: request.manifest,
      emittedGlobals: request.emittedGlobals && JSON.parse(JSON.stringify(request.emittedGlobals)) as StetCSSEmittedGlobals,
      nativeDeclarationMatcher: createNativeDeclarationMatcher(request.native)
    })
    css.ensureClassRules(...classNames)
    return snapshot(css)
  } catch (error) {
    return { ...css ? snapshot(css) : { rules: [], css: '' }, error: errorText(error) }
  }
}

/** The TS engine in `src/`, the reference every other implementation is compared with. */
export const tsEngine: EngineImplementation = {
  name: 'ts',
  render(request) {
    return {
      classes: request.classNames.map((className) => ({ className, ...renderInto(request, [className]) })),
      stylesheet: renderInto(request, request.classNames)
    }
  }
}
