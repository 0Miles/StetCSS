//! Text extraction.
//!
//! 1. pre-exclude: strip comments, `<style>` elements, imports, requires and decorators, keeping
//!    string literals; then replace template placeholders with the strings they hold;
//! 2. split by ASCII whitespace into blocks;
//! 3. per block: split by quotation, peel out string contents;
//! 4. trim a leading `name=` and trailing punctuation;
//! 5. drop tokens that look like things other than classes.

use crate::hash::FastHashMap;
use crate::js::{
    has_line_terminator, is_ascii_whitespace, is_js_whitespace, is_word, replace_first, utf16_len,
};
use crate::placeholders::remove_template_placeholders;
use crate::scans::{
    SENTINEL_PREFIX, SENTINEL_SUFFIX, get_group_body, has_brace_group, has_object_argument,
    has_parenthesized_arrow, remove_block_comments, remove_decorators, remove_html_comments,
    remove_import_calls, remove_imports_from, remove_line_comments, remove_require_calls,
    remove_style_tags, trim_trailing,
};
use crate::units::VALUE_UNITS;
use std::collections::HashSet;
use std::rc::Rc;

const MANY_COMPLETE_STRINGS: usize = 8;
const SPLIT_SENTINEL_TEXT: &str = "SPLIT_BY_THIS";

/// `content.contains(needle)` for the short literals here: a plain scan, where `str::contains`
/// sets up a two-way searcher that costs more than the short blocks it searches.
fn has(content: &str, needle: &str) -> bool {
    content
        .as_bytes()
        .windows(needle.len())
        .any(|window| window == needle.as_bytes())
}

fn is_quote(byte: u8) -> bool {
    matches!(byte, b'"' | b'\'' | b'`')
}

fn sentinel(index: usize) -> String {
    format!("{SENTINEL_PREFIX}{index}{SENTINEL_SUFFIX}")
}

// ─── COMPLETE_STRING ─────────────────────────────────────────────────────────

/// The next match of `/((?<!\\)["'`])(?:\\\1|(?:(?!\1))[\S\s])*(?<!\\)\1/g` at or after `from`,
/// as `[start, end)`. The run after the opening quote takes `\` + quote pairs and any other
/// character but the quote, so it stops at the first quote no pair took, which no `\` precedes;
/// with no such quote, the regex backtracks to no match and retries one character later.
///
/// Linear: once an opening finds no close, every later quote of its kind was the second half of a
/// `\` pair in that scan, so the opening's lookbehind rejects it, and each kind scans in vain once.
fn next_complete_string(bytes: &[u8], from: usize) -> Option<(usize, usize)> {
    let mut index = from;
    while index < bytes.len() {
        let quote = bytes[index];
        if is_quote(quote) && (index == 0 || bytes[index - 1] != b'\\') {
            let mut cursor = index + 1;
            while cursor < bytes.len() {
                if bytes[cursor] == b'\\' && bytes.get(cursor + 1) == Some(&quote) {
                    cursor += 2;
                } else if bytes[cursor] == quote {
                    return Some((index, cursor + 1));
                } else {
                    cursor += 1;
                }
            }
        }
        index += 1;
    }
    None
}

/// Every match of `COMPLETE_STRING`, as `[start, end)`.
fn complete_string_ranges(content: &str) -> Vec<(usize, usize)> {
    let bytes = content.as_bytes();
    let mut ranges = Vec::new();
    let mut from = 0;
    while let Some((start, end)) = next_complete_string(bytes, from) {
        ranges.push((start, end));
        from = end;
    }
    ranges
}

// ─── Protecting string literals ──────────────────────────────────────────────

struct ProtectedContent {
    content: String,
    strings: Vec<String>,
    restore_all: bool,
}

