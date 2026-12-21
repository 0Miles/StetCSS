//! Single-pass scans behind text extraction: `packages/source/src/extraction-scans.ts`. Each one
//! gives exactly the result of the backtracking regex named in its docblock, in linear time.

use crate::js::whitespace_len;

/// Protected string literals are replaced by `COMPLETE-STRING--<index>--`.
pub const SENTINEL_PREFIX: &str = "COMPLETE-STRING--";
pub const SENTINEL_SUFFIX: &str = "--";

const TRIM_TRAILING: &[u8] = b"([{\\:#=.";
const DECORATED_KEYWORDS: [&str; 3] = ["export", "function", "class"];

fn skip_whitespace(content: &str, mut index: usize) -> usize {
    loop {
        let len = whitespace_len(content, index);
        if len == 0 {
            return index;
        }
        index += len;
    }
}

fn find_from(content: &str, pattern: &str, from: usize) -> Option<usize> {
    content.get(from..)?.find(pattern).map(|index| from + index)
}

/// `content.lastIndexOf(pattern, from)`: the last occurrence starting at or before `from`.
fn rfind_at_or_before(content: &str, pattern: &str, from: usize) -> Option<usize> {
    let end = (from + pattern.len()).min(content.len());
    content.get(..end)?.rfind(pattern)
}

/// End of a `COMPLETE-STRING--\d+--` sentinel starting at `index`.
pub fn sentinel_end(content: &str, index: usize) -> Option<usize> {
    let rest = content.get(index..)?;
    let digits = rest.strip_prefix(SENTINEL_PREFIX)?;
    let count = digits.bytes().take_while(u8::is_ascii_digit).count();
    if count == 0 || !digits[count..].starts_with(SENTINEL_SUFFIX) {
        return None;
    }
    Some(index + SENTINEL_PREFIX.len() + count + SENTINEL_SUFFIX.len())
}

/// Finds the `)` that closes `\([^;\s]*\)` for the `(` at `paren`: the last `)` before the run of
/// characters other than `;` and whitespace ends. Every `(` inside one run shares the run's end.
struct ParenRunScanner<'a> {
    content: &'a str,
    run_start: usize,
    run_end: usize,
    last_close: Option<usize>,
    scanned: bool,
}

impl<'a> ParenRunScanner<'a> {
    fn new(content: &'a str) -> Self {
        Self {
            content,
            run_start: 0,
            run_end: 0,
            last_close: None,
            scanned: false,
        }
    }

    fn close_of(&mut self, paren: usize) -> Option<usize> {
        if !self.scanned || paren < self.run_start || paren >= self.run_end {
            let bytes = self.content.as_bytes();
            let mut end = paren + 1;
            let mut last_close = None;
            while end < bytes.len() && bytes[end] != b';' && whitespace_len(self.content, end) == 0
            {
                if bytes[end] == b')' {
                    last_close = Some(end);
                }
                end += 1;
            }
            self.scanned = true;
            self.run_start = paren;
            self.run_end = end;
            self.last_close = last_close;
        }
        self.last_close.filter(|close| *close > paren)
    }
}

/// Removes every match `next(from)` returns, each the first `(start, end)` at or after `from`.
fn remove_matches(content: &str, mut next: impl FnMut(usize) -> Option<(usize, usize)>) -> String {
    let mut out = String::new();
    let mut pos = 0;
    let mut matched = false;
    while let Some((start, end)) = next(pos) {
        out.push_str(&content[pos..start]);
        pos = end;
        matched = true;
    }
    if !matched {
        return content.to_string();
    }
    out.push_str(&content[pos..]);
    out
}

/// `content.replace(/[([{\\:#=.]+$/, '')`
pub fn trim_trailing(content: &str) -> &str {
    content.trim_end_matches(|ch: char| ch.is_ascii() && TRIM_TRAILING.contains(&(ch as u8)))
}

/// `/\S*\{\S*\}/.test(content)`: a `{` followed by a `}` with no whitespace between.
pub fn has_brace_group(content: &str) -> bool {
    let Some(first) = content.find('{') else {
        return false;
    };
    let mut open = false;
    for ch in content[first..].chars() {
        if ch == '{' {
            open = true;
        } else if ch == '}' {
            if open {
                return true;
            }
        } else if open && crate::js::is_js_whitespace(ch) {
            open = false;
        }
    }
    false
}

