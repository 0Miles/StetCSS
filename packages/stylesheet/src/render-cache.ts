import { renderCompiledManifestCSS, type RenderCompiledManifestCSSOptions, type RenderCompiledManifestCSSResult } from './render'

/** Enough for a Vite build, which alternates between every discovered entry and the registered ones. */
const RENDERS_PER_OWNER = 2

const rendersByOwner = new WeakMap<object, Map<string, RenderCompiledManifestCSSResult>>()

/**
 * `renderCompiledManifestCSS`, keeping the last results for `owner` (a build's scanner): a Vite
 * build asks for the same CSS several times, for the digest that names the asset and for the CSS
 * it splices in. The key holds everything the render reads, by content, because each extraction
 * builds a new manifest object. Callers share the result, so they must not write to it.
 */
export function renderCompiledManifestCSSOnce(
  owner: object,
  options: Omit<RenderCompiledManifestCSSOptions, 'classNames' | 'emittedGlobals'> & { classNames: string[] }
): RenderCompiledManifestCSSResult {
  const { manifest, classNames, nativeCSS, includeGeneratedCSS } = options
  const key = JSON.stringify([includeGeneratedCSS, nativeCSS, classNames, manifest])
  let renders = rendersByOwner.get(owner)
  if (!renders) rendersByOwner.set(owner, renders = new Map())

  const result = renders.get(key) ?? renderCompiledManifestCSS({ manifest, classNames, nativeCSS, includeGeneratedCSS })
  // Reinserting makes the key the most recent one; the first key is then the oldest.
  renders.delete(key)
  renders.set(key, result)
  if (renders.size > RENDERS_PER_OWNER) renders.delete(renders.keys().next().value!)
  return result
}
