//! The napi addon: `extractClassCandidates` and `scanHtmlClasses`, one string in and one out.
//! Node converts a lone surrogate in the content to U+FFFD on the way in.

use napi_derive::napi;

#[napi(js_name = "extractClassCandidates")]
pub fn extract_class_candidates(content: String) -> String {
    crate::extract_class_candidates(&content)
}

#[napi(js_name = "scanHtmlClasses")]
pub fn scan_html_classes(content: String) -> String {
    crate::scan_html_classes(&content)
}
