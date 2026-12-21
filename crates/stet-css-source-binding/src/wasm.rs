//! The Wasm module, with no wasm-bindgen: JS writes the content's UTF-8 into memory from `alloc`
//! (`TextEncoder.encodeInto`, which turns a lone surrogate into U+FFFD), calls an extraction
//! export with its pointer and length, and reads the result's UTF-8 from `output_ptr` for the
//! length the export returns. The result stays valid until the next extraction call.

use std::cell::RefCell;

thread_local! {
    static OUTPUT: RefCell<String> = const { RefCell::new(String::new()) };
}

/// Reserves `len` bytes for the caller to write the content into.
#[unsafe(no_mangle)]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut buffer = Vec::<u8>::with_capacity(len);
    let pointer = buffer.as_mut_ptr();
    std::mem::forget(buffer);
    pointer
}

/// Frees what [`alloc`] reserved; `len` is the length passed to it.
///
/// # Safety
/// `pointer` must come from [`alloc`] with the same `len`, and be freed once.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dealloc(pointer: *mut u8, len: usize) {
    drop(unsafe { Vec::from_raw_parts(pointer, 0, len) });
}

#[unsafe(no_mangle)]
pub extern "C" fn output_ptr() -> *const u8 {
    OUTPUT.with_borrow(|output| output.as_ptr())
}

/// # Safety
/// `pointer` and `len` must cover valid UTF-8 the caller wrote.
unsafe fn run(pointer: *const u8, len: usize, extract: fn(&str) -> String) -> usize {
    let content =
        unsafe { std::str::from_utf8_unchecked(std::slice::from_raw_parts(pointer, len)) };
    let result = extract(content);
    let len = result.len();
    OUTPUT.set(result);
    len
}

/// # Safety
/// `pointer` and `len` must cover valid UTF-8 the caller wrote.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn extract_class_candidates(pointer: *const u8, len: usize) -> usize {
    unsafe { run(pointer, len, crate::extract_class_candidates) }
}

/// # Safety
/// `pointer` and `len` must cover valid UTF-8 the caller wrote.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn scan_html_classes(pointer: *const u8, len: usize) -> usize {
    unsafe { run(pointer, len, crate::scan_html_classes) }
}
