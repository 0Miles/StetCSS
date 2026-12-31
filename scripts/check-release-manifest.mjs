// Fails when the release-please config or manifest drifts from the packages
// that get published, so a new, renamed, or removed package cannot silently
// fall out of (or linger in) the release. The published set is defined in
// published-packages.mjs.
//
// The repo is released as one package at its root: one version, one tag
// `v<version>`, one GitHub release and one CHANGELOG.md. release-please writes
// that version into every published package.json, listed as `extra-files`.
// Releasing each package on its own made a package without a previous tag
// pull months of old commits into the notes, and one HTML-like tag in them cut
// the other packages out of the release (#279), so a second entry in
// `packages` is an error here.

import { publishedPackages, readJson } from './published-packages.mjs'

const published = publishedPackages()
const config = readJson('release-please-config.json')
const manifest = readJson('.release-please-manifest.json')
const errors = []

for (const [label, paths] of [
    ['release-please-config.json "packages"', Object.keys(config.packages ?? {})],
    ['.release-please-manifest.json', Object.keys(manifest)],
]) {
    if (paths.length !== 1 || paths[0] !== '.') {
        errors.push(`${label} must list only the repo root ".", found ${paths.join(', ') || 'nothing'}`)
    }
}

// publish-packages.mjs reads the version from a `v<version>` tag.
if (config['include-component-in-tag'] !== false) {
    errors.push('release-please-config.json needs "include-component-in-tag": false, so the tag is v<version>')
}

const versioned = config.packages?.['.']?.['extra-files'] ?? []
const expected = [...published.keys()].map((dir) => `${dir}/package.json`)
const missing = expected.filter((file) => !versioned.includes(file))
const extra = versioned.filter((file) => !expected.includes(file))
if (missing.length) errors.push(`release-please-config.json "extra-files" is missing published packages: ${missing.join(', ')}`)
if (extra.length) errors.push(`release-please-config.json "extra-files" lists files that are not a published package's package.json: ${extra.map((file) => JSON.stringify(file)).join(', ')}`)

const version = manifest['.']
for (const [dir, pkg] of published) {
    if (pkg.version !== version) errors.push(`${dir}: package.json version ${pkg.version} differs from manifest version ${version}`)
}

if (errors.length) {
    for (const error of errors) console.error(`error: ${error}`)
    process.exit(1)
}
console.log(`release manifest covers ${published.size} published packages at version ${version}`)
