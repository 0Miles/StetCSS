import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import type { HTMLClassScan, HTMLScript } from './adapters/html'

/**
 * The Rust extraction of `crates/stet-css-source` (#335), loaded as a napi addon for this
 * platform or, failing that, as a Wasm module. Results match `extractClassCandidates` and
 * `scanHTMLClasses`: the extraction corpus is the contract on both sides.
 */
export interface SourceBinding {
  readonly kind: 'native' | 'wasm'
  /** Where the binding was loaded from: a package name or a file. */
  readonly from: string
  extractClassCandidates(content: string): string[]
  scanHTMLClasses(content: string): HTMLClassScan
}

export interface SourceBindingOptions {
  /** Try the native addon. Default: unless `STET_CSS_SOURCE_BINDING` is `wasm`. */
  native?: boolean
  /** Try the Wasm module. Default: unless `STET_CSS_SOURCE_BINDING` is `native`. */
  wasm?: boolean
}

/** What the addon and the Wasm module both give: one encoded string per call. */
interface EncodedBinding {
  extractClassCandidates(content: string): string
  scanHtmlClasses(content: string): string
}

const BINDING_ENV = 'STET_CSS_SOURCE_BINDING'

const require = createRequire(import.meta.url)

function decodeCandidates(text: string): string[] {
  return text ? text.split('\n') : []
}

/** Reads what `encode::html_classes` in the binding crate writes. */
export function decodeHTMLClassScan(text: string): HTMLClassScan {
  let index = text.indexOf('\n')
  const count = Number(text.slice(0, index))
  index++
  const scripts: HTMLScript[] = []
  for (let script = 0; script < count; script++) {
    const atEnd = text.indexOf('\n', index)
    const at = Number(text.slice(index, atEnd))
    const lengthEnd = text.indexOf('\n', atEnd + 1)
    const length = Number(text.slice(atEnd + 1, lengthEnd))
    scripts.push({ at, content: text.slice(lengthEnd + 1, lengthEnd + 1 + length) })
    index = lengthEnd + 1 + length
  }
  return { classes: decodeCandidates(text.slice(index)), scripts }
}

/** The C library of this Linux process: musl when the running Node reports no glibc. */
function linuxLibc(): 'glibc' | 'musl' {
  const report = process.report?.getReport() as { header?: { glibcVersionRuntime?: string } } | undefined
  return report?.header?.glibcVersionRuntime ? 'glibc' : 'musl'
}

/**
 * The platform package that ships the addon for this process, as `optionalDependencies` lists
 * them (`packages/source-<platform>-<arch>[-gnu|-musl]`, #336).
 */
export function nativePackageName(
  platform: string = process.platform,
  arch: string = process.arch,
  libc: 'glibc' | 'musl' = platform === 'linux' ? linuxLibc() : 'glibc'
): string {
  if (platform === 'linux') return `@stet-css/source-linux-${arch}-${libc === 'glibc' ? 'gnu' : 'musl'}`
  return `@stet-css/source-${platform}-${arch}`
}

function fromEncoded(kind: SourceBinding['kind'], from: string, binding: EncodedBinding): SourceBinding {
  return {
    kind,
    from,
    extractClassCandidates: (content) => decodeCandidates(binding.extractClassCandidates(content)),
    scanHTMLClasses: (content) => decodeHTMLClassScan(binding.scanHtmlClasses(content))
  }
}

interface WasmExports {
  memory: WebAssembly.Memory
  alloc(len: number): number
  dealloc(pointer: number, len: number): void
  output_ptr(): number
  extract_class_candidates(pointer: number, len: number): number
  scan_html_classes(pointer: number, len: number): number
}

/** The plain exports of the Wasm build (`src/wasm.rs` in the binding crate). */
function instantiateWasm(bytes: Uint8Array<ArrayBuffer>): EncodedBinding {
  const exports = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports as unknown as WasmExports
  const encoder = new TextEncoder()
  const decoder = new TextDecoder()
  const call = (extract: (pointer: number, len: number) => number, content: string) => {
    // UTF-8 takes at most three bytes per UTF-16 unit.
    const capacity = Math.max(content.length * 3, 1)
    const pointer = exports.alloc(capacity)
    try {
      const { written } = encoder.encodeInto(content, new Uint8Array(exports.memory.buffer, pointer, capacity))
      const len = extract(pointer, written)
      // Read the memory buffer again: the call may have grown it.
      return decoder.decode(new Uint8Array(exports.memory.buffer, exports.output_ptr(), len))
    } finally {
      exports.dealloc(pointer, capacity)
    }
  }
  return {
    extractClassCandidates: (content) => call(exports.extract_class_candidates, content),
    scanHtmlClasses: (content) => call(exports.scan_html_classes, content)
  }
}

function message(error: unknown) {
  return error instanceof Error ? error.message.split('\n')[0] : String(error)
}

function optionsFromEnv(): Required<SourceBindingOptions> {
  const value = process.env[BINDING_ENV]
  if (value === undefined || value === '') return { native: true, wasm: true }
  if (value === 'native') return { native: true, wasm: false }
  if (value === 'wasm') return { native: false, wasm: true }
  throw new Error(`@stet-css/source: ${BINDING_ENV} must be "native" or "wasm", not ${JSON.stringify(value)}.`)
}

/**
 * Loads the binding: the platform package's addon, then a local build
 * (`bun run build:source-binding` writes `native/` and `wasm/` next to `src/` and `dist/`), then
 * the Wasm module. Throws with every attempt's reason when none loads.
 */
export function loadSourceBinding(options: SourceBindingOptions = {}): SourceBinding {
  const env = options.native === undefined || options.wasm === undefined ? optionsFromEnv() : undefined
  const tryNative = options.native ?? env!.native
  const tryWasm = options.wasm ?? env!.wasm
  const turnedOff = (option: boolean | undefined, value: string) =>
    option === false ? 'turned off' : `turned off by ${BINDING_ENV}=${value}`
  const failures: string[] = []

  if (tryNative) {
    const packageName = nativePackageName()
    for (const specifier of [packageName, '../native/stet-css-source.node']) {
      try {
        return fromEncoded('native', specifier, require(specifier) as EncodedBinding)
      } catch (error) {
        failures.push(`native (${specifier}): ${message(error)}`)
      }
    }
  } else {
    failures.push(`native: ${turnedOff(options.native, 'wasm')}`)
  }

  if (tryWasm) {
    const file = fileURLToPath(new URL('../wasm/stet-css-source.wasm', import.meta.url))
    try {
      return fromEncoded('wasm', file, instantiateWasm(new Uint8Array(readFileSync(file))))
    } catch (error) {
      failures.push(`wasm (${file}): ${message(error)}`)
    }
  } else {
    failures.push(`wasm: ${turnedOff(options.wasm, 'native')}`)
  }

  throw new Error([
    `@stet-css/source could not load its Rust extraction for ${process.platform}-${process.arch}:`,
    ...failures.map((failure) => `- ${failure}`),
    `Reinstall dependencies so the platform package installs, or set ${BINDING_ENV}=wasm to use the Wasm module.`
  ].join('\n'))
}

let binding: SourceBinding | undefined

/** The binding this process uses, loaded on the first call, never at import. */
export function getSourceBinding(): SourceBinding {
  return binding ??= loadSourceBinding()
}