fn protect_complete_strings(content: &str) -> Option<ProtectedContent> {
    let ranges = complete_string_ranges(content);
    if ranges.is_empty() {
        return None;
    }
    let strings: Vec<String> = ranges
        .iter()
        .map(|(start, end)| content[*start..*end].to_string())
        .collect();
    if strings.len() < MANY_COMPLETE_STRINGS {
        // `content.replace(string, sentinel)`: the first occurrence of the text, wherever it is.
        let mut replaced = content.to_string();
        for (index, string) in strings.iter().enumerate() {
            replaced = replace_first(&replaced, string, &sentinel(index));
        }
        return Some(ProtectedContent {
            content: replaced,
            strings,
            restore_all: false,
        });
    }
    let mut replaced = String::with_capacity(content.len());
    let mut pos = 0;
    for (index, (start, end)) in ranges.iter().enumerate() {
        replaced.push_str(&content[pos..*start]);
        replaced.push_str(&sentinel(index));
        pos = *end;
    }
    replaced.push_str(&content[pos..]);
    Some(ProtectedContent {
        content: replaced,
        strings,
        restore_all: true,
    })
}

/// `content.replace(/COMPLETE-STRING--(\d+)--/g, (match, index) => strings[Number(index)] ?? match)`
fn restore_all_complete_strings(content: &str, strings: &[String]) -> String {
    let mut out = String::with_capacity(content.len());
    let mut pos = 0;
    let mut search = 0;
    while let Some(offset) = content[search..].find(SENTINEL_PREFIX) {
        let start = search + offset;
        let Some(end) = crate::scans::sentinel_end(content, start) else {
            search = start + 1;
            continue;
        };
        let digits = &content[start + SENTINEL_PREFIX.len()..end - SENTINEL_SUFFIX.len()];
        let index = digits.trim_start_matches('0');
        let string = if index.len() > 15 {
            None
        } else {
            strings.get(index.parse::<usize>().unwrap_or(0))
        };
        out.push_str(&content[pos..start]);
        out.push_str(string.map_or(&content[start..end], String::as_str));
        pos = end;
        search = end;
    }
    out.push_str(&content[pos..]);
    out
}

fn restore_complete_strings(protected: ProtectedContent) -> String {
    if protected.restore_all {
        return restore_all_complete_strings(&protected.content, &protected.strings);
    }
    let mut content = protected.content;
    for (index, string) in protected.strings.iter().enumerate() {
        content = replace_first(&content, &sentinel(index), string);
    }
    content
}

fn keep_complete_string_and_process_content(
    content: &str,
    process: impl FnOnce(&str) -> String,
) -> String {
    match protect_complete_strings(content) {
        None => process(content),
        Some(protected) => {
            let processed = process(&protected.content);
            restore_complete_strings(ProtectedContent {
                content: processed,
                ..protected
            })
        }
    }
}

// ─── Blocks ──────────────────────────────────────────────────────────────────

fn split_string_by_quotation(content: &str) -> Vec<String> {
    // With no quote there is no complete string to keep and nothing to split on.
    if !content.bytes().any(is_quote) && !has(content, SPLIT_SENTINEL_TEXT) {
        return vec![content.to_string()];
    }
    let joined = keep_complete_string_and_process_content(content, |content| {
        content
            .split(|ch: char| ch.is_ascii() && is_quote(ch as u8))
            .filter(|run| !run.is_empty())
            .collect::<Vec<_>>()
            .join(SPLIT_SENTINEL_TEXT)
    });
    joined
        .split(SPLIT_SENTINEL_TEXT)
        .map(str::to_string)
        .collect()
}

