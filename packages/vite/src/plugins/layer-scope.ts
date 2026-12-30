import type { Plugin } from 'vite'
import type { PluginContext } from '../core'
import { createFileKey } from '../utils/file-key'
import { restoreScopedLayers, scopeLayers } from '../utils/scoped-layers'

/** The stylesheets Vite's CSS plugins handle. */
const CSS_REQUEST_RE = /\.(?:css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/
/** Requests whose CSS goes into a script or HTML, not into a CSS asset. */
const NO_ASSET_QUERY_RE = /[?&](?:inline|inline-css|raw|url|worker|sharedworker|commonjs-proxy)\b/

/**
 * Keeps the CSS minifier from moving `@layer` blocks across the placeholder (`scoped-layers.ts`).
 * A plugin without `enforce` transforms a stylesheet after Vite and the project's PostCSS plugins
 * compiled it, which therefore see the names as written, and before Vite collects it.
 */
export default function LayerScopePlugin(context: PluginContext): Plugin {
  return {
    name: 'stet-css:layer-scope',
    apply: 'build',
    transform(code, id) {
      if (!code.includes('@layer') || !CSS_REQUEST_RE.test(id) || NO_ASSET_QUERY_RE.test(id)) return
      return { code: scopeLayers(code, createFileKey(context, id)), map: null }
    },
    generateBundle: {
      // `style-entry-build.ts` restores the CSS assets it sees. Vite emits others later
      // (`build.cssCodeSplit: false`) or puts the CSS into a script (IIFE and UMD builds).
      order: 'post',
      handler(_options, bundle) {
        for (const output of Object.values(bundle)) {
          if (output.type === 'chunk') {
            const code = restoreScopedLayers(output.code)
            if (code !== output.code) output.code = code
          } else if (/\.(?:css|html)$/.test(output.fileName)) {
            const source = String(output.source)
            const restored = restoreScopedLayers(source)
            if (restored !== source) output.source = restored
          }
        }
      }
    }
  }
}
