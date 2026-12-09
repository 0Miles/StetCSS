/**
 * Regenerates `fixtures/engine-tests.corpus.json`, the parity corpus cases the engine tests
 * supply, by running the engine tests once while recording what they ask of the engine. Run it
 * after adding or changing engine tests: `bun run --filter @stet-css/engine parity:record`.
 */
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const packageRoot = fileURLToPath(new URL('../../..', import.meta.url))

export default defineConfig({
  root: packageRoot,
  test: {
    include: ['tests/**/*.test.ts'],
    exclude: ['tests/engine-parity.test.ts'],
    setupFiles: [fileURLToPath(new URL('./record-setup.ts', import.meta.url))],
    globalSetup: [fileURLToPath(new URL('./record-global.ts', import.meta.url))]
  }
})
