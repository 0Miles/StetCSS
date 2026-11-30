import type { JSONSchema4 } from '@typescript-eslint/utils/json-schema'

const sourceMatcherSchema: JSONSchema4 = {
  type: 'array',
  items: { type: 'string', minLength: 1 },
  uniqueItems: true
}

export const stetCSSSettingsSchema: JSONSchema4 = {
  type: 'object',
  properties: {
    classAttributes: sourceMatcherSchema,
    classFunctions: sourceMatcherSchema,
    classDeclarations: sourceMatcherSchema,
    ignoredKeys: sourceMatcherSchema
  },
  additionalProperties: false
}

export const noInvalidClassesOptionsSchema: JSONSchema4 = {
  type: 'object',
  properties: {
    disallowUnknownClass: { type: 'boolean' },
    ignoredClasses: sourceMatcherSchema
  },
  additionalProperties: false
}

export default stetCSSSettingsSchema
