# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/cli-v0.5.1...cli-v0.6.0) (2026-12-24)


### ⚠ BREAKING CHANGES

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

## [0.5.1](https://github.com/0Miles/StetCSS/compare/cli-v0.5.0...cli-v0.5.1) (2026-12-21)


### Miscellaneous Chores

* **cli:** Synchronize stet-css versions

## [0.5.0](https://github.com/0Miles/StetCSS/compare/cli-v0.4.0...cli-v0.5.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* **project,astro:** `.md` files are no longer read for classes by default. Add Markdown that holds classes with `@source` in the CSS entry, e.g. `@source "../docs/**/*.md";`. Astro pages under `src/pages` are read by `@stet-css/astro` without changes.

### Features

* **cli:** list only the checked classes in stylish `inspect --classes` output ([#296](https://github.com/0Miles/StetCSS/issues/296)) ([3e32dfc](https://github.com/0Miles/StetCSS/commit/3e32dfca1cbeea4573516a85f821e27b453d8e69))
* **cli:** stop reporting project-defined CSS classes as unknown in lint ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([31fcfd2](https://github.com/0Miles/StetCSS/commit/31fcfd2ba6ad7ba8395ba773317c584c29ed21b5))
* **project,astro:** stop reading .md files as default sources ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([db1a3fe](https://github.com/0Miles/StetCSS/commit/db1a3fe058ed40a768cf6317a871cf5a72306ab9))


### Bug Fixes

* **astro:** read Markdown pages under .well-known ([#295](https://github.com/0Miles/StetCSS/issues/295)) ([5c16adc](https://github.com/0Miles/StetCSS/commit/5c16adc7179adc72ca4542de07a1d6aebcca6028))
* **lint:** keep reporting project-defined classes passed to [@compose](https://github.com/compose) ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([f066111](https://github.com/0Miles/StetCSS/commit/f0661111492ad450c2794d1277883ad80a5e3c07))

## [0.4.0](https://github.com/0Miles/StetCSS/compare/cli-v0.3.0...cli-v0.4.0) (2026-11-30)


### Features

* **cli:** add --disallow-unknown-class and --ignore-class to lint ([#277](https://github.com/0Miles/StetCSS/issues/277)) ([eb250f1](https://github.com/0Miles/StetCSS/commit/eb250f104bc4febc461b8a5688ca7d01d12e728a))
* **lint,eslint-plugin:** report bound classes that conflict with the static class ([#278](https://github.com/0Miles/StetCSS/issues/278)) ([b6ce676](https://github.com/0Miles/StetCSS/commit/b6ce676f71333bb52693c0e8d706b278ad6c2d1e))


### Bug Fixes

* **cli:** skip nested git checkouts in the lint default source set ([#276](https://github.com/0Miles/StetCSS/issues/276)) ([a809d44](https://github.com/0Miles/StetCSS/commit/a809d447d81142811974c5740846b4872ed61cb5))

## [0.3.0](https://github.com/0Miles/StetCSS/compare/cli-v0.2.0...cli-v0.3.0) (2026-11-26)


### Miscellaneous Chores

* **cli:** Synchronize stet-css versions

## [0.2.0](https://github.com/0Miles/StetCSS/compare/cli-v0.1.0...cli-v0.2.0) (2026-11-26)


### Bug Fixes

* **cli:** lint .mjs files by default ([c4bbd4b](https://github.com/0Miles/StetCSS/commit/c4bbd4bbf2037578faacca958dc04fbb0874df62))
* **cli:** skip the build's ignored directories when lint runs with no pattern ([#238](https://github.com/0Miles/StetCSS/issues/238)) ([5d2433d](https://github.com/0Miles/StetCSS/commit/5d2433dd39f14e2aed46c23acc0cafe4777c9703))

## 0.1.0 (2026-11-17)


### ⚠ BREAKING CHANGES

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
* **stylesheet:** keep all native CSS in stylesheet entries

### Features

* **cli:** print the -v log from the CLI itself ([65ddd8c](https://github.com/0Miles/StetCSS/commit/65ddd8c98cdb0109865e0101e9761a5daa0d3491)), closes [#65](https://github.com/0Miles/StetCSS/issues/65)
* **cli:** write extracted CSS to stet.css by default ([8818108](https://github.com/0Miles/StetCSS/commit/88181081a9c7caccb2885ceb36797461a43c804a)), closes [#93](https://github.com/0Miles/StetCSS/issues/93)
* **lint:** label diagnostics and ESLint rules as StetCSS ([69f2642](https://github.com/0Miles/StetCSS/commit/69f2642119738a80c4dabc240c65c830cfba8688)), closes [#93](https://github.com/0Miles/StetCSS/issues/93)
* **stylesheet:** keep all native CSS in stylesheet entries ([08ca8a7](https://github.com/0Miles/StetCSS/commit/08ca8a7e6e0c08e4a10e7817ffc444bbfa4940b1)), closes [#45](https://github.com/0Miles/StetCSS/issues/45)


### Bug Fixes

* **cli:** install the command as stet-css ([9834418](https://github.com/0Miles/StetCSS/commit/98344185368bac1ab71a3f82a438fc875d0d847c)), closes [#95](https://github.com/0Miles/StetCSS/issues/95)
* **cli:** keep --no-export stdout pure CSS by logging to stderr ([a389fab](https://github.com/0Miles/StetCSS/commit/a389fab3c30239538f5d8f7425361af17d0549b9)), closes [#65](https://github.com/0Miles/StetCSS/issues/65)
* **cli:** keep watching when a stylesheet entry breaks ([99169e5](https://github.com/0Miles/StetCSS/commit/99169e5734321a66fddf266cf15e5aa2d979b632))
* **cli:** report a broken watch entry only once it is watched again ([9250e7c](https://github.com/0Miles/StetCSS/commit/9250e7c89d6941c043f88596fdb5769c1662fc3b))
* **cli:** report unreadable stylesheet entries without a stack trace ([0d64f94](https://github.com/0Miles/StetCSS/commit/0d64f94cac6b53e79cc2aec9908e50767e112259))
* **diagnostics:** report classes styled by an entry native rule as present ([c67e032](https://github.com/0Miles/StetCSS/commit/c67e032c08281256a09ef10df46ae1b9f5e94b60)), closes [#45](https://github.com/0Miles/StetCSS/issues/45)
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), closes [#95](https://github.com/0Miles/StetCSS/issues/95)


### Code Refactoring

* **diagnostics:** rename MasterCSS inspection report types to StetCSS ([9c18772](https://github.com/0Miles/StetCSS/commit/9c1877219d2aa313f5f14f9d618723aee18d6f7a))
* **lint:** rename MasterCSS lint report, rule and fix types to StetCSS ([3914b26](https://github.com/0Miles/StetCSS/commit/3914b26daa2544c423e3ba6d1b070f2caabeccb1))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), closes [#65](https://github.com/0Miles/StetCSS/issues/65)
* **stylesheet:** rename MasterCSS style-source helpers and the masterCSS flag to StetCSS ([098d56c](https://github.com/0Miles/StetCSS/commit/098d56cf888539addd46ea3beb8dcd62eb0d8faa))
