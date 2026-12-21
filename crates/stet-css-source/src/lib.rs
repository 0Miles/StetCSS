//! Class candidate extraction: the Rust side of `@stet-css/source`.
//!
//! [`extract_class_candidates`] is text extraction, the same as `extractClassCandidates` in
//! `packages/source/src/extract-class-candidates.ts`: the same candidates in the same order, with
//! the extraction corpus in `packages/source/tests/extraction-corpus/` as the contract (#333).

mod character_reference;
mod extract;
mod hash;
mod html;
pub mod js;
pub mod named_references;
mod placeholders;
pub mod scans;
pub mod units;

pub use character_reference::decode_html_attribute_value;
pub use extract::{
    BlockCache, ClassCandidates, add_class_candidates, extract_block_candidates,
    extract_class_candidates,
};
pub use html::{
    HtmlClasses, HtmlScript, scan_html_classes, scan_html_classes_into,
    scan_html_classes_with_cache,
};
pub use placeholders::remove_template_placeholders;