/// Drops everything up to the last `=` before the first `:@~(`, unless that `=` is inside a closed
/// `[…]`: `class=block` gives `block`, while the `=` of `block[data-x=a]` belongs to an attribute
/// selector. A `[` with no `]` after it closes nothing, so it protects no `=`.
fn trim_leading(content: &str) -> &str {
    let stop = content.find([':', '@', '~', '(']).unwrap_or(content.len());
    let head = &content.as_bytes()[..stop];
    let Some(last) = head.iter().rposition(|byte| *byte == b'=') else {
        return content;
    };
    let last_close = content.rfind(']').unwrap_or(0);
    let mut depth = 0usize;
    let mut equals = None;
    for (index, byte) in head[..=last].iter().enumerate() {
        match byte {
            b'[' if index < last_close => depth += 1,
            b']' => depth = depth.saturating_sub(1),
            b'=' if depth == 0 => equals = Some(index),
            _ => {}
        }
    }
    equals.map_or(content, |index| &content[index + 1..])
}

/// Strips a leading `name=` and trailing punctuation to a fixed point.
fn trim_string(content: &str) -> String {
    // With no quote there is no complete string to keep, and each pass only shortens a slice.
    if !content.bytes().any(is_quote) {
        let mut content = content;
        loop {
            let trimmed = trim_trailing(trim_leading(content));
            if trimmed.len() == content.len() || trimmed.is_empty() {
                return trimmed.to_string();
            }
            content = trimmed;
        }
    }
    let mut content = content.to_string();
    loop {
        let before = content.clone();
        content = keep_complete_string_and_process_content(&content, |content| {
            trim_trailing(trim_leading(content)).to_string()
        });
        if before == content || content.is_empty() {
            return content;
        }
    }
}

/// The inner text of every string in `content`, and of the strings inside those, in order.
fn peel_complete_string(content: &str, strings: &mut Vec<String>, seen: &mut HashSet<String>) {
    let bytes = content.as_bytes();
    let mut from = 0;
    while let Some((start, end)) = next_complete_string(bytes, from) {
        let inner = &content[start + 1..end - 1];
        if seen.insert(inner.to_string()) {
            strings.push(inner.to_string());
        }
        peel_complete_string(inner, strings, seen);
        from = end;
    }
}

// ─── Exclusion ───────────────────────────────────────────────────────────────

/// `/(?:^[\w\-()]+:\S+)|(?:^[\w-]+\(\S+\))|(?:^[\w-]+)/`: the last alternative takes any token
/// starting with `[\w-]`; the first also takes a leading run of `[\w\-()]` ending in `:` and a
/// non-whitespace character.
fn keep_token(content: &str) -> bool {
    let bytes = content.as_bytes();
    let Some(&first) = bytes.first() else {
        return false;
    };
    if is_word(first) || first == b'-' {
        return true;
    }
    let run = bytes
        .iter()
        .take_while(|byte| is_word(**byte) || matches!(byte, b'-' | b'(' | b')'))
        .count();
    run > 0
        && bytes.get(run) == Some(&b':')
        && content[run + 1..]
            .chars()
            .next()
            .is_some_and(|ch| !is_js_whitespace(ch))
}

/// Where `calc\(.*\)|\d+(?:UNITS)?` can end when it starts at `start`.
fn wxh_side_ends(content: &str, start: usize) -> Vec<usize> {
    let rest = &content[start..];
    let mut ends = Vec::new();
    if let Some(body) = rest.strip_prefix("calc(") {
        for (offset, ch) in body.char_indices() {
            if crate::js::is_line_terminator(ch) {
                break;
            }
            if ch == ')' {
                ends.push(start + 5 + offset + 1);
            }
        }
    }
    let digits = rest.bytes().take_while(u8::is_ascii_digit).count();
    if digits > 0 {
        let after = start + digits;
        ends.push(after);
        for unit in VALUE_UNITS.iter() {
            if content[after..].starts_with(unit) {
                ends.push(after + unit.len());
            }
        }
    }
    ends
}

/// `^(?:calc\(.*\)|\d+(?:UNITS)?)x(?:calc\(.*\)|\d+(?:UNITS)?)$`
fn keep_wxh(content: &str) -> bool {
    wxh_side_ends(content, 0).into_iter().any(|end| {
        content.as_bytes().get(end) == Some(&b'x')
            && wxh_side_ends(content, end + 1).contains(&content.len())
    })
}

