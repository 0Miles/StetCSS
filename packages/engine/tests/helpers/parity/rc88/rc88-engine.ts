/**
 * The rc.88 reference implementation: the parity corpus rendered by
 * `@master/css-engine@2.0.0-rc.88`, the release StetCSS forked from. Comparing it with the TS
 * engine shows where StetCSS's output has left rc.88; `expected-differences.ts` lists the
 * departures made on purpose (#304).
 *
 * Renders run in a worker (`render-worker.mjs`). A render that takes longer than its budget is
 * stopped and reported as that render's error, because rc.88 has no class nesting or variant
 * branch limit and some classes would otherwise never finish: `timeout` milliseconds for one
 * class, scaled by the class count (per 100 classes) for a whole case rendered together.
 */
import { once } from 'node:events'
import { Worker } from 'node:worker_threads'
import type { EngineImplementation, EngineParityOutput, EngineParityRequest, EngineParityStylesheet } from '../engine-implementation'

export interface Rc88Engine extends EngineImplementation {
  /** Stops the worker; the next render starts a new one. */
  close(): Promise<void>
}

export function timeoutError(budget: number) {
  return `Timeout: rc.88 rendered for longer than ${budget} ms`
}

export function createRc88Engine({ timeout = 500 }: { timeout?: number } = {}): Rc88Engine {
  let worker: Promise<Worker> | undefined
  let request: Pick<EngineParityRequest, 'manifest' | 'native' | 'emittedGlobals'> | undefined
  let nextId = 0

  async function start() {
    const started = new Worker(new URL('./render-worker.mjs', import.meta.url))
    started.unref()
    await once(started, 'message')
    started.postMessage({ type: 'use', request })
    return started
  }

  async function stop() {
    const stopping = worker
    worker = undefined
    await (await stopping)?.terminate()
  }

  async function renderInWorker(classNames: string[]): Promise<EngineParityStylesheet> {
    const running = await (worker ??= start())
    const id = nextId++
    const budget = Math.round(timeout * Math.max(1, classNames.length / 100))
    return new Promise((resolve, reject) => {
      const finish = () => {
        clearTimeout(timer)
        running.off('message', onMessage)
        running.off('error', onError)
      }
      const onMessage = (message: { id: number, stylesheet: EngineParityStylesheet }) => {
        if (message.id !== id) return
        finish()
        resolve(message.stylesheet)
      }
      const onError = (error: Error) => {
        finish()
        worker = undefined
        reject(error)
      }
      const timer = setTimeout(() => {
        finish()
        void stop()
        resolve({ rules: [], css: '', error: timeoutError(budget) })
      }, budget)
      running.on('message', onMessage)
      running.on('error', onError)
      running.postMessage({ type: 'render', id, classNames })
    })
  }

  return {
    name: 'rc.88',
    async render({ manifest, native, emittedGlobals, classNames }): Promise<EngineParityOutput> {
      request = { manifest, native, emittedGlobals }
      if (worker) (await worker).postMessage({ type: 'use', request })
      const classes: EngineParityOutput['classes'] = []
      for (const className of classNames) {
        classes.push({ className, ...await renderInWorker([className]) })
      }
      return { classes, stylesheet: await renderInWorker(classNames) }
    },
    close: stop
  }
}
