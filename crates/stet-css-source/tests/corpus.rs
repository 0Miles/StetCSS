//! The extraction corpus (`packages/source/tests/extraction-corpus/`) is the contract: every input
//! that reaches text extraction must give the recorded candidates, in order.

use serde_json::Value;
use std::path::PathBuf;
use stet_css_source::extract_class_candidates;

fn corpus(name: &str) -> Vec<Value> {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../../packages/source/tests/extraction-corpus")
        .join(name);
    let text = std::fs::read_to_string(&path)
        .unwrap_or_else(|error| panic!("{}: {error}", path.display()));
    serde_json::from_str::<Value>(&text)
        .unwrap()
        .as_array()
        .unwrap()
        .clone()
}

/// `fn: 'source'` inputs no built-in adapter takes (`resolveSourceAdapter`) use text extraction.
fn reaches_text_extraction(input: &Value) -> bool {
    match input["fn"].as_str().unwrap() {
        "text" => true,
        "source" => {
            let source = input["source"].as_str().unwrap_or("");
            let path = source.split('?').next().unwrap_or(source);
            ![
                ".vue", ".svelte", ".astro", ".html", ".htm", ".js", ".cjs", ".mjs", ".ts", ".cts",
                ".mts", ".jsx", ".tsx",
            ]
            .iter()
            .any(|ext| path.ends_with(ext))
        }
        _ => false,
    }
}

#[test]
fn text_extraction_gives_the_recorded_candidates() {
    let inputs = corpus("inputs.json");
    let expected = corpus("expected.json");
    assert_eq!(inputs.len(), expected.len());
    let mut compared = 0;
    let mut differences = Vec::new();
    for (index, input) in inputs.iter().enumerate() {
        if !reaches_text_extraction(input) {
            continue;
        }
        compared += 1;
        let content = input["content"].as_str().unwrap();
        let actual = extract_class_candidates(content);
        let recorded: Vec<String> = expected[index]["candidates"]
            .as_array()
            .unwrap()
            .iter()
            .map(|c| c.as_str().unwrap().to_string())
            .collect();
        if actual != recorded {
            differences.push(format!(
                "#{index} {content:?}\n  expected {recorded:?}\n  actual   {actual:?}"
            ));
        }
    }
    // 95 `text` inputs and 2 MDX `source` inputs when #333 landed.
    assert!(
        compared >= 97,
        "only {compared} corpus inputs reach text extraction"
    );
    assert!(
        differences.is_empty(),
        "{} of {compared} differ:\n{}",
        differences.len(),
        differences.join("\n")
    );
}
