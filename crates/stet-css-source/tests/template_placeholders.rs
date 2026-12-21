//! The text extraction cases of `packages/source/tests/template-placeholders.test.ts`. Its Astro,
//! Vue, OXC and per-source cases test adapters that stay in TS (OXC, Vue, Svelte, Astro) or arrive
//! with HTML extraction (#334).

use stet_css_source::extract_class_candidates;

#[test]
fn extracts_the_classes_beside_a_placeholder_not_the_placeholder() {
    assert_eq!(
        extract_class_candidates("<div class={`grid ${size}`}></div>"),
        ["grid"]
    );
}

#[test]
fn drops_the_class_fragments_touching_a_placeholder() {
    assert_eq!(
        extract_class_candidates(
            "`grid-${size} m:1 ${a}x${b}-y \"p:2${c}\" ${d}` cn(\"bg:blue\",`${e}`)"
        ),
        ["m:1", "bg:blue"]
    );
}

#[test]
fn extracts_the_strings_inside_a_placeholder_expression_not_its_code() {
    assert_eq!(
        extract_class_candidates(
            "`block ${on ? 'fg:red' : \"bg:blue\"} ${size > 1 ? `p:${size}x mt:2` : ''}`"
        ),
        ["block", "fg:red", "bg:blue", "mt:2"]
    );
}

#[test]
fn closes_a_placeholder_after_the_braces_and_strings_its_expression_holds() {
    assert_eq!(
        extract_class_candidates("`a ${f({ k: '}' }) ? 'fg:red' : size }x b`"),
        ["a", "fg:red", "b"]
    );
}

#[test]
fn extracts_no_class_from_the_identifiers_of_placeholder_code() {
    assert_eq!(
        extract_class_candidates("`flex ${on ? block : hidden}`"),
        ["flex"]
    );
}

#[test]
fn leaves_an_unclosed_placeholder_as_text() {
    assert_eq!(
        extract_class_candidates("m:1 ${size fg:red"),
        ["m:1", "fg:red"]
    );
}

#[test]
fn reads_the_placeholders_after_an_unclosed_placeholder() {
    assert_eq!(
        extract_class_candidates("Type `${` to start one.\n\n<div class={`grid ${size}`} />"),
        ["Type", "to", "start", "one", "grid"]
    );
}