const AT_RULE_KEYWORDS: [&str; 13] = [
    "charset",
    "import",
    "namespace",
    "media",
    "supports",
    "document",
    "page",
    "font-face",
    "keyframes",
    "counter-style",
    "font-feature-values",
    "property",
    "layer",
];

/// `^@(?:ts-[^\s]+|charset|…|layer|[^/]+\/.*)$`
fn is_at_rule_like(content: &str) -> bool {
    let Some(rest) = content.strip_prefix('@') else {
        return false;
    };
    if let Some(ts) = rest.strip_prefix("ts-")
        && !ts.is_empty()
        && !ts.chars().any(is_js_whitespace)
    {
        return true;
    }
    if AT_RULE_KEYWORDS.contains(&rest) {
        return true;
    }
    rest.find('/')
        .is_some_and(|slash| slash > 0 && !has_line_terminator(&rest[slash + 1..]))
}

/// `/<\w+>|<\/\w+>/`
fn has_tag(content: &str) -> bool {
    let bytes = content.as_bytes();
    bytes.iter().enumerate().any(|(index, byte)| {
        if *byte != b'<' {
            return false;
        }
        let name = if bytes.get(index + 1) == Some(&b'/') {
            index + 2
        } else {
            index + 1
        };
        let length = bytes[name.min(bytes.len())..]
            .iter()
            .take_while(|byte| is_word(**byte))
            .count();
        length > 0 && bytes.get(name + length) == Some(&b'>')
    })
}

/// `/^~\/.+.\w+$/`: after `~/`, at least three UTF-16 code units on one line ending in `\w`.
fn is_home_path(content: &str) -> bool {
    let Some(rest) = content.strip_prefix("~/") else {
        return false;
    };
    utf16_len(rest) >= 3
        && !has_line_terminator(rest)
        && rest.as_bytes().last().is_some_and(|byte| is_word(*byte))
}

/// `/^\w+:\/\//`
fn is_url(content: &str) -> bool {
    let word = content.bytes().take_while(|byte| is_word(*byte)).count();
    word > 0 && content[word..].starts_with("://")
}

/// Rejected when any of these hold, in this order.
fn is_rejected(content: &str) -> bool {
    content.ends_with(';')
        || has_tag(content)
        || has(content, "${")
        || has(content, "{{")
        || is_at_rule_like(content)
        || is_home_path(content)
        || content.starts_with("$(")
        || is_url(content)
        || has(content, ":[")
        || has(content, "**")
        || has(content, "function(")
}

fn need_exclude(content: &str) -> bool {
    if content.is_empty() {
        return true;
    }
    // Structural keep-or-reject: if no keep pattern matches, this string does not look like a class.
    if !has_brace_group(content) && !keep_token(content) && !keep_wxh(content) {
        return true;
    }
    content.starts_with(SENTINEL_PREFIX)
        || is_rejected(content)
        || has_object_argument(content)
        || has_parenthesized_arrow(content)
}

fn has_unclosed_brackets(content: &str) -> bool {
    let mut stack = Vec::new();
    for byte in content.bytes() {
        match byte {
            b'(' | b'[' | b'{' => stack.push(byte),
            b')' | b']' | b'}' => {
                let expected = match byte {
                    b')' => b'(',
                    b']' => b'[',
                    _ => b'{',
                };
                if stack.pop() != Some(expected) {
                    return true;
                }
            }
            _ => {}
        }
    }
    !stack.is_empty()
}

fn check_to_exclude(content: &str) -> bool {
    let protected = protect_complete_strings(content);
    let check_content = protected
        .as_ref()
        .map_or(content, |protected| protected.content.as_str());
    if let Some(group_body) = get_group_body(check_content) {
        // The engine skips empty declarations, as from a trailing `;` (`{pl:8px;}`), so they
        // decide nothing; a group with no declaration at all generates nothing.
        let mut declarations = group_body
            .split(';')
            .filter(|declaration| !declaration.is_empty())
            .peekable();
        return declarations.peek().is_none() || declarations.any(need_exclude);
    }
    need_exclude(check_content) || has_unclosed_brackets(content)
}

