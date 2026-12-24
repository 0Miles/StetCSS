# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/language-v0.5.1...language-v0.6.0) (2026-12-24)


### ⚠ BREAKING CHANGES

* **language:** renamed names (old -> new):
    - FormatMasterCSSDirectivesOptions -> FormatStetCSSDirectivesOptions
    - MASTER_CSS_SEMANTIC_TOKEN_SCOPE_MAP -> STET_CSS_SEMANTIC_TOKEN_SCOPE_MAP
    - MASTER_CSS_SHIKI_INJECT_TO -> STET_CSS_SHIKI_INJECT_TO
    - MASTER_CSS_SHIKI_SCOPE_NAME -> STET_CSS_SHIKI_SCOPE_NAME
    - MASTER_CSS_TEXTMATE_GRAMMAR -> STET_CSS_TEXTMATE_GRAMMAR
    - MasterCSSConstructor -> StetCSSConstructor
    - MasterCSSDirectiveFormatEdit -> StetCSSDirectiveFormatEdit
    - MasterCSSSemanticTokenScopeKey -> StetCSSSemanticTokenScopeKey
    - MasterCSSShikiDecoration -> StetCSSShikiDecoration
    - MasterCSSShikiHighlightRoleStyleKey -> StetCSSShikiHighlightRoleStyleKey
    - MasterCSSShikiHighlightRoleStyles -> StetCSSShikiHighlightRoleStyles
    - MasterCSSShikiOptions -> StetCSSShikiOptions
    - MasterCSSShikiSemanticTokenStyle -> StetCSSShikiSemanticTokenStyle
    - MasterCSSShikiSemanticTokenStyleKey -> StetCSSShikiSemanticTokenStyleKey
    - MasterCSSShikiSemanticTokenStyles -> StetCSSShikiSemanticTokenStyles
    - MasterCSSTextMateGrammar -> StetCSSTextMateGrammar
    - applyMasterCSSDirectiveFormatEdits -> applyStetCSSDirectiveFormatEdits
    - createMasterCSSShikiDecorations -> createStetCSSShikiDecorations
    - createMasterCSSShikiLanguageRegistration -> createStetCSSShikiLanguageRegistration
    - formatMasterCSSClassList -> formatStetCSSClassList
    - formatMasterCSSDirectives -> formatStetCSSDirectives
    - getMasterCSSSemanticTokenScopeKeys -> getStetCSSSemanticTokenScopeKeys
    - getMasterCSSShikiLanguageId -> getStetCSSShikiLanguageId
    - isMasterCSSClassListLanguage -> isStetCSSClassListLanguage
    - isMasterCSSShikiSupportedLanguage -> isStetCSSShikiSupportedLanguage
    - isMasterVariableStart -> isStetVariableStart
    - masterCSSClassListLanguageIds -> stetCSSClassListLanguageIds
    - masterCSSShikiLanguage -> stetCSSShikiLanguage
    - masterCSSShikiLanguages -> stetCSSShikiLanguages
    - masterCSSShikiSupportedLanguageIds -> stetCSSShikiSupportedLanguageIds
    - masterCSSTextMateGrammar -> stetCSSTextMateGrammar
    - readMasterVariable -> readStetVariable
    - tokenizeMasterCSSValueSyntax -> tokenizeStetCSSValueSyntax
    - transformerMasterCSS -> transformerStetCSS
* **engine:** renamed names (old -> new):
    - MasterCSS -> StetCSS
    - MasterCSSCreateOptions -> StetCSSCreateOptions
    - MasterCSSBuiltinKeyAliases -> StetCSSBuiltinKeyAliases
    - MasterCSSBuiltinNamespace -> StetCSSBuiltinNamespace
    - MasterCSSBuiltinNamespaceRef -> StetCSSBuiltinNamespaceRef
    - MasterCSSBuiltinNativeValueNamespace -> StetCSSBuiltinNativeValueNamespace
    - MasterCSSBuiltinNativeValueNamespaces -> StetCSSBuiltinNativeValueNamespaces
    - MasterCSSBuiltinSelectorAliases -> StetCSSBuiltinSelectorAliases
    - MasterCSSClassInspection -> StetCSSClassInspection
    - MasterCSSEmittedGlobals -> StetCSSEmittedGlobals
    - MasterCSSInspectedClassVariable -> StetCSSInspectedClassVariable
    - MasterCSSNormalizedNumericValue -> StetCSSNormalizedNumericValue
    - MasterCSSOptions -> StetCSSOptions
    - assertMasterCSSManifest -> assertStetCSSManifest
    - inspectMasterCSSClass -> inspectStetCSSClass
    - normalizeMasterCSSNumericValue -> normalizeStetCSSNumericValue
