# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.5.1...stylesheet-v0.6.0) (2026-12-24)


### ⚠ BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **diagnostics:** renamed names (old -> new):
    - CreateMasterCSSInspectionReportOptions -> CreateStetCSSInspectionReportOptions
    - MASTER_CSS_INSPECTION_REPORT_VERSION -> STET_CSS_INSPECTION_REPORT_VERSION
    - MasterCSSInspectionDiagnostic -> StetCSSInspectionDiagnostic
    - MasterCSSInspectionDiagnosticCode -> StetCSSInspectionDiagnosticCode
    - MasterCSSInspectionDiagnosticSeverity -> StetCSSInspectionDiagnosticSeverity
    - MasterCSSInspectionDiagnosticSourceKind -> StetCSSInspectionDiagnosticSourceKind
    - MasterCSSInspectionReport -> StetCSSInspectionReport
    - MasterCSSMissingCSSResult -> StetCSSMissingCSSResult
    - MasterCSSSourceInspection -> StetCSSSourceInspection
    - MasterCSSStylesheetError -> StetCSSStylesheetError
    - MasterCSSStylesheetInspection -> StetCSSStylesheetInspection
    - createMasterCSSInspectionReport -> createStetCSSInspectionReport
* **stylesheet:** renamed names (old -> new):
    - DefaultMasterCSSPackageArtifact -> DefaultStetCSSPackageArtifact
    - canUseDefaultMasterCSSPackageArtifact -> canUseDefaultStetCSSPackageArtifact
    - compileMasterCSSPackage -> compileStetCSSPackage
    - createMasterCSSPackageHostSource -> createStetCSSPackageHostSource
    - createMasterStyleCSSPattern -> createStetStyleCSSPattern
    - expandMasterCSSPackage -> expandStetCSSPackage
    - hasMasterCSS -> hasStetCSS
    - hasMasterCSSPackageSource -> hasStetCSSPackageSource
    - hasMasterSource -> hasStetSource
    - hasMasterStyleEntrypoint -> hasStetStyleEntrypoint
    - includeMasterBaseCSS -> includeStetBaseCSS
    - isMasterCSSCompilerPackageStyleFile -> isStetCSSCompilerPackageStyleFile
    - isMasterCSSManifestModuleId -> isStetCSSManifestModuleId
    - isMasterStyleSource -> isStetStyleSource
    - masterCSS -> stetCSS
    - masterCSSResult -> stetCSSResult
    - masterFirst -> stetFirst
    - masterImport -> stetImport
    - masterLast -> stetLast
    - masterSource -> stetSource
    - readDefaultMasterCSSPackageArtifact -> readDefaultStetCSSPackageArtifact
    - removeMasterStyleDirectives -> removeStetStyleDirectives
    - resolveMasterCSSPackageCompileSource -> resolveStetCSSPackageCompileSource
    - resolveMasterCSSPackageManifest -> resolveStetCSSPackageManifest
    - resolveMasterStyleSource -> resolveStetStyleSource
    - sourceHasMasterEntry -> sourceHasStetEntry
* **compiler:** renamed names (old -> new):
    - CreateMasterCSSManifestOptions -> CreateStetCSSManifestOptions
    - MASTER_CSS_PACKAGE_ID -> STET_CSS_PACKAGE_ID
    - MASTER_CSS_PACKAGE_IDS -> STET_CSS_PACKAGE_IDS
    - MASTER_CUSTOM_AT_RULES -> STET_CUSTOM_AT_RULES
    - MasterCSSManifestVariableDraft -> StetCSSManifestVariableDraft
    - createMasterCSSManifest -> createStetCSSManifest
    - hasMasterEntry -> hasStetEntry
    - isMasterCSSPackageStyleFile -> isStetCSSPackageStyleFile
    - masterVariantBlock -> stetVariantBlock
    - parseMasterOption -> parseStetOption
    - parseMasterVariantBlock -> parseStetVariantBlock
    - resolveMasterCSSPackageEntryFile -> resolveStetCSSPackageEntryFile
    - resolveMasterCSSPackageImportGraph -> resolveStetCSSPackageImportGraph
    - resolveMasterVariantReference -> resolveStetVariantReference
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
* **scanner:** intermediate CSS that a build plugin has not yet spliced carries the new selector. Final generated CSS is unchanged: the placeholder never survives a successful build.
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'
* **stylesheet:** make the class set the only source of generated classes

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **scanner:** rename the build placeholder rule to #stet-css-slot ([bd503d9](https://github.com/0Miles/StetCSS/commit/bd503d9ab4f9e8d264bff5cbb7e2279553933133)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **stylesheet:** report the manifest, classes and native CSS extracted CSS renders from ([35d4561](https://github.com/0Miles/StetCSS/commit/35d45619edb33c7208f144d06f08a7addc6f77fa))


