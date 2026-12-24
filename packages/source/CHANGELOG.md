# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/source-v0.5.1...source-v0.6.0) (2026-12-24)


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

## [0.5.1](https://github.com/0Miles/StetCSS/compare/source-v0.5.0...source-v0.5.1) (2026-12-21)


### Bug Fixes

* **source:** keep groups with empty declarations, as from a trailing semicolon ([2cd0438](https://github.com/0Miles/StetCSS/commit/2cd0438f16907542103cc3676abe9767fb9d1789)), refs [#340](https://github.com/0Miles/StetCSS/issues/340)


### Performance Improvements

* **source:** add class string candidates straight to the file's class set ([f603ba9](https://github.com/0Miles/StetCSS/commit/f603ba9218a0c06ad6ad50f9a1a87eab0542b567)), refs [#329](https://github.com/0Miles/StetCSS/issues/329)

## [0.5.0](https://github.com/0Miles/StetCSS/compare/source-v0.4.0...source-v0.5.0) (2026-12-14)


### Bug Fixes

* **lexer,source,language:** keep the strings an operation in a class binding passes on ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([798f40c](https://github.com/0Miles/StetCSS/commit/798f40caac1f62c097e6152941b8102264e679f5))
* **lexer,source:** extract only the strings a class binding adds ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([ee7492a](https://github.com/0Miles/StetCSS/commit/ee7492af4391c7b3e16a757881b58f201aaac089))
* **lexer:** read a parenthesised or cast object lookup by its values ([#294](https://github.com/0Miles/StetCSS/issues/294)) ([541bf3b](https://github.com/0Miles/StetCSS/commit/541bf3b911a04d1d418391f3a5475e165a74ce86))


### Performance Improvements

* **source:** cache candidates per block and skip pre-exclude for plain text ([0649b04](https://github.com/0Miles/StetCSS/commit/0649b04a635cde42f0f611c9e5e2b30f273de40b)), closes [#319](https://github.com/0Miles/StetCSS/issues/319)

## [0.4.0](https://github.com/0Miles/StetCSS/compare/source-v0.3.0...source-v0.4.0) (2026-11-30)


### Miscellaneous Chores

* **source:** Synchronize stet-css versions

## [0.3.0](https://github.com/0Miles/StetCSS/compare/source-v0.2.0...source-v0.3.0) (2026-11-26)


### Bug Fixes

* **language:** read class attributes by the classes the build extracts ([#240](https://github.com/0Miles/StetCSS/issues/240)) ([fc57533](https://github.com/0Miles/StetCSS/commit/fc575336fb952e3062b440dc271e09225ee70651))

## [0.2.0](https://github.com/0Miles/StetCSS/compare/source-v0.1.0...source-v0.2.0) (2026-11-26)


### Bug Fixes

* **source:** accept a top-level return in Astro frontmatter ([1b66de9](https://github.com/0Miles/StetCSS/commit/1b66de9db6877856d327bd53186ece93237cad87)), closes [#191](https://github.com/0Miles/StetCSS/issues/191)
* **source:** extract class attributes by the classes the host renders ([87b9a41](https://github.com/0Miles/StetCSS/commit/87b9a41e2aa6a027867b3e72745b5334f353cb4d)), closes [#194](https://github.com/0Miles/StetCSS/issues/194)
* **source:** extract Svelte classes from else, each-else and await branches ([d3efa92](https://github.com/0Miles/StetCSS/commit/d3efa92a6e7c0b67cc4bdc3dbb4838adc1794e30)), closes [#182](https://github.com/0Miles/StetCSS/issues/182)
* **source:** generate CSS for static classes in template literals with placeholders in JS/TS files, Svelte markup and HTML, Svelte, Astro and Vue scripts ([#243](https://github.com/0Miles/StetCSS/issues/243)) ([5e440a4](https://github.com/0Miles/StetCSS/commit/5e440a4f3149acb2fd91ab8042463146bddea555))
* **source:** keep reading template placeholders after an unclosed `${` ([14f94a9](https://github.com/0Miles/StetCSS/commit/14f94a989ed29e93aa6901e6eec4e3d4744cdc85)), closes [#195](https://github.com/0Miles/StetCSS/issues/195)
* **source:** parse a whole Svelte component as TypeScript when any script is ([ac9ba1d](https://github.com/0Miles/StetCSS/commit/ac9ba1d356796e9d7a69694cedaf720a53076ea4)), closes [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** parse Astro scripts as TypeScript ([e9204f8](https://github.com/0Miles/StetCSS/commit/e9204f810c48b5af3dd27b6fc5f8c9290699bdab)), closes [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** parse JSX in .js, .mjs and .cjs files ([bdf5ccb](https://github.com/0Miles/StetCSS/commit/bdf5ccba5ebd8f457a8daaa837752ebb36c040fa)), closes [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** parse Svelte scripts in the language their lang attribute names ([e5939d9](https://github.com/0Miles/StetCSS/commit/e5939d9910e521810b3c0a24e7253055684a4c2e)), closes [#190](https://github.com/0Miles/StetCSS/issues/190)
* **source:** read Astro and Vue class attributes by their decoded value only ([9fa6789](https://github.com/0Miles/StetCSS/commit/9fa678991b8b8c9adcdcb1a4763f20acb33946d6)), closes [#194](https://github.com/0Miles/StetCSS/issues/194)
* **source:** skip regular expressions and follow Astro's fence rules in frontmatter ([45ee6ed](https://github.com/0Miles/StetCSS/commit/45ee6ed80976fc91c331baccad5ccbd9b6866f0a)), closes [#191](https://github.com/0Miles/StetCSS/issues/191)
* **source:** split Astro frontmatter at the fences the Astro compiler reads ([86c5498](https://github.com/0Miles/StetCSS/commit/86c54985c1315c3d42503342586988a93bcd6bff)), closes [#191](https://github.com/0Miles/StetCSS/issues/191)
* **source:** stop extracting template literal placeholders as classes ([c6cacb2](https://github.com/0Miles/StetCSS/commit/c6cacb2c456790c0d458c21f668af3536347477d)), closes [#195](https://github.com/0Miles/StetCSS/issues/195)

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
* **stylesheet:** make the class set the only source of generated classes

### Bug Fixes

* **source:** bound the oxc parse thread's memory, stack and waits ([bc143cb](https://github.com/0Miles/StetCSS/commit/bc143cb5c44b0e8f08dd36dc136d026ef63008d5)), closes [#76](https://github.com/0Miles/StetCSS/issues/76)
* **source:** make every backtracking extraction pattern single-pass ([fd1b2e3](https://github.com/0Miles/StetCSS/commit/fd1b2e3eb29a00596fd98cfc8d9cb355a86ffb13)), closes [#77](https://github.com/0Miles/StetCSS/issues/77)
* **source:** parse JS/TS on a stack sized to the source ([eadd3db](https://github.com/0Miles/StetCSS/commit/eadd3db9c8e828f3f49ac5eae1b4630b18197f44)), closes [#76](https://github.com/0Miles/StetCSS/issues/76)
* **source:** run the nesting prescan inside the oxc stack module ([26790af](https://github.com/0Miles/StetCSS/commit/26790af152f95ee461f1036047c82974230cf0c1)), closes [#76](https://github.com/0Miles/StetCSS/issues/76)
* **source:** scan long tokens once in text extraction ([2e68924](https://github.com/0Miles/StetCSS/commit/2e68924eceaf6ae4816c4ca0151ab68d8026fe6a)), closes [#77](https://github.com/0Miles/StetCSS/issues/77)


### Performance Improvements

* **source:** find each decorator @ once and share the scan removal loop ([318bb40](https://github.com/0Miles/StetCSS/commit/318bb40dd397a6bd5859e8877d20d8187adb27af))


### Code Refactoring

* **lexer:** rename MasterCSS class-list, tokenizer and entry helpers to StetCSS ([ae0a26a](https://github.com/0Miles/StetCSS/commit/ae0a26a729c9130b0ba1f6eb990d66c396e4dea0))
* **stylesheet:** make the class set the only source of generated classes ([4c98cc3](https://github.com/0Miles/StetCSS/commit/4c98cc3e44c98fa16d68f87a02c9a661e6deecd2)), closes [#65](https://github.com/0Miles/StetCSS/issues/65)
