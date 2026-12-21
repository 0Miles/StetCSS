//! `packages/source/tests/html-scan/cases.json` locks how htmlparser2 reads class attributes and
//! script text, one case per rule; `tests/html-scan.test.ts` runs the same cases against
//! `scanHTMLClasses`.

use serde_json::Value;
use std::path::PathBuf;
use stet_css_source::{HtmlScript, scan_html_classes};

#[test]
fn html_scan_matches_htmlparser2() {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../../packages/source/tests/html-scan/cases.json");
    let cases: Vec<Value> = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
    assert!(cases.len() >= 30, "only {} cases", cases.len());
    let mut failures = Vec::new();
    for case in &cases {
        let name = case["name"].as_str().unwrap();
        let html = case["html"].as_str().unwrap();
        let classes: Vec<String> = case["classes"]
            .as_array()
            .unwrap()
            .iter()
            .map(|class| class.as_str().unwrap().to_string())
            .collect();
        let scripts: Vec<HtmlScript> = case["scripts"]
            .as_array()
            .unwrap()
            .iter()
            .map(|script| HtmlScript {
                at: script["at"].as_u64().unwrap() as usize,
                content: script["content"].as_str().unwrap().to_string(),
            })
            .collect();
        let scan = scan_html_classes(html);
        if scan.classes != classes || scan.scripts != scripts {
            failures.push(format!(
                "{name}: {html:?}\n  expected {classes:?} {scripts:?}\n  actual   {:?} {:?}",
                scan.classes, scan.scripts
            ));
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

#[test]
fn an_empty_file_gives_nothing() {
    let scan = scan_html_classes("");
    assert!(scan.classes.is_empty() && scan.scripts.is_empty());
}
