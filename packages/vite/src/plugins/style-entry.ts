import type { Plugin } from 'vite'
import { VIRTUAL_CSS_ID } from '@stet-css/integration/style-module'
import type { PluginContext } from '../core'
import getExtractedCSS from '../utils/extracted-css'
import {
  collectStyleCSSDependencies,
  createStyleCSSHostSource,
  isStetCSSPackageStyleFile,
  isStyleCSSRequest,
  removeStetStyleDirectives,
  resolveStetStyleSource
} from '@stet-css/stylesheet'
import { updateStyleCSSSource } from '../utils/register-style-source'
import { getEnvironmentName } from '../utils/environment'
import { getProjectDir } from '../utils/project-dir'
import { markHostLayers } from '../utils/layer-order'
import { createBuildPlaceholder } from '../utils/build-digest'
import { invalidateEmittedGlobalsModule } from '../utils/emitted-globals-module'

const RESOLVED_VIRTUAL_CSS_ID = '\0' + VIRTUAL_CSS_ID

function markPlaceholderEmitted(context: PluginContext, pluginContext: unknown) {
  context.virtualCSSPlaceholderEnvironments ??= new Set()
  context.virtualCSSPlaceholderEnvironments.add(getEnvironmentName(pluginContext))
}

export default function StyleEntryPlugin(context: PluginContext): Plugin {
  return {
    name: 'stet-css:style-entry',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL_CSS_ID || id === RESOLVED_VIRTUAL_CSS_ID) {
        return RESOLVED_VIRTUAL_CSS_ID
      }
    },
    async load(id) {
      if (id !== RESOLVED_VIRTUAL_CSS_ID) return

      context.virtualCSSImporters ??= new Set()
      context.virtualCSSImporters.add(RESOLVED_VIRTUAL_CSS_ID)

      if (context.config?.command === 'serve') return await getExtractedCSS(context)
      const { placeholder } = await createBuildPlaceholder(context, id)
      markPlaceholderEmitted(context, this)
      return placeholder
    },
    async transform(code, id) {
      if (id.startsWith('\0')) return
      if (!isStyleCSSRequest(id)) return
      const projectDir = getProjectDir(context)
      const dependencies = new Set<string>()
      let resolvedStyleSource: ReturnType<typeof resolveStetStyleSource>
      try {
        resolvedStyleSource = resolveStetStyleSource(id, code, projectDir)
      } catch (error) {
        for (const dependency of collectStyleCSSDependencies(id, code, projectDir)) {
          dependencies.add(dependency)
          this.addWatchFile?.(dependency)
        }
        throw error
      }
      if (!resolvedStyleSource) return

      for (const dependency of collectStyleCSSDependencies(id, code, projectDir)) {
        dependencies.add(dependency)
        this.addWatchFile?.(dependency)
      }

      if (isStetCSSPackageStyleFile(id, projectDir)) {
        return {
          code: removeStetStyleDirectives(code).code,
          map: null
        }
      }

      const { result, changed: registrationChanged } = await updateStyleCSSSource(context, id, code)
      for (const dependency of result.dependencies) {
        if (dependencies.has(dependency)) continue
        this.addWatchFile?.(dependency)
      }

      if (context.config?.command === 'serve') {
        const stetSource = await getExtractedCSS(context)
        context.virtualCSSImporters ??= new Set()
        context.virtualCSSImporters.add(id)
        // A first registration, or an edit the hot-update hook did not register already: the
        // entry's theme and directives decide the emitted variables.
        if (registrationChanged) invalidateEmittedGlobalsModule(context.server)
        return { code: createStyleCSSHostSource(code, { stetSource }), map: null }
      }

      const { entryKey, slotRule, placeholder } = await createBuildPlaceholder(context, id)
      markPlaceholderEmitted(context, this)
      // generateBundle splices the CSS into the placeholder later; its layers come from the entry,
      // and generateBundle adds the other entries' leading layers once all of them registered. The
      // placeholder's own layer blocks go in afterwards: they include layers of other entries,
      // which must not be declared ahead of a kept import.
      const hostSource = createStyleCSSHostSource(code, {
        stetSource: slotRule,
        stetLayerSource: resolvedStyleSource.source
      }).replace(slotRule, () => placeholder)
      return {
        // Vite hoists the kept imports past the layers declared ahead of them; generateBundle
        // declares those first again.
        code: markHostLayers(hostSource, entryKey, context.hostLayers ??= new Map()),
        map: null
      }
    }
  }
}
