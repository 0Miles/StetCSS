import { generateValidRules } from '@stet-css/validator'
import type { StetCSS } from '@stet-css/engine'
import { equalDeclarations, equalVariants } from './rule-signatures'

export interface ElementClassConflict {
  /** Index of the added class in `addedClassNames`. */
  index: number
  className: string
  /** The classes the element always has that set the same properties under the same variants. */
  conflicts: string[]
}

/**
 * Pairs each class a binding may add to an element (`addedClassNames`, such as Vue's `:class` or
 * Svelte's `class:` directives) with the classes the element always has (`classNames`, its static
 * `class`) that it fully conflicts with, by the same test `findClassConflicts` applies inside one
 * list. The two never apply together as the binding intends: one always overrides the other.
 * A class added again under its own name is redundant, not a conflict, and is left out.
 */
export default function findElementClassConflicts(
  classNames: string[],
  addedClassNames: string[],
  css: StetCSS
): ElementClassConflict[] {
  const ruleOf = (className: string) => generateValidRules(className, css)[0]
  const staticRules = [...new Set(classNames)]
    .map((className) => ({ className, rule: ruleOf(className) }))
    .filter((entry) => Boolean(entry.rule))
  const conflicts: ElementClassConflict[] = []
  addedClassNames.forEach((className, index) => {
    const rule = ruleOf(className)
    if (!rule) return
    const conflicting = staticRules
      .filter((entry) => entry.className !== className
        && equalDeclarations(entry.rule.declarations, rule.declarations)
        && equalVariants(entry.rule, rule))
      .map((entry) => entry.className)
    if (conflicting.length) conflicts.push({ index, className, conflicts: conflicting })
  })
  return conflicts
}