/// `/\(.*\)=>/.test(content)`: a `(` before a `)=>` on the same line.
pub fn has_parenthesized_arrow(content: &str) -> bool {
    let Some(last) = content.rfind(")=>") else {
        return false;
    };
    let mut open = false;
    for (index, ch) in content.char_indices() {
        if index > last {
            break;
        }
        if crate::js::is_line_terminator(ch) {
            open = false;
        } else if ch == ')' && open && content[index..].starts_with(")=>") {
            return true;
        } else if ch == '(' {
            open = true;
        }
    }
    false
}

/// `/\(\{[^}]*\}/.test(content)`: a `({` with a `}` anywhere after it.
pub fn has_object_argument(content: &str) -> bool {
    content
        .find("({")
        .is_some_and(|open| content[open + 2..].contains('}'))
}

/// `/{(.*)}/.exec(content)?.[1]`: on the first line where a `{` has a `}` after it, everything
/// between the line's first `{` and its last `}`.
pub fn get_group_body(content: &str) -> Option<&str> {
    let first = content.find('{')?;
    let mut open: Option<usize> = None;
    let mut close: Option<usize> = None;
    let mut chars = content[first..]
        .char_indices()
        .map(|(index, ch)| (first + index, Some(ch)));
    loop {
        let (index, ch) = chars.next().unwrap_or((content.len(), None));
        match ch {
            None => return close.map(|close| &content[open.unwrap_or(0) + 1..close]),
            Some(ch) if crate::js::is_line_terminator(ch) => {
                if let Some(close) = close {
                    return Some(&content[open.unwrap_or(0) + 1..close]);
                }
                open = None;
                close = None;
            }
            Some('{') => {
                if open.is_none() {
                    open = Some(index);
                }
            }
            Some('}') if open.is_some() => close = Some(index),
            Some(_) => {}
        }
    }
}

/// Removes each `opener … closer` span, the first `closer` after the opener ending it. With
/// `tag_end`, the opener runs on to the first `tag_end`.
fn remove_spans(content: &str, opener: &str, closer: &str, tag_end: Option<&str>) -> String {
    remove_matches(content, |from| {
        let start = find_from(content, opener, from)?;
        let mut body_start = start + opener.len();
        if let Some(tag_end) = tag_end {
            body_start = find_from(content, tag_end, body_start)? + tag_end.len();
        }
        let close = find_from(content, closer, body_start)?;
        Some((start, close + closer.len()))
    })
}

/// `content.replace(/\/\*(?:(?!\*\/)[\S\s])*\*\//g, '')`
pub fn remove_block_comments(content: &str) -> String {
    remove_spans(content, "/*", "*/", None)
}

/// `content.replace(/<!--(?:(?!-->)[\S\s])*-->/g, '')`
pub fn remove_html_comments(content: &str) -> String {
    remove_spans(content, "<!--", "-->", None)
}

/// `content.replace(/<style[^>]*>(?:(?!<\/style>)[\S\s])*<\/style>/g, '')`
pub fn remove_style_tags(content: &str) -> String {
    remove_spans(content, "<style", "</style>", Some(">"))
}

/// `content.replace(/\/\/.*/g, '')`
pub fn remove_line_comments(content: &str) -> String {
    remove_matches(content, |from| {
        let start = find_from(content, "//", from)?;
        Some((start, line_end_of(content, start + 2)))
    })
}

fn line_end_of(content: &str, index: usize) -> usize {
    content[index..]
        .char_indices()
        .find(|(_, ch)| crate::js::is_line_terminator(*ch))
        .map_or(content.len(), |(offset, _)| index + offset)
}

/// `content.replace(/import.*from\s*COMPLETE-STRING--\d+--/g, '')`: from an `import` to the
/// sentinel after the last `from` on its line that has one.
pub fn remove_imports_from(content: &str) -> String {
    remove_matches(content, |from| {
        let mut start = find_from(content, "import", from);
        while let Some(import) = start {
            let line_end = line_end_of(content, import);
            let mut keyword = line_end
                .checked_sub(4)
                .and_then(|at| rfind_at_or_before(content, "from", at));
            while let Some(at) = keyword {
                if at < import + 6 {
                    break;
                }
                if let Some(end) = sentinel_end(content, skip_whitespace(content, at + 4)) {
                    return Some((import, end));
                }
                keyword = at
                    .checked_sub(1)
                    .and_then(|before| rfind_at_or_before(content, "from", before));
            }
            start = find_from(content, "import", line_end);
        }
        None
    })
}