* **lexer:** renamed names (old -> new):
    - MASTER_CSS_LENGTH_UNITS -> STET_CSS_LENGTH_UNITS
    - MASTER_CSS_PACKAGE_MODULE_IDS -> STET_CSS_PACKAGE_MODULE_IDS
    - MASTER_CSS_PACKAGE_MODULE_ID_SET -> STET_CSS_PACKAGE_MODULE_ID_SET
    - MASTER_CSS_VALUE_UNITS -> STET_CSS_VALUE_UNITS
    - MASTER_CSS_VALUE_UNIT_PATTERN -> STET_CSS_VALUE_UNIT_PATTERN
    - MASTER_CSS_VALUE_UNIT_SET -> STET_CSS_VALUE_UNIT_SET
    - MasterCSSClassListItem -> StetCSSClassListItem
    - MasterCSSClassListItemType -> StetCSSClassListItemType
    - MasterCSSClassListParseOptions -> StetCSSClassListParseOptions
    - MasterCSSClassListTokenRange -> StetCSSClassListTokenRange
    - MasterCSSLexicalTokenItem -> StetCSSLexicalTokenItem
    - MasterCSSLexicalTokenModifier -> StetCSSLexicalTokenModifier
    - MasterCSSLexicalTokenRole -> StetCSSLexicalTokenRole
    - MasterCSSLexicalTokenType -> StetCSSLexicalTokenType
    - MasterCSSSplitPart -> StetCSSSplitPart
    - MasterCSSValueTokenizeOptions -> StetCSSValueTokenizeOptions
    - collectMasterCSSClassListTokenRanges -> collectStetCSSClassListTokenRanges
    - createMasterCSSImportPattern -> createStetCSSImportPattern
    - createMasterCSSManifestEntryPattern -> createStetCSSManifestEntryPattern
    - findMasterCSSClosingParen -> findStetCSSClosingParen
    - findMasterCSSClosingQuote -> findStetCSSClosingQuote
    - findMasterCSSGroupedClassClose -> findStetCSSGroupedClassClose
    - hasMasterCSSImport -> hasStetCSSImport
    - hasMasterCSSManifestEntrypoint -> hasStetCSSManifestEntrypoint
    - isMasterCSSModuleId -> isStetCSSModuleId
    - normalizeMasterCSSModuleIds -> normalizeStetCSSModuleIds
    - parseMasterCSSClassList -> parseStetCSSClassList
    - pushMasterCSSLexicalToken -> pushStetCSSLexicalToken
    - replaceMasterCSSImports -> replaceStetCSSImports
    - splitMasterCSSTopLevel -> splitStetCSSTopLevel
    - tokenizeMasterCSSAtQuery -> tokenizeStetCSSAtQuery
    - tokenizeMasterCSSClass -> tokenizeStetCSSClass
    - tokenizeMasterCSSGroupedClassToken -> tokenizeStetCSSGroupedClassToken
    - tokenizeMasterCSSState -> tokenizeStetCSSState
    - tokenizeMasterCSSValue -> tokenizeStetCSSValue
    - unescapeMasterCSSClassListToken -> unescapeStetCSSClassListToken
* **schema:** renamed names (old -> new):
    - MASTER_CSS_RUNTIME_STYLE_ID -> STET_CSS_RUNTIME_STYLE_ID
    - MasterCSSManifest -> StetCSSManifest
    - MasterCSSManifestAnimationOptions -> StetCSSManifestAnimationOptions
    - MasterCSSManifestAnimations -> StetCSSManifestAnimations
    - MasterCSSManifestCSSDeclarationPrimitive -> StetCSSManifestCSSDeclarationPrimitive
    - MasterCSSManifestCSSDeclarations -> StetCSSManifestCSSDeclarations
    - MasterCSSManifestCondition -> StetCSSManifestCondition
    - MasterCSSManifestConditionBooleanNode -> StetCSSManifestConditionBooleanNode
    - MasterCSSManifestConditionComparisonOperatorNode -> StetCSSManifestConditionComparisonOperatorNode
    - MasterCSSManifestConditionGroupNode -> StetCSSManifestConditionGroupNode
    - MasterCSSManifestConditionIdentifier -> StetCSSManifestConditionIdentifier
    - MasterCSSManifestConditionLogicalOperatorNode -> StetCSSManifestConditionLogicalOperatorNode
    - MasterCSSManifestConditionNode -> StetCSSManifestConditionNode
    - MasterCSSManifestConditionNumberNode -> StetCSSManifestConditionNumberNode
    - MasterCSSManifestConditionOperatorNode -> StetCSSManifestConditionOperatorNode
    - MasterCSSManifestConditionStringNode -> StetCSSManifestConditionStringNode
    - MasterCSSManifestConditionValueNode -> StetCSSManifestConditionValueNode
    - MasterCSSManifestConditions -> StetCSSManifestConditions
    - MasterCSSManifestDefaultMode -> StetCSSManifestDefaultMode
    - MasterCSSManifestKeyframes -> StetCSSManifestKeyframes
    - MasterCSSManifestModeTrigger -> StetCSSManifestModeTrigger
    - MasterCSSManifestSelectorCombinatorNode -> StetCSSManifestSelectorCombinatorNode
    - MasterCSSManifestSelectorLiteralNode -> StetCSSManifestSelectorLiteralNode
    - MasterCSSManifestSelectorNode -> StetCSSManifestSelectorNode
    - MasterCSSManifestSelectorSeparatorNode -> StetCSSManifestSelectorSeparatorNode
    - MasterCSSManifestSelectors -> StetCSSManifestSelectors
    - MasterCSSManifestSettings -> StetCSSManifestSettings
    - MasterCSSManifestUtilities -> StetCSSManifestUtilities
    - MasterCSSManifestUtility -> StetCSSManifestUtility
    - MasterCSSManifestUtilityEmit -> StetCSSManifestUtilityEmit
    - MasterCSSManifestUtilityKind -> StetCSSManifestUtilityKind
    - MasterCSSManifestUtilityLayerName -> StetCSSManifestUtilityLayerName
    - MasterCSSManifestUtilityMatcher -> StetCSSManifestUtilityMatcher
    - MasterCSSManifestUtilityMatcherValueSegments -> StetCSSManifestUtilityMatcherValueSegments
    - MasterCSSManifestUtilityRule -> StetCSSManifestUtilityRule
    - MasterCSSManifestVariable -> StetCSSManifestVariable
    - MasterCSSManifestVariableAlias -> StetCSSManifestVariableAlias
    - MasterCSSManifestVariableAliasSet -> StetCSSManifestVariableAliasSet
    - MasterCSSManifestVariableEntry -> StetCSSManifestVariableEntry
    - MasterCSSManifestVariableNumericValue -> StetCSSManifestVariableNumericValue
    - MasterCSSManifestVariableType -> StetCSSManifestVariableType
    - MasterCSSManifestVariableValue -> StetCSSManifestVariableValue
    - MasterCSSManifestVariables -> StetCSSManifestVariables
    - MasterCSSManifestVariant -> StetCSSManifestVariant
    - MasterCSSManifestVariantBranch -> StetCSSManifestVariantBranch
    - MasterCSSManifestVariantToken -> StetCSSManifestVariantToken
    - MasterCSSManifestVariants -> StetCSSManifestVariants
    - flattenMasterCSSManifestVariables -> flattenStetCSSManifestVariables
    - getMasterCSSManifestVariableName -> getStetCSSManifestVariableName
    - groupMasterCSSManifestVariables -> groupStetCSSManifestVariables
    - normalizeMasterCSSManifestForJSON -> normalizeStetCSSManifestForJSON
    - stringifyMasterCSSManifestJSON -> stringifyStetCSSManifestJSON
