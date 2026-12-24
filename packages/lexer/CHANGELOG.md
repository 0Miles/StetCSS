# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/lexer-v0.5.1...lexer-v0.6.0) (2026-12-24)


### ⚠ BREAKING CHANGES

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

## [0.5.1](https://github.com/0Miles/StetCSS/compare/lexer-v0.5.0...lexer-v0.5.1) (2026-12-21)


### Miscellaneous Chores

* **lexer:** Synchronize stet-css versions

## [0.5.0](https://github.com/0Miles/StetCSS/compare/lexer-v0.4.0...lexer-v0.5.0) (2026-12-14)


### Features

* **lexer:** scan the classes a stylesheet defines and the CSS a script imports ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([058a225](https://github.com/0Miles/StetCSS/commit/058a2254bd9b0efa90a5bf27ab90b668d0a86e97))


### Bug Fixes

* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer,source:** extract only the strings a class binding adds ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([ee7492a](https://github.com/0Miles/StetCSS/commit/ee7492af4391c7b3e16a757881b58f201aaac089))
* **lexer:** keep import examples out of defined-classes doc comments ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([d2b3fd9](https://github.com/0Miles/StetCSS/commit/d2b3fd949604239206409e576ca2b138fd81bb03))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))
* **lexer:** read no class from a Less parametric mixin definition ([#293](https://github.com/0Miles/StetCSS/issues/293)) ([a3040c1](https://github.com/0Miles/StetCSS/commit/a3040c16e4931bdeb06bdbfca26bfb55578e2d3c))

## [0.4.0](https://github.com/0Miles/StetCSS/compare/lexer-v0.3.0...lexer-v0.4.0) (2026-11-30)


### Miscellaneous Chores

* **lexer:** Synchronize stet-css versions

## [0.3.0](https://github.com/0Miles/StetCSS/compare/lexer-v0.2.0...lexer-v0.3.0) (2026-11-26)


### Features

* **lexer:** parse class lists by the character references of their attribute ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([e9b5bcc](https://github.com/0Miles/StetCSS/commit/e9b5bcc09de080a19a5cf8d49be55b6ea6051aba))

## [0.2.0](https://github.com/0Miles/StetCSS/compare/lexer-v0.1.0...lexer-v0.2.0) (2026-11-26)


### Features

* **lexer:** add a nesting `&` replacement that skips escapes and strings ([#245](https://github.com/0Miles/StetCSS/issues/245)) ([2d7e3e5](https://github.com/0Miles/StetCSS/commit/2d7e3e5bdc8585ad92cf26751fd8254647e38305))
* **lexer:** decode HTML and JSX character references with source ranges ([267ed25](https://github.com/0Miles/StetCSS/commit/267ed251cf880c6833dd73d85437d6aeee72dae4)), closes [#194](https://github.com/0Miles/StetCSS/issues/194)
* **lexer:** decode JavaScript string bodies when parsing class lists ([2c8c1e4](https://github.com/0Miles/StetCSS/commit/2c8c1e4e7fcf3bfdf7c1823269a593ca7411a0a3)), closes [#196](https://github.com/0Miles/StetCSS/issues/196)


### Bug Fixes

* **engine:** keep an escaped `@` in a class selector ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([312d427](https://github.com/0Miles/StetCSS/commit/312d427c708be3f8d906cb44cd3ae9cb340f22ce))
* **engine:** keep splitting conditions at every `@` ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([4e7bcd6](https://github.com/0Miles/StetCSS/commit/4e7bcd6ad3901b30ac6ade6ba8120f252bfe6592))
* **lexer:** colour an escaped selector name as one name ([#246](https://github.com/0Miles/StetCSS/issues/246)) ([c31ecbf](https://github.com/0Miles/StetCSS/commit/c31ecbf41ffa5157a599016c0d4b06203a750aec))
* **lexer:** end a nested directive without its last semicolon at the block's closing brace ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([7a45843](https://github.com/0Miles/StetCSS/commit/7a45843017d4c5e4c9eebc53184afa1223508885))
* **lexer:** give selector punctuation its own roles and finish nth and attribute edges ([bc1e0e8](https://github.com/0Miles/StetCSS/commit/bc1e0e82ebcac24712c293075b7ea81c068f2a29)), closes [#201](https://github.com/0Miles/StetCSS/issues/201)
* **lexer:** keep the space before a block's closing brace out of an unterminated directive ([#241](https://github.com/0Miles/StetCSS/issues/241)) ([67c6c71](https://github.com/0Miles/StetCSS/commit/67c6c717d5d44eb77f14047959997851f1b4d46a))
* **lexer:** skip CSS escapes outside strings in the shared scanners ([7cbe3ea](https://github.com/0Miles/StetCSS/commit/7cbe3eaac5caa02ba9d828c54a8030f800da9753)), closes [#186](https://github.com/0Miles/StetCSS/issues/186)
* **lexer:** tokenize an attribute selector's case flag ([#237](https://github.com/0Miles/StetCSS/issues/237)) ([2a01aba](https://github.com/0Miles/StetCSS/commit/2a01aba79688b3415cb172cd017dded5dee273cc))
* **lexer:** tokenize attribute selectors, an+b arguments and a query's | ([2bd2f56](https://github.com/0Miles/StetCSS/commit/2bd2f56a33015fa6c16c004cc66fca45dd307f97)), closes [#201](https://github.com/0Miles/StetCSS/issues/201)
* **stylesheet:** keep an escaped comma inside one selector when scoping Vue generated CSS ([73f6fde](https://github.com/0Miles/StetCSS/commit/73f6fde3f83407edb7ed276f8c1fff28876a7f41)), closes [#189](https://github.com/0Miles/StetCSS/issues/189)

## 0.1.0 (2026-11-17)


### ⚠ BREAKING CHANGES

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

* **compiler:** reject every [@master](https://github.com/master) at-rule; entries need [@import](https://github.com/import) '@stet-css/core' ([f5a72e8](https://github.com/0Miles/StetCSS/commit/f5a72e8a7544f4c64654ddaa4478871b3a6038c1)), closes [#64](https://github.com/0Miles/StetCSS/issues/64)
* **lexer:** export the CSS length units ([76a565a](https://github.com/0Miles/StetCSS/commit/76a565af7e5c0bf3c2753baa463d84bb61a0fe60)), closes [#42](https://github.com/0Miles/StetCSS/issues/42)


### Bug Fixes

* **language:** stop highlighting the removed [@preserve](https://github.com/preserve) directive ([0fc407a](https://github.com/0Miles/StetCSS/commit/0fc407a4d563a9368aa77159b94c279eae97521e)), closes [#45](https://github.com/0Miles/StetCSS/issues/45)


### Code Refactoring

* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
