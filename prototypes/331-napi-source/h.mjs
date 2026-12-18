// usage: node h.mjs <mode> [fixture=large-2000]
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
const S = '/private/tmp/claude-501/s/920802748069/scratchpad'
const [mode, id = 'large-2000'] = process.argv.slice(2)
const entries = Object.entries(JSON.parse(readFileSync(`${S}/p329/${id}.json`, 'utf8')))
const paths = entries.map(([k]) => `${S}/p329/ws/${id}/${k}`)
const h = createHash('sha256')
const outs = []
const record = (i, out) => { outs[i] = out }
let union
let run
if (mode.startsWith('ts')) {
  const { extractSourceClassCandidates } = await import('/Users/user/StetCSS/packages/source/dist/index.js')
  const read = mode === 'ts-read'
  run = async () => { for (let i = 0; i < entries.length; i++) record(i, await extractSourceClassCandidates({ source: '/w/' + entries[i][0], content: read ? readFileSync(paths[i], 'utf8') : entries[i][1] })) }
} else if (mode.startsWith('n')) {
  const n = createRequire(import.meta.url)(`${S}/p331/proto.node`)
  const par = mode.endsWith('p')
  run = {
    n1: () => entries.forEach(([, c], i) => record(i, n.extractHtmlContent(c))),
    n1j: () => entries.forEach(([, c], i) => { const s = n.extractHtmlContentJoined(c); record(i, s ? s.split('\n') : []) }),
    n2: () => paths.forEach((p, i) => record(i, n.extractHtmlFile(p))),
    n2j: () => paths.forEach((p, i) => { const s = n.extractHtmlFileJoined(p); record(i, s ? s.split('\n') : []) }),
    n3s: () => n.extractHtmlBatch(paths, false).forEach((o, i) => record(i, o)),
    n3p: () => n.extractHtmlBatch(paths, true).forEach((o, i) => record(i, o)),
    n3js: () => n.extractHtmlBatchJoined(paths, false).forEach((s, i) => record(i, s ? s.split('\n') : [])),
    n3jp: () => n.extractHtmlBatchJoined(paths, true).forEach((s, i) => record(i, s ? s.split('\n') : [])),
    n3cs: () => n.extractHtmlBatchContentsJoined(entries.map(e => e[1]), false).forEach((s, i) => record(i, s ? s.split('\n') : [])),
    n3cp: () => n.extractHtmlBatchContentsJoined(entries.map(e => e[1]), true).forEach((s, i) => record(i, s ? s.split('\n') : [])),
    n4s: () => { union = n.extractHtmlUnion(paths, false) },
    n4p: () => { union = n.extractHtmlUnion(paths, true) },
    ncore: () => { union = []; console.error('core', n.coreMs(entries.map(e => e[1]))) },
  }[mode]
} else if (mode.startsWith('w')) {
  const { instance } = await WebAssembly.instantiate(readFileSync(`${S}/p331/proto.wasm`))
  const x = instance.exports
  const enc = new TextEncoder(), dec = new TextDecoder()
  const call = (text) => {
    const cap = text.length * 3
    const p = x.alloc(cap)
    const { written } = enc.encodeInto(text, new Uint8Array(x.memory.buffer, p, cap))
    const len = x.extract(p, written)
    x.dealloc(p, cap)
    return dec.decode(new Uint8Array(x.memory.buffer, x.out_ptr(), len))
  }
  run = {
    w1: () => entries.forEach(([, c], i) => { const s = call(c); record(i, s ? s.split('\n') : []) }),
    w3: () => call(entries.map(e => e[1]).join('\0')).split('\0').forEach((s, i) => record(i, s ? s.split('\n') : [])),
  }[mode]
}
const t = performance.now()
await run()
const ms = performance.now() - t
outs.forEach((o, i) => h.update(entries[i][0] + '\0' + o.join('\n') + '\0'))
console.log(JSON.stringify({ mode, ms: +ms.toFixed(1), hash: union ? `union:${union.length}` : h.digest('hex').slice(0, 16) }))
