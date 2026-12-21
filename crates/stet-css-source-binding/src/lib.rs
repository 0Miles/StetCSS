//! The Node binding of `stet-css-source`, built two ways from one API: a napi addon (`src/napi.rs`)
//! and a Wasm module with plain exports (`src/wasm.rs`). `packages/source/src/binding.ts` loads
//! one of them and decodes what [`encode`] writes.
//!
//! One call per file, content in and one string out, the shape #331 measured fastest: building
//! one JS string per candidate costs more than the extraction.

pub mod encode;

#[cfg(not(target_arch = "wasm32"))]
pub mod napi;

#[cfg(target_arch = "wasm32")]
pub mod wasm;

use std::cell::RefCell;
use stet_css_source::{BlockCache, ClassCandidates, add_class_candidates, scan_html_classes_into};

thread_local! {
    /// One block cache for every call on this thread, as the TS extractor keeps one module-wide.
    static CACHE: RefCell<BlockCache> = RefCell::new(BlockCache::new());
}

/// Text extraction, encoded by [`encode::candidates`].
pub fn extract_class_candidates(content: &str) -> String {
    CACHE.with_borrow_mut(|cache| {
        let mut classes = ClassCandidates::new();
        add_class_candidates(&mut classes, cache, content);
        let mut out = String::new();
        encode::candidates(&mut out, classes.iter());
        out
    })
}

/// The HTML scan, encoded by [`encode::html_classes`].
pub fn scan_html_classes(content: &str) -> String {
    CACHE.with_borrow_mut(|cache| {
        let mut classes = ClassCandidates::new();
        let scripts = scan_html_classes_into(content, cache, &mut classes);
        encode::html_classes(&classes, &scripts)
    })
}
