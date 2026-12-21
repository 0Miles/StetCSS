//! The strings the binding returns; `packages/source/src/binding.ts` decodes them.

use stet_css_source::{ClassCandidates, HtmlScript};

/// Candidates joined by `\n`, appended to `out`. A candidate never holds ASCII whitespace, since
/// text extraction splits on it, so `split('\n')` gives them back; no candidates add nothing.
pub fn candidates<'a>(out: &mut String, list: impl IntoIterator<Item = &'a str>) {
    for (index, candidate) in list.into_iter().enumerate() {
        if index > 0 {
            out.push('\n');
        }
        out.push_str(candidate);
    }
}

/// The script count, then each script's `at` and the UTF-16 length of its text, each ended by
/// `\n`, followed by the text itself; then the class candidates as [`candidates`] writes them.
/// Script text can hold anything, so it is read by length.
pub fn html_classes(classes: &ClassCandidates, scripts: &[HtmlScript]) -> String {
    let mut out = String::new();
    out.push_str(&scripts.len().to_string());
    out.push('\n');
    for script in scripts {
        out.push_str(&script.at.to_string());
        out.push('\n');
        out.push_str(&script.content.encode_utf16().count().to_string());
        out.push('\n');
        out.push_str(&script.content);
    }
    candidates(&mut out, classes.iter());
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn writes_scripts_by_length_then_candidates() {
        let mut classes = ClassCandidates::new();
        classes.add_str("a");
        classes.add_str("b:1");
        let scripts = [
            HtmlScript {
                at: 0,
                content: "x\n😀".into(),
            },
            HtmlScript {
                at: 2,
                content: "y".into(),
            },
        ];
        assert_eq!(
            html_classes(&classes, &scripts),
            "2\n0\n4\nx\n😀2\n1\nya\nb:1"
        );
        assert_eq!(html_classes(&ClassCandidates::new(), &[]), "0\n");
        let mut out = String::new();
        candidates(&mut out, []);
        assert_eq!(out, "");
    }
}
