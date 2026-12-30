import { expect, test } from 'vitest'
import LayerScopePlugin from '../../src/plugins/layer-scope'

/**
 * Guards the plugins of a project against being reordered by a config that does not hold this one,
 * as Vite resolves for a project with `stetCSS()` in `worker.plugins` only (review 8 of #352).
 * Reverse check: leaving out the `from !== -1` check in `configResolved` reds only this test.
 */
test('leaves a plugin list without the layer scope plugin as it is', () => {
  const plugins = ['project', 'vite:css-post', 'vite:load-fallback'].map((name) => ({ name }))
  const config = { plugins: [...plugins] }

  ;(LayerScopePlugin({}) as any).configResolved(config)

  expect(config.plugins).toEqual(plugins)
})
