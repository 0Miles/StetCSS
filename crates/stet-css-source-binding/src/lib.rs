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
use stet_css_source::{Extractor, scan_html_classes_with};

thread_local! {
    /// One extractor for every call on this thread, so files share the blocks they repeat.
    static EXTRACTOR: RefCell<Extractor> = RefCell::new(Extractor::new());
}

/// Text extraction, encoded by [`encode::candidates`].
pub fn extract_class_candidates(content: &str) -> String {
    EXTRACTOR.with_borrow_mut(|extractor| {
        extractor.start();
        extractor.add(content);
        let mut out = String::new();
        encode::candidates(&mut out, extractor.candidates());
        out
    })
}

/// The HTML scan, encoded by [`encode::html_classes`].
pub fn scan_html_classes(content: &str) -> String {
    EXTRACTOR.with_borrow_mut(|extractor| {
        let scripts = scan_html_classes_with(content, extractor);
        encode::html_classes(extractor.candidates(), &scripts)
    })
}
