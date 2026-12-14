import common from '../../eslint.config.js'

export default [
  ...common,
  {
    // A process that imports both css-tree entries loads both copies (#320).
    files: ['src/**/*.ts'],
    ignores: ['src/css-tree.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', {
        paths: [{ name: 'css-tree', allowTypeImports: true, message: 'Import css-tree values from ./css-tree, its single-file build.' }]
      }]
    }
  }
]