* **language:** imports of `syntaxes/master-css.tmLanguage.json`, theme rules targeting `*.master-css` scopes, and ```master-css fences no longer match.
* **language:** stop treating @master as a directive in editor tooling

### Features

* **language:** list the class attributes of each Vue and Svelte element ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([059be75](https://github.com/0Miles/StetCSS/commit/059be75debb64ffd4b0e10e17ddde6be96f45d4e))
* **language:** mark class positions inside JavaScript strings ([0b7c7aa](https://github.com/0Miles/StetCSS/commit/0b7c7aa62a1f014771cffba7ae09c65d8fbc604a)), refs [#196](https://github.com/0Miles/StetCSS/issues/196)
* **language:** rename the TextMate grammar and its scopes to stet-css ([4e3296b](https://github.com/0Miles/StetCSS/commit/4e3296b42a3253dc5ad86e8ac57823d872a286d9)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **language:** skip ignored object keys when reading class positions ([49d52dd](https://github.com/0Miles/StetCSS/commit/49d52dd45ef6f93a633825f34531d39cadfbee61))
* **language:** stop treating [@master](https://github.com/master) as a directive in editor tooling ([ebb4cea](https://github.com/0Miles/StetCSS/commit/ebb4cea57a31f78fe60a63cfe9770cfb82b3a0b5)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)


### Bug Fixes

* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([d827d5f](https://github.com/0Miles/StetCSS/commit/d827d5f2992fe4ed7e35daa48551e5d31aeb092d))
* **language,lint:** read only the strings a class binding adds as classes ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([fe6e0d4](https://github.com/0Miles/StetCSS/commit/fe6e0d41ab44e5bab103caf8ed595adfd739ffaa))
* **language:** bound class contexts at runtime expressions ([461668f](https://github.com/0Miles/StetCSS/commit/461668f5801fb0a8a5478d0c4337b8cfd7a1169a)), refs [#198](https://github.com/0Miles/StetCSS/issues/198)
* **language:** colour an attribute case flag like native CSS ([#237](https://github.com/0Miles/StetCSS/issues/237)) ([1532bf8](https://github.com/0Miles/StetCSS/commit/1532bf8878283e54d40a247d572c0cefbc66d9c5))
* **language:** colour class attribute selectors, an+b and strings like native CSS ([b1f369c](https://github.com/0Miles/StetCSS/commit/b1f369cfe8c8aa2929a0faad10857751434306b3)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** colour directive @, [@variant](https://github.com/variant) names and class strings in the grammar ([1e6f7fd](https://github.com/0Miles/StetCSS/commit/1e6f7fd80051254d0d4d72447f153983d0646f63)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** colour selector punctuation, @ and class strings like native CSS in every theme ([54d5c1e](https://github.com/0Miles/StetCSS/commit/54d5c1e668abaf8f12fc88437499c88b509b4a18)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** decode a Vue class binding before parsing it for bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([e1ae380](https://github.com/0Miles/StetCSS/commit/e1ae380f9c2596949aa9aea196859020318299ce))
* **language:** decode class attributes only where the build does ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([ea8a942](https://github.com/0Miles/StetCSS/commit/ea8a942d1ba72e858bcff2df4fe389f3f6f5190d))
* **language:** end [@compose](https://github.com/compose) highlighting at the closing brace of its rule ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([0c32828](https://github.com/0Miles/StetCSS/commit/0c328287945db1adaa88cfffd7d2aaf46fd9d3ea))
* **language:** find classList calls on a member chain in script files ([73655e1](https://github.com/0Miles/StetCSS/commit/73655e1b7bbf408a124b98a7eb8800e3aa56c728)), refs [#198](https://github.com/0Miles/StetCSS/issues/198)
* **language:** find script elements as the build does in Astro and HTML start tags ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([ef0a4fe](https://github.com/0Miles/StetCSS/commit/ef0a4fef08714b4bb0a3ba47dbbac32084d2246e))
* **language:** find scripts and Astro frontmatter as the build does ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([1bbd150](https://github.com/0Miles/StetCSS/commit/1bbd150dff5b15d299e841ac6eb5874a7f874394))
* **language:** highlight value syntax after escaped quotes outside strings ([e403a81](https://github.com/0Miles/StetCSS/commit/e403a819f2d98564a1a00c4b5ce3daa0b382e17c)), refs [#186](https://github.com/0Miles/StetCSS/issues/186)
* **language:** parse JSX in javascript documents and .js, .mjs and .cjs files ([cb307aa](https://github.com/0Miles/StetCSS/commit/cb307aaa92c40ea964a3bac3c99b85b970cfa30b)), refs [#190](https://github.com/0Miles/StetCSS/issues/190)
* **language:** place embedded class tokens at raw offsets past escapes ([9975b8c](https://github.com/0Miles/StetCSS/commit/9975b8c14a9274bf01079218867d55c1223a8736)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** read class attributes by the classes the build extracts ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([c041eb3](https://github.com/0Miles/StetCSS/commit/c041eb34ab8152ec584293f19312703ccdf601d8))
* **language:** read decoded Vue bindings once and pug templates as written ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([f7791da](https://github.com/0Miles/StetCSS/commit/f7791dafcb7b71a25483057d4e2134d7f0478a00))
* **language:** split class lists on ASCII whitespace only ([aae4381](https://github.com/0Miles/StetCSS/commit/aae4381cdab9a7db4002024f6ff02c85e2112941)), refs [#194](https://github.com/0Miles/StetCSS/issues/194)
* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer:** colour an escaped selector name as one name ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([fedff6e](https://github.com/0Miles/StetCSS/commit/fedff6e3066f9194b95cccc8719f137ae14faaeb))
* **lexer:** end a nested directive without its last semicolon at the block's closing brace ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([1fedafe](https://github.com/0Miles/StetCSS/commit/1fedafea6021318325d9c15042855635095c4fcd))
* **lexer:** keep the space before a block's closing brace out of an unterminated directive ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([ddd6ac9](https://github.com/0Miles/StetCSS/commit/ddd6ac9d9647458a84b71d38c602910b8e2342f4))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))
* **lint,language:** read only class-adding strings of a Vue binding as bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([03fbdd8](https://github.com/0Miles/StetCSS/commit/03fbdd83fa040c5a7e12b11111874a8d8e90cc59))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **source:** accept a top-level return in Astro frontmatter ([b08b5fe](https://github.com/0Miles/StetCSS/commit/b08b5fe2a71540fc15e37723e898767ceb612e2b)), refs [#191](https://github.com/0Miles/StetCSS/issues/191)


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **language:** rename MasterCSS Shiki, TextMate, formatter and class-list names to StetCSS ([412ffcb](https://github.com/0Miles/StetCSS/commit/412ffcb9e2566228481d63f6dc814337ab56608d))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))

## [0.5.1](https://github.com/0Miles/StetCSS/compare/language-v0.5.0...language-v0.5.1) (2026-12-21)


### Miscellaneous Chores

* **language:** Synchronize stet-css versions

## [0.5.0](https://github.com/0Miles/StetCSS/compare/language-v0.4.0...language-v0.5.0) (2026-12-14)


### Bug Fixes

* **language,lint:** read only the strings a class binding adds as classes ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([fe6e0d4](https://github.com/0Miles/StetCSS/commit/fe6e0d41ab44e5bab103caf8ed595adfd739ffaa))
* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))

## [0.4.0](https://github.com/0Miles/StetCSS/compare/language-v0.3.0...language-v0.4.0) (2026-11-30)


### Features

* **language:** list the class attributes of each Vue and Svelte element ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([059be75](https://github.com/0Miles/StetCSS/commit/059be75debb64ffd4b0e10e17ddde6be96f45d4e))


### Bug Fixes

* **language:** decode a Vue class binding before parsing it for bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([e1ae380](https://github.com/0Miles/StetCSS/commit/e1ae380f9c2596949aa9aea196859020318299ce))
* **lint,language:** read only class-adding strings of a Vue binding as bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([03fbdd8](https://github.com/0Miles/StetCSS/commit/03fbdd83fa040c5a7e12b11111874a8d8e90cc59))

## [0.3.0](https://github.com/0Miles/StetCSS/compare/language-v0.2.0...language-v0.3.0) (2026-11-26)


### Bug Fixes

* **language:** decode class attributes only where the build does ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([4507dd2](https://github.com/0Miles/StetCSS/commit/4507dd298fe7b21f45e9e8f5eeaeefc98e480880))
* **language:** find script elements as the build does in Astro and HTML start tags ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([be186f5](https://github.com/0Miles/StetCSS/commit/be186f5fcdd8aca4d69f8953580283ac0b8e4604))
* **language:** find scripts and Astro frontmatter as the build does ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([950327e](https://github.com/0Miles/StetCSS/commit/950327e9c23b768216f1321e7266bba7a2325a45))
* **language:** read class attributes by the classes the build extracts ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([fc57533](https://github.com/0Miles/StetCSS/commit/fc575336fb952e3062b440dc271e09225ee70651))
* **language:** read decoded Vue bindings once and pug templates as written ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([4c7bcd8](https://github.com/0Miles/StetCSS/commit/4c7bcd8821d6580bbf290dbcaf721dd297063312))

## [0.2.0](https://github.com/0Miles/StetCSS/compare/language-v0.1.0...language-v0.2.0) (2026-11-26)


### Features

* **language:** mark class positions inside JavaScript strings ([c4eccca](https://github.com/0Miles/StetCSS/commit/c4eccca88836d659ce7a36c27f3d885a479e168d)), closes [#196](https://github.com/0Miles/StetCSS/issues/196)
* **language:** skip ignored object keys when reading class positions ([90585e9](https://github.com/0Miles/StetCSS/commit/90585e97ade069fbe435d5214041d5cb735b8458))


### Bug Fixes

* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([312d427](https://github.com/0Miles/StetCSS/commit/312d427c708be3f8d906cb44cd3ae9cb340f22ce))
* **language:** bound class contexts at runtime expressions ([ee87b39](https://github.com/0Miles/StetCSS/commit/ee87b39f93b004a58345f4a0eac96116051f9ebb)), closes [#198](https://github.com/0Miles/StetCSS/issues/198)
* **language:** colour an attribute case flag like native CSS ([#237](https://github.com/0Miles/StetCSS/issues/237)) ([c4fab72](https://github.com/0Miles/StetCSS/commit/c4fab7254d842883ce980966f35f35f6bdf3175a))
* **language:** colour class attribute selectors, an+b and strings like native CSS ([0986498](https://github.com/0Miles/StetCSS/commit/098649846485925fc8dc799bd18d30091fc1b41a)), closes [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** colour directive @, [@variant](https://github.com/variant) names and class strings in the grammar ([d019bf2](https://github.com/0Miles/StetCSS/commit/d019bf266caefec29d06e5db5889b3b16c26233d)), closes [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** colour selector punctuation, @ and class strings like native CSS in every theme ([5dd7063](https://github.com/0Miles/StetCSS/commit/5dd70633c83fd0e0029af8d986f082aeb01e5795)), closes [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** end [@compose](https://github.com/compose) highlighting at the closing brace of its rule ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([814e065](https://github.com/0Miles/StetCSS/commit/814e06533fa7916ebb41ab2b268efe9395147973))
* **language:** find classList calls on a member chain in script files ([cd08b63](https://github.com/0Miles/StetCSS/commit/cd08b636eec33e27dd825a1b587cb0d1ff1bdf1f)), closes [#198](https://github.com/0Miles/StetCSS/issues/198)
* **language:** highlight value syntax after escaped quotes outside strings ([f134c3a](https://github.com/0Miles/StetCSS/commit/f134c3a05394c96aeb8cc706ea0a66d97cd29718)), closes [#186](https://github.com/0Miles/StetCSS/issues/186)
* **language:** parse JSX in javascript documents and .js, .mjs and .cjs files ([56a92f2](https://github.com/0Miles/StetCSS/commit/56a92f221c5acb66a3488f641fc2712d996c4c73)), closes [#190](https://github.com/0Miles/StetCSS/issues/190)
* **language:** place embedded class tokens at raw offsets past escapes ([ce8b47b](https://github.com/0Miles/StetCSS/commit/ce8b47bc88eb0cffa28864206f09867f5962d0a9)), closes [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** split class lists on ASCII whitespace only ([c74f9ff](https://github.com/0Miles/StetCSS/commit/c74f9ff85a91516c6ac04d741a54d2ae15a37fe8)), closes [#194](https://github.com/0Miles/StetCSS/issues/194)
* **lexer:** colour an escaped selector name as one name ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([c31ecbf](https://github.com/0Miles/StetCSS/commit/c31ecbf41ffa5157a599016c0d4b06203a750aec))
* **lexer:** end a nested directive without its last semicolon at the block's closing brace ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([7a45843](https://github.com/0Miles/StetCSS/commit/7a45843017d4c5e4c9eebc53184afa1223508885))
* **lexer:** keep the space before a block's closing brace out of an unterminated directive ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([67c6c71](https://github.com/0Miles/StetCSS/commit/67c6c717d5d44eb77f14047959997851f1b4d46a))
* **source:** accept a top-level return in Astro frontmatter ([1b66de9](https://github.com/0Miles/StetCSS/commit/1b66de9db6877856d327bd53186ece93237cad87)), closes [#191](https://github.com/0Miles/StetCSS/issues/191)

## 0.1.0 (2026-11-17)


### ⚠ BREAKING CHANGES

* **language:** renamed names (old -> new):
    - FormatMasterCSSDirectivesOptions -> FormatStetCSSDirectivesOptions
    - MASTER_CSS_SEMANTIC_TOKEN_SCOPE_MAP -> STET_CSS_SEMANTIC_TOKEN_SCOPE_MAP
    - MASTER_CSS_SHIKI_INJECT_TO -> STET_CSS_SHIKI_INJECT_TO
    - MASTER_CSS_SHIKI_SCOPE_NAME -> STET_CSS_SHIKI_SCOPE_NAME
    - MASTER_CSS_TEXTMATE_GRAMMAR -> STET_CSS_TEXTMATE_GRAMMAR
    - MasterCSSConstructor -> StetCSSConstructor
    - MasterCSSDirectiveFormatEdit -> StetCSSDirectiveFormatEdit
    - MasterCSSSemanticTokenScopeKey -> StetCSSSemanticTokenScopeKey
    - MasterCSSShikiDecoration -> StetCSSShikiDecoration
    - MasterCSSShikiHighlightRoleStyleKey -> StetCSSShikiHighlightRoleStyleKey
    - MasterCSSShikiHighlightRoleStyles -> StetCSSShikiHighlightRoleStyles
    - MasterCSSShikiOptions -> StetCSSShikiOptions
    - MasterCSSShikiSemanticTokenStyle -> StetCSSShikiSemanticTokenStyle
    - MasterCSSShikiSemanticTokenStyleKey -> StetCSSShikiSemanticTokenStyleKey
    - MasterCSSShikiSemanticTokenStyles -> StetCSSShikiSemanticTokenStyles
    - MasterCSSTextMateGrammar -> StetCSSTextMateGrammar
    - applyMasterCSSDirectiveFormatEdits -> applyStetCSSDirectiveFormatEdits
    - createMasterCSSShikiDecorations -> createStetCSSShikiDecorations
    - createMasterCSSShikiLanguageRegistration -> createStetCSSShikiLanguageRegistration
    - formatMasterCSSClassList -> formatStetCSSClassList
    - formatMasterCSSDirectives -> formatStetCSSDirectives
    - getMasterCSSSemanticTokenScopeKeys -> getStetCSSSemanticTokenScopeKeys
    - getMasterCSSShikiLanguageId -> getStetCSSShikiLanguageId
    - isMasterCSSClassListLanguage -> isStetCSSClassListLanguage
    - isMasterCSSShikiSupportedLanguage -> isStetCSSShikiSupportedLanguage
    - isMasterVariableStart -> isStetVariableStart
    - masterCSSClassListLanguageIds -> stetCSSClassListLanguageIds
    - masterCSSShikiLanguage -> stetCSSShikiLanguage
    - masterCSSShikiLanguages -> stetCSSShikiLanguages
    - masterCSSShikiSupportedLanguageIds -> stetCSSShikiSupportedLanguageIds
    - masterCSSTextMateGrammar -> stetCSSTextMateGrammar
    - readMasterVariable -> readStetVariable
    - tokenizeMasterCSSValueSyntax -> tokenizeStetCSSValueSyntax
    - transformerMasterCSS -> transformerStetCSS
* **engine:** renamed names (old -> new):
    - MasterCSS -> StetCSS
    - MasterCSSCreateOptions -> StetCSSCreateOptions
    - MasterCSSBuiltinKeyAliases -> StetCSSBuiltinKeyAliases
    - MasterCSSBuiltinNamespace -> StetCSSBuiltinNamespace
    - MasterCSSBuiltinNamespaceRef -> StetCSSBuiltinNamespaceRef
    - MasterCSSBuiltinNativeValueNamespace -> StetCSSBuiltinNativeValueNamespace
    - MasterCSSBuiltinNativeValueNamespaces -> StetCSSBuiltinNativeValueNamespaces
    - MasterCSSBuiltinSelectorAliases -> StetCSSBuiltinSelectorAliases
    - MasterCSSClassInspection -> StetCSSClassInspection
    - MasterCSSEmittedGlobals -> StetCSSEmittedGlobals
    - MasterCSSInspectedClassVariable -> StetCSSInspectedClassVariable
    - MasterCSSNormalizedNumericValue -> StetCSSNormalizedNumericValue
    - MasterCSSOptions -> StetCSSOptions
    - assertMasterCSSManifest -> assertStetCSSManifest
    - inspectMasterCSSClass -> inspectStetCSSClass
    - normalizeMasterCSSNumericValue -> normalizeStetCSSNumericValue
* **lexer:** renamed names (old -> new):
    - MASTER_CSS_LENGTH_UNITS -> STET_CSS_LENGTH_UNITS
    - MASTER_CSS_PACKAGE_MODULE_IDS -> STET_CSS_PACKAGE_MODULE_IDS
    - MASTER_CSS_PACKAGE_MODULE_ID_SET -> STET_CSS_PACKAGE_MODULE_ID_SET
    - MASTER_CSS_VALUE_UNITS -> STET_CSS_VALUE_UNITS
    - MASTER_CSS_VALUE_UNIT_PATTERN -> STET_CSS_VALUE_UNIT_PATTERN
    - MASTER_CSS_VALUE_UNIT_SET -> STET_CSS_VALUE_UNIT_SET
    - MasterCSSClassListItem -> StetCSSClassListItem
    - MasterCSSClassListItemType -> StetCSSClassListItemType
    - MasterCSSClassListParseOptions -> StetCSSClassListParseOptions
    - MasterCSSClassListTokenRange -> StetCSSClassListTokenRange
    - MasterCSSLexicalTokenItem -> StetCSSLexicalTokenItem
    - MasterCSSLexicalTokenModifier -> StetCSSLexicalTokenModifier
    - MasterCSSLexicalTokenRole -> StetCSSLexicalTokenRole
    - MasterCSSLexicalTokenType -> StetCSSLexicalTokenType
    - MasterCSSSplitPart -> StetCSSSplitPart
    - MasterCSSValueTokenizeOptions -> StetCSSValueTokenizeOptions
    - collectMasterCSSClassListTokenRanges -> collectStetCSSClassListTokenRanges
    - createMasterCSSImportPattern -> createStetCSSImportPattern
    - createMasterCSSManifestEntryPattern -> createStetCSSManifestEntryPattern
    - findMasterCSSClosingParen -> findStetCSSClosingParen
    - findMasterCSSClosingQuote -> findStetCSSClosingQuote
    - findMasterCSSGroupedClassClose -> findStetCSSGroupedClassClose
    - hasMasterCSSImport -> hasStetCSSImport
    - hasMasterCSSManifestEntrypoint -> hasStetCSSManifestEntrypoint
    - isMasterCSSModuleId -> isStetCSSModuleId
    - normalizeMasterCSSModuleIds -> normalizeStetCSSModuleIds
    - parseMasterCSSClassList -> parseStetCSSClassList
    - pushMasterCSSLexicalToken -> pushStetCSSLexicalToken
    - replaceMasterCSSImports -> replaceStetCSSImports
    - splitMasterCSSTopLevel -> splitStetCSSTopLevel
    - tokenizeMasterCSSAtQuery -> tokenizeStetCSSAtQuery
    - tokenizeMasterCSSClass -> tokenizeStetCSSClass
    - tokenizeMasterCSSGroupedClassToken -> tokenizeStetCSSGroupedClassToken
    - tokenizeMasterCSSState -> tokenizeStetCSSState
    - tokenizeMasterCSSValue -> tokenizeStetCSSValue
    - unescapeMasterCSSClassListToken -> unescapeStetCSSClassListToken
* **schema:** renamed names (old -> new):
    - MASTER_CSS_RUNTIME_STYLE_ID -> STET_CSS_RUNTIME_STYLE_ID
    - MasterCSSManifest -> StetCSSManifest
    - MasterCSSManifestAnimationOptions -> StetCSSManifestAnimationOptions
    - MasterCSSManifestAnimations -> StetCSSManifestAnimations
    - MasterCSSManifestCSSDeclarationPrimitive -> StetCSSManifestCSSDeclarationPrimitive
    - MasterCSSManifestCSSDeclarations -> StetCSSManifestCSSDeclarations
    - MasterCSSManifestCondition -> StetCSSManifestCondition
    - MasterCSSManifestConditionBooleanNode -> StetCSSManifestConditionBooleanNode
    - MasterCSSManifestConditionComparisonOperatorNode -> StetCSSManifestConditionComparisonOperatorNode
    - MasterCSSManifestConditionGroupNode -> StetCSSManifestConditionGroupNode
    - MasterCSSManifestConditionIdentifier -> StetCSSManifestConditionIdentifier
    - MasterCSSManifestConditionLogicalOperatorNode -> StetCSSManifestConditionLogicalOperatorNode
    - MasterCSSManifestConditionNode -> StetCSSManifestConditionNode
    - MasterCSSManifestConditionNumberNode -> StetCSSManifestConditionNumberNode
    - MasterCSSManifestConditionOperatorNode -> StetCSSManifestConditionOperatorNode
    - MasterCSSManifestConditionStringNode -> StetCSSManifestConditionStringNode
    - MasterCSSManifestConditionValueNode -> StetCSSManifestConditionValueNode
    - MasterCSSManifestConditions -> StetCSSManifestConditions
    - MasterCSSManifestDefaultMode -> StetCSSManifestDefaultMode
    - MasterCSSManifestKeyframes -> StetCSSManifestKeyframes
    - MasterCSSManifestModeTrigger -> StetCSSManifestModeTrigger
    - MasterCSSManifestSelectorCombinatorNode -> StetCSSManifestSelectorCombinatorNode
    - MasterCSSManifestSelectorLiteralNode -> StetCSSManifestSelectorLiteralNode
    - MasterCSSManifestSelectorNode -> StetCSSManifestSelectorNode
    - MasterCSSManifestSelectorSeparatorNode -> StetCSSManifestSelectorSeparatorNode
    - MasterCSSManifestSelectors -> StetCSSManifestSelectors
    - MasterCSSManifestSettings -> StetCSSManifestSettings
    - MasterCSSManifestUtilities -> StetCSSManifestUtilities
    - MasterCSSManifestUtility -> StetCSSManifestUtility
    - MasterCSSManifestUtilityEmit -> StetCSSManifestUtilityEmit
    - MasterCSSManifestUtilityKind -> StetCSSManifestUtilityKind
    - MasterCSSManifestUtilityLayerName -> StetCSSManifestUtilityLayerName
    - MasterCSSManifestUtilityMatcher -> StetCSSManifestUtilityMatcher
    - MasterCSSManifestUtilityMatcherValueSegments -> StetCSSManifestUtilityMatcherValueSegments
    - MasterCSSManifestUtilityRule -> StetCSSManifestUtilityRule
    - MasterCSSManifestVariable -> StetCSSManifestVariable
    - MasterCSSManifestVariableAlias -> StetCSSManifestVariableAlias
    - MasterCSSManifestVariableAliasSet -> StetCSSManifestVariableAliasSet
    - MasterCSSManifestVariableEntry -> StetCSSManifestVariableEntry
    - MasterCSSManifestVariableNumericValue -> StetCSSManifestVariableNumericValue
    - MasterCSSManifestVariableType -> StetCSSManifestVariableType
    - MasterCSSManifestVariableValue -> StetCSSManifestVariableValue
    - MasterCSSManifestVariables -> StetCSSManifestVariables
    - MasterCSSManifestVariant -> StetCSSManifestVariant
    - MasterCSSManifestVariantBranch -> StetCSSManifestVariantBranch
    - MasterCSSManifestVariantToken -> StetCSSManifestVariantToken
    - MasterCSSManifestVariants -> StetCSSManifestVariants
    - flattenMasterCSSManifestVariables -> flattenStetCSSManifestVariables
    - getMasterCSSManifestVariableName -> getStetCSSManifestVariableName
    - groupMasterCSSManifestVariables -> groupStetCSSManifestVariables
    - normalizeMasterCSSManifestForJSON -> normalizeStetCSSManifestForJSON
    - stringifyMasterCSSManifestJSON -> stringifyStetCSSManifestJSON
* **language:** imports of `syntaxes/master-css.tmLanguage.json`, theme rules targeting `*.master-css` scopes, and ```master-css fences no longer match.
* **language:** stop treating @master as a directive in editor tooling

