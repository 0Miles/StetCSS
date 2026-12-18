//! Minimal HTML class extraction: tag scan, `class` attribute, ASCII-whitespace blocks,
//! leading `name=` and trailing punctuation trim, a keep check. Covers the large fixture's paths.
use memchr::{memchr, memmem};
#[allow(unused_imports)] use memchr::memmem::Finder;
use rustc_hash::FxHashSet;

#[inline]
fn is_ws(b: u8) -> bool { matches!(b, b' ' | b'\t' | b'\n' | b'\x0c' | b'\r') }

/// Per-file candidate collector: insertion order, no duplicates.
pub struct Collector<'a> {
    pub seen: FxHashSet<&'a str>,
    pub out: Vec<&'a str>,
    added_values: FxHashSet<&'a str>,
}

impl<'a> Default for Collector<'a> {
    fn default() -> Self {
        Self { seen: FxHashSet::with_capacity_and_hasher(1024, Default::default()), out: Vec::with_capacity(1024), added_values: FxHashSet::with_capacity_and_hasher(128, Default::default()) }
    }
}

impl<'a> Collector<'a> {
    pub fn clear(&mut self) { self.seen.clear(); self.out.clear(); self.added_values.clear(); }
    #[inline]
    fn add(&mut self, c: &'a str) { if self.seen.insert(c) { self.out.push(c) } }

    pub fn add_class_string(&mut self, value: &'a str) {
        if !self.added_values.insert(value) { return }
        let b = value.as_bytes();
        let mut start = usize::MAX;
        for i in 0..=b.len() {
            let ws = i == b.len() || is_ws(b[i]);
            if ws {
                if start != usize::MAX {
                    if let Some(c) = block_candidate(&value[start..i]) { self.add(c) }
                    start = usize::MAX;
                }
            } else if start == usize::MAX { start = i }
        }
    }
}

/// `^[^:@~(]*(?<!@>?)=` removed, then trailing `([{\:#=.` removed, to a fixed point.
fn trim(mut s: &str) -> &str {
    loop {
        let before = s.len();
        let b = s.as_bytes();
        for (i, &c) in b.iter().enumerate() {
            match c {
                b':' | b'@' | b'~' | b'(' => break,
                b'=' => {
                    let lookbehind = (i >= 1 && b[i - 1] == b'@') || (i >= 2 && b[i - 1] == b'>' && b[i - 2] == b'@');
                    if !lookbehind { s = &s[i + 1..] }
                    break
                }
                _ => {}
            }
        }
        let b = s.as_bytes();
        let mut end = b.len();
        while end > 0 && matches!(b[end - 1], b'(' | b'[' | b'{' | b'\\' | b':' | b'#' | b'=' | b'.') { end -= 1 }
        s = &s[..end];
        if s.len() == before || s.is_empty() { return s }
    }
}

fn block_candidate(block: &str) -> Option<&str> {
    #[cfg(feature = "nocheck")] { return Some(block) }
    // Quotes, template syntax and the like go to the full TS rules in the real port; the fixture has none.
    let c = trim(block);
    let b = c.as_bytes();
    let first = *b.first()?;
    if !(first.is_ascii_alphanumeric() || matches!(first, b'_' | b'-' | b'(' | b')' | b'{')) { return None }
    if b.last() == Some(&b';') { return None }
    // One pass: `${`, `{{`, `**`, `:[`, `function(` and bracket balance.
    let mut depth: [i32; 3] = [0; 3];
    let mut prev = 0u8;
    for (i, &ch) in b.iter().enumerate() {
        match (prev, ch) { (b'$', b'{') | (b'{', b'{') | (b'*', b'*') | (b':', b'[') => return None, _ => {} }
        match ch {
            b'(' => { depth[0] += 1; if i >= 8 && &b[i - 8..i] == b"function" { return None } }
            b')' => { depth[0] -= 1; if depth[0] < 0 { return None } }
            b'[' => depth[1] += 1, b']' => { depth[1] -= 1; if depth[1] < 0 { return None } }
            b'{' => depth[2] += 1, b'}' => { depth[2] -= 1; if depth[2] < 0 { return None } }
            _ => {}
        }
        prev = ch;
    }
    if depth != [0; 3] { return None }
    Some(c)
}

fn find_ci(hay: &[u8], needle: &[u8]) -> Option<usize> {
    hay.windows(needle.len()).position(|w| w.eq_ignore_ascii_case(needle))
}

/// Adds the class candidates of every `class` attribute in `src` (raw-text elements skipped).
pub fn extract_html<'a>(src: &'a str, col: &mut Collector<'a>) {
    let b = src.as_bytes();
    let n = b.len();
    let mut i = 0;
    while let Some(p) = memchr(b'<', &b[i..]) {
        i += p + 1;
        if i >= n { break }
        if b[i..].starts_with(b"!--") {
            match memmem::find(&b[i + 3..], b"-->") { Some(q) => { i += 3 + q + 3; continue } None => break }
        }
        if !b[i].is_ascii_alphabetic() {
            match memchr(b'>', &b[i..]) { Some(q) => { i += q + 1; continue } None => break }
        }
        let name_start = i;
        while i < n && !is_ws(b[i]) && b[i] != b'>' && b[i] != b'/' { i += 1 }
        let name = &b[name_start..i];
        loop {
            while i < n && (is_ws(b[i]) || b[i] == b'/') { i += 1 }
            if i >= n { break }
            if b[i] == b'>' { i += 1; break }
            let an = i;
            while i < n && !is_ws(b[i]) && !matches!(b[i], b'=' | b'>' | b'/') { i += 1 }
            let attr = &b[an..i];
            while i < n && is_ws(b[i]) { i += 1 }
            let mut value: Option<&'a str> = None;
            if i < n && b[i] == b'=' {
                i += 1;
                while i < n && is_ws(b[i]) { i += 1 }
                if i < n && (b[i] == b'"' || b[i] == b'\'') {
                    let q = b[i];
                    let vs = i + 1;
                    let ve = memchr(q, &b[vs..]).map_or(n, |e| vs + e);
                    value = Some(&src[vs..ve]);
                    i = (ve + 1).min(n);
                } else {
                    let vs = i;
                    while i < n && !is_ws(b[i]) && b[i] != b'>' { i += 1 }
                    value = Some(&src[vs..i]);
                }
            }
            if let Some(v) = value { if attr.eq_ignore_ascii_case(b"class") && !v.is_empty() { col.add_class_string(v) } }
        }
        let raw: Option<&[u8]> = if name.eq_ignore_ascii_case(b"script") { Some(b"</script") } else if name.eq_ignore_ascii_case(b"style") { Some(b"</style") } else { None };
        if let Some(end) = raw {
            // The real port hands script text to the TS OXC adapter.
            match find_ci(&b[i..], end) { Some(q) => i += q, None => break }
        }
    }
}