/// `content.replace(/import\s*(?:COMPLETE-STRING--\d+--|\([^;\s]*\))/g, '')`
pub fn remove_import_calls(content: &str) -> String {
    let mut parens = ParenRunScanner::new(content);
    remove_matches(content, |from| {
        let mut start = find_from(content, "import", from);
        while let Some(import) = start {
            let index = skip_whitespace(content, import + 6);
            if let Some(end) = sentinel_end(content, index) {
                return Some((import, end));
            }
            if content.as_bytes().get(index) == Some(&b'(')
                && let Some(close) = parens.close_of(index)
            {
                return Some((import, close + 1));
            }
            start = find_from(content, "import", import + 1);
        }
        None
    })
}

/// `content.replace(/(?:require|import)\([^;\s]*\)/g, '')`
pub fn remove_require_calls(content: &str) -> String {
    let mut parens = ParenRunScanner::new(content);
    // Each callee's next occurrence, searched again only once passed: one search per callee would
    // rescan to the end of a long run without the other.
    // `None` before the first search; `Some(None)` once no later occurrence exists.
    let mut next: [(&str, Option<Option<usize>>); 2] = [("require(", None), ("import(", None)];
    remove_matches(content, |from| {
        let mut search = from;
        loop {
            for (name, at) in next.iter_mut() {
                let stale = match at {
                    None => true,
                    Some(Some(position)) => *position < search,
                    Some(None) => false,
                };
                if stale {
                    *at = Some(find_from(content, name, search));
                }
            }
            let callee = next
                .iter()
                .filter_map(|(name, at)| at.flatten().map(|at| (at, name.len())))
                .min()?;
            let paren = callee.0 + callee.1 - 1;
            if let Some(close) = parens.close_of(paren) {
                return Some((callee.0, close + 1));
            }
            search = callee.0 + callee.1;
        }
    })
}

/// `content.replace(/(?:@.*\n)+(?:export|function|class)/g, '')`: from an `@` through the lines that
/// start with `@` right after it, when the next line starts with one of the keywords.
pub fn remove_decorators(content: &str) -> String {
    let has_decorated_line = DECORATED_KEYWORDS
        .iter()
        .any(|keyword| content.contains(&format!("\n{keyword}")));
    if !content.contains('@') || !has_decorated_line {
        return content.to_string();
    }
    // Lines split at `\n` only; `break_end` is the end of each line's last other line terminator.
    let mut starts = vec![0usize];
    let mut break_end: Vec<Option<usize>> = vec![None];
    for (index, ch) in content.char_indices() {
        if ch == '\n' {
            starts.push(index + 1);
            break_end.push(None);
        } else if crate::js::is_line_terminator(ch) {
            *break_end.last_mut().unwrap() = Some(index + ch.len_utf8());
        }
    }
    let line_count = starts.len();
    let bytes = content.as_bytes();
    let mut run_end = vec![0usize; line_count + 1];
    run_end[line_count] = content.len();
    for line in (0..line_count).rev() {
        let start = starts[line];
        let ends_with_newline = line + 1 < line_count;
        let no_other_break = break_end[line].is_none_or(|end| end <= start);
        run_end[line] = if ends_with_newline && bytes.get(start) == Some(&b'@') && no_other_break {
            run_end[line + 1]
        } else {
            start
        };
    }
    let mut line = 0;
    // The first `@` at or after the last searched position, so each `@` is found once.
    let mut next_at: Option<usize> = None;
    remove_matches(content, |from| {
        while line + 1 < line_count && starts[line + 1] <= from {
            line += 1;
        }
        while line + 1 < line_count {
            let search_from = from.max(starts[line]).max(break_end[line].unwrap_or(0));
            let at = match next_at {
                Some(at) if at >= search_from => at,
                _ => {
                    next_at = find_from(content, "@", search_from);
                    next_at?
                }
            };
            if at >= starts[line + 1] - 1 {
                line += 1;
                continue;
            }
            let keyword_start = run_end[line + 1];
            if let Some(keyword) = DECORATED_KEYWORDS
                .iter()
                .find(|keyword| content[keyword_start..].starts_with(*keyword))
            {
                return Some((at, keyword_start + keyword.len()));
            }
            line += 1;
        }
        None
    })
}