### Bug Fixes

* **compiler,stylesheet,language-server:** close review 4 findings on unquoted directive arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([e35f517](https://github.com/0Miles/StetCSS/commit/e35f51764fde175ac705c7d4209a942aea9bb861))
* **compiler,stylesheet:** check directive arguments only in StetCSS graphs and echo only plain ones ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([8c1ac2e](https://github.com/0Miles/StetCSS/commit/8c1ac2e5dd4d7f3fa1b624f11fb72c9b5a9ab78b))
* **compiler,stylesheet:** keep unquoted-argument errors faithful and surfaced ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([9b2115f](https://github.com/0Miles/StetCSS/commit/9b2115f22b6caa74a8935bfc8ac0168a047864d7))
* **project:** read .mjs files as project sources ([437cb43](https://github.com/0Miles/StetCSS/commit/437cb43162f70fb867e7af4e1d38dee53b5f7956))
* **stylesheet:** declare the layers written before @stet-css/core ahead of the preset layers ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([2b449d4](https://github.com/0Miles/StetCSS/commit/2b449d4a0b83e0b26e4d173e67bfb053da97e35d))
* **stylesheet:** emit theme tokens native CSS reaches through an inline variable ([47f2397](https://github.com/0Miles/StetCSS/commit/47f239739b9e7c9d0ee746e3667663316b088be5)), refs [#185](https://github.com/0Miles/StetCSS/issues/185)
* **stylesheet:** expand relative [@import](https://github.com/import) conditions like the compiler ([a314261](https://github.com/0Miles/StetCSS/commit/a314261abeefaba75dd51a9c8571fe61c6c8403d)), refs [#183](https://github.com/0Miles/StetCSS/issues/183)
* **stylesheet:** find entry imports with the lexer's import scanner ([f6d351b](https://github.com/0Miles/StetCSS/commit/f6d351b2d07edaee0d6fcc085f2350fdda28b241)), refs [#186](https://github.com/0Miles/StetCSS/issues/186)
* **stylesheet:** keep an escaped comma inside one selector when scoping Vue generated CSS ([bf54772](https://github.com/0Miles/StetCSS/commit/bf54772e09bff177b657ff98f5b967f367b54048)), refs [#189](https://github.com/0Miles/StetCSS/issues/189)
* **stylesheet:** keep an extra project directory that is a nested git checkout ([#276](https://github.com/0Miles/StetCSS/issues/276)) ([b651181](https://github.com/0Miles/StetCSS/commit/b6511818b906af8e76a30add51aec6ddfdde309b))
* **stylesheet:** keep CSS Module theme rules pure after Sass compression ([#244](https://github.com/0Miles/StetCSS/issues/244)) ([66515fd](https://github.com/0Miles/StetCSS/commit/66515fd4daa4a0259627b1c9a664e8382ed2d713))
* **stylesheet:** keep generated keyframes reachable in Vue scoped styles ([a0a6110](https://github.com/0Miles/StetCSS/commit/a0a6110c200690235b60539c3ce71200a4337a06)), refs [#189](https://github.com/0Miles/StetCSS/issues/189)
* **stylesheet:** keep generated rules global in CSS Modules on request ([#244](https://github.com/0Miles/StetCSS/issues/244)) ([bb53198](https://github.com/0Miles/StetCSS/commit/bb53198e16bdb22f3bfd06afbd93fa431707cb1a))
* **stylesheet:** keep generated rules global in Vue scoped styles ([6b81fec](https://github.com/0Miles/StetCSS/commit/6b81fecc3d869f3af6589bcff9cd0f4ec08e183b)), refs [#189](https://github.com/0Miles/StetCSS/issues/189)
* **stylesheet:** keep the written layer order in build host sources ([ab4b852](https://github.com/0Miles/StetCSS/commit/ab4b852ff8009996eeed8b76f01eaa55b4980560)), refs [#183](https://github.com/0Miles/StetCSS/issues/183)
* **stylesheet:** share the leading-layer merge and pin the core import's position ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([2e8dfd9](https://github.com/0Miles/StetCSS/commit/2e8dfd9fa3cf60dc98b8b64acdbea81e3e22fc75))
* **vite:** lead dev CSS with the layers of entries not yet registered ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([7035804](https://github.com/0Miles/StetCSS/commit/70358047e412657d38409d2d6cb9e754a65bab64))


### Performance Improvements

* **stylesheet:** load fast-glob only when a source pattern needs it ([24f96fe](https://github.com/0Miles/StetCSS/commit/24f96fe384d869704378d78b2f216f772937ad65)), refs [#320](https://github.com/0Miles/StetCSS/issues/320)
* **stylesheet:** render the CSS of a Vite build once ([2287f72](https://github.com/0Miles/StetCSS/commit/2287f7283d59ffdb06cbfbfcf695655fdd7c6a6b))
* **stylesheet:** share one local style context across local stylesheets ([0f9501c](https://github.com/0Miles/StetCSS/commit/0f9501c8ea68223dabcf93e4242183d948775e91)), refs [#202](https://github.com/0Miles/StetCSS/issues/202)


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))

## [0.5.1](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.5.0...stylesheet-v0.5.1) (2026-12-21)


### Miscellaneous Chores

* **stylesheet:** Synchronize stet-css versions

## [0.5.0](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.4.0...stylesheet-v0.5.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.

### Features

* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **stylesheet:** report the manifest, classes and native CSS extracted CSS renders from ([35d4561](https://github.com/0Miles/StetCSS/commit/35d45619edb33c7208f144d06f08a7addc6f77fa))


### Bug Fixes

* **astro:** read Markdown pages under .well-known ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([5c16adc](https://github.com/0Miles/StetCSS/commit/5c16adc7179adc72ca4542de07a1d6aebcca6028))


### Performance Improvements

* **stylesheet:** load fast-glob only when a source pattern needs it ([24f96fe](https://github.com/0Miles/StetCSS/commit/24f96fe384d869704378d78b2f216f772937ad65)), closes [#320](https://github.com/0Miles/StetCSS/issues/320)

## [0.4.0](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.3.0...stylesheet-v0.4.0) (2026-11-30)


### Bug Fixes

* **stylesheet:** keep an extra project directory that is a nested git checkout ([#276](https://github.com/0Miles/StetCSS/issues/276)) ([b651181](https://github.com/0Miles/StetCSS/commit/b6511818b906af8e76a30add51aec6ddfdde309b))

## [0.3.0](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.2.0...stylesheet-v0.3.0) (2026-11-26)


### Bug Fixes

* **compiler,stylesheet,language-server:** close review 4 findings on unquoted directive arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([8431226](https://github.com/0Miles/StetCSS/commit/8431226384e58ca9e811317d7f301467451e935f))
* **compiler,stylesheet:** check directive arguments only in StetCSS graphs and echo only plain ones ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([4a8acd9](https://github.com/0Miles/StetCSS/commit/4a8acd95273c3ecaa92ef1128b087d1d8820247d))
* **compiler,stylesheet:** keep unquoted-argument errors faithful and surfaced ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([daab770](https://github.com/0Miles/StetCSS/commit/daab77086f7d83721851f6b4fc714861457d70d1))
* **stylesheet:** declare the layers written before @stet-css/core ahead of the preset layers ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([4208c4b](https://github.com/0Miles/StetCSS/commit/4208c4b8522f6fa5b8b1057f127868758f85dd6f))
* **stylesheet:** share the leading-layer merge and pin the core import's position ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([d8a9ff4](https://github.com/0Miles/StetCSS/commit/d8a9ff49c1812b5ac0565091b3f9c9d46e0beab2))
* **vite:** lead dev CSS with the layers of entries not yet registered ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([473ffe4](https://github.com/0Miles/StetCSS/commit/473ffe44914175bdd492a7dbd2ae8a00407e982c))

## [0.2.0](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.1.0...stylesheet-v0.2.0) (2026-11-26)


### Bug Fixes

* **project:** read .mjs files as project sources ([7ca59e4](https://github.com/0Miles/StetCSS/commit/7ca59e488a3870375a3ce532dd220d80e103acdb))
* **stylesheet:** emit theme tokens native CSS reaches through an inline variable ([47b1179](https://github.com/0Miles/StetCSS/commit/47b1179c4b30c3cffa87ff00a78b849066f07398)), closes [#185](https://github.com/0Miles/StetCSS/issues/185)
* **stylesheet:** expand relative [@import](https://github.com/import) conditions like the compiler ([4a833c7](https://github.com/0Miles/StetCSS/commit/4a833c72fe4a42ed67250c6743a1388ce120035f)), closes [#183](https://github.com/0Miles/StetCSS/issues/183)
* **stylesheet:** find entry imports with the lexer's import scanner ([371e131](https://github.com/0Miles/StetCSS/commit/371e1314036289b68c7e8e1e64e8bbd546f52f68)), closes [#186](https://github.com/0Miles/StetCSS/issues/186)
* **stylesheet:** keep an escaped comma inside one selector when scoping Vue generated CSS ([73f6fde](https://github.com/0Miles/StetCSS/commit/73f6fde3f83407edb7ed276f8c1fff28876a7f41)), closes [#189](https://github.com/0Miles/StetCSS/issues/189)
* **stylesheet:** keep CSS Module theme rules pure after Sass compression ([#244](https://github.com/0Miles/StetCSS/issues/244)) ([52c6786](https://github.com/0Miles/StetCSS/commit/52c678639a1eb784be2a559c3759fc2411e1f87f))
* **stylesheet:** keep generated keyframes reachable in Vue scoped styles ([67e21d9](https://github.com/0Miles/StetCSS/commit/67e21d9e2cf3edb141ce248d629db251933b17e3)), closes [#189](https://github.com/0Miles/StetCSS/issues/189)
* **stylesheet:** keep generated rules global in CSS Modules on request ([#244](https://github.com/0Miles/StetCSS/issues/244)) ([75c09a9](https://github.com/0Miles/StetCSS/commit/75c09a93e81366e1c6b820c46cb495ab50f22b65))
* **stylesheet:** keep generated rules global in Vue scoped styles ([ef88829](https://github.com/0Miles/StetCSS/commit/ef88829e93d220108fd15e4d5178162b3eb0d1f0)), closes [#189](https://github.com/0Miles/StetCSS/issues/189)
* **stylesheet:** keep the written layer order in build host sources ([122f7b3](https://github.com/0Miles/StetCSS/commit/122f7b3348abf7243b12eac83403d35de2d2e912)), closes [#183](https://github.com/0Miles/StetCSS/issues/183)


### Performance Improvements

* **stylesheet:** share one local style context across local stylesheets ([de8952b](https://github.com/0Miles/StetCSS/commit/de8952b3c97e65dcb864ac7d215e99328a868348)), closes [#202](https://github.com/0Miles/StetCSS/issues/202)

## 0.1.0 (2026-11-17)


### ⚠ BREAKING CHANGES

* **stylesheet:** renamed names (old -> new):
    - DefaultMasterCSSPackageArtifact -> DefaultStetCSSPackageArtifact
    - canUseDefaultMasterCSSPackageArtifact -> canUseDefaultStetCSSPackageArtifact
    - compileMasterCSSPackage -> compileStetCSSPackage
    - createMasterCSSPackageHostSource -> createStetCSSPackageHostSource
    - createMasterStyleCSSPattern -> createStetStyleCSSPattern
    - expandMasterCSSPackage -> expandStetCSSPackage
    - hasMasterCSS -> hasStetCSS
    - hasMasterCSSPackageSource -> hasStetCSSPackageSource
    - hasMasterSource -> hasStetSource
    - hasMasterStyleEntrypoint -> hasStetStyleEntrypoint
    - includeMasterBaseCSS -> includeStetBaseCSS
    - isMasterCSSCompilerPackageStyleFile -> isStetCSSCompilerPackageStyleFile
    - isMasterCSSManifestModuleId -> isStetCSSManifestModuleId
    - isMasterStyleSource -> isStetStyleSource
    - masterCSS -> stetCSS
    - masterCSSResult -> stetCSSResult
    - masterFirst -> stetFirst
    - masterImport -> stetImport
    - masterLast -> stetLast
    - masterSource -> stetSource
    - readDefaultMasterCSSPackageArtifact -> readDefaultStetCSSPackageArtifact
    - removeMasterStyleDirectives -> removeStetStyleDirectives
    - resolveMasterCSSPackageCompileSource -> resolveStetCSSPackageCompileSource
    - resolveMasterCSSPackageManifest -> resolveStetCSSPackageManifest
    - resolveMasterStyleSource -> resolveStetStyleSource
    - sourceHasMasterEntry -> sourceHasStetEntry
* **compiler:** renamed names (old -> new):
    - CreateMasterCSSManifestOptions -> CreateStetCSSManifestOptions
    - MASTER_CSS_PACKAGE_ID -> STET_CSS_PACKAGE_ID
    - MASTER_CSS_PACKAGE_IDS -> STET_CSS_PACKAGE_IDS
    - MASTER_CUSTOM_AT_RULES -> STET_CUSTOM_AT_RULES
    - MasterCSSManifestVariableDraft -> StetCSSManifestVariableDraft
    - createMasterCSSManifest -> createStetCSSManifest
    - hasMasterEntry -> hasStetEntry
    - isMasterCSSPackageStyleFile -> isStetCSSPackageStyleFile
    - masterVariantBlock -> stetVariantBlock
    - parseMasterOption -> parseStetOption
    - parseMasterVariantBlock -> parseStetVariantBlock
    - resolveMasterCSSPackageEntryFile -> resolveStetCSSPackageEntryFile
    - resolveMasterCSSPackageImportGraph -> resolveStetCSSPackageImportGraph
    - resolveMasterVariantReference -> resolveStetVariantReference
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
* **scanner:** intermediate CSS that a build plugin has not yet spliced carries the new selector. Final generated CSS is unchanged: the placeholder never survives a successful build.
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'
* **stylesheet:** make the class set the only source of generated classes
* **stylesheet:** keep all native CSS in stylesheet entries

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), closes [#64](https://github.com/0Miles/StetCSS/issues/64)
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), closes [#92](https://github.com/0Miles/StetCSS/issues/92)
* **scanner:** rename the build placeholder rule to #stet-css-slot ([bd503d9](https://github.com/0Miles/StetCSS/commit/bd503d9ab4f9e8d264bff5cbb7e2279553933133)), closes [#92](https://github.com/0Miles/StetCSS/issues/92)
* **stylesheet:** keep all native CSS in stylesheet entries ([08ca8a7](https://github.com/0Miles/StetCSS/commit/08ca8a7e6e0c08e4a10e7817ffc444bbfa4940b1)), closes [#45](https://github.com/0Miles/StetCSS/issues/45)
* **stylesheet:** let build integrations keep their output out of the class set ([6fe36c7](https://github.com/0Miles/StetCSS/commit/6fe36c71869bd4baca7e0271cde11c9daa41a35d))
* **stylesheet:** read extra project directories in the class set ([e9a2a9e](https://github.com/0Miles/StetCSS/commit/e9a2a9eaf0ded66709bb389ea2732853fed8b95a)), closes [#56](https://github.com/0Miles/StetCSS/issues/56)


### Bug Fixes

* **compiler:** count every brace form in the [@source](https://github.com/source) expansion limit ([21010a6](https://github.com/0Miles/StetCSS/commit/21010a6bfe919f6fbb41f5ddcfbf46532870de33)), closes [#49](https://github.com/0Miles/StetCSS/issues/49)
* **compiler:** name the entry in the removed [@preserve](https://github.com/preserve) error ([287597f](https://github.com/0Miles/StetCSS/commit/287597fb79a922a4a6ed09abe88a34df5bf1981e)), closes [#45](https://github.com/0Miles/StetCSS/issues/45)
* **compiler:** reject [@source](https://github.com/source) patterns that expand past 1024 globs ([97a6feb](https://github.com/0Miles/StetCSS/commit/97a6febd5af1bbb8ed7ab2edb32db7639d0a6149)), closes [#49](https://github.com/0Miles/StetCSS/issues/49)
* **compiler:** warn about custom modes under the default media trigger ([2726d86](https://github.com/0Miles/StetCSS/commit/2726d864ad77ebaa54e1a31f46d251d85ce2ec1e)), closes [#70](https://github.com/0Miles/StetCSS/issues/70)
* **engine:** reject [@light](https://github.com/light) and [@dark](https://github.com/dark) classes when the mode is not declared ([efd059a](https://github.com/0Miles/StetCSS/commit/efd059aabc6c257ac789ed8453992a189517864a)), closes [#69](https://github.com/0Miles/StetCSS/issues/69)
* **stylesheet:** compose package utilities from an entry in static builds ([404b998](https://github.com/0Miles/StetCSS/commit/404b998786b9cb264557d765a02d3d4aaa54be89)), closes [#57](https://github.com/0Miles/StetCSS/issues/57)
* **stylesheet:** read the directives of Sass stylesheet entries ([90193eb](https://github.com/0Miles/StetCSS/commit/90193eb6bc8905af93958a31c14602e37aaf4290)), closes [#58](https://github.com/0Miles/StetCSS/issues/58)


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), closes [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
