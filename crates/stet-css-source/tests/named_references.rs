//! `src/named_references.rs` copies two tables from `packages/lexer/src/html-named-references.ts`;
//! this fails when they drift.

use std::path::PathBuf;
use stet_css_source::named_references::{HTML_LEGACY_REFERENCE_NAMES, HTML_NAMED_REFERENCES};

/// The value of `export const <name> =`: its `'…'` pieces joined by `+`.
fn exported_string(source: &str, name: &str) -> String {
    let start = source
        .find(&format!("export const {name} ="))
        .unwrap_or_else(|| panic!("no {name}"));
    let mut value = String::new();
    for line in source[start..].lines().skip(1) {
        let line = line.trim();
        let piece = line.trim_end_matches(" +");
        value.push_str(
            piece
                .strip_prefix('\'')
                .unwrap()
                .strip_suffix('\'')
                .unwrap(),
        );
        if !line.ends_with('+') {
            break;
        }
    }
    value
}

#[test]
fn named_references_match_the_lexer() {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../../packages/lexer/src/html-named-references.ts");
    let source = std::fs::read_to_string(path).unwrap();
    assert_eq!(
        HTML_NAMED_REFERENCES,
        exported_string(&source, "HTML_NAMED_REFERENCES")
    );
    assert_eq!(
        HTML_LEGACY_REFERENCE_NAMES,
        exported_string(&source, "HTML_LEGACY_REFERENCE_NAMES")
    );
}
