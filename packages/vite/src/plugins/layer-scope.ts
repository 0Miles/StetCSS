import type { Plugin, Rollup } from 'vite'
import type { PluginContext } from '../core'
import { createFileKey } from '../utils/file-key'
import { readLeadingLayerNames } from '../utils/layer-order'
import { getScanner } from '../utils/scanner-context'
import { restoreScopedLayers, scopeLayers } from '../utils/scoped-layers'
import { getSlotSelector } from '../utils/slot'

/** The stylesheets Vite's CSS plugins handle. */
const CSS_REQUEST_RE = /\.(?:css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/
/** Requests whose CSS goes into a script or HTML, not into a CSS asset. */
const NO_ASSET_QUERY_RE = /[?&](?:inline|inline-css|raw|url|worker|sharedworker|commonjs-proxy)\b/

/**
 * Whether Lightning CSS minifies the CSS assets of the environment `pluginContext` builds: Vite's
 * default since it bundles with Rolldown, an option before. esbuild, the default until then, moves
 * no layer rules.
 */
function isMinifiedByLightningCSS({ environment, meta }: Rollup.TransformPluginContext) {
  const { cssMinify } = environment.config.build
  return cssMinify === 'lightningcss' || (cssMinify === true && 'rolldownVersion' in meta)
}

/**
 * Keeps Lightning CSS from moving `@layer` rules across the placeholder (`scoped-layers.ts`).
 * A plugin without `enforce` transforms a stylesheet after Vite and the project's PostCSS plugins
 * compiled it, which therefore see the names as written, and before Vite collects it.
 */
export default function LayerScopePlugin(context: PluginContext): Plugin {
  return {
    name: 'stet-css:layer-scope',
    apply: 'build',
    transform(code, id) {
      if (!CSS_REQUEST_RE.test(id) || NO_ASSET_QUERY_RE.test(id)) return
      if (!isMinifiedByLightningCSS(this)) return
      const leadingLayerNames = readLeadingLayerNames(code)
      if (leadingLayerNames !== undefined) (context.leadingLayerNames ??= new Map()).set(id, leadingLayerNames)
      const scoped = scopeLayers(code, createFileKey(context, id), getSlotSelector(getScanner(context).slotCSSRule))
      return scoped === code ? undefined : { code: scoped, map: null }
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
