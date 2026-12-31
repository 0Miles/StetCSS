import { ESLint } from 'eslint'
import { expect, test } from 'vitest'
import plugin from '../../src'

/**
 * Fault: with the recommended config, `eslint --fix` left `p:2rem` of `p:1rem! p:2rem`, whichever
 * came first in the source, although the browser applies `p:1rem!`. The written order `p:2rem p:1rem!`
 * failed too: `sort-classes` puts the important class first, and the next pass removed it.
 *
 * Reverse check: comparing positions only in `packages/lint/src/find-class-conflicts.ts` (and
 * rebuilding lint) turns both rows red.
 */
test.each(['p:1rem! p:2rem', 'p:2rem p:1rem!'])('#360 recommended autofix keeps the important class of %s', async (classes) => {
  const eslint = new ESLint({ fix: true, overrideConfigFile: true, overrideConfig: [plugin.configs.recommended] })
  const [result] = await eslint.lintText(`clsx('${classes}')`, { filePath: 'fixture.js' })
  // `p:md` is the canonical spelling of `p:1rem`.
  expect(result.output).toBe(`clsx('p:md!')`)
  expect(result.messages).toEqual([])
})
