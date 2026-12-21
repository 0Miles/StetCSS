import { defineConfig } from 'vitest/config'
import config from '../../shared/vitest.config'

/**
 * The Rust binding's tests (`tests/binding/`), which need the local builds
 * `bun run build:source-binding` writes. `check:rust` builds them and runs this config, outside
 * turbo, so a change under `crates/` always reruns them.
 */
export default defineConfig({
  ...config,
  test: {
    ...config.test,
    include: ['tests/binding/**/*.test.ts'],
    exclude: []
  }
})
