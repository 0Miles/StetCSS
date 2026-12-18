import { addClassCandidates, extractClassCandidates } from '../extract-class-candidates'

export function addClassString(
  classes: Set<string>,
  value: string | undefined | null,
  cache?: Map<string, string[]>
) {
  if (!value) return
  if (!cache) {
    addClassCandidates(classes, value)
    return
  }
  let classNames = cache.get(value)
  if (!classNames) {
    classNames = extractClassCandidates(value)
    cache.set(value, classNames)
  }
  for (const className of classNames) {
    if (className) classes.add(className)
  }
}

/**
 * Adds the candidates of `value` to `classes` unless `added` shows this value was added to the same
 * `classes` already: adding it again would add nothing. One `added` set belongs to one `classes`.
 */
export function addClassStringOnce(classes: Set<string>, value: string | undefined | null, added: Set<string>) {
  if (!value || added.has(value)) return
  added.add(value)
  addClassCandidates(classes, value)
}
