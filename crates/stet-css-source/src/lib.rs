//! Class candidate extraction: the Rust side of `@stet-css/source`.
//!
//! [`extract_class_candidates`] is text extraction and [`scan_html_classes`] reads HTML files. The
//! extraction corpus in `packages/source/tests/extraction-corpus/` is the contract: the same
//! candidates in the same order (#333).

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
pub use extract::{Extractor, extract_block_candidates, extract_class_candidates};
pub use html::{HtmlClasses, HtmlScript, scan_html_classes, scan_html_classes_with};
pub use placeholders::remove_template_placeholders;
