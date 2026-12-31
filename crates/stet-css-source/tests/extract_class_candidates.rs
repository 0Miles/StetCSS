//! The cases of `packages/source/tests/extract-class-candidates.test.ts`.

use stet_css_source::scans::{
    get_group_body, has_brace_group, has_parenthesized_arrow, remove_decorators,
    remove_import_calls, remove_imports_from, remove_require_calls, trim_trailing,
};
use stet_css_source::{Extractor, extract_class_candidates};

#[test]
fn extracts_class_candidates_from_mixed_source_strings() {
    let source = "
    import styles from './style.css'
    const cls = \"fg:red hover:bg:blue\"
    const nested = { class: 'content:\"a;b\" bg:url(\"/logo.png\")' }
  ";
    assert_eq!(
        extract_class_candidates(source),
        [
            "const",
            "cls",
            "fg:red",
            "hover:bg:blue",
            "nested",
            "class",
            "content:\"a;b\"",
            "a;b",
            "bg:url(\"/logo.png\")"
        ]
    );
}

/// Guards (#359): the `=` of an attribute selector read as the one of a leading `name=`, so
/// `block[data-x=a]` was cut to `a]` and dropped, and its rule was missing from the build.
/// The `=` of an attribute whose name is itself bracketed, or of a bracket that never closes, still
/// ends a `name=`.
///
/// Reverse check: `trim_leading` taking the last `=` whatever brackets it sits in, or stopping at
/// the first `[`, reddens this test and the corpus that holds the same classes.
#[test]
fn keeps_the_equals_sign_of_an_attribute_selector() {
    let cases: [(&str, &[&str]); 9] = [
        ("block[data-x=a]", &["block[data-x=a]"]),
        (
            "flex[aria-expanded=true]:hover@sm",
            &["flex[aria-expanded=true]:hover@sm"],
        ),
        ("block[data-x=a][data-y=b]", &["block[data-x=a][data-y=b]"]),
        (
            "block[aria-expanded='true']",
            &["block[aria-expanded='true']", "true"],
        ),
        ("class=block[data-x=a]", &["block[data-x=a]"]),
        ("[class]=block", &["block"]),
        ("[class]=block[data-x=a]", &["block[data-x=a]"]),
        ("items[class=block", &["block"]),
        ("a=b=block", &["block"]),
    ];
    for (content, candidates) in cases {
        assert_eq!(extract_class_candidates(content), candidates, "{content}");
    }
}

/// Text with no quote, comment, style element, import, require, decorator or placeholder skips the
/// pre-exclude passes (#319). Each case holds exactly one of those, so the pass it needs still runs.
#[test]
fn runs_the_pre_exclude_pass_for_text_with_each_trigger() {
    let cases: [(&str, &str, &[&str]); 12] = [
        ("a block comment", "a /* b */ c", &["a", "c"]),
        ("a line comment", "a // b\nc", &["a", "c"]),
        ("an HTML comment", "a <!-- b --> c", &["a", "c"]),
        ("a style element", "a <style> b </style> c", &["a", "c"]),
        // Restoring protected strings puts the first string where sentinel-like text stood.
        ("a quote", "a COMPLETE-STRING--0-- b 'x'", &["a", "x", "b"]),
        (
            "a double quote",
            "a COMPLETE-STRING--0-- b \"x\"",
            &["a", "x", "b"],
        ),
        (
            "a backtick",
            "a COMPLETE-STRING--0-- b `x`",
            &["a", "x", "b"],
        ),
        ("a placeholder", "a ${b} grid-${c} d", &["a", "d"]),
        ("an import call", "a import(b) c", &["a", "c"]),
        ("a require call", "a require(b) c", &["a", "c"]),
        ("a decorator", "a @b\nclass c", &["a", "c"]),
        ("a slash alone, which needs no pass", "a/b c", &["a/b", "c"]),
    ];
    for (name, content, candidates) in cases {
        assert_eq!(extract_class_candidates(content), candidates, "{name}");
    }
}

