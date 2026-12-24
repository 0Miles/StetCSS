# Changelog

## [0.6.0](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.5.1...eslint-config-v0.6.0) (2026-12-24)


### ⚠ BREAKING CHANGES

* **engine:** x is no longer a spacing unit and @settings base-unit is removed. Write spacing as a length: p:4x -> p:1rem (each x was 0.25rem by default; with base-unit: 4px, p:4x -> p:16px). Delete @settings base-unit. Leftover spacing x classes silently generate no CSS, and the default lint config does not report them (only disallowUnknownClass does, as an unknown class), so search the markup for spacing values matching \d+x (for example p:4x, m:-1x, gap:2.5x) and rewrite each one. settings.baseUnit in a manifest is ignored. Callers of normalizeStetCSSNumericValue(css, value) call normalizeStetCSSNumericValue(value).

### Features

* **engine:** keep x as the native resolution unit and remove base-unit ([afb96e5](https://github.com/0Miles/StetCSS/commit/afb96e545904cd7879422a727fc286430ee37e58)), refs [#162](https://github.com/0Miles/StetCSS/issues/162)


### Bug Fixes

* **lint:** accept a shorthand the generated CSS lets a later side override ([#297](https://github.com/0Miles/StetCSS/issues/297)) ([ff77a00](https://github.com/0Miles/StetCSS/commit/ff77a00851f152be29da2cff70c8e8be43ec728a))

## [0.5.1](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.5.0...eslint-config-v0.5.1) (2026-12-21)


### Miscellaneous Chores

* **eslint-config:** Synchronize stet-css versions

## [0.5.0](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.4.0...eslint-config-v0.5.0) (2026-12-14)


### Bug Fixes

* **lint:** accept a shorthand the generated CSS lets a later side override ([#297](https://github.com/0Miles/StetCSS/issues/297)) ([ff77a00](https://github.com/0Miles/StetCSS/commit/ff77a00851f152be29da2cff70c8e8be43ec728a))

## [0.4.0](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.3.0...eslint-config-v0.4.0) (2026-11-30)


### Miscellaneous Chores

* **eslint-config:** Synchronize stet-css versions

## [0.3.0](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.2.0...eslint-config-v0.3.0) (2026-11-26)


### Miscellaneous Chores

* **eslint-config:** Synchronize stet-css versions

## [0.2.0](https://github.com/0Miles/StetCSS/compare/eslint-config-v0.1.0...eslint-config-v0.2.0) (2026-11-26)


### Miscellaneous Chores

* **eslint-config:** Synchronize stet-css versions

## 0.1.0 (2026-11-17)


### Miscellaneous Chores

* **eslint-config:** Synchronize stet-css versions
