/** The placeholder rule's selector, `#stet-css-slot`. */
export function getSlotSelector(slotCSSRule: string) {
  return slotCSSRule.slice(0, slotCSSRule.indexOf('{'))
}

/**
 * The build placeholder for the generated CSS. Vite names the CSS asset after its content
 * before `generateBundle` splices the generated CSS in, so the placeholder carries the
 * build's digest (`createBuildDigest`): the file name then changes when the spliced CSS does.
 *
 * `entryKey` tells the placeholders of several entries apart, in the property name: a CSS minifier
 * drops a rule when a later one has the same selector and properties, which would move the
 * generated CSS from the first entry to the last. The selector stays an ID alone, which PostCSS
 * plugins that rename classes leave as it is.
 */
export function createSlotCSSRule(slotCSSRule: string, digest: string, entryKey = '') {
  return `${getSlotSelector(slotCSSRule)}{--slot${entryKey && `-${entryKey}`}:${digest}}`
}

/**
 * Matches a build placeholder, minified or as an unminified build prints it
 * (`#stet-css-slot {\n  --slot: h…;\n}`). A minifier can join those of several entries in one rule.
 */
export function getSlotCSSRuleSource(slotCSSRule: string) {
  const selector = getSlotSelector(slotCSSRule).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return `${selector}\\s*\\{(?:\\s*--slot(?:-\\w+)?\\s*:\\s*\\w+\\s*;?)+\\s*\\}`
}

/** The digests the placeholder `slotRule` carries. */
export function readSlotDigests(slotRule: string) {
  return Array.from(slotRule.matchAll(/--slot(?:-\w+)?\s*:\s*(\w+)/g), (match) => match[1])
}
