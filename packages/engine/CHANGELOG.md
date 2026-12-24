# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/engine-v0.5.1...engine-v0.6.0) (2026-12-24)


### ⚠ BREAKING CHANGES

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

## [0.5.1](https://github.com/0Miles/StetCSS/compare/engine-v0.5.0...engine-v0.5.1) (2026-12-21)


### Bug Fixes

* **engine:** invalidate a state whose function name resolves to nothing ([ae5b8ba](https://github.com/0Miles/StetCSS/commit/ae5b8ba93d2d802fc86b6b22f6218ec13fde87fa)), refs [#338](https://github.com/0Miles/StetCSS/issues/338)


### Performance Improvements

* **engine:** index static and pattern names by their match name ([09c6754](https://github.com/0Miles/StetCSS/commit/09c67546dcc35b0e7d29e39a782059d6c99a59bf)), refs [#321](https://github.com/0Miles/StetCSS/issues/321)
* **engine:** resolve each state token's branches once per engine ([fcb1807](https://github.com/0Miles/StetCSS/commit/fcb1807804c092059f3225096a5b2099a6090cab)), refs [#321](https://github.com/0Miles/StetCSS/issues/321)

## [0.5.0](https://github.com/0Miles/StetCSS/compare/engine-v0.4.0...engine-v0.5.0) (2026-12-14)


### Miscellaneous Chores

* **engine:** Synchronize stet-css versions

## [0.4.0](https://github.com/0Miles/StetCSS/compare/engine-v0.3.0...engine-v0.4.0) (2026-11-30)


### Miscellaneous Chores

* **engine:** Synchronize stet-css versions

## [0.3.0](https://github.com/0Miles/StetCSS/compare/engine-v0.2.0...engine-v0.3.0) (2026-11-26)


### Bug Fixes

* **engine:** end a group item's value at every selector sign, and decide the var() exemption once ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([08fd684](https://github.com/0Miles/StetCSS/commit/08fd68491e6b3eee262729cfcc1bbdfb1e989967))
* **engine:** generate no group when one item has an invalid value ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([9e59fd1](https://github.com/0Miles/StetCSS/commit/9e59fd16f5a7df416e93a0022d6fd246f19a75a7))
* **engine:** generate no group whose closing brace an open function takes ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([a67ecbe](https://github.com/0Miles/StetCSS/commit/a67ecbe63dd31c4b8c006190dba79ec1d9762473))
* **engine:** generate no group whose raw item holds an empty argument in a state ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([2f4fbca](https://github.com/0Miles/StetCSS/commit/2f4fbca9c8ad6090da620f9a61dc30c5cf06c6d6))
* **engine:** judge a group's function arguments per item, not on the group's parse ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([7aa99f2](https://github.com/0Miles/StetCSS/commit/7aa99f2c3159bb4b451b994fc3ce553c5daa4b02))
* **engine:** keep a group's own empty-argument check, reading the function past the item key ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([8161190](https://github.com/0Miles/StetCSS/commit/8161190520287cfdaee1edde686d522a8512e9cc))
* **engine:** keep a raw group item whose key names a property, though it is a class too ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([381d6a1](https://github.com/0Miles/StetCSS/commit/381d6a1c3451bee2add9ee823a070ad6cfbed3fe))
* **engine:** read a value-less class key as a state without a native declaration matcher ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([5e7c635](https://github.com/0Miles/StetCSS/commit/5e7c6351c751b59fe7f4770a9b2fbd23a4bac45b))
* **engine:** read an opaque function's name linearly, and only in a group item's value ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([3f93835](https://github.com/0Miles/StetCSS/commit/3f9383563174be206aef47543097457f562a1e96))
* **engine:** read non-ASCII and escaped custom names in group items and opaque functions ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([8f3af05](https://github.com/0Miles/StetCSS/commit/8f3af05bc98db13952144d730752136f89731dcd))
* **engine:** reject an empty item in a function the class leaves open ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([96de82a](https://github.com/0Miles/StetCSS/commit/96de82af8849e3d0b387e3814846c4bfe5d11622))


### Performance Improvements

* **engine:** check for an empty argument before reading the function name ([#234](https://github.com/0Miles/StetCSS/issues/234)) ([ebdb52a](https://github.com/0Miles/StetCSS/commit/ebdb52a2f75b6582dd3f4a255189949d1eeb4963))

## [0.2.0](https://github.com/0Miles/StetCSS/compare/engine-v0.1.0...engine-v0.2.0) (2026-11-26)


### ⚠ BREAKING CHANGES

* **engine:** a manifest object with settings.baseUnit now throws instead of loading with the key ignored (this replaces the earlier note that the key is ignored). Delete settings.baseUnit from hand-written manifests and write spacing as a length (p:4x -> p:1rem).
* **engine:** unitless lengths in query classes are no longer converted to rem. Write the unit: @>=768 -> @>=768px (or @>=48rem), @container(width>=400) -> @container(width>=400px).

### Features

* **engine:** let a shadow-root renderer put theme variables on :host ([72dcf05](https://github.com/0Miles/StetCSS/commit/72dcf051097f8aa69492421780b6f2656df6ef07)), closes [#177](https://github.com/0Miles/StetCSS/issues/177)


### Bug Fixes

* **compiler:** sort component query blocks with the engine's comparison ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([f582e82](https://github.com/0Miles/StetCSS/commit/f582e822f33a7ce5a9c8ad47a8f202873519b12a))
* **engine:** apply variants and nested rule selectors to each selector-list item ([49db6d4](https://github.com/0Miles/StetCSS/commit/49db6d4d9010abafc5cbfe60c7bca1623ff10a10)), closes [#176](https://github.com/0Miles/StetCSS/issues/176)
* **engine:** check dangling combinators after variants and empty :of() items ([662ccb2](https://github.com/0Miles/StetCSS/commit/662ccb28c4e261d62ad92c1f012040335298c6bd)), closes [#165](https://github.com/0Miles/StetCSS/issues/165)
* **engine:** compare a length written in cm or mm equal to its px form ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([bf55a96](https://github.com/0Miles/StetCSS/commit/bf55a9628aab6917c2ef201071d61777e6f69608))
* **engine:** compare absolute and uppercase query units by resolved length ([2dd8ad6](https://github.com/0Miles/StetCSS/commit/2dd8ad632ff8f7a73a2fac3f6c34e9b50337d725)), closes [#161](https://github.com/0Miles/StetCSS/issues/161)
* **engine:** emit an attribute selector's case flag after a space ([#237](https://github.com/0Miles/StetCSS/issues/237)) ([39a2e55](https://github.com/0Miles/StetCSS/commit/39a2e5522f6b5616524b6d30eb8f59bc82545b8a))
* **engine:** emit theme tokens reached through an inline variable ([dd1c4da](https://github.com/0Miles/StetCSS/commit/dd1c4da35450de61b67a5283d9ebe6659c886ede)), closes [#185](https://github.com/0Miles/StetCSS/issues/185)
* **engine:** escape the mode name in class and host mode selectors ([#249](https://github.com/0Miles/StetCSS/issues/249)) ([54b1dee](https://github.com/0Miles/StetCSS/commit/54b1dee81f6391981b3ca0c9f410df526abfe168))
* **engine:** generate no rule for a selector suffix that is not a selector ([c87600a](https://github.com/0Miles/StetCSS/commit/c87600ad6eb8d55f40c01ae00ee73fb5395d617c)), closes [#179](https://github.com/0Miles/StetCSS/issues/179)
* **engine:** generate no rule for a selector-list item made only of `_` ([e807eef](https://github.com/0Miles/StetCSS/commit/e807eefe6ec86196a84c7506f4943f7eee2da513)), closes [#179](https://github.com/0Miles/StetCSS/issues/179)
* **engine:** keep an :of() item that starts with a BEM `__` name ([498b590](https://github.com/0Miles/StetCSS/commit/498b5909a95744868e50a21a869807a4a64240ef)), closes [#179](https://github.com/0Miles/StetCSS/issues/179)
* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([312d427](https://github.com/0Miles/StetCSS/commit/312d427c708be3f8d906cb44cd3ae9cb340f22ce))
* **engine:** keep decimals and ratios in a query as one value ([1f0751c](https://github.com/0Miles/StetCSS/commit/1f0751ce41b2e5e4916f0878ad76f7c529876690)), closes [#184](https://github.com/0Miles/StetCSS/issues/184)
* **engine:** keep escaped characters in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([589ede3](https://github.com/0Miles/StetCSS/commit/589ede327119992c507603cf41ec4722a3adf902))
* **engine:** keep splitting conditions at every `@` ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([4e7bcd6](https://github.com/0Miles/StetCSS/commit/4e7bcd6ad3901b30ac6ade6ba8120f252bfe6592))
* **engine:** keep the container default for colon-form features except resolution ([4703292](https://github.com/0Miles/StetCSS/commit/470329278820ec235f7e3755906f43969d40c4c6)), closes [#184](https://github.com/0Miles/StetCSS/issues/184)
* **engine:** leave escaped `&` and `&` in strings out of nesting replacement ([#245](https://github.com/0Miles/StetCSS/issues/245)) ([60d98a4](https://github.com/0Miles/StetCSS/commit/60d98a400feef3e443e3f621261f84b913f70730))
* **engine:** order close min queries from smallest to largest ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([73c7680](https://github.com/0Miles/StetCSS/commit/73c7680e3b5aba0fe5317adb96bb9c3b046d7c19))
* **engine:** order exclusive query bounds by value, then exclusivity ([#233](https://github.com/0Miles/StetCSS/issues/233)) ([0a43ad2](https://github.com/0Miles/StetCSS/commit/0a43ad29451d3d03e73eb9eee8c5739f1f658ea6))
* **engine:** order px width queries against rem breakpoints by resolved width ([b20247b](https://github.com/0Miles/StetCSS/commit/b20247bcf4614a329d0fe74466bca8f56e038dcc)), closes [#161](https://github.com/0Miles/StetCSS/issues/161)
* **engine:** output query numbers as written ([02119ab](https://github.com/0Miles/StetCSS/commit/02119ab0321bccb732d554bbd63bbb5398c16ff1))
* **engine:** reject a leftover settings.baseUnit in a manifest ([7ac5285](https://github.com/0Miles/StetCSS/commit/7ac5285b45fbf0d03b4dcc57bf9873a6896ecbfa)), closes [#162](https://github.com/0Miles/StetCSS/issues/162)
* **engine:** reject class selector suffixes that are not selectors ([88e6a37](https://github.com/0Miles/StetCSS/commit/88e6a37513bb1a1b922b7211398d2f0611ed3be3)), closes [#165](https://github.com/0Miles/StetCSS/issues/165)
* **engine:** reject empty items in function arguments ([3f4f671](https://github.com/0Miles/StetCSS/commit/3f4f671110496222c1b9c33e200b63f1f168e67f)), closes [#175](https://github.com/0Miles/StetCSS/issues/175)
* **engine:** reject values whose top-level comma list has an empty item ([f3e10ba](https://github.com/0Miles/StetCSS/commit/f3e10ba7ce4e30b07e18e1b2d65d6e86894144ab)), closes [#175](https://github.com/0Miles/StetCSS/issues/175)
* **engine:** scope the class under each item of an :of() selector list ([df9d2b4](https://github.com/0Miles/StetCSS/commit/df9d2b42ce97f32754d8132aea669bc64561ab89)), closes [#176](https://github.com/0Miles/StetCSS/issues/176)
* **engine:** write alpha modifier percentages without float error ([359bafa](https://github.com/0Miles/StetCSS/commit/359bafa2fd26950a29c1c9163ee620a1a0f58507)), closes [#166](https://github.com/0Miles/StetCSS/issues/166)
* **language-server:** report a manifest setting the engine rejects ([6764d84](https://github.com/0Miles/StetCSS/commit/6764d846a73647dddd570a69650055bf4be52ca9))

## 0.1.0 (2026-11-17)


### ⚠ BREAKING CHANGES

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
* **engine:** remove root-size and take base-unit as a CSS length

### Features

* **engine:** remove root-size and take base-unit as a CSS length ([b069347](https://github.com/0Miles/StetCSS/commit/b0693477db5739924b0358d2faf5a005627bdbb8)), closes [#42](https://github.com/0Miles/StetCSS/issues/42)
* **runtime:** stop reading or adopting rules already on the page ([b3a8ec5](https://github.com/0Miles/StetCSS/commit/b3a8ec572b6b57210e22205b485fe502534de648)), closes [#62](https://github.com/0Miles/StetCSS/issues/62)


### Bug Fixes

* **compiler:** explain an undeclared mode in [@variant](https://github.com/variant) light and [@variant](https://github.com/variant) dark ([3740da5](https://github.com/0Miles/StetCSS/commit/3740da5f1e5e3cbc9e99e00ce6dfc93ce691c14b)), closes [#69](https://github.com/0Miles/StetCSS/issues/69)
* **engine,compiler:** lead with the media type inside one condition token ([b1e7f3a](https://github.com/0Miles/StetCSS/commit/b1e7f3aea9f6307893b9b15bcc28a8a40b9fe13b)), closes [#72](https://github.com/0Miles/StetCSS/issues/72)
* **engine:** emit theme variables only for declared modes ([f01a1c8](https://github.com/0Miles/StetCSS/commit/f01a1c850e1b46b721a9233a8a1b30a8b7deb642)), closes [#69](https://github.com/0Miles/StetCSS/issues/69)
* **engine:** join stacked conditions into one valid query ([902dcff](https://github.com/0Miles/StetCSS/commit/902dcff2d9f88cf1fafe3ce4afff51f647e27915)), closes [#72](https://github.com/0Miles/StetCSS/issues/72)
* **engine:** make a class invalid when a mode or media type cannot join one query ([ffd0fd8](https://github.com/0Miles/StetCSS/commit/ffd0fd84a8e129413741b43302da4cffbaf95342)), closes [#72](https://github.com/0Miles/StetCSS/issues/72)
* **engine:** reject [@light](https://github.com/light) and [@dark](https://github.com/dark) classes when the mode is not declared ([efd059a](https://github.com/0Miles/StetCSS/commit/efd059aabc6c257ac789ed8453992a189517864a)), closes [#69](https://github.com/0Miles/StetCSS/issues/69)
* **engine:** treat classes expanding past 4096 variant branches as invalid ([87215be](https://github.com/0Miles/StetCSS/commit/87215be9eac251a969a6228580ba0f89822b9cd1)), closes [#50](https://github.com/0Miles/StetCSS/issues/50)
* **engine:** treat classes nested deeper than 64 brackets as invalid ([c58c37e](https://github.com/0Miles/StetCSS/commit/c58c37e985a05b3f7f7b3298c7528ad6d5cded3b)), closes [#47](https://github.com/0Miles/StetCSS/issues/47)
* name StetCSS in messages, logs and comments ([f132d89](https://github.com/0Miles/StetCSS/commit/f132d89762bc95ebe2af75e5e31e67d9409b4945)), closes [#95](https://github.com/0Miles/StetCSS/issues/95)


### Performance Improvements

* **engine:** count a class's variant branches before building them ([73831d8](https://github.com/0Miles/StetCSS/commit/73831d8f27e658b55461c5fc31e3773ec2de4670)), closes [#50](https://github.com/0Miles/StetCSS/issues/50)
* **engine:** resolve a class's variant branches once ([1dffafa](https://github.com/0Miles/StetCSS/commit/1dffafa1e3acc6904f1a2ce72e25889d829d01a3)), closes [#50](https://github.com/0Miles/StetCSS/issues/50)


### Code Refactoring

* **engine:** remove createHydrationManifest ([c9467b2](https://github.com/0Miles/StetCSS/commit/c9467b245acca049672d4846eebb87deb12fc87c)), closes [#62](https://github.com/0Miles/StetCSS/issues/62)
* **engine:** rename the MasterCSS engine class, options and inspection types to StetCSS ([2a1c5d5](https://github.com/0Miles/StetCSS/commit/2a1c5d5aaa1e61163645afafab2fe98064313e95))
* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **schema:** rename MasterCSS manifest types, constants and helpers to StetCSS ([e1c755a](https://github.com/0Miles/StetCSS/commit/e1c755a7f6537952b8117def00b5946cd06b8db8))
