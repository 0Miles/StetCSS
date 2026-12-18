use crate::core::{extract_html, Collector};

static mut OUT: Vec<u8> = Vec::new();

#[no_mangle] pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(len); let p = v.as_mut_ptr(); std::mem::forget(v); p
}
#[no_mangle] pub unsafe extern "C" fn dealloc(p: *mut u8, cap: usize) { drop(Vec::from_raw_parts(p, 0, cap)) }
#[no_mangle] pub unsafe extern "C" fn out_ptr() -> *const u8 { (*std::ptr::addr_of!(OUT)).as_ptr() }

/// Input: UTF-8 bytes, files separated by `\0`. Output: candidates joined by `\n`, files by `\0`.
#[no_mangle] pub unsafe extern "C" fn extract(p: *const u8, len: usize) -> usize {
    let src = std::str::from_utf8_unchecked(std::slice::from_raw_parts(p, len));
    let out = &mut *std::ptr::addr_of_mut!(OUT);
    out.clear();
    let mut col = Collector::default();
    for (k, file) in src.split('\0').enumerate() {
        if k > 0 { out.push(0) }
        col.clear();
        extract_html(file, &mut col);
        for (j, c) in col.out.iter().enumerate() { if j > 0 { out.push(b'\n') } out.extend_from_slice(c.as_bytes()) }
    }
    out.len()
}
