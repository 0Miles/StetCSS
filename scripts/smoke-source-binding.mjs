// Loads one build of the source binding and extracts with it, as the CI build
// of each platform does before uploading it (#336): the text inputs of the
// extraction corpus must give `expected.json`, and the HTML scan cases their
// recorded classes and scripts. Needs only Node and the build, no install.
//
//   node scripts/smoke-source-binding.mjs --native <stet-css-source.node>
//   node scripts/smoke-source-binding.mjs --wasm <stet-css-source.wasm>

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const root = join(import.meta.dirname, '..')
const { values } = parseArgs({ options: { native: { type: 'string' }, wasm: { type: 'string' } } })
if (!values.native === !values.wasm) {
    console.error('usage: smoke-source-binding.mjs --native <file> | --wasm <file>')
    process.exit(1)
}

/** The Wasm module's plain exports, called as `packages/source/src/binding.ts` calls them. */
function wasmBinding(file) {
    const exports = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(file))).exports
    const encoder = new TextEncoder()
    const decoder = new TextDecoder()
    const call = (extract, content) => {
        const capacity = Math.max(content.length * 3, 1)
        const pointer = exports.alloc(capacity)
        try {
            const { written } = encoder.encodeInto(content, new Uint8Array(exports.memory.buffer, pointer, capacity))
            const len = extract(pointer, written)
            return decoder.decode(new Uint8Array(exports.memory.buffer, exports.output_ptr(), len))
        } finally {
            exports.dealloc(pointer, capacity)
        }
    }
    return {
        extractClassCandidates: (content) => call(exports.extract_class_candidates, content),
        scanHtmlClasses: (content) => call(exports.scan_html_classes, content),
    }
}

/** `decodeHTMLClassScan` in binding.ts. */
function decodeScan(text) {
    let index = text.indexOf('\n')
    const count = Number(text.slice(0, index++))
    const scripts = []
    for (let script = 0; script < count; script++) {
        const atEnd = text.indexOf('\n', index)
        const lengthEnd = text.indexOf('\n', atEnd + 1)
        const length = Number(text.slice(atEnd + 1, lengthEnd))
        scripts.push({ at: Number(text.slice(index, atEnd)), content: text.slice(lengthEnd + 1, lengthEnd + 1 + length) })
        index = lengthEnd + 1 + length
    }
    const rest = text.slice(index)
    return { classes: rest ? rest.split('\n') : [], scripts }
}

const file = resolve(values.native ?? values.wasm)
const binding = values.native ? createRequire(import.meta.url)(file) : wasmBinding(file)
const readJson = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))

const failures = []
const inputs = readJson('packages/source/tests/extraction-corpus/inputs.json')
const expected = readJson('packages/source/tests/extraction-corpus/expected.json')
let texts = 0
for (const [index, { fn, content }] of inputs.entries()) {
    if (fn !== 'text') continue
    texts++
    const output = binding.extractClassCandidates(content)
    const candidates = output ? output.split('\n') : []
    if (JSON.stringify(candidates) !== JSON.stringify(expected[index].candidates)) failures.push(`corpus #${index}`)
}
const cases = readJson('packages/source/tests/html-scan/cases.json')
for (const { name, html, classes, scripts } of cases) {
    if (JSON.stringify(decodeScan(binding.scanHtmlClasses(html))) !== JSON.stringify({ classes, scripts })) failures.push(`html-scan "${name}"`)
}

if (failures.length) {
    console.error(`error: ${file} differs on ${failures.length} inputs: ${failures.join(', ')}`)
    process.exit(1)
}
console.log(`${file}: ${texts} corpus text inputs and ${cases.length} HTML scan cases match (${process.platform}-${process.arch})`)
