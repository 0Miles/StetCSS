//! `decode_html_attribute_value` against the cases of `decodeStetCSSHTMLAttributeValue` in
//! `packages/lexer/tests/character-reference.test.ts`, and HTML class attributes against
//! `packages/source/tests/character-references.test.ts`.

use stet_css_source::{decode_html_attribute_value, scan_html_classes};

#[test]
fn decodes_html_attribute_values_the_way_the_html_tokenizer_does() {
    let cases = [
        ("block&#32;hidden", "block hidden"),
        ("inline&#x2d;flex&#X2D;x", "inline-flex-x"),
        // Numeric references may omit their `;`.
        ("a&#45b&#x2d", "a-b-"),
        // NUL, surrogates and code points past U+10FFFF become U+FFFD; C1 controls read as
        // windows-1252.
        (
            "&#0;&#xD800;&#x110000;&#99999999999999999999;",
            "\u{FFFD}\u{FFFD}\u{FFFD}\u{FFFD}",
        ),
        ("&#128;&#x9F;&#x81;", "\u{20AC}\u{178}\u{81}"),
        ("&#;&#x;&#xg;", "&#;&#x;&#xg;"),
        ("a&amp;b a&lt;b &nbsp;", "a&b a<b \u{A0}"),
        // Two code points, and one outside the BMP.
        ("&NotEqualTilde;&Afr;", "\u{2242}\u{338}\u{1D504}"),
        // A legacy name may omit its `;`, but not before `=` or an alphanumeric.
        ("&amp &copy!", "& \u{A9}!"),
        (
            "x&copy=1 a&copyb &notin &notit;",
            "x&copy=1 a&copyb &notin &notit;",
        ),
        ("&notin;", "\u{2209}"),
        // Only legacy names may omit the `;`, and unknown names stay as written.
        (
            "&NotEqualTilde &unknown; & &;",
            "&NotEqualTilde &unknown; & &;",
        ),
        // A legacy name prefixing a longer name decodes before anything but `=` or an
        // alphanumeric.
        ("&notx &not! &not", "&notx \u{AC}! \u{AC}"),
        ("a&b", "a&b"),
        ("", ""),
    ];
    for (source, value) in cases {
        assert_eq!(decode_html_attribute_value(source), value, "{source}");
    }
}

fn classes(html: &str) -> Vec<String> {
    scan_html_classes(html).classes
}

#[test]
fn extracts_html_class_attributes_by_the_classes_the_browser_reads() {
    assert_eq!(
        classes(
            "\n    <div class=\"block&#32;hidden\"></div>\n    <p class=inline&#x2d;flex></p>\n  "
        ),
        ["block", "hidden", "inline-flex"]
    );
    // A no-break space joins the classes around it.
    assert_eq!(
        classes("<div class=\"block&nbsp;hidden\"></div>"),
        ["block\u{A0}hidden"]
    );
    // In an attribute value, a reference missing its `;` stays as written before an
    // alphanumeric.
    assert_eq!(
        classes("<div class=\"content:&quot;&copy;&quot; a&copyb a&b\"></div>"),
        ["content:\"\u{A9}\"", "a&copyb", "a&b"]
    );
}

#[test]
fn leaves_html_script_text_as_written() {
    let scan = scan_html_classes("<script>const classes = 'block&#32;hidden'</script>");
    assert!(scan.classes.is_empty());
    assert_eq!(
        scan.scripts[0].content,
        "const classes = 'block&#32;hidden'"
    );
}
