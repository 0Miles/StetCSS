//! Linear time: the shapes of `packages/source/tests/extraction-time.test.ts` (runs 20,000 long
//! without whitespace) and of `packages/source/tests/deep-nesting.test.ts` (JS nested past what
//! OXC parses, which falls back to text extraction) finish within the TS budget and keep `block`.

use std::time::{Duration, Instant};
use stet_css_source::extract_class_candidates;

const DEPTH: usize = 20_000;
/// The TS budget: far above the linear cost, which stays clear of loaded CI machines.
const BUDGET: Duration = Duration::from_secs(1);

fn assert_linear(name: &str, content: &str) {
    let start = Instant::now();
    let classes = extract_class_candidates(content);
    let elapsed = start.elapsed();
    assert!(
        classes.iter().any(|class| class == "block"),
        "{name}: no block in {:?}",
        &classes[..classes.len().min(5)]
    );
    assert!(elapsed < BUDGET, "{name}: {elapsed:?}");
}

#[test]
fn runs_20000_long_without_whitespace_finish_within_a_second() {
    let d = DEPTH;
    let shapes: Vec<(&str, String)> = vec![
        (
            "nested JSX elements",
            format!("x={}'block'{}", "<a>".repeat(d), "</a>".repeat(d)),
        ),
        (
            "nested JSX elements with a class attribute",
            format!(
                "x=<a className=\"block\">{}{}",
                "<a>".repeat(d - 1),
                "</a>".repeat(d)
            ),
        ),
        (
            "nested parentheses",
            format!("x={}'block'{}", "(".repeat(d), ")".repeat(d)),
        ),
        (
            "nested arrays",
            format!("x={}'block'{}", "[".repeat(d), "]".repeat(d)),
        ),
        (
            "nested braces",
            format!("x={}'block'{}", "{".repeat(d), "}".repeat(d)),
        ),
        (
            "unclosed parentheses before a colon",
            format!("x='block' a{}:b", "(".repeat(d)),
        ),
        (
            "unclosed braces after letters",
            format!("x='block' {}", "a{".repeat(d)),
        ),
        (
            "unclosed object arguments",
            format!("x='block' a{}", "({aaaa".repeat(d)),
        ),
        (
            "trailing punctuation before a letter",
            format!("x='block' {}a", "([".repeat(d)),
        ),
        (
            "unclosed require calls",
            format!("x='block' {}", "require(".repeat(d)),
        ),
        (
            "unclosed import calls",
            format!("x='block' {}", "import(".repeat(d)),
        ),
        (
            "imports without a source",
            format!("x='block' {}", "import a ".repeat(d)),
        ),
        (
            "unclosed style tags",
            format!("x='block' {}", "<style>".repeat(d)),
        ),
        (
            "unclosed HTML comments",
            format!("x='block' {}", "<!--".repeat(d)),
        ),
        (
            "decorator lines without a declaration",
            format!("x='block'\n{}", "@x\n".repeat(d)),
        ),
        (
            "a long line of at signs",
            format!("x='block'\n{}\n", "@".repeat(d)),
        ),
        (
            "unclosed placeholders",
            format!("x='block' {}", "${".repeat(d)),
        ),
        (
            "unclosed placeholders in template literals",
            format!("x='block' {}", "${`".repeat(d)),
        ),
        // Not in the TS list: an unclosed string whose escaped quotes the scan steps over to the end.
        (
            "an unclosed string of escaped quotes",
            format!("x='block' \"{}", "\\\"a".repeat(d)),
        ),
    ];
    for (name, content) in &shapes {
        assert_linear(name, content);
    }
}

#[test]
fn javascript_nested_20000_deep_keeps_its_class() {
    let d = DEPTH;
    let shapes: Vec<(&str, String)> = vec![
        (
            "nested arrays",
            format!("x={}'block'{}", "[ ".repeat(d), " ]".repeat(d)),
        ),
        (
            "chained arrow functions",
            format!("x={}'block'", "a=>".repeat(d)),
        ),
        (
            "chained conditionals",
            format!("x={}'block'", "a?b:".repeat(d)),
        ),
        (
            "nested JSX elements",
            format!(
                "x=<a className=\"block\">{}{}",
                "<a>".repeat(d - 1),
                "</a>".repeat(d)
            ),
        ),
        (
            "nested type arguments",
            format!("let x:{}B{}='block'", "A<".repeat(d), ">".repeat(d)),
        ),
        (
            "nested template literals",
            format!("x={}'block'{}", "`${ ".repeat(d), " }`".repeat(d)),
        ),
        (
            "chained conditionals per line",
            format!("x={}'block'", "a?b:\n".repeat(d)),
        ),
        (
            "else-if chains per line",
            format!("if(a){{}}{}else{{x='block'}}", "else if(a){}\n".repeat(d)),
        ),
        (
            "assignment chains per line",
            format!("x={}'block'", "a=\n".repeat(d)),
        ),
        (
            "chained arrow functions per line",
            format!("x={}'block'", "a=>\n".repeat(d)),
        ),
        (
            "nested JSX elements per line",
            format!(
                "x=<a className=\"block\">{}{}",
                "<a>\n".repeat(d - 1),
                "</a>".repeat(d)
            ),
        ),
        (
            "new chains per line",
            format!("x={}A('block')", "new\n".repeat(d)),
        ),
        ("labels", format!("{}x='block'", "a:".repeat(d))),
    ];
    for (name, content) in &shapes {
        assert_linear(name, content);
    }
}

/// The deep-nesting test's longest input: 4 MB of labels that skip OXC for text extraction.
#[test]
fn javascript_longer_than_the_parse_limit_keeps_its_class() {
    let content = format!("{}x='block'", "a:".repeat(2_000_000));
    let classes = extract_class_candidates(&content);
    assert!(classes.iter().any(|class| class == "block"));
}
