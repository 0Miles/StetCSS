/** The placeholder rule's selector, `#stet-css-slot`. */
export function getSlotSelector(slotCSSRule: string) {
  return slotCSSRule.slice(0, slotCSSRule.indexOf('{'))
}

/**
 * The build placeholder for the generated CSS. Vite names the CSS asset after its content
 * before `generateBundle` splices the generated CSS in, so the placeholder carries the
 * build's digest (`createBuildDigest`): the file name then changes when the spliced CSS does.
 *
 * `entryKey` tells the placeholders of several entries apart, in selector and value: a CSS
 * minifier drops a rule when a later one has the same selector and properties, which would move
 * the generated CSS from the first entry to the last.
 */
export function createSlotCSSRule(slotCSSRule: string, digest: string, entryKey = '') {
  const selector = getSlotSelector(slotCSSRule)
  return entryKey ? `${selector}.e${entryKey}{--slot:${digest}-${entryKey}}` : `${selector}{--slot:${digest}}`
}

/**
 * Matches every build placeholder, minified or as an unminified build prints it
 * (`#stet-css-slot {\n  --slot: h…;\n}`); the first group is the digest it carries.
 */
export function createSlotCSSRulePattern(slotCSSRule: string) {
  const selector = getSlotSelector(slotCSSRule).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`${selector}(?:\\.\\w+)?\\s*\\{\\s*--slot\\s*:\\s*(\\w+)(?:-\\w+)?\\s*;?\\s*\\}`, 'g')
}
