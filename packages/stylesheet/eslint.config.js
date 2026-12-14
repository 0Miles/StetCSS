import common from '../../eslint.config.js'

export default [
  ...common,
  {
    rules: {
      'no-undef': 'off'
    }
  },
  {
    // A build whose source patterns are plain paths never loads fast-glob (#320).
    files: ['src/**/*.ts'],
    ignores: ['src/fast-glob.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [{ name: 'fast-glob', allowTypeImports: true, message: 'Load fast-glob with loadFastGlob() from ./fast-glob.' }]
      }]
    }
  }
]
