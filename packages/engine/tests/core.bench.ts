import { bench, describe } from 'vitest'
import defaultManifestJSON from '@stet-css/preset/default-manifest.json' with { type: 'json' }
import type { StetCSSManifest } from '@stet-css/schema/manifest'
import UtilityType from '@stet-css/schema/utility-type'
import { StetCSS } from '../src'
import { compileManifest } from '../src/compile-manifest'

const defaultManifest = defaultManifestJSON as unknown as StetCSSManifest
const options = {
  nativeDeclarationMatcher: () => true
}

const runtimeClassNames = [
  'block',
  'text-center',
  'bg:red-60',
  'fg:primary',
  'm:1rem',
  'pb:2rem:not(:last)',
  'text-center_td:not(:first)',
  'w:calc(var(--h)|/|var(--w)*100%)',
  'grid-cols:3',
  'hidden@sm',
  'b:1px|solid|line',
  'font:.75rem',
  'round',
  'fixed',
  'animation:fade|1s',
  'translate:-md',
  'bg:linear-gradient(current,black)',
  'user-select:none',
  'width:1rem',
  'flex@sm'
]

const benchOptions = {
  time: 500,
  warmupTime: 100
}

let sink = 0

function createPatternBenchmarkManifest(prefix: (index: number) => string): StetCSSManifest {
  const utilities = Array.from({ length: 100 }, (_, index) => ({
    id: `icon-${index}<left|right>`,
    name: `icon-${index}<left|right>`,
    type: UtilityType.Semantic,
    order: index,
    emit: {
      type: 'static',
      rules: [{
        declarations: {
          'grid-area': null
        }
      }]
    },
    matchers: [{
      type: 'pattern',
      prefix: prefix(index),
      values: ['left', 'right']
    }]
  }))

  return {
    version: 1,
    settings: {
      modes: []
    },
    utilities
  }
}

const indexedPatternManifest = createPatternBenchmarkManifest((index) => `icon-${index}-`)
// A boundary inside a name (`_`) is indexed by the name before it; one leading the name is not.
const boundaryPatternManifest = createPatternBenchmarkManifest((index) => `icon-${index}_`)
const fallbackPatternManifest = createPatternBenchmarkManifest((index) => `_icon-${index}-`)
const indexedPatternClassNames = Array.from({ length: 100 }, (_, index) => `icon-${index}-left`)
const boundaryPatternClassNames = Array.from({ length: 100 }, (_, index) => `icon-${index}_left`)
const fallbackPatternClassNames = Array.from({ length: 100 }, (_, index) => `_icon-${index}-left`)

describe('StetCSS engine hot paths', () => {
  const hotCSS = StetCSS.create({ manifest: defaultManifest, ...options })
  const indexedPatternCSS = StetCSS.create({ manifest: indexedPatternManifest, ...options })
  const boundaryPatternCSS = StetCSS.create({ manifest: boundaryPatternManifest, ...options })
  const fallbackPatternCSS = StetCSS.create({ manifest: fallbackPatternManifest, ...options })

  for (let index = 0; index < 10_000; index++) {
    hotCSS.createRule(runtimeClassNames[index % runtimeClassNames.length])
  }

  bench('create representative runtime classes', () => {
    let total = 0
    for (let index = 0; index < 10_000; index++) {
      const rule = hotCSS.createRule(runtimeClassNames[index % runtimeClassNames.length])
      if (rule) total += rule.text.length
    }
    sink = total
  }, benchOptions)

  bench('generate representative runtime classes', () => {
    let total = 0
    for (let index = 0; index < 5_000; index++) {
      total += hotCSS.generate(runtimeClassNames[index % runtimeClassNames.length]).length
    }
    sink = total
  }, benchOptions)

  bench('compile default manifest indexes', () => {
    const compiled = compileManifest(defaultManifest)
    sink = compiled.definedUtilities.length
  }, benchOptions)

  bench('create css with cached default manifest', () => {
    let total = 0
    for (let index = 0; index < 1_000; index++) {
      total += StetCSS.create({ manifest: defaultManifest, ...options }).definedUtilities.length
    }
    sink = total
  }, benchOptions)

  bench('match indexed pattern utilities', () => {
    let total = 0
    for (let index = 0; index < 10_000; index++) {
      const utility = indexedPatternCSS.match(indexedPatternClassNames[index % indexedPatternClassNames.length])
      if (utility) total += utility.order
    }
    sink = total
  }, benchOptions)

  bench('match indexed pattern utilities with a boundary inside the name', () => {
    let total = 0
    for (let index = 0; index < 10_000; index++) {
      const utility = boundaryPatternCSS.match(boundaryPatternClassNames[index % boundaryPatternClassNames.length])
      if (utility) total += utility.order
    }
    sink = total
  }, benchOptions)

  bench('match fallback pattern scan utilities', () => {
    let total = 0
    for (let index = 0; index < 10_000; index++) {
      const utility = fallbackPatternCSS.match(fallbackPatternClassNames[index % fallbackPatternClassNames.length])
      if (utility) total += utility.order
    }
    sink = total
  }, benchOptions)

  bench('create fresh css and add representative runtime classes', () => {
    let total = 0
    for (let index = 0; index < 100; index++) {
      const css = StetCSS.create({ manifest: defaultManifest, ...options })
      css.ensureClassRules(...runtimeClassNames)
      total += css.text.length
    }
    sink = total
  }, benchOptions)
})

void sink
