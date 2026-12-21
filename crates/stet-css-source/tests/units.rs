//! `VALUE_UNITS` must match `STET_CSS_VALUE_UNITS` in `packages/lexer/src/units.ts`: the units
//! decide which `WxH` tokens text extraction keeps.

use std::path::PathBuf;
use stet_css_source::units::{LENGTH_UNITS, VALUE_UNITS};

/// The quoted strings inside `export const <name> = [ … ]`.
fn quoted_list(source: &str, name: &str) -> Vec<String> {
    let start = source
        .find(&format!("export const {name} = ["))
        .unwrap_or_else(|| panic!("{name} not found"));
    let body = &source[start..start + source[start..].find(']').unwrap()];
    body.split('\'')
        .skip(1)
        .step_by(2)
        .map(str::to_string)
        .collect()
}

#[test]
fn units_match_the_lexer() {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../packages/lexer/src/units.ts");
    let source = std::fs::read_to_string(path).unwrap();
    let length = quoted_list(&source, "STET_CSS_LENGTH_UNITS");
    assert_eq!(LENGTH_UNITS, length.as_slice());
    // `STET_CSS_VALUE_UNITS` spreads the length units after `%`.
    let rest = quoted_list(&source, "STET_CSS_VALUE_UNITS");
    let value: Vec<String> = rest[..1]
        .iter()
        .cloned()
        .chain(length)
        .chain(rest[1..].iter().cloned())
        .collect();
    assert_eq!(VALUE_UNITS, value.as_slice());
    assert!(
        source.contains("...STET_CSS_LENGTH_UNITS,"),
        "the value units no longer spread the length units after %"
    );
}
