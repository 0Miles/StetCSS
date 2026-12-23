import { getSourceBinding } from './binding'

/**
 * Class-like candidates in `content` (HTML, JSX, TS, Vue, Svelte, MDX), unvalidated, in order and
 * without duplicates. `crates/stet-css-source` holds the extraction.
 */
export function extractClassCandidates(content: string): string[] {
  return getSourceBinding().extractClassCandidates(content)
}

/** Adds the candidates `content` yields to `classes`, in order; one already there keeps its place. */
export function addClassCandidates(classes: Set<string>, content: string) {
  for (const candidate of extractClassCandidates(content)) classes.add(candidate)
}