// ─── Pre-exclude ─────────────────────────────────────────────────────────────

/// `/["'`]|\/[*/]|<!--|<style|\$\{|import|require|\n(?:export|function|class)/`: text without a
/// match passes pre-exclude and placeholder removal unchanged.
fn may_pre_exclude(content: &str) -> bool {
    let bytes = content.as_bytes();
    may_hold_trigger(bytes) && holds_trigger(bytes)
}

/// Whether `bytes` holds a part of some trigger: a cheap pass that rules out most class lists.
/// Without branches or an early exit, it compiles to SIMD.
fn may_hold_trigger(bytes: &[u8]) -> bool {
    // `q` stands for `require`, and `im` for `import`.
    let single = bytes.iter().fold(0, |found, &byte| {
        found
            | u8::from(byte == b'"')
            | u8::from(byte == b'\'')
            | u8::from(byte == b'`')
            | u8::from(byte == b'<')
            | u8::from(byte == b'$')
            | u8::from(byte == b'\n')
            | u8::from(byte == b'q')
    });
    let nexts = bytes.get(1..).unwrap_or_default();
    let pair = bytes.iter().zip(nexts).fold(0, |found, (&byte, &next)| {
        found
            | (u8::from(byte == b'i') & u8::from(next == b'm'))
            | (u8::from(byte == b'/') & (u8::from(next == b'/') | u8::from(next == b'*')))
    });
    single | pair != 0
}

fn holds_trigger(bytes: &[u8]) -> bool {
    bytes.iter().enumerate().any(|(index, &byte)| {
        let rest = &bytes[index + 1..];
        match byte {
            b'"' | b'\'' | b'`' => true,
            b'/' => matches!(rest.first(), Some(b'*' | b'/')),
            b'<' => rest.starts_with(b"!--") || rest.starts_with(b"style"),
            b'$' => rest.first() == Some(&b'{'),
            b'i' => rest.starts_with(b"mport"),
            b'r' => rest.starts_with(b"equire"),
            b'\n' => {
                rest.starts_with(b"export")
                    || rest.starts_with(b"function")
                    || rest.starts_with(b"class")
            }
            _ => false,
        }
    })
}

fn pre_exclude(content: &str) -> String {
    keep_complete_string_and_process_content(content, |content| {
        let content = remove_block_comments(content);
        let content = remove_html_comments(&content);
        let content = remove_line_comments(&content);
        let content = remove_style_tags(&content);
        let content = remove_imports_from(&content);
        let content = remove_import_calls(&content);
        let content = remove_require_calls(&content);
        remove_decorators(&content)
    })
}

// ─── Public API ──────────────────────────────────────────────────────────────

/// The candidates one whitespace-free block yields, in order, after exclusion. They depend on the
/// block's text alone, so callers may cache them by block.
pub fn extract_block_candidates(block: &str) -> Vec<String> {
    let mut candidates: Vec<String> = Vec::new();
    let mut seen: HashSet<String> = HashSet::new();
    let mut add = |candidate: String| {
        if seen.insert(candidate.clone()) {
            candidates.push(candidate);
        }
    };
    for split in split_string_by_quotation(block) {
        add(trim_string(&split));
    }
    let mut peeled = Vec::new();
    peel_complete_string(block, &mut peeled, &mut HashSet::new());
    for peel in peeled {
        for split in split_string_by_quotation(&peel) {
            add(trim_string(&split));
        }
    }
    candidates.retain(|candidate| !candidate.is_empty() && !check_to_exclude(candidate));
    candidates
}

