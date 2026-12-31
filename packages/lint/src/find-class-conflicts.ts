import { generateValidRules } from '@stet-css/validator'
import type { GeneratedRule, StetCSS } from '@stet-css/engine'
import { equalDeclarations, equalVariants } from './rule-signatures'

export interface ClassConflict {
  className: string
  conflicts: string[]
  /** The kept class comes earlier in the list and applies because it is `!important`. */
  important?: boolean
}

interface ClassRuleEntry {
  className: string
  rule: GeneratedRule
  index: number
}

/** The class's own `!` makes every declaration important; a utility can also mark single ones. */
function isImportantDeclaration(rule: GeneratedRule, property: string) {
  const value = (rule.declarations as Record<string, unknown> | undefined)?.[property]
  return Boolean(rule.important) || /!\s*important\s*$/i.test(String(value))
}

/**
 * Whether `entry` keeps none of its declarations beside `other`, which sets the same properties
 * under the same variants: for each property the important one applies, and the later one between
 * equals.
 */
function overrides(other: ClassRuleEntry, entry: ClassRuleEntry) {
  if (other === entry
    || !equalDeclarations(entry.rule.declarations, other.rule.declarations)
    || !equalVariants(entry.rule, other.rule)) return false
  const isLater = other.index > entry.index
  return Object.keys(entry.rule.declarations || {}).every((property) => {
    const isImportant = isImportantDeclaration(other.rule, property)
    return isImportant === isImportantDeclaration(entry.rule, property) ? isLater : isImportant
  })
}

export default function findClassConflicts(classNames: string[], css: StetCSS): ClassConflict[] {
  const entries = classNames.flatMap((className, index): ClassRuleEntry[] => {
    const rule = generateValidRules(className, css)[0]
    return rule ? [{ className, rule, index }] : []
  })
  const conflicts: ClassConflict[] = []
  for (const entry of entries) {
    // The one that applies is the overriding class no other overrides.
    const kept = entries
      .filter((other) => overrides(other, entry))
      .reduce<ClassRuleEntry | undefined>((winner, other) => !winner || overrides(other, winner) ? other : winner, undefined)
    if (!kept) continue
    conflicts.push({
      className: entry.className,
      conflicts: [kept.className],
      ...(kept.index < entry.index ? { important: true } : {})
    })
  }
  return conflicts
}
