//! JavaScript behaviour the TS extractor had and the port must keep, beyond the other tests and
//! the corpus. Expected values are the output of the TS extractor #337 removed.

use stet_css_source::extract_class_candidates;

/// Fewer than eight strings are restored with `content.replace(sentinel, string)`, which expands
/// `$&`, `$'`, `` $` `` and `$$` in the string; eight or more are restored by a replacer function,
/// which does not. A change here is a CSS output change on both sides.
#[test]
fn restoring_strings_expands_dollar_patterns_only_below_eight_strings() {
    assert_eq!(
        extract_class_candidates("a 'b$&c' d"),
        ["a", "bCOMPLETE-STRING--0--c", "d"]
    );
    assert_eq!(extract_class_candidates("'p:$$1'"), ["p:$1"]);
    assert_eq!(
        extract_class_candidates("'a' 'b' 'c' 'd' 'e' 'f' 'g' 'h$&i'"),
        ["a", "b", "c", "d", "e", "f", "g", "h$&i"]
    );
}

/// A quote after a backslash opens no string (`(?<!\\)` in `COMPLETE_STRING`).
#[test]
fn a_quote_after_a_backslash_opens_no_string() {
    assert_eq!(extract_class_candidates("\\'a b' c'"), ["a", "b", "c"]);
    assert_eq!(
        extract_class_candidates("x\\'fg:red' 'bg:blue'"),
        ["x", "fg:red", "bg:blue"]
    );
}

/// A fragment after a placeholder ends at the next `${`, so that placeholder is read as one: its
/// strings are candidates and its code is not.
#[test]
fn a_fragment_ends_at_the_next_placeholder() {
    assert_eq!(extract_class_candidates("`${a}x${'fg:red'}`"), ["fg:red"]);
    assert_eq!(
        extract_class_candidates("`m:1 ${a}x${on ? 'fg:red' : ''} p:2`"),
        ["m:1", "fg:red", "p:2"]
    );
    assert_eq!(
        extract_class_candidates("`m:1 ${a}x${on ? block : hidden} p:2`"),
        ["m:1", "p:2"]
    );
}
