import common from '../../eslint.config.js'

export default [
  ...common,
  {
    ignores: [
      // The root .gitignore's `packages/nuxt/**/.nuxt` does not match from this directory.
      // Tests write builds to `tests/fixtures/*/.nuxt` while lint runs.
      '**/.nuxt/**',
      'dist/**',
      'playground/.output/**'
    ]
  }
]
