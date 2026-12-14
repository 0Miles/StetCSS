// The source tests with `record-setup.ts` logging extraction inputs; run by `record.mjs`.
import { defineConfig } from 'vitest/config'
import config from '../../vitest.config'

export default defineConfig({
  ...config,
  test: {
    ...config.test,
    setupFiles: ['./tests/extraction-corpus/record-setup.ts'],
    exclude: [...config.test?.exclude ?? [], 'tests/extraction-corpus.test.ts', 'tests/deep-nesting.test.ts']
  }
})
