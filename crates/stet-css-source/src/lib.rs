//! Class candidate extraction: the Rust side of `@stet-css/source`.
//!
//! [`extract_class_candidates`] is text extraction, the same as `extractClassCandidates` in
//! `packages/source/src/extract-class-candidates.ts`: the same candidates in the same order, with
//! the extraction corpus in `packages/source/tests/extraction-corpus/` as the contract (#333).

mod extract;
pub mod js;
mod placeholders;
pub mod scans;
pub mod units;

pub use extract::{
    BlockCache, ClassCandidates, add_class_candidates, extract_block_candidates,
    extract_class_candidates,
};
pub use placeholders::remove_template_placeholders;
