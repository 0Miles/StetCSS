import { defineConfig } from 'vitest/config'
import config from '../../shared/vitest.config'

// `tests/binding/` needs the Rust binding built; `vitest.binding.config.ts` runs it.
export default defineConfig({
  ...config,
  test: {
    ...config.test,
    exclude: [...(config.test?.exclude ?? []), 'tests/binding/**']
  }
})
