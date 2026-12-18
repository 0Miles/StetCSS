use crate::core::{extract_html, Collector};
use napi_derive::napi;
use rayon::prelude::*;
use rustc_hash::FxHashSet;

fn owned(content: &str) -> Vec<String> {
    let mut col = Collector::default();
    extract_html(content, &mut col);
    col.out.iter().map(|s| s.to_string()).collect()
}
fn joined(content: &str) -> String {
    let mut col = Collector::default();
    extract_html(content, &mut col);
    col.out.join("\n")
}
fn read(path: &str) -> String { std::fs::read_to_string(path).unwrap_or_default() }

/// Shape 1: content in, array out.
#[napi] pub fn extract_html_content(content: String) -> Vec<String> { owned(&content) }
/// Shape 1b: content in, one newline-joined string out (JS splits).
#[napi] pub fn extract_html_content_joined(content: String) -> String { joined(&content) }
/// Shape 2: path in, Rust reads.
#[napi] pub fn extract_html_file(path: String) -> Vec<String> { owned(&read(&path)) }
#[napi] pub fn extract_html_file_joined(path: String) -> String { joined(&read(&path)) }
/// Shape 3: batch of paths, per-file arrays out. `parallel` uses rayon.
#[napi] pub fn extract_html_batch(paths: Vec<String>, parallel: bool) -> Vec<Vec<String>> {
    if parallel { paths.par_iter().map(|p| owned(&read(p))).collect() } else { paths.iter().map(|p| owned(&read(p))).collect() }
}
#[napi] pub fn extract_html_batch_joined(paths: Vec<String>, parallel: bool) -> Vec<String> {
    if parallel { paths.par_iter().map(|p| joined(&read(p))).collect() } else { paths.iter().map(|p| joined(&read(p))).collect() }
}
/// Shape 3 with contents already in JS (stylesheet keeps the read): contents in, per-file joined out.
#[napi] pub fn extract_html_batch_contents_joined(contents: Vec<String>, parallel: bool) -> Vec<String> {
    if parallel { contents.par_iter().map(|c| joined(c)).collect() } else { contents.iter().map(|c| joined(c)).collect() }
}
/// Shape 4: batch of paths, one deduplicated union out.
#[napi] pub fn extract_html_union(paths: Vec<String>, parallel: bool) -> Vec<String> {
    let per: Vec<Vec<String>> = if parallel { paths.par_iter().map(|p| owned(&read(p))).collect() } else { paths.iter().map(|p| owned(&read(p))).collect() };
    let mut seen = FxHashSet::default();
    let mut out = Vec::new();
    for v in per { for s in v { if !seen.contains(s.as_str()) { seen.insert(s.clone()); out.push(s) } } }
    out
}
/// Pure Rust time (ms) over contents already in Rust: no boundary crossing.
#[napi] pub fn core_ms(contents: Vec<String>) -> f64 {
    let t = std::time::Instant::now();
    let mut total = 0usize;
    for c in &contents { let mut col = Collector::default(); extract_html(c, &mut col); total += col.out.len() }
    std::hint::black_box(total);
    t.elapsed().as_secs_f64() * 1000.0
}
