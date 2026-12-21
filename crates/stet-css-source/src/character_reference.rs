//! A port of `decodeStetCSSHTMLAttributeValue` from `packages/lexer/src/character-reference.ts`:
//! the HTML tokenizer's character reference state, returning to an attribute value. Only the
//! decoded value is kept; the TS function also records where each unit is spelled.

use crate::named_references::{HTML_LEGACY_REFERENCE_NAMES, HTML_NAMED_REFERENCES};
use std::collections::{HashMap, HashSet};
use std::sync::OnceLock;

/// The longest name in `HTML_NAMED_REFERENCES` (`CounterClockwiseContourIntegral`).
const MAX_NAME_LENGTH: usize = 31;
const MAX_CODE_POINT: u32 = 0x10FFFF;
const REPLACEMENT_CHARACTER: char = '\u{FFFD}';

fn named_references() -> &'static HashMap<&'static str, String> {
    static NAMED: OnceLock<HashMap<&'static str, String>> = OnceLock::new();
    NAMED.get_or_init(|| {
        HTML_NAMED_REFERENCES
            .split(',')
            .map(|entry| {
                let (name, code_points) = entry.split_once(':').unwrap();
                let value = code_points
                    .split('.')
                    .map(|hex| char::from_u32(u32::from_str_radix(hex, 16).unwrap()).unwrap())
                    .collect();
                (name, value)
            })
            .collect()
    })
}

fn legacy_names() -> &'static HashSet<&'static str> {
    static LEGACY: OnceLock<HashSet<&'static str>> = OnceLock::new();
    LEGACY.get_or_init(|| HTML_LEGACY_REFERENCE_NAMES.split(' ').collect())
}

/// The HTML tokenizer reads these numeric references as windows-1252 (the C1 controls it maps).
fn windows_1252(value: u32) -> Option<u32> {
    Some(match value {
        0x80 => 0x20AC,
        0x82 => 0x201A,
        0x83 => 0x0192,
        0x84 => 0x201E,
        0x85 => 0x2026,
        0x86 => 0x2020,
        0x87 => 0x2021,
        0x88 => 0x02C6,
        0x89 => 0x2030,
        0x8A => 0x0160,
        0x8B => 0x2039,
        0x8C => 0x0152,
        0x8E => 0x017D,
        0x91 => 0x2018,
        0x92 => 0x2019,
        0x93 => 0x201C,
        0x94 => 0x201D,
        0x95 => 0x2022,
        0x96 => 0x2013,
        0x97 => 0x2014,
        0x98 => 0x02DC,
        0x99 => 0x2122,
        0x9A => 0x0161,
        0x9B => 0x203A,
        0x9C => 0x0153,
        0x9E => 0x017E,
        0x9F => 0x0178,
        _ => return None,
    })
}

/// Reads the digits at `start`, saturating above the largest code point; `end` is `start` when
/// there are none.
fn read_code_point(bytes: &[u8], start: usize, hex: bool) -> (u32, usize) {
    let radix = if hex { 16 } else { 10 };
    let mut value: u32 = 0;
    let mut end = start;
    while let Some(digit) = bytes
        .get(end)
        .and_then(|&byte| (byte as char).to_digit(radix))
    {
        value = (value * radix + digit).min(MAX_CODE_POINT + 1);
        end += 1;
    }
    (value, end)
}

fn read_name_end(bytes: &[u8], start: usize) -> usize {
    let mut end = start;
    while bytes.get(end).is_some_and(u8::is_ascii_alphanumeric) {
        end += 1;
    }
    end
}

/// The reference starting at the `&` at `ampersand`: its value and where it ends.
fn read_reference(source: &str, ampersand: usize) -> Option<(String, usize)> {
    let bytes = source.as_bytes();
    let start = ampersand + 1;
    if bytes.get(start) == Some(&b'#') {
        let hex = matches!(bytes.get(start + 1), Some(b'x' | b'X'));
        let digits_start = start + if hex { 2 } else { 1 };
        let (value, end) = read_code_point(bytes, digits_start, hex);
        if end == digits_start {
            return None;
        }
        let char = if value == 0 || value > MAX_CODE_POINT || (0xD800..=0xDFFF).contains(&value) {
            REPLACEMENT_CHARACTER
        } else {
            char::from_u32(windows_1252(value).unwrap_or(value)).unwrap()
        };
        let end = if bytes.get(end) == Some(&b';') {
            end + 1
        } else {
            end
        };
        return Some((char.to_string(), end));
    }

    let name_end = read_name_end(bytes, start);
    if name_end == start {
        return None;
    }
    if bytes.get(name_end) == Some(&b';')
        && let Some(value) = named_references().get(&source[start..name_end])
    {
        return Some((value.clone(), name_end + 1));
    }
    // Without its `;`, only a legacy name matches, and the longest one that prefixes the name wins.
    for end in (start + 1..=name_end.min(start + MAX_NAME_LENGTH)).rev() {
        let name = &source[start..end];
        if !legacy_names().contains(name) {
            continue;
        }
        // In an attribute value, a reference without its `;` followed by `=` or an alphanumeric
        // stays as written.
        if bytes
            .get(end)
            .is_some_and(|&byte| byte == b'=' || byte.is_ascii_alphanumeric())
        {
            return None;
        }
        return Some((named_references()[name].clone(), end));
    }
    None
}

/// Decodes an HTML attribute value (the text between its quotes, or an unquoted value, as
/// written in the source) the way the HTML tokenizer does: numeric references with or without
/// their `;`, named ones that omit the `;` only when HTML allows that, and such a reference kept
/// as written before `=` or an alphanumeric (`x&copy=1`); an `&` that starts no reference stays
/// as written.
pub fn decode_html_attribute_value(source: &str) -> String {
    let mut value = String::with_capacity(source.len());
    let mut copied = 0;
    let mut index = 0;
    while let Some(offset) = source[index..].find('&') {
        let ampersand = index + offset;
        match read_reference(source, ampersand) {
            Some((decoded, end)) => {
                value.push_str(&source[copied..ampersand]);
                value.push_str(&decoded);
                copied = end;
                index = end;
            }
            None => index = ampersand + 1,
        }
    }
    value.push_str(&source[copied..]);
    value
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_named_reference_parses() {
        assert_eq!(named_references().len(), 2125);
        assert_eq!(named_references()["NotEqualTilde"], "\u{2242}\u{338}");
        for name in legacy_names() {
            assert!(named_references().contains_key(name), "{name}");
        }
    }
}