/// One `Extractor` reads many files: what it keeps from one must never reach the next one's
/// candidates, and clearing it when it is full must not change them either.
#[test]
fn an_extractor_gives_each_file_only_its_own_candidates() {
    let mut extractor = Extractor::new();
    let mut read = |texts: &[&str]| {
        extractor.start();
        for text in texts {
            extractor.add(text);
        }
        extractor
            .candidates()
            .map(str::to_string)
            .collect::<Vec<_>>()
    };
    assert_eq!(
        read(&["m:1 p:2 m:1", "p:2 fg:red"]),
        ["m:1", "p:2", "fg:red"]
    );
    assert_eq!(read(&["fg:red m:1"]), ["fg:red", "m:1"]);
    assert!(read(&[]).is_empty());

    let many: Vec<String> = (0..Extractor::BLOCK_LIMIT)
        .map(|index| format!("w:{index}"))
        .collect();
    assert_eq!(read(&[&many.join(" "), "m:1"]).len(), many.len() + 1);
    assert_eq!(read(&["m:1 w:7 m:1"]), ["m:1", "w:7"]);
}

#[test]
fn keeps_grouped_class_candidates_before_downstream_validation() {
    assert_eq!(
        extract_class_candidates("<div class=\"{fg:red;bg:blue}\" data-id=\"${id}\"></div>"),
        ["{fg:red;bg:blue}"]
    );
}

/// The engine skips empty declarations in a group, so `{pl:8px;}` generates what `{pl:8px}` does.
/// An empty one used to count as a declaration to exclude (#340). A group with an excluded
/// declaration stays dropped either way.
#[test]
fn keeps_groups_with_empty_declarations_as_from_a_trailing_semicolon() {
    let kept = [
        "{pl:8px;pr:12px;}_.a",
        "{pl:8px;}_.a",
        "{pl:8px;pr:12px;}:hover",
        "{pl:8px;pr:12px;}>div",
        "{pl:8px;pr:12px;}@sm",
        "{;pl:8px;;pr:12px}",
        "{pl:8px;pr:12px}_.a",
    ];
    let dropped = ["{pl:8px;$token:1rem}", "{pl:8px;$token:1rem;}", "{;}"];
    let classes = kept
        .iter()
        .chain(dropped.iter())
        .copied()
        .collect::<Vec<_>>()
        .join(" ");
    assert_eq!(
        extract_class_candidates(&format!("<div class=\"{classes}\"></div>")),
        kept
    );
}

#[test]
fn keeps_native_custom_property_declarations_without_legacy_dollar_assignments() {
    assert_eq!(
        extract_class_candidates("<div class=\"--token:1rem $token:1rem\"></div>"),
        ["--token:1rem"]
    );
}

#[test]
fn drops_trailing_punctuation_and_rejects_parenthesized_arrows() {
    assert_eq!(
        extract_class_candidates("<div class=\"fg:red.:#= a(b:c)=>d bg:blue\"></div>"),
        ["fg:red", "bg:blue"]
    );
}

/// One token per keep and reject rule of `needExclude`, each followed by ` ok`. Expected values
/// are the output of the TS extractor #337 removed: `http://x` loses `//x ok` as a line comment first, and a `{…}`
/// group is judged by its body.
#[test]
fn keeps_and_rejects_one_token_per_rule() {
    let cases: [(&str, &[&str]); 22] = [
        ("fg:red;", &["ok"]),
        ("a<b>c", &["ok"]),
        ("a</b>c", &["ok"]),
        ("a${b", &["ok"]),
        ("a{{b", &["ok"]),
        ("@media", &["ok"]),
        ("@ts-ignore", &["ok"]),
        ("@a/b", &["ok"]),
        ("~/a.b", &["ok"]),
        ("$(a)", &["ok"]),
        ("http://x", &["http"]),
        ("a:[b]", &["ok"]),
        ("a**b", &["ok"]),
        ("function(a)", &["ok"]),
        ("a({b})", &["a({b})", "ok"]),
        ("(a)=>b", &["ok"]),
        ("COMPLETE-STRING--0--", &["ok"]),
        ("(a):b", &["(a):b", "ok"]),
        ("10x20", &["10x20", "ok"]),
        ("{a;b}", &["{a;b}", "ok"]),
        ("{a;;b}", &["{a;;b}", "ok"]),
        ("a(b", &["ok"]),
    ];
    for (token, candidates) in cases {
        assert_eq!(
            extract_class_candidates(&format!("{token} ok")),
            candidates,
            "{token}"
        );
    }
}

