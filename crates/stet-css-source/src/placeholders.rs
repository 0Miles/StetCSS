//! Template-literal placeholders in text extraction. Parsed template literals
//! follow the same fragment rule in `packages/source/src/template-placeholders.ts`.

use crate::js::{is_ascii_whitespace, is_line_terminator};
use std::collections::HashSet;

/// An open template literal, or the code of an open placeholder with its unclosed `{` count.
enum Frame {
    Template,
    Code(usize),
}

/// A byte that joins the class touching a placeholder: neither a class-list separator nor a quote.
fn joins_class(byte: u8) -> bool {
    !is_ascii_whitespace(byte) && !matches!(byte, b'"' | b'\'' | b'`')
}

/// Where the class fragment that ends at `index` starts, no earlier than `from`.
fn fragment_start(bytes: &[u8], from: usize, mut index: usize) -> usize {
    while index > from && joins_class(bytes[index - 1]) {
        index -= 1;
    }
    index
}

/// Where the class fragment that starts at `index` ends: before a separator, a quote or the next `${`.
fn fragment_end(bytes: &[u8], mut index: usize) -> usize {
    while index < bytes.len() && joins_class(bytes[index]) && !bytes[index..].starts_with(b"${") {
        index += 1;
    }
    index
}

/// The index after the `'` or `"` string that starts at `index`; an unterminated one ends at its line.
fn quoted_string_end(content: &str, mut index: usize) -> usize {
    let bytes = content.as_bytes();
    let quote = bytes[index];
    index += 1;
    while index < bytes.len() {
        let byte = bytes[index];
        if byte == quote {
            return index + 1;
        }
        if crate::js::char_at(content, index).is_some_and(is_line_terminator) {
            return index;
        }
        if byte == b'\\' {
            index += 1;
        }
        index += 1;
    }
    bytes.len()
}

/// What `walk_placeholder` meets inside a placeholder expression.
enum Event {
    /// A `'` or `"` string in code, `[start, end)`.
    String(usize, usize),
    /// The opening backtick of a template literal in code.
    TemplateStart(usize),
    /// The closing backtick of a template literal.
    TemplateEnd(usize),
    /// The `$` of a placeholder in a template literal.
    PlaceholderStart(usize),
    /// The `}` that closes a placeholder in a template literal.
    PlaceholderEnd(usize),
}

/// Walks the expression of a placeholder from `index`, just after its `${`, and returns the index
/// of the `}` that closes it. `None` when none does, or at a `${` in code.
fn walk_placeholder(
    content: &str,
    mut index: usize,
    mut visit: impl FnMut(Event),
) -> Option<usize> {
    let bytes = content.as_bytes();
    let mut frames = vec![Frame::Code(0)];
    while index < bytes.len() {
        let byte = bytes[index];
        match frames.last_mut()? {
            Frame::Template => {
                if byte == b'\\' {
                    index += 1;
                } else if byte == b'`' {
                    frames.pop();
                    visit(Event::TemplateEnd(index));
                } else if bytes[index..].starts_with(b"${") {
                    visit(Event::PlaceholderStart(index));
                    frames.push(Frame::Code(0));
                    index += 1;
                }
            }
            Frame::Code(braces) => {
                if bytes[index..].starts_with(b"${") {
                    return None;
                } else if byte == b'"' || byte == b'\'' {
                    let end = quoted_string_end(content, index);
                    visit(Event::String(index, end));
                    index = end - 1;
                } else if byte == b'`' {
                    frames.push(Frame::Template);
                    visit(Event::TemplateStart(index));
                } else if byte == b'{' {
                    *braces += 1;
                } else if byte == b'}' {
                    if *braces > 0 {
                        *braces -= 1;
                    } else {
                        frames.pop();
                        if frames.is_empty() {
                            return Some(index);
                        }
                        visit(Event::PlaceholderEnd(index));
                    }
                }
            }
        }
        index += 1;
    }
    None
}

/// Pushes to `parts` the strings and template literals of the placeholder whose `$` is at `start`,
/// each followed by a space, without the placeholders of those templates and the fragments
/// touching them. Returns its closing `}`, or `None` with `unclosed` holding the placeholders
/// still open inside it.
fn read_placeholder<'a>(
    content: &'a str,
    start: usize,
    parts: &mut Vec<&'a str>,
    unclosed: &mut Vec<usize>,
) -> Option<usize> {
    let bytes = content.as_bytes();
    let mut text_start = start;
    walk_placeholder(content, start + 2, |event| match event {
        Event::String(string_start, string_end) => {
            parts.extend([&content[string_start..string_end], " "])
        }
        Event::TemplateStart(index) => text_start = index,
        Event::TemplateEnd(index) => parts.extend([&content[text_start..index + 1], " "]),
        Event::PlaceholderStart(index) => {
            parts.extend([
                &content[text_start..fragment_start(bytes, text_start, index)],
                " ",
            ]);
            unclosed.push(index);
        }
        Event::PlaceholderEnd(index) => {
            unclosed.pop();
            text_start = fragment_end(bytes, index + 1);
        }
    })
}

fn find_placeholder(content: &str, from: usize) -> Option<usize> {
    content.get(from..)?.find("${").map(|index| from + index)
}

/// Replaces each closed template-literal placeholder `${…}` with the strings its expression holds,
/// and drops the class fragments touching it. An unclosed `${` stays text.
pub fn remove_template_placeholders(content: &str) -> String {
    let Some(mut start) = find_placeholder(content, 0) else {
        return content.to_string();
    };
    let bytes = content.as_bytes();
    let mut parts: Vec<&str> = Vec::new();
    // `${` left open inside an unclosed placeholder: their own walk would fail too.
    let mut unclosed: HashSet<usize> = HashSet::new();
    let mut open: Vec<usize> = Vec::new();
    let mut pos = 0;
    loop {
        if !unclosed.contains(&start) {
            let mark = parts.len();
            // The text before it is filled in once the placeholder closes.
            parts.extend(["", " "]);
            open.clear();
            if let Some(end) = read_placeholder(content, start, &mut parts, &mut open) {
                parts[mark] = &content[pos..fragment_start(bytes, pos, start)];
                pos = fragment_end(bytes, end + 1);
                match find_placeholder(content, pos) {
                    Some(next) => {
                        start = next;
                        continue;
                    }
                    None => break,
                }
            }
            parts.truncate(mark);
            unclosed.extend(open.iter().copied());
        }
        match find_placeholder(content, start + 2) {
            Some(next) => start = next,
            None => break,
        }
    }
    parts.push(&content[pos..]);
    parts.concat()
}