/// Text extraction over one file at a time, keeping what the files share. Most text repeats blocks
/// (the same classes on many elements and in many files), and a block's candidates depend on its
/// text alone, so each distinct block is read once. Each distinct candidate has an id, so telling
/// whether the file already has it compares a number instead of hashing its text again.
#[derive(Debug, Default)]
pub struct Extractor {
    /// Each block's candidates, as a range of `block_candidates`.
    blocks: FastHashMap<Box<str>, (usize, usize)>,
    block_candidates: Vec<u32>,
    ids: FastHashMap<Rc<str>, u32>,
    /// By id: the candidate's text, and the last file that added it.
    texts: Vec<Rc<str>>,
    added_in: Vec<u32>,
    file: u32,
    /// The current file's candidates in order, without duplicates.
    candidates: Vec<u32>,
}

impl Extractor {
    /// Blocks kept before a new file clears them, which bounds memory in long-running hosts.
    pub const BLOCK_LIMIT: usize = 50_000;

    pub fn new() -> Self {
        Self::default()
    }

    /// Starts a file: no candidates yet. What earlier files taught stays, up to the limit; ids are
    /// in use while a file is read, so only a new file may clear them.
    pub fn start(&mut self) {
        if self.blocks.len() >= Self::BLOCK_LIMIT || self.file == u32::MAX {
            *self = Self::default();
        }
        self.file += 1;
        self.candidates.clear();
    }

    /// Adds the candidates `content` yields to the current file, in order; one already there keeps
    /// its place. Splits on ASCII whitespace only, as the DOM splits a class list: a no-break
    /// space joins classes.
    pub fn add(&mut self, content: &str) {
        let excluded;
        let content = if may_pre_exclude(content) {
            excluded = remove_template_placeholders(&pre_exclude(content));
            excluded.as_str()
        } else {
            content
        };
        let bytes = content.as_bytes();
        let mut start = 0;
        for end in 0..=bytes.len() {
            if end == bytes.len() || is_ascii_whitespace(bytes[end]) {
                if end > start {
                    // ASCII whitespace ends every block, so both ends are character boundaries.
                    self.add_block(&content[start..end]);
                }
                start = end + 1;
            }
        }
    }

    fn add_block(&mut self, block: &str) {
        let (from, to) = match self.blocks.get(block) {
            Some(&range) => range,
            None => self.read_block(block),
        };
        for &id in &self.block_candidates[from..to] {
            let added_in = &mut self.added_in[id as usize];
            if *added_in != self.file {
                *added_in = self.file;
                self.candidates.push(id);
            }
        }
    }

    #[cold]
    fn read_block(&mut self, block: &str) -> (usize, usize) {
        let from = self.block_candidates.len();
        for candidate in extract_block_candidates(block) {
            let id = match self.ids.get(candidate.as_str()) {
                Some(&id) => id,
                None => {
                    let id = self.texts.len() as u32;
                    let text: Rc<str> = candidate.into();
                    self.ids.insert(Rc::clone(&text), id);
                    self.texts.push(text);
                    self.added_in.push(0);
                    id
                }
            };
            self.block_candidates.push(id);
        }
        let range = (from, self.block_candidates.len());
        self.blocks.insert(block.into(), range);
        range
    }

    /// The current file's candidates, in order and without duplicates.
    pub fn candidates(&self) -> impl ExactSizeIterator<Item = &str> {
        self.candidates.iter().map(|&id| &*self.texts[id as usize])
    }

    /// How many candidates the current file has.
    pub fn len(&self) -> usize {
        self.candidates.len()
    }

    pub fn is_empty(&self) -> bool {
        self.candidates.is_empty()
    }
}

/// Class-like candidates in `content` (HTML, JSX, TS, Vue, Svelte, MDX), unvalidated, in order.
pub fn extract_class_candidates(content: &str) -> Vec<String> {
    let mut extractor = Extractor::new();
    extractor.start();
    extractor.add(content);
    extractor.candidates().map(str::to_string).collect()
}