/// The scans give exactly what the regexes they replaced gave, including the edges: `.` stops at
/// line terminators (`\r` too), `\S` stops at whitespace, and greedy `.*` takes the last match.
mod scans {
    use super::*;

    #[test]
    fn has_parenthesized_arrow_needs_a_paren_before_the_arrow_on_its_line() {
        let results: Vec<bool> = ["(a)=>b", "(a\n)=>b", "(a\r\n)=>b", ")=>(a"]
            .into_iter()
            .map(has_parenthesized_arrow)
            .collect();
        assert_eq!(results, [true, false, false, false]);
    }

    #[test]
    fn has_brace_group_needs_no_whitespace_between_the_braces() {
        let results: Vec<bool> = ["{a}", "{a b}", "{a\n}", "x}{"]
            .into_iter()
            .map(has_brace_group)
            .collect();
        assert_eq!(results, [true, false, false, false]);
    }

    #[test]
    fn get_group_body_takes_the_first_line_with_both_braces() {
        let results: Vec<Option<&str>> = ["a{b;c}d}", "{a\nb}", "{a\n{b}c}"]
            .into_iter()
            .map(get_group_body)
            .collect();
        assert_eq!(results, [Some("b;c}d"), None, Some("b}c")]);
    }

    #[test]
    fn trim_trailing_strips_the_whole_run() {
        let results: Vec<&str> = ["fg:red.:#=", "a((", "a.b", "([{\\:#=."]
            .into_iter()
            .map(trim_trailing)
            .collect();
        assert_eq!(results, ["fg:red", "a", "a.b", ""]);
    }

    #[test]
    fn remove_decorators_needs_at_lines_ending_in_a_newline_then_a_keyword() {
        let results: Vec<String> = [
            "@a\n@b\nexport x",
            "@a\r\nexport x",
            "x @a\nclass y",
            "@a\nconst x",
        ]
        .into_iter()
        .map(remove_decorators)
        .collect();
        assert_eq!(results, [" x", "@a\r\nexport x", "x  y", "@a\nconst x"]);
    }

    #[test]
    fn remove_imports_from_runs_to_the_sentinel_after_the_last_from() {
        let results: Vec<String> = [
            "import a from COMPLETE-STRING--0-- from COMPLETE-STRING--1--;",
            "import a from\nCOMPLETE-STRING--3--",
            "import a\nfrom COMPLETE-STRING--3--",
        ]
        .into_iter()
        .map(remove_imports_from)
        .collect();
        assert_eq!(results, [";", "", "import a\nfrom COMPLETE-STRING--3--"]);
    }

    #[test]
    fn import_and_require_calls_run_to_the_last_paren_before_a_semicolon_or_whitespace() {
        let imports: Vec<String> = [
            "import (a)b)c;d)",
            "import\tCOMPLETE-STRING--2--x",
            "import(a b)",
        ]
        .into_iter()
        .map(remove_import_calls)
        .collect();
        assert_eq!(imports, ["c;d)", "x", "import(a b)"]);
        let requires: Vec<String> = ["require(a)b)c d)", "require(require(a)"]
            .into_iter()
            .map(remove_require_calls)
            .collect();
        assert_eq!(requires, ["c d)", ""]);
    }
}
