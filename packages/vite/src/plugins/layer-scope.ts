import type { Plugin, Rollup } from 'vite'
import type { PluginContext } from '../core'
import { createFileKey } from '../utils/file-key'
import { getScanner } from '../utils/scanner-context'
import { blankScopedLayers, restoreScopedLayers, scopeLayers } from '../utils/scoped-layers'
import { getSlotSelector } from '../utils/slot'

const PLUGIN_NAME = 'stet-css:layer-scope'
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
 * It has to transform a stylesheet last, right before `vite:css-post` collects it: the project's
 * PostCSS plugins and other Vite plugins see the names as written then, and what they add is scoped
 * too. No `enforce` or hook order gives that place, as plugins without them run in listed order.
 */
export default function LayerScopePlugin(context: PluginContext): Plugin {
  return {
    name: PLUGIN_NAME,
    apply: 'build',
    configResolved(config) {
      const plugins = config.plugins as Plugin[]
      const from = plugins.findIndex(({ name }) => name === PLUGIN_NAME)
      const to = plugins.findIndex(({ name }) => name === 'vite:css-post')
      if (from !== -1 && from < to) plugins.splice(to - 1, 0, ...plugins.splice(from, 1))
    },
    transform(code, id) {
      if (!CSS_REQUEST_RE.test(id) || NO_ASSET_QUERY_RE.test(id)) return
      if (!isMinifiedByLightningCSS(this)) return
      const scoped = scopeLayers(code, createFileKey(context, id, code), getSlotSelector(getScanner(context).slotCSSRule))
      return scoped === code ? undefined : { code: scoped, map: null }
    },
    generateBundle: {
      // `style-entry-build.ts` restores the CSS assets it sees. Vite emits others later
      // (`build.cssCodeSplit: false`) or puts the CSS into a script (IIFE and UMD builds).
      order: 'post',
      handler(_options, bundle) {
        for (const output of Object.values(bundle)) {
          if (output.type === 'chunk') {
            const code = blankScopedLayers(output.code)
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
