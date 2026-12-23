//! JavaScript string and regex semantics the extraction rules were written against, over UTF-8 byte indices.
//!
//! JavaScript indexes UTF-16 code units; every delimiter the rules search for is ASCII or a whole
//! character, so byte indices slice at the same places.

/// JavaScript `\s`.
pub fn is_js_whitespace(ch: char) -> bool {
    matches!(
        ch,
        '\t' | '\n' | '\u{b}' | '\u{c}' | '\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'
            ..='\u{200a}'
                | '\u{2028}'
                | '\u{2029}'
                | '\u{202f}'
                | '\u{205f}'
                | '\u{3000}'
                | '\u{feff}'
    )
}

/// What JavaScript's `.` does not match.
pub fn is_line_terminator(ch: char) -> bool {
    matches!(ch, '\n' | '\r' | '\u{2028}' | '\u{2029}')
}

/// The class-list separators: tab, line feed, form feed, carriage return, space.
pub fn is_ascii_whitespace(byte: u8) -> bool {
    matches!(byte, b'\t' | b'\n' | b'\x0c' | b'\r' | b' ')
}

/// JavaScript `\w`.
pub fn is_word(byte: u8) -> bool {
    byte.is_ascii_alphanumeric() || byte == b'_'
}

/// The character starting at byte `index`, or `None` at the end or inside a character.
pub fn char_at(content: &str, index: usize) -> Option<char> {
    if !content.is_char_boundary(index) {
        return None;
    }
    content[index..].chars().next()
}

/// Byte length of the JavaScript `\s` character at `index`, or 0.
pub fn whitespace_len(content: &str, index: usize) -> usize {
    match char_at(content, index) {
        Some(ch) if is_js_whitespace(ch) => ch.len_utf8(),
        _ => 0,
    }
}

/// Byte length of the line terminator at `index`, or 0.
pub fn line_terminator_len(content: &str, index: usize) -> usize {
    match char_at(content, index) {
        Some(ch) if is_line_terminator(ch) => ch.len_utf8(),
        _ => 0,
    }
}

/// Whether `content` holds a line terminator.
pub fn has_line_terminator(content: &str) -> bool {
    content.chars().any(is_line_terminator)
}

/// Length in UTF-16 code units, the length JavaScript counts.
pub fn utf16_len(content: &str) -> usize {
    content.chars().map(char::len_utf16).sum()
}

/// `content.replace(pattern, replacement)` with a string pattern: the first occurrence, with the
/// replacement's `$$`, `$&`, `` $` `` and `$'` expanded as `GetSubstitution` does.
pub fn replace_first(content: &str, pattern: &str, replacement: &str) -> String {
    let Some(position) = content.find(pattern) else {
        return content.to_string();
    };
    let mut out = String::with_capacity(content.len() + replacement.len());
    out.push_str(&content[..position]);
    let tail = &content[position + pattern.len()..];
    let mut rest = replacement;
    while let Some(dollar) = rest.find('$') {
        out.push_str(&rest[..dollar]);
        let after = &rest[dollar + 1..];
        match after.as_bytes().first() {
            Some(b'$') => out.push('$'),
            Some(b'&') => out.push_str(pattern),
            Some(b'`') => out.push_str(&content[..position]),
            Some(b'\'') => out.push_str(tail),
            _ => {
                out.push('$');
                rest = after;
                continue;
            }
        }
        rest = &after[1..];
    }
    out.push_str(rest);
    out.push_str(tail);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn replace_first_expands_dollar_patterns() {
        assert_eq!(replace_first("a X b X", "X", "[$&]"), "a [X] b X");
        assert_eq!(replace_first("a X b", "X", "$$"), "a $ b");
        assert_eq!(replace_first("a X b", "X", "$`"), "a a  b");
        assert_eq!(replace_first("a X b", "X", "$'"), "a  b b");
        assert_eq!(replace_first("a X b", "X", "$1${x}$"), "a $1${x}$ b");
        assert_eq!(replace_first("a b", "X", "$&"), "a b");
    }

    #[test]
    fn whitespace_follows_javascript() {
        assert!(is_js_whitespace('\u{feff}'));
        assert!(!is_js_whitespace('\u{85}'));
        assert_eq!(utf16_len("a😀"), 3);
    }
}
