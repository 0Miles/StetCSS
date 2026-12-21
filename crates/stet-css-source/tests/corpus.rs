//! The extraction corpus (`packages/source/tests/extraction-corpus/`) is the contract: every input
//! that reaches text or HTML extraction must give the recorded candidates, in order.

use serde_json::Value;
use std::collections::HashSet;
use std::path::PathBuf;
use stet_css_source::{extract_class_candidates, scan_html_classes};

fn strings(value: &Value) -> Vec<String> {
    value
        .as_array()
        .unwrap()
        .iter()
        .map(|item| item.as_str().unwrap().to_string())
        .collect()
}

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

/// HTML inputs: the Rust scan, with the script candidates `html-scripts.json` records from OXC
/// merged in where the scan puts them, as `extractHTMLClasses` merges them.
#[test]
fn html_extraction_gives_the_recorded_candidates() {
    let inputs = corpus("inputs.json");
    let expected = corpus("expected.json");
    let recorded_scripts = corpus("html-scripts.json");
    let mut compared = 0;
    let mut differences = Vec::new();
    for (index, input) in inputs.iter().enumerate() {
        if input["fn"] != "html" {
            continue;
        }
        compared += 1;
        let content = input["content"].as_str().unwrap();
        let scan = scan_html_classes(content);
        let scripts: Vec<&Value> = recorded_scripts
            .iter()
            .filter(|script| script["index"] == index)
            .collect();
        let scanned: Vec<(usize, &str)> = scan
            .scripts
            .iter()
            .map(|script| (script.at, script.content.as_str()))
            .collect();
        let recorded: Vec<(usize, &str)> = scripts
            .iter()
            .map(|script| {
                let at = script["at"].as_u64().unwrap() as usize;
                (at, script["content"].as_str().unwrap())
            })
            .collect();
        if scanned != recorded {
            differences.push(format!(
                "#{index} scripts\n  expected {recorded:?}\n  actual   {scanned:?}"
            ));
            continue;
        }

        let mut merged = Vec::new();
        let mut seen = HashSet::new();
        let mut add = |candidate: &str| {
            if !candidate.is_empty() && seen.insert(candidate.to_string()) {
                merged.push(candidate.to_string());
            }
        };
        let mut from = 0;
        for script in &scripts {
            let at = script["at"].as_u64().unwrap() as usize;
            scan.classes[from..at].iter().for_each(|class| add(class));
            from = at;
            strings(&script["candidates"])
                .iter()
                .for_each(|class| add(class));
        }
        scan.classes[from..].iter().for_each(|class| add(class));

        let candidates = strings(&expected[index]["candidates"]);
        if merged != candidates {
            differences.push(format!(
                "#{index} {content:?}\n  expected {candidates:?}\n  actual   {merged:?}"
            ));
        }
    }
    // 16 benchmark pages and 6 test inputs when #334 landed.
    assert!(compared >= 22, "only {compared} HTML corpus inputs");
    assert!(
        differences.is_empty(),
        "{} of {compared} differ:\n{}",
        differences.len(),
        differences.join("\n")
    );
}
