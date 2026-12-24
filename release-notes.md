:robot: I have created a release *beep* *boop*
---


<details><summary>astro: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/astro-v0.5.1...astro-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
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
* **runtime:** the runtime's own <style> element id and its two global names change; pages or scripts reading the old names no longer find them. Generated CSS rules are unchanged.
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key

### Features

* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **runtime:** rename the style element id and globals to Stet ([5ec8012](https://github.com/0Miles/StetCSS/commit/5ec801255f8916c155ab32da7c7a7915afbcc393)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key ([430e094](https://github.com/0Miles/StetCSS/commit/430e094996ddfad434769193aa180ce5c358517d)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Bug Fixes

* **astro:** keep the test fixtures' generated .astro types out of lint ([fdb8294](https://github.com/0Miles/StetCSS/commit/fdb82940c59a98e1bd90db49bda3575fc74c6691))
* **astro:** read Markdown pages under .well-known ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([5c16adc](https://github.com/0Miles/StetCSS/commit/5c16adc7179adc72ca4542de07a1d6aebcca6028))


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>cli: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/cli-v0.5.1...cli-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **cli:** the installed command is `stet-css` instead of `cli`, and help and errors name `stet-css` instead of `@stet-css/cli`.
* **lint:** renamed names (old -> new):
    - MasterCSSCanonicalClassesReportOptions -> StetCSSCanonicalClassesReportOptions
    - MasterCSSClassListEditOptions -> StetCSSClassListEditOptions
    - MasterCSSClassListLintReportOptions -> StetCSSClassListLintReportOptions
    - MasterCSSConflictingClassesReportOptions -> StetCSSConflictingClassesReportOptions
    - MasterCSSFixContentOptions -> StetCSSFixContentOptions
    - MasterCSSInvalidClassesReportOptions -> StetCSSInvalidClassesReportOptions
    - MasterCSSLintContentOptions -> StetCSSLintContentOptions
    - MasterCSSLintContentRuleOptions -> StetCSSLintContentRuleOptions
    - MasterCSSLintDiagnostic -> StetCSSLintDiagnostic
    - MasterCSSLintDiagnosticData -> StetCSSLintDiagnosticData
    - MasterCSSLintDiagnosticSeverity -> StetCSSLintDiagnosticSeverity
    - MasterCSSLintDiagnosticSourceKind -> StetCSSLintDiagnosticSourceKind
    - MasterCSSLintFileResult -> StetCSSLintFileResult
    - MasterCSSLintFileSourceKind -> StetCSSLintFileSourceKind
    - MasterCSSLintFix -> StetCSSLintFix
    - MasterCSSLintRange -> StetCSSLintRange
    - MasterCSSLintReport -> StetCSSLintReport
    - MasterCSSLintReportOptions -> StetCSSLintReportOptions
    - MasterCSSLintRuleId -> StetCSSLintRuleId
    - MasterCSSLintSourceDiagnostic -> StetCSSLintSourceDiagnostic
    - MasterCSSLintSourceFix -> StetCSSLintSourceFix
    - MasterCSSLintSourceFixKind -> StetCSSLintSourceFixKind
    - MasterCSSLintSourceFixSafety -> StetCSSLintSourceFixSafety
    - MasterCSSLintSourceLocation -> StetCSSLintSourceLocation
    - MasterCSSLintSourceLocationRange -> StetCSSLintSourceLocationRange
    - MasterCSSLintSummary -> StetCSSLintSummary
    - MasterCSSUnapprovedRawValueClassesReportOptions -> StetCSSUnapprovedRawValueClassesReportOptions
    - defaultMasterCSSLintRules -> defaultStetCSSLintRules
    - fixMasterCSSContent -> fixStetCSSContent
    - lintMasterCSSContent -> lintStetCSSContent
    - masterCSSLintRuleIds -> stetCSSLintRuleIds
    - resolveMasterCSSLintRules -> resolveStetCSSLintRules
    - summarizeMasterCSSLintFiles -> summarizeStetCSSLintFiles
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
* **lint:** consumers filtering diagnostics by `source === 'Master CSS'` must match `'StetCSS'`.
* **cli:** without `-o/--output`, the CLI now writes `stet.css` (was `master.css`).
* **stylesheet:** make the class set the only source of generated classes

### Features

* **cli:** add --disallow-unknown-class and --ignore-class to lint ([#277](https://github.com/0Miles/StetCSS/issues/277)) ([eb250f1](https://github.com/0Miles/StetCSS/commit/eb250f104bc4febc461b8a5688ca7d01d12e728a))
* **cli:** list only the checked classes in stylish `inspect --classes` output ([#296](https://github.com/0Miles/StetCSS/issues/296)) ([3e32dfc](https://github.com/0Miles/StetCSS/commit/3e32dfca1cbeea4573516a85f821e27b453d8e69))
* **cli:** print the -v log from the CLI itself ([65ddd8c](https://github.com/0Miles/StetCSS/commit/65ddd8c98cdb0109865e0101e9761a5daa0d3491)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **cli:** stop reporting project-defined CSS classes as unknown in lint ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([31fcfd2](https://github.com/0Miles/StetCSS/commit/31fcfd2ba6ad7ba8395ba773317c584c29ed21b5))
* **cli:** write extracted CSS to stet.css by default ([8818108](https://github.com/0Miles/StetCSS/commit/88181081a9c7caccb2885ceb36797461a43c804a)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **lint,eslint-plugin:** report bound classes that conflict with the static class ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([b6ce676](https://github.com/0Miles/StetCSS/commit/b6ce676f71333bb52693c0e8d706b278ad6c2d1e))
* **lint:** label diagnostics and ESLint rules as StetCSS ([69f2642](https://github.com/0Miles/StetCSS/commit/69f2642119738a80c4dabc240c65c830cfba8688)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))


### Bug Fixes

* **cli:** install the command as stet-css ([9834418](https://github.com/0Miles/StetCSS/commit/98344185368bac1ab71a3f82a438fc875d0d847c)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **cli:** keep --no-export stdout pure CSS by logging to stderr ([a389fab](https://github.com/0Miles/StetCSS/commit/a389fab3c30239538f5d8f7425361af17d0549b9)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **cli:** keep watching when a stylesheet entry breaks ([99169e5](https://github.com/0Miles/StetCSS/commit/99169e5734321a66fddf266cf15e5aa2d979b632))
* **cli:** lint .mjs files by default ([6056cca](https://github.com/0Miles/StetCSS/commit/6056ccaa13c50e42f9eca618055d03d4e5e8d4f4))
* **cli:** report a broken watch entry only once it is watched again ([9250e7c](https://github.com/0Miles/StetCSS/commit/9250e7c89d6941c043f88596fdb5769c1662fc3b))
* **cli:** report unreadable stylesheet entries without a stack trace ([0d64f94](https://github.com/0Miles/StetCSS/commit/0d64f94cac6b53e79cc2aec9908e50767e112259))
* **cli:** skip nested git checkouts in the lint default source set ([#276](https://github.com/0Miles/StetCSS/issues/276)) ([a809d44](https://github.com/0Miles/StetCSS/commit/a809d447d81142811974c5740846b4872ed61cb5))
* **cli:** skip the build's ignored directories when lint runs with no pattern ([#238](https://github.com/0Miles/StetCSS/issues/238)) ([376dc1f](https://github.com/0Miles/StetCSS/commit/376dc1f6201a3aba8794bf2c8e61855a16c5c1c9))
* **lint:** keep reporting project-defined classes passed to [@compose](https://github.com/compose) ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([f066111](https://github.com/0Miles/StetCSS/commit/f0661111492ad450c2794d1277883ad80a5e3c07))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **lint:** rename MasterCSS lint report, rule and fix types to StetCSS ([3914b26](https://github.com/0Miles/StetCSS/commit/3914b26daa2544c423e3ba6d1b070f2caabeccb1))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>compiler: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/compiler-v0.5.1...compiler-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **compiler:** --breakpoint-* and --container-* tokens are output as written. A px token now yields a px query (768px, not 48rem); a unitless token is output unitless and no longer matches, so write a unit:
* **engine:** unitless lengths in query classes are no longer converted to rem. Write the unit: @>=768 -> @>=768px (or @>=48rem), @container(width>=400) -> @container(width>=400px).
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
* **language:** imports of `syntaxes/master-css.tmLanguage.json`, theme rules targeting `*.master-css` scopes, and ```master-css fences no longer match.
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **compiler:** report each stylesheet a compile reaches through onDependency ([#248](https://github.com/0Miles/StetCSS/issues/248)) ([162f9e3](https://github.com/0Miles/StetCSS/commit/162f9e3b328958f7867caf345517c4b9f6ffb917))
* **compiler:** report removed [@master](https://github.com/master) and [@preserve](https://github.com/preserve) as located directive errors ([5a103c7](https://github.com/0Miles/StetCSS/commit/5a103c76dcc1bbc2996510afe7f5b716383f6daf)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **language:** rename the TextMate grammar and its scopes to stet-css ([4e3296b](https://github.com/0Miles/StetCSS/commit/4e3296b42a3253dc5ad86e8ac57823d872a286d9)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)


### Bug Fixes

* **compiler,stylesheet,language-server:** close review 4 findings on unquoted directive arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([e35f517](https://github.com/0Miles/StetCSS/commit/e35f51764fde175ac705c7d4209a942aea9bb861))
* **compiler,stylesheet:** check directive arguments only in StetCSS graphs and echo only plain ones ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([8c1ac2e](https://github.com/0Miles/StetCSS/commit/8c1ac2e5dd4d7f3fa1b624f11fb72c9b5a9ab78b))
* **compiler,stylesheet:** keep unquoted-argument errors faithful and surfaced ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([9b2115f](https://github.com/0Miles/StetCSS/commit/9b2115f22b6caa74a8935bfc8ac0168a047864d7))
* **compiler:** accept native syntax css-tree 3.2.1 rejects ([afed597](https://github.com/0Miles/StetCSS/commit/afed59735aa2a41bfb49fc22e6b73d70d4b257ba)), refs [#164](https://github.com/0Miles/StetCSS/issues/164)
* **compiler:** accept only length units in breakpoint and container tokens ([2e3675a](https://github.com/0Miles/StetCSS/commit/2e3675a4009d630a977880fa614d3d6dd724b56d)), refs [#161](https://github.com/0Miles/StetCSS/issues/161)
* **compiler:** apply mode and [@variant](https://github.com/variant) wrappers and selector aliases to each list item ([ecc3288](https://github.com/0Miles/StetCSS/commit/ecc32887280d3bf9571dac99917e112ef2591368)), refs [#176](https://github.com/0Miles/StetCSS/issues/176)
* **compiler:** expand selector aliases in [@custom-variant](https://github.com/custom-variant) selectors for classes ([#247](https://github.com/0Miles/StetCSS/issues/247)) ([fe35366](https://github.com/0Miles/StetCSS/commit/fe3536685c495f40da4e20673137779b23fd3b39))
* **compiler:** fail on unquoted [@source](https://github.com/source), [@safelist](https://github.com/safelist) and [@blocklist](https://github.com/blocklist) arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([fcbdbe5](https://github.com/0Miles/StetCSS/commit/fcbdbe54eae4e15f675e1f3ef223d037b20d51b4))
* **compiler:** keep a cached reference only when no file it read changed around the compile ([978b68a](https://github.com/0Miles/StetCSS/commit/978b68a7feb43e848e722b50ce4a9be9bd67b4e6)), refs [#202](https://github.com/0Miles/StetCSS/issues/202)
* **compiler:** keep an :of() alias's text inside :host() and ::slotted() ([#235](https://github.com/0Miles/StetCSS/issues/235)) ([0aab5a8](https://github.com/0Miles/StetCSS/commit/0aab5a88f8a779a2b8795e3ce826566730df1031))
* **compiler:** keep an escaped space inside an [@theme](https://github.com/theme) mode name ([#249](https://github.com/0Miles/StetCSS/issues/249)) ([30c85b0](https://github.com/0Miles/StetCSS/commit/30c85b08c25a3fe55aebc20be43690f7f362a8da))
* **compiler:** keep breakpoint and container token values as written ([37e2730](https://github.com/0Miles/StetCSS/commit/37e2730bd0ffc071b5c76a44ab6d91992f4e2ff1))
* **compiler:** keep fallback declarations in native [@keyframes](https://github.com/keyframes) blocks ([#242](https://github.com/0Miles/StetCSS/issues/242)) ([2986c44](https://github.com/0Miles/StetCSS/commit/2986c44763ab8fa8925e7d4300b7d30265c924f4))
* **compiler:** keep fallback declarations in rules lowered by [@compose](https://github.com/compose) ([#242](https://github.com/0Miles/StetCSS/issues/242)) ([5e70c1e](https://github.com/0Miles/StetCSS/commit/5e70c1e8d7c346a8dfa879547c4e9891af5e51d0))
* **compiler:** keep kept-import conditions and declare each layer once ([3bfb556](https://github.com/0Miles/StetCSS/commit/3bfb556728703cc1cc166a0206d56e9a314a5b1e)), refs [#183](https://github.com/0Miles/StetCSS/issues/183)
* **compiler:** keep native fallback declarations in entry CSS ([94e05c2](https://github.com/0Miles/StetCSS/commit/94e05c2acf387a98c731b6aa3bf5f1d4274a3ffa)), refs [#163](https://github.com/0Miles/StetCSS/issues/163)
* **compiler:** keep native statements beside [@compose](https://github.com/compose) rules in a native at-rule block ([aceb6f6](https://github.com/0Miles/StetCSS/commit/aceb6f6e0d166a285ee5417d88ccbc8658015019)), refs [#187](https://github.com/0Miles/StetCSS/issues/187)
* **compiler:** keep ratio values in queries nested in compiled blocks ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([bbadc74](https://github.com/0Miles/StetCSS/commit/bbadc74cef7f92baa70ec7a7f8ad93a78ca43990))
* **compiler:** keep relative [@import](https://github.com/import) conditions and the written layer order ([b857ada](https://github.com/0Miles/StetCSS/commit/b857adabff4c97d2c988b699e6960a349043fce5)), refs [#183](https://github.com/0Miles/StetCSS/issues/183)
* **compiler:** leave escaped `&` and `&` in strings out of nesting replacement ([#245](https://github.com/0Miles/StetCSS/issues/245)) ([f2b87e4](https://github.com/0Miles/StetCSS/commit/f2b87e4feee0af4441f8efa3dc505d9e612f7b35))
* **compiler:** name stet.css as the placeholder file in compiler errors ([43147a1](https://github.com/0Miles/StetCSS/commit/43147a14bb0d2395c062032e5661391c5b8b4ab1)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **compiler:** order component query blocks with the engine's query length helper ([4e7b78c](https://github.com/0Miles/StetCSS/commit/4e7b78c96ed4bfae1e58dec8335d2307f993de2e)), refs [#161](https://github.com/0Miles/StetCSS/issues/161)
* **compiler:** order the reference cache test's save after the compile start on the file system clock ([e3feb75](https://github.com/0Miles/StetCSS/commit/e3feb75ede62f78b5fe7e0dcffda9fd985ffd2f6))
* **compiler:** print sibling keyframes as written and clear replaced fallbacks ([#242](https://github.com/0Miles/StetCSS/issues/242)) ([26108ac](https://github.com/0Miles/StetCSS/commit/26108ac15a27de660688bdffeb3e93ed41f26a98))
* **compiler:** put an :of() selector alias's ancestor before the nested selector ([#235](https://github.com/0Miles/StetCSS/issues/235)) ([8f72cb9](https://github.com/0Miles/StetCSS/commit/8f72cb9639f94269e55f305d6f678a3d9c877a15))
* **compiler:** range media and container features apart like the engine ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([b13f0f0](https://github.com/0Miles/StetCSS/commit/b13f0f099dd030a2e8d8d8383cc0110e615cc4f5))
* **compiler:** read directives and values after escaped quotes outside strings ([9571c7e](https://github.com/0Miles/StetCSS/commit/9571c7e9378a40b1942cba1b2d95d0b7a893fa78)), refs [#186](https://github.com/0Miles/StetCSS/issues/186)
* **compiler:** reject statements under [@variant](https://github.com/variant) that nothing would emit ([6330d02](https://github.com/0Miles/StetCSS/commit/6330d027e6b1ded9f38b2fb6a2b4388f9343e5d3)), refs [#187](https://github.com/0Miles/StetCSS/issues/187)
* **compiler:** replace default utilities a base manifest from JSON already holds ([5a8c688](https://github.com/0Miles/StetCSS/commit/5a8c6880a8eafba9e295fc48978097f241530807))
* **compiler:** sort component query blocks with the engine's comparison ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([c04bd6f](https://github.com/0Miles/StetCSS/commit/c04bd6f67c24e8694380dbcb5a75e39c0fb4dcba))
* **compiler:** take [@source](https://github.com/source) not only when the compile reads it as one word ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([cbab825](https://github.com/0Miles/StetCSS/commit/cbab82511718f84694454a7ed8d9e2caee71e3c4))
* **compiler:** write --alpha() numeric percentages without float error ([78fb1fc](https://github.com/0Miles/StetCSS/commit/78fb1fc41ba6c932c8fc1ce8a1e6e3b4aa4c0997)), refs [#166](https://github.com/0Miles/StetCSS/issues/166)
* **engine:** output query numbers as written ([80cffef](https://github.com/0Miles/StetCSS/commit/80cffef82907d66ff89e18acf531f5673fd974db))
* **lexer:** end a nested directive without its last semicolon at the block's closing brace ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([1fedafe](https://github.com/0Miles/StetCSS/commit/1fedafea6021318325d9c15042855635095c4fcd))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **stylesheet:** declare the layers written before @stet-css/core ahead of the preset layers ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([2b449d4](https://github.com/0Miles/StetCSS/commit/2b449d4a0b83e0b26e4d173e67bfb053da97e35d))
* **stylesheet:** keep an escaped comma inside one selector when scoping Vue generated CSS ([bf54772](https://github.com/0Miles/StetCSS/commit/bf54772e09bff177b657ff98f5b967f367b54048)), refs [#189](https://github.com/0Miles/StetCSS/issues/189)


### Performance Improvements

* **compiler,validator:** load css-tree's single-file build ([9b1f520](https://github.com/0Miles/StetCSS/commit/9b1f52074269bd8159e1670572783efeb077a4cd)), refs [#320](https://github.com/0Miles/StetCSS/issues/320)
* **compiler:** check each stylesheet for [@master](https://github.com/master) once per import-graph reader ([28dba5b](https://github.com/0Miles/StetCSS/commit/28dba5bf1dbdbaaf3c25576acea18b5a21c52ecb)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **compiler:** check native fallback overrides against one covered-property set ([2ac9fad](https://github.com/0Miles/StetCSS/commit/2ac9fad1f95e69ce7b1cd1335b8892ed1feae1c8))
* **compiler:** compile a referenced stylesheet once for every stylesheet that references it ([10715c4](https://github.com/0Miles/StetCSS/commit/10715c4d8f94880b1686f9a161ea8e87db34eda0)), refs [#202](https://github.com/0Miles/StetCSS/issues/202)
* **compiler:** scan native CSS for $aliases in linear time ([bd1a5d8](https://github.com/0Miles/StetCSS/commit/bd1a5d8d7b36461a245655110ab23916fb39dccc))


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>core: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/core-v0.5.1...core-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
* **engine:** remove createHydrationManifest

### Code Refactoring

* **engine:** remove createHydrationManifest ([c9467b2](https://github.com/0Miles/StetCSS/commit/c9467b245acca049672d4846eebb87deb12fc87c)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>diagnostics: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/diagnostics-v0.5.1...diagnostics-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
* **lint:** consumers filtering diagnostics by `source === 'Master CSS'` must match `'StetCSS'`.
* **project:** list stylesheets holding @master at-rules in entry discovery

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **lint:** label diagnostics and ESLint rules as StetCSS ([69f2642](https://github.com/0Miles/StetCSS/commit/69f2642119738a80c4dabc240c65c830cfba8688)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **project:** list stylesheets holding [@master](https://github.com/master) at-rules in entry discovery ([961b083](https://github.com/0Miles/StetCSS/commit/961b08355d7b0e1f1b46d4c11ebe018ddd3ae55a)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)


### Bug Fixes

* **diagnostics:** classify missing CSS by the entries' [@safelist](https://github.com/safelist) and [@blocklist](https://github.com/blocklist) ([0236349](https://github.com/0Miles/StetCSS/commit/0236349735843b7054631799a10a4db6d9e9f766)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **diagnostics:** give the scanner the entry manifest as its validation input ([7680654](https://github.com/0Miles/StetCSS/commit/76806547b528254cf258c278c563fafcafcebc48)), refs [#65](https://github.com/0Miles/StetCSS/issues/65) [#71](https://github.com/0Miles/StetCSS/issues/71)
* **diagnostics:** list only each file's own classes in an inspection report ([ce50768](https://github.com/0Miles/StetCSS/commit/ce5076818c3f4c4d8c99be017afcf7985820a625)), refs [#193](https://github.com/0Miles/StetCSS/issues/193)
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>engine: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/engine-v0.5.1...engine-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** a manifest object with settings.baseUnit now throws instead of loading with the key ignored (this replaces the earlier note that the key is ignored). Delete settings.baseUnit from hand-written manifests and write spacing as a length (p:4x -> p:1rem).
* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **engine:** unitless lengths in query classes are no longer converted to rem. Write the unit: @>=768 -> @>=768px (or @>=48rem), @container(width>=400) -> @container(width>=400px).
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
* **engine:** remove createHydrationManifest
* **runtime:** stop reading or adopting rules already on the page

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **engine:** let a shadow-root renderer put theme variables on :host ([f153f65](https://github.com/0Miles/StetCSS/commit/f153f65a4054ea2ff8d384578d6d55aecb8a8b23)), refs [#177](https://github.com/0Miles/StetCSS/issues/177)
* **runtime:** stop reading or adopting rules already on the page ([b3a8ec5](https://github.com/0Miles/StetCSS/commit/b3a8ec572b6b57210e22205b485fe502534de648)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)


### Bug Fixes

* **compiler:** sort component query blocks with the engine's comparison ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([c04bd6f](https://github.com/0Miles/StetCSS/commit/c04bd6f67c24e8694380dbcb5a75e39c0fb4dcba))
* **engine:** apply variants and nested rule selectors to each selector-list item ([b255142](https://github.com/0Miles/StetCSS/commit/b2551424b1c8ebd9360e822fe996dcf487c1bf74)), refs [#176](https://github.com/0Miles/StetCSS/issues/176)
* **engine:** check dangling combinators after variants and empty :of() items ([6fdb83d](https://github.com/0Miles/StetCSS/commit/6fdb83d02a16fd94832177dd9ec6ff1c79540af9)), refs [#165](https://github.com/0Miles/StetCSS/issues/165)
* **engine:** compare a length written in cm or mm equal to its px form ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([9524366](https://github.com/0Miles/StetCSS/commit/952436652c2b72620072f2e45ee9e1187f9d8f6f))
* **engine:** compare absolute and uppercase query units by resolved length ([5a4b739](https://github.com/0Miles/StetCSS/commit/5a4b739a5ba040608b2f5b37d8a1c17e30b9d0a5)), refs [#161](https://github.com/0Miles/StetCSS/issues/161)
* **engine:** emit an attribute selector's case flag after a space ([#237](https://github.com/0Miles/StetCSS/issues/237)) ([797b78a](https://github.com/0Miles/StetCSS/commit/797b78a5f0deb29facdb1b6c7dc341083036f1b1))
* **engine:** emit theme tokens reached through an inline variable ([5c91a61](https://github.com/0Miles/StetCSS/commit/5c91a61affaa87535f4109121993fca8e74333fb)), refs [#185](https://github.com/0Miles/StetCSS/issues/185)
* **engine:** end a group item's value at every selector sign, and decide the var() exemption once ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([d5f6afb](https://github.com/0Miles/StetCSS/commit/d5f6afb8f10a913595a67679779f48425aa478a5))
* **engine:** escape the mode name in class and host mode selectors ([#249](https://github.com/0Miles/StetCSS/issues/249)) ([c33532a](https://github.com/0Miles/StetCSS/commit/c33532ac0740ecb06446ffb82bfd351ea0391cb3))
* **engine:** generate no group when one item has an invalid value ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([04bcea3](https://github.com/0Miles/StetCSS/commit/04bcea3ffefe7b41648c136c219588930361140f))
* **engine:** generate no group whose closing brace an open function takes ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([de08231](https://github.com/0Miles/StetCSS/commit/de08231ef621dc7884fd8b46474f30a75021a7a7))
* **engine:** generate no group whose raw item holds an empty argument in a state ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([814b26d](https://github.com/0Miles/StetCSS/commit/814b26d028029545cbc9147551bb6156e329ae95))
* **engine:** generate no rule for a selector suffix that is not a selector ([5335504](https://github.com/0Miles/StetCSS/commit/533550492ebce8d57cafa3d2fd8cda7a0ee33cda)), refs [#179](https://github.com/0Miles/StetCSS/issues/179)
* **engine:** generate no rule for a selector-list item made only of `_` ([854ebd8](https://github.com/0Miles/StetCSS/commit/854ebd8e3a3ac17d71ac49353132d0a4153a7aa9)), refs [#179](https://github.com/0Miles/StetCSS/issues/179)
* **engine:** invalidate a state whose function name resolves to nothing ([ae5b8ba](https://github.com/0Miles/StetCSS/commit/ae5b8ba93d2d802fc86b6b22f6218ec13fde87fa)), refs [#338](https://github.com/0Miles/StetCSS/issues/338)
* **engine:** judge a group's function arguments per item, not on the group's parse ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([4304eaf](https://github.com/0Miles/StetCSS/commit/4304eaffd2ffaf4c687b0261e31776b9fa22b137))
* **engine:** keep a group's own empty-argument check, reading the function past the item key ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([4b387a5](https://github.com/0Miles/StetCSS/commit/4b387a54583392ae2de46608e51542fcef3db9d3))
* **engine:** keep a raw group item whose key names a property, though it is a class too ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([6780ba9](https://github.com/0Miles/StetCSS/commit/6780ba9531862a2dbb9a167ef2642d37c14e30d9))
* **engine:** keep an :of() item that starts with a BEM `__` name ([620e786](https://github.com/0Miles/StetCSS/commit/620e78637e52c2a4a60d93e8c002b38e70cf394b)), refs [#179](https://github.com/0Miles/StetCSS/issues/179)
* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([d827d5f](https://github.com/0Miles/StetCSS/commit/d827d5f2992fe4ed7e35daa48551e5d31aeb092d))
* **engine:** keep decimals and ratios in a query as one value ([a6aafa5](https://github.com/0Miles/StetCSS/commit/a6aafa53d9b4c7fd944cd1a4f4c206c24219bab0)), refs [#184](https://github.com/0Miles/StetCSS/issues/184)
* **engine:** keep escaped characters in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([894a02a](https://github.com/0Miles/StetCSS/commit/894a02af80b3582779f53e037764ffe15f85ac15))
* **engine:** keep splitting conditions at every `@` ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([fe24fe9](https://github.com/0Miles/StetCSS/commit/fe24fe913611b7f5c7973171e0087417691fa827))
* **engine:** keep the container default for colon-form features except resolution ([3c8bac3](https://github.com/0Miles/StetCSS/commit/3c8bac31769bd2bf5135ff4c355c2e3e508276dd)), refs [#184](https://github.com/0Miles/StetCSS/issues/184)
* **engine:** leave escaped `&` and `&` in strings out of nesting replacement ([#245](https://github.com/0Miles/StetCSS/issues/245)) ([7eb41b4](https://github.com/0Miles/StetCSS/commit/7eb41b427b0ba6e562b79c4462ab50222a82df21))
* **engine:** order close min queries from smallest to largest ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([9b854f5](https://github.com/0Miles/StetCSS/commit/9b854f52c319b0af86483c2fa22614016e727a76))
* **engine:** order exclusive query bounds by value, then exclusivity ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([74839a7](https://github.com/0Miles/StetCSS/commit/74839a7a18ef43a4bd51e0bf39fdde72b2e13a14))
* **engine:** order px width queries against rem breakpoints by resolved width ([c5c8554](https://github.com/0Miles/StetCSS/commit/c5c855468e5c38eb68db61a3373c5e6ec466fd33)), refs [#161](https://github.com/0Miles/StetCSS/issues/161)
* **engine:** output query numbers as written ([80cffef](https://github.com/0Miles/StetCSS/commit/80cffef82907d66ff89e18acf531f5673fd974db))
* **engine:** read a value-less class key as a state without a native declaration matcher ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([26ce9c6](https://github.com/0Miles/StetCSS/commit/26ce9c64c3a795c15f954588d767f2bf6171d0ce))
* **engine:** read an opaque function's name linearly, and only in a group item's value ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([479848d](https://github.com/0Miles/StetCSS/commit/479848d10328d6547b3be6c8d574b2184d784e7c))
* **engine:** read non-ASCII and escaped custom names in group items and opaque functions ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([75b1fda](https://github.com/0Miles/StetCSS/commit/75b1fdae53e11ff84424b3bca6c05c789d05e076))
* **engine:** reject a leftover settings.baseUnit in a manifest ([f25103c](https://github.com/0Miles/StetCSS/commit/f25103cfcab073bc9832b5bcd05873c6c5705075)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **engine:** reject an empty item in a function the class leaves open ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([63277a9](https://github.com/0Miles/StetCSS/commit/63277a960d989511a3b20a3f54bf389ee40be295))
* **engine:** reject class selector suffixes that are not selectors ([bc061f9](https://github.com/0Miles/StetCSS/commit/bc061f9faea2e69985085ea46b99d2e61a3951bb)), refs [#165](https://github.com/0Miles/StetCSS/issues/165)
* **engine:** reject empty items in function arguments ([f496d74](https://github.com/0Miles/StetCSS/commit/f496d74847c9ff13f3b3e322b403dcb35ffff226)), refs [#175](https://github.com/0Miles/StetCSS/issues/175)
* **engine:** reject values whose top-level comma list has an empty item ([4a5625f](https://github.com/0Miles/StetCSS/commit/4a5625f2036ede7a7283d596dd98676a438ed95d)), refs [#175](https://github.com/0Miles/StetCSS/issues/175)
* **engine:** scope the class under each item of an :of() selector list ([9ce0a94](https://github.com/0Miles/StetCSS/commit/9ce0a9495c4d845801838159a5924001bc7b0beb)), refs [#176](https://github.com/0Miles/StetCSS/issues/176)
* **engine:** write alpha modifier percentages without float error ([e0737c4](https://github.com/0Miles/StetCSS/commit/e0737c40c653d0bc08e0fa0d62a384eb2f19a6d9)), refs [#166](https://github.com/0Miles/StetCSS/issues/166)
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Performance Improvements

* **engine:** check for an empty argument before reading the function name ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([78c1eb4](https://github.com/0Miles/StetCSS/commit/78c1eb494c133c38ff21088b5883b8a05ca8f8b1))
* **engine:** index static and pattern names by their match name ([09c6754](https://github.com/0Miles/StetCSS/commit/09c67546dcc35b0e7d29e39a782059d6c99a59bf)), refs [#321](https://github.com/0Miles/StetCSS/issues/321)
* **engine:** resolve each state token's branches once per engine ([fcb1807](https://github.com/0Miles/StetCSS/commit/fcb1807804c092059f3225096a5b2099a6090cab)), refs [#321](https://github.com/0Miles/StetCSS/issues/321)
* **engine:** share variable maps between utilities with the same refs ([5ed59ce](https://github.com/0Miles/StetCSS/commit/5ed59ce85b0e92ac22878ea01a2863b1f65a16d9))


### Code Refactoring

* **engine:** remove createHydrationManifest ([c9467b2](https://github.com/0Miles/StetCSS/commit/c9467b245acca049672d4846eebb87deb12fc87c)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>eslint-config: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.5.1...eslint-config-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)


### Bug Fixes

* **lint:** accept a shorthand the generated CSS lets a later side override ([#297](https://github.com/0Miles/StetCSS/issues/297)) ([ff77a00](https://github.com/0Miles/StetCSS/commit/ff77a00851f152be29da2cff70c8e8be43ec728a))
</details>

<details><summary>eslint-plugin: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/eslint-plugin-v0.5.1...eslint-plugin-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **lint:** renamed names (old -> new):
    - MasterCSSCanonicalClassesReportOptions -> StetCSSCanonicalClassesReportOptions
    - MasterCSSClassListEditOptions -> StetCSSClassListEditOptions
    - MasterCSSClassListLintReportOptions -> StetCSSClassListLintReportOptions
    - MasterCSSConflictingClassesReportOptions -> StetCSSConflictingClassesReportOptions
    - MasterCSSFixContentOptions -> StetCSSFixContentOptions
    - MasterCSSInvalidClassesReportOptions -> StetCSSInvalidClassesReportOptions
    - MasterCSSLintContentOptions -> StetCSSLintContentOptions
    - MasterCSSLintContentRuleOptions -> StetCSSLintContentRuleOptions
    - MasterCSSLintDiagnostic -> StetCSSLintDiagnostic
    - MasterCSSLintDiagnosticData -> StetCSSLintDiagnosticData
    - MasterCSSLintDiagnosticSeverity -> StetCSSLintDiagnosticSeverity
    - MasterCSSLintDiagnosticSourceKind -> StetCSSLintDiagnosticSourceKind
    - MasterCSSLintFileResult -> StetCSSLintFileResult
    - MasterCSSLintFileSourceKind -> StetCSSLintFileSourceKind
    - MasterCSSLintFix -> StetCSSLintFix
    - MasterCSSLintRange -> StetCSSLintRange
    - MasterCSSLintReport -> StetCSSLintReport
    - MasterCSSLintReportOptions -> StetCSSLintReportOptions
    - MasterCSSLintRuleId -> StetCSSLintRuleId
    - MasterCSSLintSourceDiagnostic -> StetCSSLintSourceDiagnostic
    - MasterCSSLintSourceFix -> StetCSSLintSourceFix
    - MasterCSSLintSourceFixKind -> StetCSSLintSourceFixKind
    - MasterCSSLintSourceFixSafety -> StetCSSLintSourceFixSafety
    - MasterCSSLintSourceLocation -> StetCSSLintSourceLocation
    - MasterCSSLintSourceLocationRange -> StetCSSLintSourceLocationRange
    - MasterCSSLintSummary -> StetCSSLintSummary
    - MasterCSSUnapprovedRawValueClassesReportOptions -> StetCSSUnapprovedRawValueClassesReportOptions
    - defaultMasterCSSLintRules -> defaultStetCSSLintRules
    - fixMasterCSSContent -> fixStetCSSContent
    - lintMasterCSSContent -> lintStetCSSContent
    - masterCSSLintRuleIds -> stetCSSLintRuleIds
    - resolveMasterCSSLintRules -> resolveStetCSSLintRules
    - summarizeMasterCSSLintFiles -> summarizeStetCSSLintFiles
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
* **project:** renamed names (old -> new):
    - MASTER_CSS_PACKAGE_NAME_PATTERN -> STET_CSS_PACKAGE_NAME_PATTERN
    - MasterCSSWorkspacePackageResolution -> StetCSSWorkspacePackageResolution
    - MasterCSSWorkspacePackageResolutionError -> StetCSSWorkspacePackageResolutionError
    - ResolvedMasterCSSWorkspacePackage -> ResolvedStetCSSWorkspacePackage
    - collectMasterCSSPackageWorkspaceDirectories -> collectStetCSSPackageWorkspaceDirectories
    - collectMasterCSSPackageWorkspaceDirectoriesSync -> collectStetCSSPackageWorkspaceDirectoriesSync
    - findMasterCSSWorkspaceDirectories -> findStetCSSWorkspaceDirectories
    - findMasterCSSWorkspaceDirectoriesSync -> findStetCSSWorkspaceDirectoriesSync
    - hasMasterCSSDependency -> hasStetCSSDependency
    - hasMasterCSSManifestEntrypointFallback -> hasStetCSSManifestEntrypointFallback
    - isCompatibleMasterCSSPackageVersion -> isCompatibleStetCSSPackageVersion
    - isMasterCSSDependencyName -> isStetCSSDependencyName
    - resolveMasterCSSWorkspacePackages -> resolveStetCSSWorkspacePackages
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
* **lint:** consumers filtering diagnostics by `source === 'Master CSS'` must match `'StetCSS'`.

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **eslint-plugin:** accept ignoredClasses in no-invalid-classes ([#277](https://github.com/0Miles/StetCSS/issues/277)) ([809f95c](https://github.com/0Miles/StetCSS/commit/809f95cb02062ad00621c8b25fe0b5bb212bd49f))
* **eslint-plugin:** know project-defined CSS classes in no-invalid-classes ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([abd5fd6](https://github.com/0Miles/StetCSS/commit/abd5fd6255c7e39b62d808ccf0a277614d4d42e1))
* **lint,eslint-plugin:** report bound classes that conflict with the static class ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([b6ce676](https://github.com/0Miles/StetCSS/commit/b6ce676f71333bb52693c0e8d706b278ad6c2d1e))
* **lint:** label diagnostics and ESLint rules as StetCSS ([69f2642](https://github.com/0Miles/StetCSS/commit/69f2642119738a80c4dabc240c65c830cfba8688)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)


### Bug Fixes

* **eslint-plugin:** decode Vue template strings only in :class bindings ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([777b642](https://github.com/0Miles/StetCSS/commit/777b64274a57700aecdb003eb2ef9f9cb958af07))
* **eslint-plugin:** end expression fragments only at the lexer's class separators ([978aecf](https://github.com/0Miles/StetCSS/commit/978aecf94929490c4ffbac5d50f0fbeffd0e9f6f))
* **eslint-plugin:** fix class attributes spelled with character references ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([d40c1a9](https://github.com/0Miles/StetCSS/commit/d40c1a91ff042dcfb94ba42c1e3e1f4fab50286b))
* **eslint-plugin:** ignore computed string keys listed in ignoredKeys ([f6b6fdd](https://github.com/0Miles/StetCSS/commit/f6b6fdd6670fdd03692d05231b6f4c23ad7d1bd0))
* **eslint-plugin:** leave class fragments inside template literal expressions alone ([23f7cd6](https://github.com/0Miles/StetCSS/commit/23f7cd6d010c38e53ea9144e16107d1f183c8687)), refs [#198](https://github.com/0Miles/StetCSS/issues/198)
* **eslint-plugin:** leave class fragments touching Svelte expressions and ignoredKeys alone ([5844178](https://github.com/0Miles/StetCSS/commit/5844178b6ec7d67e8e6896ad9bcc77483b0a57d6))
* **eslint-plugin:** link rule docs to their README headings ([b10a3df](https://github.com/0Miles/StetCSS/commit/b10a3df7542a3a16ab0654ec62f15c6bc434ebd6)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **eslint-plugin:** lint the Svelte, Astro, classList and Vue class contexts it missed ([4d33d03](https://github.com/0Miles/StetCSS/commit/4d33d0373b862fe5ec5b033265f7d0710a492c7c)), refs [#198](https://github.com/0Miles/StetCSS/issues/198)
* **eslint-plugin:** map decoded class lists back onto source in autofix ([f037468](https://github.com/0Miles/StetCSS/commit/f0374689b96e623d5bd816ac33b76ab9e0490d30)), refs [#196](https://github.com/0Miles/StetCSS/issues/196)
* **eslint-plugin:** pass ignoredKeys to MDX source linting ([e522434](https://github.com/0Miles/StetCSS/commit/e522434cacf1d9879b1a0540e4892fd8d420e9c4))
* **eslint-plugin:** reload the manifest after its CSS entry or an imported file changes ([74a4fab](https://github.com/0Miles/StetCSS/commit/74a4fab4e755f83823c8e236b5b8f1d85fa568a9)), refs [#199](https://github.com/0Miles/StetCSS/issues/199)
* **lint,language:** read only class-adding strings of a Vue binding as bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([03fbdd8](https://github.com/0Miles/StetCSS/commit/03fbdd83fa040c5a7e12b11111874a8d8e90cc59))
* **lint:** accept a shorthand the generated CSS lets a later side override ([#297](https://github.com/0Miles/StetCSS/issues/297)) ([ff77a00](https://github.com/0Miles/StetCSS/commit/ff77a00851f152be29da2cff70c8e8be43ec728a))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Performance Improvements

* **eslint-plugin:** remember a workspace's entry files instead of walking it per file ([6ba2a5a](https://github.com/0Miles/StetCSS/commit/6ba2a5aaec0b1eb3626a57f7939688c07ec30aee)), refs [#199](https://github.com/0Miles/StetCSS/issues/199)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **lint:** rename MasterCSS lint report, rule and fix types to StetCSS ([3914b26](https://github.com/0Miles/StetCSS/commit/3914b26daa2544c423e3ba6d1b070f2caabeccb1))
* **project:** rename MasterCSS workspace resolution helpers to StetCSS ([623f714](https://github.com/0Miles/StetCSS/commit/623f71456225056188e647cbab8fdf07132b2eb0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>integration: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/integration-v0.5.1...integration-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
* **integration:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_PRELOAD_AS -> STET_CSS_MANIFEST_PRELOAD_AS
    - MASTER_CSS_MANIFEST_PRELOAD_REL -> STET_CSS_MANIFEST_PRELOAD_REL
    - MASTER_CSS_MANIFEST_QUERY -> STET_CSS_MANIFEST_QUERY
    - MASTER_CSS_RUNTIME_INJECTED_MARKER -> STET_CSS_RUNTIME_INJECTED_MARKER
    - RESOLVED_MASTER_CSS_MANIFEST_QUERY_PREFIX -> RESOLVED_STET_CSS_MANIFEST_QUERY_PREFIX
    - fromResolvedMasterCSSManifestId -> fromResolvedStetCSSManifestId
    - isMasterCSSManifestRequest -> isStetCSSManifestRequest
    - loadMasterCSSManifestFromFetch -> loadStetCSSManifestFromFetch
    - loadMasterCSSManifestFromFile -> loadStetCSSManifestFromFile
    - masterCSSManifestFile -> stetCSSManifestFile
    - masterCSSManifestModule -> stetCSSManifestModule
    - masterCSSManifestResponse -> stetCSSManifestResponse
    - masterCSSManifestURL -> stetCSSManifestURL
    - stripMasterCSSManifestQuery -> stripStetCSSManifestQuery
    - toResolvedMasterCSSManifestId -> toResolvedStetCSSManifestId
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
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **integration:** drop the basename parameter of toHashedManifestAssetFileName
* **integration:** drop toHashedHydrationManifestAssetFileName

### Features

* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **integration:** drop the basename parameter of toHashedManifestAssetFileName ([0666ded](https://github.com/0Miles/StetCSS/commit/0666dedb00a10fdc4bd20fa539037254a1caa535)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)
* **integration:** drop toHashedHydrationManifestAssetFileName ([7ac1f53](https://github.com/0Miles/StetCSS/commit/7ac1f530aa0cd9acf1d0777a391e4ef0c6e7cb87)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)
* **integration:** rename MasterCSS manifest-module constants and loaders to StetCSS ([08f083a](https://github.com/0Miles/StetCSS/commit/08f083a54c8cf3caec7ed7910158e46d2aedbc72))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>language: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/language-v0.5.1...language-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
</details>

<details><summary>language-server: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/language-server-v0.5.1...language-server-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
* **project:** renamed names (old -> new):
    - MASTER_CSS_PACKAGE_NAME_PATTERN -> STET_CSS_PACKAGE_NAME_PATTERN
    - MasterCSSWorkspacePackageResolution -> StetCSSWorkspacePackageResolution
    - MasterCSSWorkspacePackageResolutionError -> StetCSSWorkspacePackageResolutionError
    - ResolvedMasterCSSWorkspacePackage -> ResolvedStetCSSWorkspacePackage
    - collectMasterCSSPackageWorkspaceDirectories -> collectStetCSSPackageWorkspaceDirectories
    - collectMasterCSSPackageWorkspaceDirectoriesSync -> collectStetCSSPackageWorkspaceDirectoriesSync
    - findMasterCSSWorkspaceDirectories -> findStetCSSWorkspaceDirectories
    - findMasterCSSWorkspaceDirectoriesSync -> findStetCSSWorkspaceDirectoriesSync
    - hasMasterCSSDependency -> hasStetCSSDependency
    - hasMasterCSSManifestEntrypointFallback -> hasStetCSSManifestEntrypointFallback
    - isCompatibleMasterCSSPackageVersion -> isCompatibleStetCSSPackageVersion
    - isMasterCSSDependencyName -> isStetCSSDependencyName
    - resolveMasterCSSWorkspacePackages -> resolveStetCSSWorkspacePackages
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
* **lint:** consumers filtering diagnostics by `source === 'Master CSS'` must match `'StetCSS'`.
* **vscode:** settings written under `masterCSS.*` and LSP clients sending `masterCSS` settings are no longer read.
* **language:** stop treating @master as a directive in editor tooling

### Features

* **compiler:** report removed [@master](https://github.com/master) and [@preserve](https://github.com/preserve) as located directive errors ([5a103c7](https://github.com/0Miles/StetCSS/commit/5a103c76dcc1bbc2996510afe7f5b716383f6daf)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **language:** stop treating [@master](https://github.com/master) as a directive in editor tooling ([ebb4cea](https://github.com/0Miles/StetCSS/commit/ebb4cea57a31f78fe60a63cfe9770cfb82b3a0b5)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **lint:** label diagnostics and ESLint rules as StetCSS ([69f2642](https://github.com/0Miles/StetCSS/commit/69f2642119738a80c4dabc240c65c830cfba8688)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **vscode:** rename editor settings, commands and LSP methods to stetCSS ([70dfcd1](https://github.com/0Miles/StetCSS/commit/70dfcd14f96bed7efe19f4a4d7c4bbce329e72dd)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)


### Bug Fixes

* **compiler,stylesheet,language-server:** close review 4 findings on unquoted directive arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([e35f517](https://github.com/0Miles/StetCSS/commit/e35f51764fde175ac705c7d4209a942aea9bb861))
* **compiler:** fail on unquoted [@source](https://github.com/source), [@safelist](https://github.com/safelist) and [@blocklist](https://github.com/blocklist) arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([fcbdbe5](https://github.com/0Miles/StetCSS/commit/fcbdbe54eae4e15f675e1f3ef223d037b20d51b4))
* **language-server:** place SFC style diagnostics in the content, not the opening tag ([8ac5ae3](https://github.com/0Miles/StetCSS/commit/8ac5ae3a18d6ca588ef834fadd88ce69243dd98f)), refs [#200](https://github.com/0Miles/StetCSS/issues/200)
* **language-server:** reload a workspace when its manifest files change outside the editor ([#248](https://github.com/0Miles/StetCSS/issues/248)) ([ec07148](https://github.com/0Miles/StetCSS/commit/ec07148b7b0bcebc003c7c92e08d4931e6beaf2f))
* **language-server:** report a manifest setting the engine rejects ([edd914e](https://github.com/0Miles/StetCSS/commit/edd914e3773988102564e91f4ae83578eeff7bce))
* **language-server:** watch every file a load reaches, stamped before it is read ([#248](https://github.com/0Miles/StetCSS/issues/248)) ([e4cab7d](https://github.com/0Miles/StetCSS/commit/e4cab7d0e695fa35c92218461f87e01e601c1414))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **project:** rename MasterCSS workspace resolution helpers to StetCSS ([623f714](https://github.com/0Miles/StetCSS/commit/623f71456225056188e647cbab8fdf07132b2eb0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>language-service: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/language-service-v0.5.1...language-service-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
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
* **vscode:** settings written under `masterCSS.*` and LSP clients sending `masterCSS` settings are no longer read.
* **language:** stop treating @master as a directive in editor tooling

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **language-service:** export collectSFCStyleBlocks for SFC style content offsets ([63d0612](https://github.com/0Miles/StetCSS/commit/63d0612411e7004bf9b6b23a5b162be481a89d61)), refs [#200](https://github.com/0Miles/StetCSS/issues/200)
* **language:** stop treating [@master](https://github.com/master) as a directive in editor tooling ([ebb4cea](https://github.com/0Miles/StetCSS/commit/ebb4cea57a31f78fe60a63cfe9770cfb82b3a0b5)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **vscode:** rename editor settings, commands and LSP methods to stetCSS ([70dfcd1](https://github.com/0Miles/StetCSS/commit/70dfcd14f96bed7efe19f4a4d7c4bbce329e72dd)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)


### Bug Fixes

* **language-service:** clamp document color channels to the LSP 0..1 range ([86d0e67](https://github.com/0Miles/StetCSS/commit/86d0e67e0ecf21459bf050dbd30b3a09994d6254)), refs [#200](https://github.com/0Miles/StetCSS/issues/200)
* **language-service:** end the SFC style opening tag after quoted attributes ([55b8a94](https://github.com/0Miles/StetCSS/commit/55b8a945bf211de050c61e33b9384ecfdba676f9)), refs [#200](https://github.com/0Miles/StetCSS/issues/200)
* **language-service:** format SFC style content, not an opening-tag attribute ([5e75f53](https://github.com/0Miles/StetCSS/commit/5e75f53abc6514811078dbb32b0ae6883a5bc1ef)), refs [#200](https://github.com/0Miles/StetCSS/issues/200)
* **language:** colour class attribute selectors, an+b and strings like native CSS ([b1f369c](https://github.com/0Miles/StetCSS/commit/b1f369cfe8c8aa2929a0faad10857751434306b3)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** colour selector punctuation, @ and class strings like native CSS in every theme ([54d5c1e](https://github.com/0Miles/StetCSS/commit/54d5c1e668abaf8f12fc88437499c88b509b4a18)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **language:** decode class attributes only where the build does ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([ea8a942](https://github.com/0Miles/StetCSS/commit/ea8a942d1ba72e858bcff2df4fe389f3f6f5190d))
* **language:** read class attributes by the classes the build extracts ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([c041eb3](https://github.com/0Miles/StetCSS/commit/c041eb34ab8152ec584293f19312703ccdf601d8))


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **language:** rename MasterCSS Shiki, TextMate, formatter and class-list names to StetCSS ([412ffcb](https://github.com/0Miles/StetCSS/commit/412ffcb9e2566228481d63f6dc814337ab56608d))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>lexer: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/lexer-v0.5.1...lexer-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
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
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **lexer:** add a nesting `&` replacement that skips escapes and strings ([#245](https://github.com/0Miles/StetCSS/issues/245)) ([6053a94](https://github.com/0Miles/StetCSS/commit/6053a94f22569f66ed2fd67ac621841948f0dbef))
* **lexer:** decode HTML and JSX character references with source ranges ([48445b2](https://github.com/0Miles/StetCSS/commit/48445b2455251e1d5d5f3883dac1602b2c6e2f02)), refs [#194](https://github.com/0Miles/StetCSS/issues/194)
* **lexer:** decode JavaScript string bodies when parsing class lists ([3095dd9](https://github.com/0Miles/StetCSS/commit/3095dd9309dc868ce9896b356f946c109ec490d4)), refs [#196](https://github.com/0Miles/StetCSS/issues/196)
* **lexer:** parse class lists by the character references of their attribute ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([51c9508](https://github.com/0Miles/StetCSS/commit/51c95084437ca0b1c3de75ff2ba06d80e956cbd3))
* **lexer:** scan the classes a stylesheet defines and the CSS a script imports ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([058a225](https://github.com/0Miles/StetCSS/commit/058a2254bd9b0efa90a5bf27ab90b668d0a86e97))


### Bug Fixes

* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([d827d5f](https://github.com/0Miles/StetCSS/commit/d827d5f2992fe4ed7e35daa48551e5d31aeb092d))
* **engine:** keep splitting conditions at every `@` ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([fe24fe9](https://github.com/0Miles/StetCSS/commit/fe24fe913611b7f5c7973171e0087417691fa827))
* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer,source:** extract only the strings a class binding adds ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([ee7492a](https://github.com/0Miles/StetCSS/commit/ee7492af4391c7b3e16a757881b58f201aaac089))
* **lexer:** colour an escaped selector name as one name ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([fedff6e](https://github.com/0Miles/StetCSS/commit/fedff6e3066f9194b95cccc8719f137ae14faaeb))
* **lexer:** end a nested directive without its last semicolon at the block's closing brace ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([1fedafe](https://github.com/0Miles/StetCSS/commit/1fedafea6021318325d9c15042855635095c4fcd))
* **lexer:** give selector punctuation its own roles and finish nth and attribute edges ([39e080c](https://github.com/0Miles/StetCSS/commit/39e080c7934b9c6878adbbd08745f07cf332a697)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **lexer:** keep import examples out of defined-classes doc comments ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([d2b3fd9](https://github.com/0Miles/StetCSS/commit/d2b3fd949604239206409e576ca2b138fd81bb03))
* **lexer:** keep the space before a block's closing brace out of an unterminated directive ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([ddd6ac9](https://github.com/0Miles/StetCSS/commit/ddd6ac9d9647458a84b71d38c602910b8e2342f4))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))
* **lexer:** read no class from a Less parametric mixin definition ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([a3040c1](https://github.com/0Miles/StetCSS/commit/a3040c16e4931bdeb06bdbfca26bfb55578e2d3c))
* **lexer:** skip CSS escapes outside strings in the shared scanners ([3b5302b](https://github.com/0Miles/StetCSS/commit/3b5302bd83eb16f64acac818fef3eca128adbac8)), refs [#186](https://github.com/0Miles/StetCSS/issues/186)
* **lexer:** tokenize an attribute selector's case flag ([#237](https://github.com/0Miles/StetCSS/issues/237)) ([af78550](https://github.com/0Miles/StetCSS/commit/af7855089985a8840cb5ccd5003d80755590be1d))
* **lexer:** tokenize attribute selectors, an+b arguments and a query's | ([10c4e48](https://github.com/0Miles/StetCSS/commit/10c4e4890f8ec7b135c25ad21a0353ff49f366e8)), refs [#201](https://github.com/0Miles/StetCSS/issues/201)
* **stylesheet:** keep an escaped comma inside one selector when scoping Vue generated CSS ([bf54772](https://github.com/0Miles/StetCSS/commit/bf54772e09bff177b657ff98f5b967f367b54048)), refs [#189](https://github.com/0Miles/StetCSS/issues/189)


### Code Refactoring

* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
</details>

<details><summary>lint: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/lint-v0.5.1...lint-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **lint:** renamed names (old -> new):
    - MasterCSSCanonicalClassesReportOptions -> StetCSSCanonicalClassesReportOptions
    - MasterCSSClassListEditOptions -> StetCSSClassListEditOptions
    - MasterCSSClassListLintReportOptions -> StetCSSClassListLintReportOptions
    - MasterCSSConflictingClassesReportOptions -> StetCSSConflictingClassesReportOptions
    - MasterCSSFixContentOptions -> StetCSSFixContentOptions
    - MasterCSSInvalidClassesReportOptions -> StetCSSInvalidClassesReportOptions
    - MasterCSSLintContentOptions -> StetCSSLintContentOptions
    - MasterCSSLintContentRuleOptions -> StetCSSLintContentRuleOptions
    - MasterCSSLintDiagnostic -> StetCSSLintDiagnostic
    - MasterCSSLintDiagnosticData -> StetCSSLintDiagnosticData
    - MasterCSSLintDiagnosticSeverity -> StetCSSLintDiagnosticSeverity
    - MasterCSSLintDiagnosticSourceKind -> StetCSSLintDiagnosticSourceKind
    - MasterCSSLintFileResult -> StetCSSLintFileResult
    - MasterCSSLintFileSourceKind -> StetCSSLintFileSourceKind
    - MasterCSSLintFix -> StetCSSLintFix
    - MasterCSSLintRange -> StetCSSLintRange
    - MasterCSSLintReport -> StetCSSLintReport
    - MasterCSSLintReportOptions -> StetCSSLintReportOptions
    - MasterCSSLintRuleId -> StetCSSLintRuleId
    - MasterCSSLintSourceDiagnostic -> StetCSSLintSourceDiagnostic
    - MasterCSSLintSourceFix -> StetCSSLintSourceFix
    - MasterCSSLintSourceFixKind -> StetCSSLintSourceFixKind
    - MasterCSSLintSourceFixSafety -> StetCSSLintSourceFixSafety
    - MasterCSSLintSourceLocation -> StetCSSLintSourceLocation
    - MasterCSSLintSourceLocationRange -> StetCSSLintSourceLocationRange
    - MasterCSSLintSummary -> StetCSSLintSummary
    - MasterCSSUnapprovedRawValueClassesReportOptions -> StetCSSUnapprovedRawValueClassesReportOptions
    - defaultMasterCSSLintRules -> defaultStetCSSLintRules
    - fixMasterCSSContent -> fixStetCSSContent
    - lintMasterCSSContent -> lintStetCSSContent
    - masterCSSLintRuleIds -> stetCSSLintRuleIds
    - resolveMasterCSSLintRules -> resolveStetCSSLintRules
    - summarizeMasterCSSLintFiles -> summarizeStetCSSLintFiles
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
* **lint:** consumers filtering diagnostics by `source === 'Master CSS'` must match `'StetCSS'`.

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **lint,eslint-plugin:** report bound classes that conflict with the static class ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([b6ce676](https://github.com/0Miles/StetCSS/commit/b6ce676f71333bb52693c0e8d706b278ad6c2d1e))
* **lint:** exclude classes from unknown-class reports with ignoredClasses ([#277](https://github.com/0Miles/StetCSS/issues/277)) ([9a8060d](https://github.com/0Miles/StetCSS/commit/9a8060d25c3a0263a9d8da9d91405a75f1cb7dc1))
* **lint:** know the classes the project defines under disallowUnknownClass ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([7e614cb](https://github.com/0Miles/StetCSS/commit/7e614cbb520d7e204d496f9b35a121513a38ea12))
* **lint:** label diagnostics and ESLint rules as StetCSS ([69f2642](https://github.com/0Miles/StetCSS/commit/69f2642119738a80c4dabc240c65c830cfba8688)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **lint:** pass scriptString through class-list edit options ([fb4ffd5](https://github.com/0Miles/StetCSS/commit/fb4ffd5750e26e4206d5c1a0cb1b81cd7e533362)), refs [#196](https://github.com/0Miles/StetCSS/issues/196)


### Bug Fixes

* **language,lint:** read only the strings a class binding adds as classes ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([fe6e0d4](https://github.com/0Miles/StetCSS/commit/fe6e0d41ab44e5bab103caf8ed595adfd739ffaa))
* **language:** decode a Vue class binding before parsing it for bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([e1ae380](https://github.com/0Miles/StetCSS/commit/e1ae380f9c2596949aa9aea196859020318299ce))
* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer:** end a nested directive without its last semicolon at the block's closing brace ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([1fedafe](https://github.com/0Miles/StetCSS/commit/1fedafea6021318325d9c15042855635095c4fcd))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))
* **lint,language:** read only class-adding strings of a Vue binding as bound classes ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([03fbdd8](https://github.com/0Miles/StetCSS/commit/03fbdd83fa040c5a7e12b11111874a8d8e90cc59))
* **lint:** accept a shorthand the generated CSS lets a later side override ([#297](https://github.com/0Miles/StetCSS/issues/297)) ([ff77a00](https://github.com/0Miles/StetCSS/commit/ff77a00851f152be29da2cff70c8e8be43ec728a))
* **lint:** decode JavaScript string class lists in source linting ([7fa13f7](https://github.com/0Miles/StetCSS/commit/7fa13f7b79e548fce7f8468a0cf40e631a2ba34c)), refs [#196](https://github.com/0Miles/StetCSS/issues/196)
* **lint:** give no fix when a respelled class would break a string read as written ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([fe084f2](https://github.com/0Miles/StetCSS/commit/fe084f2972e808696342620cd95cec371e54b49d))
* **lint:** honour ignoredKeys when linting and fixing source content ([08ac44d](https://github.com/0Miles/StetCSS/commit/08ac44d1730c1ee079c457200be750c76a3527d1))
* **lint:** keep each class when an edit rejoins decoded spellings ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([d17b936](https://github.com/0Miles/StetCSS/commit/d17b9366b8e85a0def840024338b927591d71f97))
* **lint:** keep reporting project-defined classes passed to [@compose](https://github.com/compose) ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([f066111](https://github.com/0Miles/StetCSS/commit/f0661111492ad450c2794d1277883ad80a5e3c07))
* **lint:** leave class fragments beside runtime expressions unreported ([aa3e1b8](https://github.com/0Miles/StetCSS/commit/aa3e1b8738f689e68b6ab31cb64782e42156d067)), refs [#198](https://github.com/0Miles/StetCSS/issues/198)
* **lint:** lint .mjs files as JavaScript ([a3e2dae](https://github.com/0Miles/StetCSS/commit/a3e2daeba631bdf263bc94fad5503df45f3dc10b))
* **lint:** lint and fix class attributes with character references by their decoded classes ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([c2f59bf](https://github.com/0Miles/StetCSS/commit/c2f59bff15ebefba8592eaba82a19d494d34c1f9))
* **lint:** rebuild a class list the parser read as written as written ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([0ba6c84](https://github.com/0Miles/StetCSS/commit/0ba6c84052db0ebdeed0c33da99e29e7ee0018e0))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **lint:** rename MasterCSS lint report, rule and fix types to StetCSS ([3914b26](https://github.com/0Miles/StetCSS/commit/3914b26daa2544c423e3ba6d1b070f2caabeccb1))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>next: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/next-v0.5.1...next-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **next:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_IMPORT_CONTENT_PATTERN -> STET_CSS_MANIFEST_IMPORT_CONTENT_PATTERN
    - MASTER_CSS_MANIFEST_IMPORT_PATTERN -> STET_CSS_MANIFEST_IMPORT_PATTERN
    - MASTER_CSS_MANIFEST_RESOURCE_QUERY -> STET_CSS_MANIFEST_RESOURCE_QUERY
    - MASTER_CSS_STYLE_CONTENT_PATTERN -> STET_CSS_STYLE_CONTENT_PATTERN
    - MASTER_CSS_VIRTUAL_MANIFEST_PATH_PATTERN -> STET_CSS_VIRTUAL_MANIFEST_PATH_PATTERN
    - MasterCSSManifestLoaderOptions -> StetCSSManifestLoaderOptions
    - MasterCSSNextSetup -> StetCSSNextSetup
    - applyMasterCSSTurbopackConfig -> applyStetCSSTurbopackConfig
    - applyMasterCSSWebpackConfig -> applyStetCSSWebpackConfig
    - loadMasterCSSManifestFromImport -> loadStetCSSManifestFromImport
    - masterCSSManifestImportLoader -> stetCSSManifestImportLoader
    - masterCSSManifestLoader -> stetCSSManifestLoader
    - masterCSSNextGeneratedCSSLoader -> stetCSSNextGeneratedCSSLoader
    - masterCSSStyleCSSLoader -> stetCSSStyleCSSLoader
    - withMasterCSS -> withStetCSS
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
* **integration:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_PRELOAD_AS -> STET_CSS_MANIFEST_PRELOAD_AS
    - MASTER_CSS_MANIFEST_PRELOAD_REL -> STET_CSS_MANIFEST_PRELOAD_REL
    - MASTER_CSS_MANIFEST_QUERY -> STET_CSS_MANIFEST_QUERY
    - MASTER_CSS_RUNTIME_INJECTED_MARKER -> STET_CSS_RUNTIME_INJECTED_MARKER
    - RESOLVED_MASTER_CSS_MANIFEST_QUERY_PREFIX -> RESOLVED_STET_CSS_MANIFEST_QUERY_PREFIX
    - fromResolvedMasterCSSManifestId -> fromResolvedStetCSSManifestId
    - isMasterCSSManifestRequest -> isStetCSSManifestRequest
    - loadMasterCSSManifestFromFetch -> loadStetCSSManifestFromFetch
    - loadMasterCSSManifestFromFile -> loadStetCSSManifestFromFile
    - masterCSSManifestFile -> stetCSSManifestFile
    - masterCSSManifestModule -> stetCSSManifestModule
    - masterCSSManifestResponse -> stetCSSManifestResponse
    - masterCSSManifestURL -> stetCSSManifestURL
    - stripMasterCSSManifestQuery -> stripStetCSSManifestQuery
    - toResolvedMasterCSSManifestId -> toResolvedStetCSSManifestId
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
* **next:** the module every stylesheet entry imports, and the self-ignoring directory that holds it, move from `.master/next.css` to `.stet/next.css`. A `.master/` directory left by an earlier build is no longer read and can be deleted.
* **runtime:** the runtime's own <style> element id and its two global names change; pages or scripts reading the old names no longer find them. Generated CSS rules are unchanged.
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'
* **next:** take adapters flat and refuse them under Turbopack
* **scanner:** keep only cache and validation, with adapters as the only option
* **stylesheet:** make the class set the only source of generated classes

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **next:** generate the shared CSS module at .stet/next.css ([6697043](https://github.com/0Miles/StetCSS/commit/6697043b8c0638882a1427ec23a7e1abb9614314)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **next:** take adapters flat and refuse them under Turbopack ([4303639](https://github.com/0Miles/StetCSS/commit/43036391ec9ef8d81412b24cfe2c0745e806c3a3)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **runtime:** rename the style element id and globals to Stet ([5ec8012](https://github.com/0Miles/StetCSS/commit/5ec801255f8916c155ab32da7c7a7915afbcc393)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **scanner:** keep only cache and validation, with adapters as the only option ([5e4bae4](https://github.com/0Miles/StetCSS/commit/5e4bae4646f0ca7d93d7339b761f1c6210eab15b)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)


### Bug Fixes

* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **next:** compile CSS Modules with [@compose](https://github.com/compose) as CSS Modules ([#244](https://github.com/0Miles/StetCSS/issues/244)) ([0a65311](https://github.com/0Miles/StetCSS/commit/0a65311589ac2c7d0c453bb1bf6bef1d6a2b61e7))
* **stylesheet:** keep CSS Module theme rules pure after Sass compression ([#244](https://github.com/0Miles/StetCSS/issues/244)) ([66515fd](https://github.com/0Miles/StetCSS/commit/66515fd4daa4a0259627b1c9a664e8382ed2d713))


### Performance Improvements

* **next:** lower CSS Modules against the shared local style context ([09a549d](https://github.com/0Miles/StetCSS/commit/09a549dfd0f9f587c4d43a6b479114b3ce01e9b9)), refs [#202](https://github.com/0Miles/StetCSS/issues/202)


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **integration:** rename MasterCSS manifest-module constants and loaders to StetCSS ([08f083a](https://github.com/0Miles/StetCSS/commit/08f083a54c8cf3caec7ed7910158e46d2aedbc72))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **next:** rename withMasterCSS, its loaders and manifest patterns to StetCSS ([db65d17](https://github.com/0Miles/StetCSS/commit/db65d17829562bdf9a1ae1a094047fabb2ac69ca))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>nuxt: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/nuxt-v0.5.1...nuxt-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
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
* **nuxt:** the Nuxt module's config key is now `stetcss` (was `mastercss`). Options written under `mastercss` in nuxt.config are no longer read.
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key

### Features

* **nuxt:** read module options from the stetcss config key ([a75ee5e](https://github.com/0Miles/StetCSS/commit/a75ee5e7aaa7e3c7a0b1cbca518074805fa83813)), refs [#93](https://github.com/0Miles/StetCSS/issues/93)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key ([430e094](https://github.com/0Miles/StetCSS/commit/430e094996ddfad434769193aa180ce5c358517d)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Bug Fixes

* **nuxt:** check module options before the nuxi prepare return ([a84ee7c](https://github.com/0Miles/StetCSS/commit/a84ee7ce94ba7908c78265c9bd3cbbc5150bd1e0)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)
* **nuxt:** declare ModuleOptions as an interface so the module types keep it ([cc76ad8](https://github.com/0Miles/StetCSS/commit/cc76ad8ffe435640dd3b9696e19f862f33759813)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>preset: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/preset-v0.5.1...preset-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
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

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)


### Bug Fixes

* **preset:** regenerate the default native CSS with its fallbacks ([5315c8d](https://github.com/0Miles/StetCSS/commit/5315c8df06e29d414032c0e971de0ca0159364ff))


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>project: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/project-v0.5.1...project-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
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
* **project:** renamed names (old -> new):
    - MASTER_CSS_PACKAGE_NAME_PATTERN -> STET_CSS_PACKAGE_NAME_PATTERN
    - MasterCSSWorkspacePackageResolution -> StetCSSWorkspacePackageResolution
    - MasterCSSWorkspacePackageResolutionError -> StetCSSWorkspacePackageResolutionError
    - ResolvedMasterCSSWorkspacePackage -> ResolvedStetCSSWorkspacePackage
    - collectMasterCSSPackageWorkspaceDirectories -> collectStetCSSPackageWorkspaceDirectories
    - collectMasterCSSPackageWorkspaceDirectoriesSync -> collectStetCSSPackageWorkspaceDirectoriesSync
    - findMasterCSSWorkspaceDirectories -> findStetCSSWorkspaceDirectories
    - findMasterCSSWorkspaceDirectoriesSync -> findStetCSSWorkspaceDirectoriesSync
    - hasMasterCSSDependency -> hasStetCSSDependency
    - hasMasterCSSManifestEntrypointFallback -> hasStetCSSManifestEntrypointFallback
    - isCompatibleMasterCSSPackageVersion -> isCompatibleStetCSSPackageVersion
    - isMasterCSSDependencyName -> isStetCSSDependencyName
    - resolveMasterCSSWorkspacePackages -> resolveStetCSSWorkspacePackages
* **integration:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_PRELOAD_AS -> STET_CSS_MANIFEST_PRELOAD_AS
    - MASTER_CSS_MANIFEST_PRELOAD_REL -> STET_CSS_MANIFEST_PRELOAD_REL
    - MASTER_CSS_MANIFEST_QUERY -> STET_CSS_MANIFEST_QUERY
    - MASTER_CSS_RUNTIME_INJECTED_MARKER -> STET_CSS_RUNTIME_INJECTED_MARKER
    - RESOLVED_MASTER_CSS_MANIFEST_QUERY_PREFIX -> RESOLVED_STET_CSS_MANIFEST_QUERY_PREFIX
    - fromResolvedMasterCSSManifestId -> fromResolvedStetCSSManifestId
    - isMasterCSSManifestRequest -> isStetCSSManifestRequest
    - loadMasterCSSManifestFromFetch -> loadStetCSSManifestFromFetch
    - loadMasterCSSManifestFromFile -> loadStetCSSManifestFromFile
    - masterCSSManifestFile -> stetCSSManifestFile
    - masterCSSManifestModule -> stetCSSManifestModule
    - masterCSSManifestResponse -> stetCSSManifestResponse
    - masterCSSManifestURL -> stetCSSManifestURL
    - stripMasterCSSManifestQuery -> stripStetCSSManifestQuery
    - toResolvedMasterCSSManifestId -> toResolvedStetCSSManifestId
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
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **project:** list stylesheets holding @master at-rules in entry discovery
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **compiler:** report each stylesheet a compile reaches through onDependency ([#248](https://github.com/0Miles/StetCSS/issues/248)) ([162f9e3](https://github.com/0Miles/StetCSS/commit/162f9e3b328958f7867caf345517c4b9f6ffb917))
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **project:** collect the classes a project defines in its own CSS ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([7527c30](https://github.com/0Miles/StetCSS/commit/7527c301242760a82d2a65391f97d2be9fa1e34d))
* **project:** list stylesheets holding [@master](https://github.com/master) at-rules in entry discovery ([961b083](https://github.com/0Miles/StetCSS/commit/961b08355d7b0e1f1b46d4c11ebe018ddd3ae55a)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)


### Bug Fixes

* **compiler:** replace default utilities a base manifest from JSON already holds ([5a8c688](https://github.com/0Miles/StetCSS/commit/5a8c6880a8eafba9e295fc48978097f241530807))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **project:** keep a nested git checkout's StetCSS package as its own workspace ([#276](https://github.com/0Miles/StetCSS/issues/276)) ([7ef1e76](https://github.com/0Miles/StetCSS/commit/7ef1e76e4f728e87f3206b0d1bb4dbdf8b3c9c73))
* **project:** read .mjs files as project sources ([437cb43](https://github.com/0Miles/StetCSS/commit/437cb43162f70fb867e7af4e1d38dee53b5f7956))
* **project:** stop entry, workspace and source discovery at nested git checkouts ([#276](https://github.com/0Miles/StetCSS/issues/276)) ([dfec88e](https://github.com/0Miles/StetCSS/commit/dfec88ed6c069dd5a6603497c857190ed0e60746))


### Performance Improvements

* **project:** cache entry discovery reads and add a cached project manifest load ([38e15b0](https://github.com/0Miles/StetCSS/commit/38e15b0b4d0e5ef3363474ace7ad3dd92db3d406)), refs [#202](https://github.com/0Miles/StetCSS/issues/202)
* **project:** skip the full parse for CSS that cannot hold an [@import](https://github.com/import) ([#318](https://github.com/0Miles/StetCSS/issues/318)) ([2f9de95](https://github.com/0Miles/StetCSS/commit/2f9de953095854d0714fb0ccedf82a00e81226b2))


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **integration:** rename MasterCSS manifest-module constants and loaders to StetCSS ([08f083a](https://github.com/0Miles/StetCSS/commit/08f083a54c8cf3caec7ed7910158e46d2aedbc72))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **project:** rename MasterCSS workspace resolution helpers to StetCSS ([623f714](https://github.com/0Miles/StetCSS/commit/623f71456225056188e647cbab8fdf07132b2eb0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>runtime: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/runtime-v0.5.1...runtime-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
* **runtime:** the runtime's own <style> element id and its two global names change; pages or scripts reading the old names no longer find them. Generated CSS rules are unchanged.
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **runtime:** make theme-layer bucket helpers private
* **runtime:** stop reading or adopting rules already on the page

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **runtime:** rename the style element id and globals to Stet ([5ec8012](https://github.com/0Miles/StetCSS/commit/5ec801255f8916c155ab32da7c7a7915afbcc393)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **runtime:** stop reading or adopting rules already on the page ([b3a8ec5](https://github.com/0Miles/StetCSS/commit/b3a8ec572b6b57210e22205b485fe502534de648)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)


### Bug Fixes

* **engine:** escape the mode name in class and host mode selectors ([#249](https://github.com/0Miles/StetCSS/issues/249)) ([c33532a](https://github.com/0Miles/StetCSS/commit/c33532ac0740ecb06446ffb82bfd351ea0391cb3))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **runtime:** append a layer block of unknown name, as engine text sorts it last ([20b23f8](https://github.com/0Miles/StetCSS/commit/20b23f8ca39837398fc2bc306946bb0b0f2aa781))
* **runtime:** emit theme tokens reached through an inline variable ([60018c2](https://github.com/0Miles/StetCSS/commit/60018c2107566a024354e41637bf8d2c39222c05)), refs [#185](https://github.com/0Miles/StetCSS/issues/185)
* **runtime:** keep runtime layer blocks in cascade layer order ([da96739](https://github.com/0Miles/StetCSS/commit/da96739de7b50071a7339992ed9a752555f3022f))
* **runtime:** put theme variables on :host in a shadow root ([b05a312](https://github.com/0Miles/StetCSS/commit/b05a312c29c5a2a6a97575e10da406f968964b62)), refs [#177](https://github.com/0Miles/StetCSS/issues/177)
* **runtime:** reveal a hidden page when the runtime fails to start ([fe231bd](https://github.com/0Miles/StetCSS/commit/fe231bd61ee33248ad6fa9086c5e0fe421e745d1)), refs [#90](https://github.com/0Miles/StetCSS/issues/90)
* **runtime:** reveal on the next task when the CDN bundle fails to load ([22c37f5](https://github.com/0Miles/StetCSS/commit/22c37f530cecf2c87549a47d9d70a5edb4a06321)), refs [#90](https://github.com/0Miles/StetCSS/issues/90)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **runtime:** make theme-layer bucket helpers private ([ed3c7f8](https://github.com/0Miles/StetCSS/commit/ed3c7f82d8d801d55e9c1e9a0dba506df6421cdb)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>scanner: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/scanner-v0.5.1...scanner-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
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
* **scanner:** keep only cache and validation, with adapters as the only option

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **scanner:** keep only cache and validation, with adapters as the only option ([5e4bae4](https://github.com/0Miles/StetCSS/commit/5e4bae4646f0ca7d93d7339b761f1c6210eab15b)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **scanner:** rename the build placeholder rule to #stet-css-slot ([bd503d9](https://github.com/0Miles/StetCSS/commit/bd503d9ab4f9e8d264bff5cbb7e2279553933133)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **scanner:** return each source's own candidates from scanSource ([c46f383](https://github.com/0Miles/StetCSS/commit/c46f383ca8efd5b7a54e8ed0feb46d7ee520311e)), refs [#193](https://github.com/0Miles/StetCSS/issues/193)
* **scanner:** validate against a manifest a first-party caller passes internally ([c534629](https://github.com/0Miles/StetCSS/commit/c534629f2ee8a1a9ef09a5546d832b96fcef7bdf)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **scanner:** validate build plugin options and map their removed keys ([b61811e](https://github.com/0Miles/StetCSS/commit/b61811eac27a29d60af58e8705e648aa9017bc63)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Bug Fixes

* **compiler:** fail on unquoted [@source](https://github.com/source), [@safelist](https://github.com/safelist) and [@blocklist](https://github.com/blocklist) arguments ([#239](https://github.com/0Miles/StetCSS/issues/239)) ([fcbdbe5](https://github.com/0Miles/StetCSS/commit/fcbdbe54eae4e15f675e1f3ef223d037b20d51b4))
* **scanner:** name removed keys inside a nested scanner and how to start the runtime ([2c8ec84](https://github.com/0Miles/StetCSS/commit/2c8ec846da4f8ce3a8776ca7173cc124f957aea6)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>schema: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/schema-v0.5.1...schema-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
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
* **runtime:** the runtime's own <style> element id and its two global names change; pages or scripts reading the old names no longer find them. Generated CSS rules are unchanged.
* **schema:** remove the hydration-manifest subpath
* **runtime:** stop reading or adopting rules already on the page

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **runtime:** rename the style element id and globals to Stet ([5ec8012](https://github.com/0Miles/StetCSS/commit/5ec801255f8916c155ab32da7c7a7915afbcc393)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **runtime:** stop reading or adopting rules already on the page ([b3a8ec5](https://github.com/0Miles/StetCSS/commit/b3a8ec572b6b57210e22205b485fe502534de648)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)


### Bug Fixes

* **compiler:** keep fallback declarations in rules lowered by [@compose](https://github.com/compose) ([#242](https://github.com/0Miles/StetCSS/issues/242)) ([5e70c1e](https://github.com/0Miles/StetCSS/commit/5e70c1e8d7c346a8dfa879547c4e9891af5e51d0))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **schema:** let a string condition node carry a comparison operator ([3350d89](https://github.com/0Miles/StetCSS/commit/3350d897d6e818664b454b1bf9ad0fa573708746)), refs [#184](https://github.com/0Miles/StetCSS/issues/184)


### Code Refactoring

* **schema:** remove the hydration-manifest subpath ([9dc4089](https://github.com/0Miles/StetCSS/commit/9dc408942ca8338c90418675d2b8f53340122da9)), refs [#62](https://github.com/0Miles/StetCSS/issues/62)
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>source: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-v0.5.1...source-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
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
* **stylesheet:** make the class set the only source of generated classes

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **stet-css-source-binding:** load Rust extraction in Node via napi with a Wasm fallback ([1449d48](https://github.com/0Miles/StetCSS/commit/1449d4886378b40f35f3c26045c8502f2b216c3f)), refs [#335](https://github.com/0Miles/StetCSS/issues/335)


### Bug Fixes

* **language:** read class attributes by the classes the build extracts ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([c041eb3](https://github.com/0Miles/StetCSS/commit/c041eb34ab8152ec584293f19312703ccdf601d8))
* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer,source:** extract only the strings a class binding adds ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([ee7492a](https://github.com/0Miles/StetCSS/commit/ee7492af4391c7b3e16a757881b58f201aaac089))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))
* **source:** accept a top-level return in Astro frontmatter ([b08b5fe](https://github.com/0Miles/StetCSS/commit/b08b5fe2a71540fc15e37723e898767ceb612e2b)), refs [#191](https://github.com/0Miles/StetCSS/issues/191)
* **source:** extract class attributes by the classes the host renders ([48ad1f9](https://github.com/0Miles/StetCSS/commit/48ad1f9b815d559fcd979570c7c6c524d1d839f4)), refs [#194](https://github.com/0Miles/StetCSS/issues/194)
* **source:** extract Svelte classes from else, each-else and await branches ([1c562b3](https://github.com/0Miles/StetCSS/commit/1c562b39569ed3646bb5808d787e667d73ea8c11)), refs [#182](https://github.com/0Miles/StetCSS/issues/182)
* **source:** generate CSS for static classes in template literals with placeholders in JS/TS files, Svelte markup and HTML, Svelte, Astro and Vue scripts ([#243](https://github.com/0Miles/StetCSS/issues/243)) ([a55deb0](https://github.com/0Miles/StetCSS/commit/a55deb05f7b94cc31f5b1973b80b03a11dd76671))
* **source:** keep groups with empty declarations, as from a trailing semicolon ([2cd0438](https://github.com/0Miles/StetCSS/commit/2cd0438f16907542103cc3676abe9767fb9d1789)), refs [#340](https://github.com/0Miles/StetCSS/issues/340)
* **source:** keep reading template placeholders after an unclosed `${` ([54f4df3](https://github.com/0Miles/StetCSS/commit/54f4df319d8e3c438e7712a88a365e74a88710fc)), refs [#195](https://github.com/0Miles/StetCSS/issues/195)
* **source:** parse a whole Svelte component as TypeScript when any script is ([4ec5e06](https://github.com/0Miles/StetCSS/commit/4ec5e06217ea97adbbe8e32ad4e234d6737d6d70)), refs [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** parse Astro scripts as TypeScript ([050f500](https://github.com/0Miles/StetCSS/commit/050f500d3869d583720f25926326c81007ace2fa)), refs [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** parse JSX in .js, .mjs and .cjs files ([98ca0a0](https://github.com/0Miles/StetCSS/commit/98ca0a0686e3de79c42041ea29bc1835d77cfb50)), refs [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** parse Svelte scripts in the language their lang attribute names ([f6f420f](https://github.com/0Miles/StetCSS/commit/f6f420f0b62a5e850def1f3ba7fb8668c671895c)), refs [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** read Astro and Vue class attributes by their decoded value only ([015cb9e](https://github.com/0Miles/StetCSS/commit/015cb9e0bccc99c88db9d93e312541f794b0612a)), refs [#194](https://github.com/0Miles/StetCSS/issues/194)
* **source:** skip regular expressions and follow Astro's fence rules in frontmatter ([42239bd](https://github.com/0Miles/StetCSS/commit/42239bde9b6d42d8580888f723c87d1a89ee6cb2)), refs [#191](https://github.com/0Miles/StetCSS/issues/191)
* **source:** split Astro frontmatter at the fences the Astro compiler reads ([c3ba74b](https://github.com/0Miles/StetCSS/commit/c3ba74b13b2cee5a1c2f7489ffa01b0d214fbf51)), refs [#191](https://github.com/0Miles/StetCSS/issues/191)
* **source:** stop extracting template literal placeholders as classes ([37354ef](https://github.com/0Miles/StetCSS/commit/37354ef1db501ce3c2677aabd62f4d3890191c4f)), refs [#195](https://github.com/0Miles/StetCSS/issues/195)


### Performance Improvements

* **source:** add class string candidates straight to the file's class set ([f603ba9](https://github.com/0Miles/StetCSS/commit/f603ba9218a0c06ad6ad50f9a1a87eab0542b567)), refs [#329](https://github.com/0Miles/StetCSS/issues/329)
* **source:** cache candidates per block and skip pre-exclude for plain text ([0649b04](https://github.com/0Miles/StetCSS/commit/0649b04a635cde42f0f611c9e5e2b30f273de40b)), refs [#319](https://github.com/0Miles/StetCSS/issues/319)
* **source:** extract text and HTML candidates in Rust ([f9f5e02](https://github.com/0Miles/StetCSS/commit/f9f5e02232c8eef561db629f5704b5c2935368be)), refs [#337](https://github.com/0Miles/StetCSS/issues/337)
* **stet-css-source:** compare candidate ids instead of hashing text per file ([3da14c0](https://github.com/0Miles/StetCSS/commit/3da14c098365778d6bdd310a9349413ad9be0cc3)), refs [#337](https://github.com/0Miles/StetCSS/issues/337)


### Code Refactoring

* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
</details>

<details><summary>source-darwin-arm64: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-darwin-arm64-v0.5.1...source-darwin-arm64-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-darwin-arm64:** Synchronize stet-css versions
</details>

<details><summary>source-darwin-x64: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-darwin-x64-v0.5.1...source-darwin-x64-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-darwin-x64:** Synchronize stet-css versions
</details>

<details><summary>source-linux-arm64-gnu: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-linux-arm64-gnu-v0.5.1...source-linux-arm64-gnu-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-linux-arm64-gnu:** Synchronize stet-css versions
</details>

<details><summary>source-linux-arm64-musl: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-linux-arm64-musl-v0.5.1...source-linux-arm64-musl-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-linux-arm64-musl:** Synchronize stet-css versions
</details>

<details><summary>source-linux-x64-gnu: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-linux-x64-gnu-v0.5.1...source-linux-x64-gnu-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-linux-x64-gnu:** Synchronize stet-css versions
</details>

<details><summary>source-linux-x64-musl: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-linux-x64-musl-v0.5.1...source-linux-x64-musl-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-linux-x64-musl:** Synchronize stet-css versions
</details>

<details><summary>source-win32-arm64: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-win32-arm64-v0.5.1...source-win32-arm64-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-win32-arm64:** Synchronize stet-css versions
</details>

<details><summary>source-win32-x64: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-win32-x64-v0.5.1...source-win32-x64-v0.6.0) (2026-12-24)


### Miscellaneous Chores

* **source-win32-x64:** Synchronize stet-css versions
</details>

<details><summary>stylesheet: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/stylesheet-v0.5.1...stylesheet-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
</details>

<details><summary>svelte: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/svelte-v0.5.1...svelte-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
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
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key

### Features

* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key ([430e094](https://github.com/0Miles/StetCSS/commit/430e094996ddfad434769193aa180ce5c358517d)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Bug Fixes

* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>validator: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/validator-v0.5.1...validator-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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

### Features

* **cli:** list only the checked classes in stylish `inspect --classes` output ([#296](https://github.com/0Miles/StetCSS/issues/296)) ([3e32dfc](https://github.com/0Miles/StetCSS/commit/3e32dfca1cbeea4573516a85f821e27b453d8e69))


### Bug Fixes

* **engine:** end a group item's value at every selector sign, and decide the var() exemption once ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([d5f6afb](https://github.com/0Miles/StetCSS/commit/d5f6afb8f10a913595a67679779f48425aa478a5))
* **engine:** generate no group whose raw item holds an empty argument in a state ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([814b26d](https://github.com/0Miles/StetCSS/commit/814b26d028029545cbc9147551bb6156e329ae95))
* **engine:** keep a group's own empty-argument check, reading the function past the item key ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([4b387a5](https://github.com/0Miles/StetCSS/commit/4b387a54583392ae2de46608e51542fcef3db9d3))
* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([d827d5f](https://github.com/0Miles/StetCSS/commit/d827d5f2992fe4ed7e35daa48551e5d31aeb092d))
* **engine:** keep splitting conditions at every `@` ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([fe24fe9](https://github.com/0Miles/StetCSS/commit/fe24fe913611b7f5c7973171e0087417691fa827))
* **engine:** read an opaque function's name linearly, and only in a group item's value ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([479848d](https://github.com/0Miles/StetCSS/commit/479848d10328d6547b3be6c8d574b2184d784e7c))
* **lexer:** colour an escaped selector name as one name ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([fedff6e](https://github.com/0Miles/StetCSS/commit/fedff6e3066f9194b95cccc8719f137ae14faaeb))
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)


### Performance Improvements

* **compiler,validator:** load css-tree's single-file build ([9b1f520](https://github.com/0Miles/StetCSS/commit/9b1f52074269bd8159e1670572783efeb077a4cd)), refs [#320](https://github.com/0Miles/StetCSS/issues/320)


### Code Refactoring

* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
</details>

<details><summary>vite: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/vite-v0.5.1...vite-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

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
* **integration:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_PRELOAD_AS -> STET_CSS_MANIFEST_PRELOAD_AS
    - MASTER_CSS_MANIFEST_PRELOAD_REL -> STET_CSS_MANIFEST_PRELOAD_REL
    - MASTER_CSS_MANIFEST_QUERY -> STET_CSS_MANIFEST_QUERY
    - MASTER_CSS_RUNTIME_INJECTED_MARKER -> STET_CSS_RUNTIME_INJECTED_MARKER
    - RESOLVED_MASTER_CSS_MANIFEST_QUERY_PREFIX -> RESOLVED_STET_CSS_MANIFEST_QUERY_PREFIX
    - fromResolvedMasterCSSManifestId -> fromResolvedStetCSSManifestId
    - isMasterCSSManifestRequest -> isStetCSSManifestRequest
    - loadMasterCSSManifestFromFetch -> loadStetCSSManifestFromFetch
    - loadMasterCSSManifestFromFile -> loadStetCSSManifestFromFile
    - masterCSSManifestFile -> stetCSSManifestFile
    - masterCSSManifestModule -> stetCSSManifestModule
    - masterCSSManifestResponse -> stetCSSManifestResponse
    - masterCSSManifestURL -> stetCSSManifestURL
    - stripMasterCSSManifestQuery -> stripStetCSSManifestQuery
    - toResolvedMasterCSSManifestId -> toResolvedStetCSSManifestId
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
* **vite,webpack:** Vite configs or tools that find these plugins by name must use the new names. Generated CSS is unchanged.
* **scanner:** intermediate CSS that a build plugin has not yet spliced carries the new selector. Final generated CSS is unchanged: the placeholder never survives a successful build.
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key
* **scanner:** keep only cache and validation, with adapters as the only option
* **stylesheet:** make the class set the only source of generated classes

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **scanner:** keep only cache and validation, with adapters as the only option ([5e4bae4](https://github.com/0Miles/StetCSS/commit/5e4bae4646f0ca7d93d7339b761f1c6210eab15b)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **scanner:** rename the build placeholder rule to #stet-css-slot ([bd503d9](https://github.com/0Miles/StetCSS/commit/bd503d9ab4f9e8d264bff5cbb7e2279553933133)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **vite,astro,svelte,nuxt:** take adapters flat and reject every other key ([430e094](https://github.com/0Miles/StetCSS/commit/430e094996ddfad434769193aa180ce5c358517d)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)
* **vite,webpack:** rename build plugin names and log prefixes to stet-css ([7bb4197](https://github.com/0Miles/StetCSS/commit/7bb4197d34a7f6ed1794345c78e4bbd44d14307e)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)


### Bug Fixes

* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **vite:** declare every entry's leading layers in the build host statement ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([f2c98a8](https://github.com/0Miles/StetCSS/commit/f2c98a872c0afa680d9010366a094204fa806eee))
* **vite:** declare the spliced CSS layers before a kept layered [@import](https://github.com/import) ([1f0719f](https://github.com/0Miles/StetCSS/commit/1f0719f7bae84f0c22fb564fd9785d419b04005b)), refs [#183](https://github.com/0Miles/StetCSS/issues/183)
* **vite:** derive the CSS asset digest from every discovered entry ([5e6b301](https://github.com/0Miles/StetCSS/commit/5e6b301c9651fbf8d5aad4f0fc27928ce38a367d))
* **vite:** ignore bundler timing warnings in the CSS asset tests ([ccd10d2](https://github.com/0Miles/StetCSS/commit/ccd10d20981993c69b1596d36c4c8ecf780901bf))
* **vite:** keep @stet-css/schema out of the emitted declarations ([#251](https://github.com/0Miles/StetCSS/issues/251)) ([715cd46](https://github.com/0Miles/StetCSS/commit/715cd4645c4541f7772d8ba5612e3814e1d1279c))
* **vite:** keep the dev emittedGlobals module and CSS updates in step ([#251](https://github.com/0Miles/StetCSS/issues/251)) ([729ffbd](https://github.com/0Miles/StetCSS/commit/729ffbd7f8ffb40ce59d5d67882974b06f55d241))
* **vite:** lead dev CSS with the layers of entries not yet registered ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([7035804](https://github.com/0Miles/StetCSS/commit/70358047e412657d38409d2d6cb9e754a65bab64))
* **vite:** lead only with the layers of entries the app imports ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([2d676dc](https://github.com/0Miles/StetCSS/commit/2d676dc19d971b2b26720d556400593ac89fb830))
* **vite:** name built CSS assets after the generated CSS ([786bad8](https://github.com/0Miles/StetCSS/commit/786bad84127babe3ecf001b5be54ed9bef869e0e))
* **vite:** order stylesheet entries by path in the generated CSS ([b89489e](https://github.com/0Miles/StetCSS/commit/b89489e83e870f9f22877380194daf0d1e7f7787))
* **vite:** regenerate the dev emittedGlobals module with the managed CSS ([#251](https://github.com/0Miles/StetCSS/issues/251)) ([f51db28](https://github.com/0Miles/StetCSS/commit/f51db28611edbc2611c9f6a7e72f07edd4cdedce))
* **vite:** register a discovered entry again when a file it imports changes ([#250](https://github.com/0Miles/StetCSS/issues/250)) ([ab46bd6](https://github.com/0Miles/StetCSS/commit/ab46bd6c17035e9957da1e67a032615fa2d8db06))
* **vite:** restore host layer statements Vite's build hoists imports past ([5e05ec1](https://github.com/0Miles/StetCSS/commit/5e05ec1913120887c993db7ac0acc6b9854bdf48)), refs [#183](https://github.com/0Miles/StetCSS/issues/183)
* **vite:** treat a changed wildcard [@blocklist](https://github.com/blocklist) as a changed registration ([#251](https://github.com/0Miles/StetCSS/issues/251)) ([c93c533](https://github.com/0Miles/StetCSS/commit/c93c5331d80f7ace8e95d4e5a362d1e9097e4168))


### Performance Improvements

* **stylesheet:** render the CSS of a Vite build once ([2287f72](https://github.com/0Miles/StetCSS/commit/2287f7283d59ffdb06cbfbfcf695655fdd7c6a6b))


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **integration:** rename MasterCSS manifest-module constants and loaders to StetCSS ([08f083a](https://github.com/0Miles/StetCSS/commit/08f083a54c8cf3caec7ed7910158e46d2aedbc72))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
</details>

<details><summary>webpack: 0.6.0</summary>

## [0.6.0](https://github.com/0Miles/StetCSS/compare/webpack-v0.5.1...webpack-v0.6.0) (2026-12-24)


###   BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.
* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).
* **next:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_IMPORT_CONTENT_PATTERN -> STET_CSS_MANIFEST_IMPORT_CONTENT_PATTERN
    - MASTER_CSS_MANIFEST_IMPORT_PATTERN -> STET_CSS_MANIFEST_IMPORT_PATTERN
    - MASTER_CSS_MANIFEST_RESOURCE_QUERY -> STET_CSS_MANIFEST_RESOURCE_QUERY
    - MASTER_CSS_STYLE_CONTENT_PATTERN -> STET_CSS_STYLE_CONTENT_PATTERN
    - MASTER_CSS_VIRTUAL_MANIFEST_PATH_PATTERN -> STET_CSS_VIRTUAL_MANIFEST_PATH_PATTERN
    - MasterCSSManifestLoaderOptions -> StetCSSManifestLoaderOptions
    - MasterCSSNextSetup -> StetCSSNextSetup
    - applyMasterCSSTurbopackConfig -> applyStetCSSTurbopackConfig
    - applyMasterCSSWebpackConfig -> applyStetCSSWebpackConfig
    - loadMasterCSSManifestFromImport -> loadStetCSSManifestFromImport
    - masterCSSManifestImportLoader -> stetCSSManifestImportLoader
    - masterCSSManifestLoader -> stetCSSManifestLoader
    - masterCSSNextGeneratedCSSLoader -> stetCSSNextGeneratedCSSLoader
    - masterCSSStyleCSSLoader -> stetCSSStyleCSSLoader
    - withMasterCSS -> withStetCSS
* **webpack:** renamed names (old -> new):
    - MasterCSSPlugin -> StetCSSPlugin
    - MasterCSSWebpackContext -> StetCSSWebpackContext
    - MasterCSSWebpackHost -> StetCSSWebpackHost
    - hasMasterStyleManifestDirective -> hasStetStyleManifestDirective
    - loadMasterCSSManifestModule -> loadStetCSSManifestModule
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
* **integration:** renamed names (old -> new):
    - MASTER_CSS_MANIFEST_PRELOAD_AS -> STET_CSS_MANIFEST_PRELOAD_AS
    - MASTER_CSS_MANIFEST_PRELOAD_REL -> STET_CSS_MANIFEST_PRELOAD_REL
    - MASTER_CSS_MANIFEST_QUERY -> STET_CSS_MANIFEST_QUERY
    - MASTER_CSS_RUNTIME_INJECTED_MARKER -> STET_CSS_RUNTIME_INJECTED_MARKER
    - RESOLVED_MASTER_CSS_MANIFEST_QUERY_PREFIX -> RESOLVED_STET_CSS_MANIFEST_QUERY_PREFIX
    - fromResolvedMasterCSSManifestId -> fromResolvedStetCSSManifestId
    - isMasterCSSManifestRequest -> isStetCSSManifestRequest
    - loadMasterCSSManifestFromFetch -> loadStetCSSManifestFromFetch
    - loadMasterCSSManifestFromFile -> loadStetCSSManifestFromFile
    - masterCSSManifestFile -> stetCSSManifestFile
    - masterCSSManifestModule -> stetCSSManifestModule
    - masterCSSManifestResponse -> stetCSSManifestResponse
    - masterCSSManifestURL -> stetCSSManifestURL
    - stripMasterCSSManifestQuery -> stripStetCSSManifestQuery
    - toResolvedMasterCSSManifestId -> toResolvedStetCSSManifestId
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
* **vite,webpack:** Vite configs or tools that find these plugins by name must use the new names. Generated CSS is unchanged.
* **scanner:** intermediate CSS that a build plugin has not yet spliced carries the new selector. Final generated CSS is unchanged: the placeholder never survives a successful build.
* **integration:** imports of the old virtual ids and query no longer resolve; there is no alias because nothing has been published yet. client.d.ts declares only the new ids. Generated CSS is unchanged.
* **compiler:** reject every @master at-rule; entries need @import '@stet-css/core'
* **webpack:** take only adapters and drop the scanner-options form
* **scanner:** keep only cache and validation, with adapters as the only option
* **stylesheet:** make the class set the only source of generated classes

### Features

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), refs [#64](https://github.com/0Miles/StetCSS/issues/64)
* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)
* **integration:** rename virtual module ids to stet-css ([ae4478b](https://github.com/0Miles/StetCSS/commit/ae4478ba7e6e76e05a818c496fdde982f5a206e1)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))
* **scanner:** keep only cache and validation, with adapters as the only option ([5e4bae4](https://github.com/0Miles/StetCSS/commit/5e4bae4646f0ca7d93d7339b761f1c6210eab15b)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **scanner:** rename the build placeholder rule to #stet-css-slot ([bd503d9](https://github.com/0Miles/StetCSS/commit/bd503d9ab4f9e8d264bff5cbb7e2279553933133)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **vite,webpack:** rename build plugin names and log prefixes to stet-css ([7bb4197](https://github.com/0Miles/StetCSS/commit/7bb4197d34a7f6ed1794345c78e4bbd44d14307e)), refs [#92](https://github.com/0Miles/StetCSS/issues/92)
* **webpack:** take only adapters and drop the scanner-options form ([062c10e](https://github.com/0Miles/StetCSS/commit/062c10eb0c447dbbf27a61fe1b443f0b94de66e0)), refs [#66](https://github.com/0Miles/StetCSS/issues/66)


### Bug Fixes

* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), refs [#95](https://github.com/0Miles/StetCSS/issues/95)
* **webpack:** cover vue-loader's match-resource form, rule layouts and maps ([#236](https://github.com/0Miles/StetCSS/issues/236)) ([8bea946](https://github.com/0Miles/StetCSS/commit/8bea9465e813a03169e6efdf5e0cde9e4ae23f8d))
* **webpack:** lower [@compose](https://github.com/compose) and [@reference](https://github.com/reference) in vue-loader .vue style blocks ([#236](https://github.com/0Miles/StetCSS/issues/236)) ([29a1830](https://github.com/0Miles/StetCSS/commit/29a18306b5ef2448b96ed12ed6a4a5c4458bb7e7))


### Performance Improvements

* **webpack:** lower CSS Modules against the shared local style context ([0eabbc5](https://github.com/0Miles/StetCSS/commit/0eabbc5aa5692bdf14c7f835dc3bfeaaadeaa4f4)), refs [#202](https://github.com/0Miles/StetCSS/issues/202)


### Code Refactoring

* **compiler:** rename MasterCSS manifest, package-entry and variant helpers to StetCSS ([0fbe071](https://github.com/0Miles/StetCSS/commit/0fbe0715383c301a8a81060e491d4e70074f5418))
* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **integration:** rename MasterCSS manifest-module constants and loaders to StetCSS ([08f083a](https://github.com/0Miles/StetCSS/commit/08f083a54c8cf3caec7ed7910158e46d2aedbc72))
* **next:** rename withMasterCSS, its loaders and manifest patterns to StetCSS ([db65d17](https://github.com/0Miles/StetCSS/commit/db65d17829562bdf9a1ae1a094047fabb2ac69ca))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), refs [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
* **webpack:** rename the MasterCSSPlugin class, its tap name and webpack context types to StetCSS ([c8e988c](https://github.com/0Miles/StetCSS/commit/c8e988c2f004dcd6b283f4a9a8f6297dd9181e76))
</details>

---
This PR was generated with [Release Please](https://github.com/googleapis/release-please). See [documentation](https://github.com/googleapis/release-please#release-please).