### Features

* **language:** let a runtime supply the rules editor features show ([9cd9ef5](https://github.com/0Miles/StetCSS/commit/9cd9ef5c460b692b89c8c9a9be2c12c9b6dfc175)), closes [#82](https://github.com/0Miles/StetCSS/issues/82)
* **language:** rename the TextMate grammar and its scopes to stet-css ([4e3296b](https://github.com/0Miles/StetCSS/commit/4e3296b42a3253dc5ad86e8ac57823d872a286d9)), closes [#93](https://github.com/0Miles/StetCSS/issues/93)
* **language:** stop treating [@master](https://github.com/master) as a directive in editor tooling ([ebb4cea](https://github.com/0Miles/StetCSS/commit/ebb4cea57a31f78fe60a63cfe9770cfb82b3a0b5)), closes [#64](https://github.com/0Miles/StetCSS/issues/64)


### Bug Fixes

* **language,language-service:** skip a class using an undeclared mode in generated docs ([b92e231](https://github.com/0Miles/StetCSS/commit/b92e2318cc1084184cdd98d8da5b2d9969c8f282)), closes [#69](https://github.com/0Miles/StetCSS/issues/69)
* **language:** mirror the bounded parse thread and guard the copy ([46a26b6](https://github.com/0Miles/StetCSS/commit/46a26b66fd08bb4f4e3f22aed70ad0c135ae9cd8)), closes [#76](https://github.com/0Miles/StetCSS/issues/76)
* **language:** mirror the prescan move and guard it with dense brackets ([6f45447](https://github.com/0Miles/StetCSS/commit/6f45447632bc112ac22226378366d92dd393d017)), closes [#76](https://github.com/0Miles/StetCSS/issues/76)
* **language:** scan JS/TS documents on a stack sized to the source ([4efd746](https://github.com/0Miles/StetCSS/commit/4efd7465d99eb309a4927c2d548960288ed7bf2c)), closes [#76](https://github.com/0Miles/StetCSS/issues/76)
* **language:** stop highlighting the removed [@preserve](https://github.com/preserve) directive ([0fc407a](https://github.com/0Miles/StetCSS/commit/0fc407a4d563a9368aa77159b94c279eae97521e)), closes [#45](https://github.com/0Miles/StetCSS/issues/45)
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), closes [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **language:** rename MasterCSS Shiki, TextMate, formatter and class-list names to StetCSS ([412ffcb](https://github.com/0Miles/StetCSS/commit/412ffcb9e2566228481d63f6dc814337ab56608d))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
