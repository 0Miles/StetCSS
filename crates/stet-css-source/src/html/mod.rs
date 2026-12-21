//! HTML extraction: a port of `scanHTMLClasses` from `packages/source/src/adapters/html.ts`,
//! with htmlparser2 12.0.0's `Parser` (`src/Parser.ts`) and `Tokenizer` underneath.
//!
//! Script text goes back to the caller instead of through a JavaScript parser: TS extracts it
//! with OXC and merges it in at `HtmlScript::at` (`extractHTMLClasses`).

mod tokenizer;

use crate::character_reference::decode_html_attribute_value;
use crate::extract::{BlockCache, ClassCandidates, add_class_candidates};
use crate::hash::FastHashSet;
use tokenizer::{Callbacks, Tokenizer};

/// The text of a `<script>` element, taken when its outermost one closes.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct HtmlScript {
    /// How many of `HtmlClasses::classes` come before this script's candidates.
    pub at: usize,
    pub content: String,
}

/// The candidates of every class attribute, in order and without repeats, and the script text
/// to extract and merge in between them.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct HtmlClasses {
    pub classes: Vec<String>,
    pub scripts: Vec<HtmlScript>,
}

/// Reads an HTML file the way `scanHTMLClasses` does: class attributes through
/// `decode_html_attribute_value` and text extraction, script text as written.
pub fn scan_html_classes(content: &str) -> HtmlClasses {
    scan_html_classes_with_cache(content, &mut BlockCache::new())
}

/// [`scan_html_classes`], with the block cache of text extraction kept by the caller: the TS
/// extractor shares one cache across every file.
pub fn scan_html_classes_with_cache(content: &str, cache: &mut BlockCache) -> HtmlClasses {
    let mut classes = ClassCandidates::new();
    let scripts = scan_html_classes_into(content, cache, &mut classes);
    HtmlClasses {
        classes: classes.into_vec(),
        scripts,
    }
}

/// [`scan_html_classes_with_cache`], adding the class candidates to `classes`, which should
/// start empty since `HtmlScript::at` counts it, and returning the scripts. The candidates stay
/// shared with `cache`, so a caller that encodes them copies their text once.
pub fn scan_html_classes_into(
    content: &str,
    cache: &mut BlockCache,
    classes: &mut ClassCandidates,
) -> Vec<HtmlScript> {
    let mut parser = Parser::new(content, Handler::new(cache, classes));
    Tokenizer::new(content).run(&mut parser);
    parser.handler.scripts
}

/// The `Parser` callbacks `scanHTMLClasses` passes.
struct Handler<'c> {
    classes: &'c mut ClassCandidates,
    cache: &'c mut BlockCache,
    added_class_strings: FastHashSet<Box<str>>,
    script_depth: usize,
    script_content: String,
    scripts: Vec<HtmlScript>,
}

impl<'c> Handler<'c> {
    fn new(cache: &'c mut BlockCache, classes: &'c mut ClassCandidates) -> Self {
        Self {
            classes,
            cache,
            added_class_strings: FastHashSet::default(),
            script_depth: 0,
            script_content: String::new(),
            scripts: Vec::new(),
        }
    }

    fn on_open_tag(&mut self, name: &str, class: Option<&str>) {
        if name == "script" {
            self.script_depth += 1;
            return;
        }
        // The parser hands the value over as written; the browser reads its character references.
        let Some(class) = class.filter(|class| !class.is_empty()) else {
            return;
        };
        let decoded;
        let value = if class.contains('&') {
            decoded = decode_html_attribute_value(class);
            decoded.as_str()
        } else {
            class
        };
        // `addClassStringOnce`: a value added before adds nothing.
        if !self.added_class_strings.contains(value) {
            self.added_class_strings.insert(value.into());
            add_class_candidates(self.classes, self.cache, value);
        }
    }

    fn on_text(&mut self, text: &str) {
        if self.script_depth > 0 {
            self.script_content.push_str(text);
        }
    }

    fn on_close_tag(&mut self, name: &str) {
        if name != "script" {
            return;
        }
        self.script_depth = self.script_depth.saturating_sub(1);
        if self.script_depth == 0 {
            self.flush_script();
        }
    }

    fn on_end(&mut self) {
        self.flush_script();
    }

    fn flush_script(&mut self) {
        if self.script_content.is_empty() {
            return;
        }
        self.scripts.push(HtmlScript {
            at: self.classes.len(),
            content: std::mem::take(&mut self.script_content),
        });
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum ForeignContext {
    None,
    Svg,
    MathMl,
}

fn implies_close(name: &str) -> &'static [&'static str] {
    const FORM_TAGS: &[&str] = &[
        "input", "option", "optgroup", "select", "button", "datalist", "textarea",
    ];
    const P_TAG: &[&str] = &["p"];
    const HEADING_TAGS: &[&str] = &["h1", "h2", "h3", "h4", "h5", "h6", "p"];
    const TABLE_SECTION_TAGS: &[&str] = &["thead", "tbody"];
    const DDT_TAGS: &[&str] = &["dd", "dt"];
    const RTP_TAGS: &[&str] = &["rt", "rp"];
    match name {
        "tr" => &["tr", "th", "td"],
        "th" => &["th"],
        "td" => &["thead", "th", "td"],
        "body" => &["head", "link", "script"],
        "a" => &["a"],
        "li" => &["li"],
        "p" => P_TAG,
        "h1" | "h2" | "h3" | "h4" | "h5" | "h6" => HEADING_TAGS,
        "select" | "input" | "output" | "button" | "datalist" | "textarea" => FORM_TAGS,
        "option" => &["option"],
        "optgroup" => &["optgroup", "option"],
        "dd" | "dt" => DDT_TAGS,
        "address" | "article" | "aside" | "blockquote" | "details" | "div" | "dl" | "fieldset"
        | "figcaption" | "figure" | "footer" | "form" | "header" | "hr" | "main" | "nav" | "ol"
        | "pre" | "section" | "table" | "ul" => P_TAG,
        "rt" | "rp" => RTP_TAGS,
        "tbody" | "tfoot" => TABLE_SECTION_TAGS,
        _ => &[],
    }
}

fn is_void_element(name: &str) -> bool {
    matches!(
        name,
        "area"
            | "base"
            | "basefont"
            | "br"
            | "col"
            | "command"
            | "embed"
            | "frame"
            | "hr"
            | "img"
            | "input"
            | "isindex"
            | "keygen"
            | "link"
            | "meta"
            | "param"
            | "source"
            | "track"
            | "wbr"
    )
}

fn is_foreign_context_element(name: &str) -> bool {
    matches!(name, "math" | "svg")
}

/// Elements that integrate HTML content within SVG or MathML, in SVG-adjusted casing.
fn is_html_integration_element(name: &str) -> bool {
    matches!(
        name,
        "mi" | "mo" | "mn" | "ms" | "mtext" | "annotation-xml" | "foreignObject" | "desc" | "title"
    )
}

fn svg_tag_name_adjustment(name: &str) -> Option<&'static str> {
    Some(match name {
        "altglyph" => "altGlyph",
        "altglyphdef" => "altGlyphDef",
        "altglyphitem" => "altGlyphItem",
        "animatecolor" => "animateColor",
        "animatemotion" => "animateMotion",
        "animatetransform" => "animateTransform",
        "clippath" => "clipPath",
        "feblend" => "feBlend",
        "fecolormatrix" => "feColorMatrix",
        "fecomponenttransfer" => "feComponentTransfer",
        "fecomposite" => "feComposite",
        "feconvolvematrix" => "feConvolveMatrix",
        "fediffuselighting" => "feDiffuseLighting",
        "fedisplacementmap" => "feDisplacementMap",
        "fedistantlight" => "feDistantLight",
        "fedropshadow" => "feDropShadow",
        "feflood" => "feFlood",
        "fefunca" => "feFuncA",
        "fefuncb" => "feFuncB",
        "fefuncg" => "feFuncG",
        "fefuncr" => "feFuncR",
        "fegaussianblur" => "feGaussianBlur",
        "feimage" => "feImage",
        "femerge" => "feMerge",
        "femergenode" => "feMergeNode",
        "femorphology" => "feMorphology",
        "feoffset" => "feOffset",
        "fepointlight" => "fePointLight",
        "fespecularlighting" => "feSpecularLighting",
        "fespotlight" => "feSpotLight",
        "fetile" => "feTile",
        "feturbulence" => "feTurbulence",
        "foreignobject" => "foreignObject",
        "glyphref" => "glyphRef",
        "lineargradient" => "linearGradient",
        "radialgradient" => "radialGradient",
        "textpath" => "textPath",
        _ => return None,
    })
}

/// JavaScript's `toLowerCase`, with an ASCII fast path.
fn to_lower_case(name: &str) -> String {
    if name.is_ascii() {
        name.to_ascii_lowercase()
    } else {
        name.to_lowercase()
    }
}

/// htmlparser2's `Parser` in HTML mode, reduced to the state `scanHTMLClasses` reads: the open
/// element stack, the foreign context stack, and each opening tag's first `class` attribute.
struct Parser<'a, 'c> {
    buffer: &'a str,
    tag_name: String,
    /// Whether the attribute being read is `class`: its name lowercased, as `toLowerCase` does,
    /// is `class`. No other character lowercases to these ASCII letters, so ASCII case folding
    /// decides it.
    attrib_is_class: bool,
    /// The value of a `class` attribute the opening tag still reads; other values are not kept.
    attrib_value: String,
    /// `attribs` in TS: `None` when the opening tag reports no `onopentag`; otherwise its first
    /// `class` value, once seen.
    attribs: Option<Option<String>>,
    /// The open elements; the last is the innermost (`stack[0]` in TS).
    stack: Vec<String>,
    /// The innermost context is last (`foreignContext[0]` in TS).
    foreign_context: Vec<ForeignContext>,
    handler: Handler<'c>,
}

impl<'a, 'c> Parser<'a, 'c> {
    fn new(buffer: &'a str, handler: Handler<'c>) -> Self {
        Self {
            buffer,
            tag_name: String::new(),
            attrib_is_class: false,
            attrib_value: String::new(),
            attribs: None,
            stack: Vec::new(),
            foreign_context: vec![ForeignContext::None],
            handler,
        }
    }

    /// Whether the attribute being read is the opening tag's first `class`.
    fn reads_class(&self) -> bool {
        self.attrib_is_class && self.attribs == Some(None)
    }

    fn current_foreign_context(&self) -> Option<ForeignContext> {
        self.foreign_context.last().copied()
    }

    fn read_tag_name(&self, start: usize, end: usize) -> String {
        let name = to_lower_case(&self.buffer[start..end]);
        if self.current_foreign_context() == Some(ForeignContext::Svg) {
            return svg_tag_name_adjustment(&name).map_or(name, str::to_string);
        }
        // Closing tags of SVG elements inside HTML integration points need the adjusted casing
        // to match the stack.
        if self.foreign_context.len() > 1
            && let Some(adjusted) = svg_tag_name_adjustment(&name)
            && self.stack.iter().any(|element| element == adjusted)
        {
            return adjusted.to_string();
        }
        if !self.is_in_foreign_context() && name == "image" {
            return "img".to_string();
        }
        name
    }

    fn emit_open_tag(&mut self, name: String) {
        self.tag_name = name;
        let name = self.tag_name.as_str();

        // The spec ignores a second `<form>` when one is already open.
        if name == "form" && self.stack.iter().any(|element| element == "form") {
            self.tag_name.clear();
            return;
        }

        let implied = implies_close(name);
        if !implied.is_empty() {
            while self
                .stack
                .last()
                .is_some_and(|element| implied.contains(&element.as_str()))
            {
                self.pop_element();
            }
        }
        let name = self.tag_name.as_str();
        if !is_void_element(name) {
            self.stack.push(name.to_string());
            if name == "svg" {
                self.foreign_context.push(ForeignContext::Svg);
            } else if name == "math" {
                self.foreign_context.push(ForeignContext::MathMl);
            } else if is_html_integration_element(name) {
                self.foreign_context.push(ForeignContext::None);
            }
        }
        self.attribs = Some(None);
    }

    fn end_open_tag(&mut self) {
        if let Some(class) = self.attribs.take() {
            self.handler.on_open_tag(&self.tag_name, class.as_deref());
        }
        // A void element closes at once; the handler reads only `script` closes.
        self.tag_name.clear();
    }

    fn pop_element(&mut self) {
        let element = self.stack.pop().unwrap();
        if is_foreign_context_element(&element) || is_html_integration_element(&element) {
            self.foreign_context.pop();
        }
        self.handler.on_close_tag(&element);
    }

    fn close_current_tag(&mut self) {
        let name = self.tag_name.clone();
        self.end_open_tag();
        // Self-closing tags are on the top of the stack.
        if self.stack.last() == Some(&name) {
            self.pop_element();
        }
    }
}

impl Callbacks for Parser<'_, '_> {
    fn on_text(&mut self, start: isize, end: usize) {
        let text = if start < 0 {
            // `getSlice(-1, end)` slices from the last UTF-16 unit, as `String.prototype.slice`
            // reads a negative start; an astral character's lone low surrogate becomes U+FFFD.
            match self.buffer.chars().next_back() {
                Some(last) if last.len_utf16() == 1 => {
                    &self.buffer[self.buffer.len() - last.len_utf8()..]
                }
                Some(_) => "\u{FFFD}",
                None => "",
            }
        } else {
            &self.buffer[start as usize..end]
        };
        self.handler.on_text(text);
    }

    fn on_open_tag_name(&mut self, start: usize, end: usize) {
        let name = self.read_tag_name(start, end);
        self.emit_open_tag(name);
    }

    fn on_open_tag_end(&mut self) {
        self.end_open_tag();
    }

    fn on_self_closing_tag(&mut self) {
        if self.is_in_foreign_context() {
            self.close_current_tag();
        } else {
            // Ignore the fact that the tag is self-closing.
            self.end_open_tag();
        }
    }

    fn on_close_tag(&mut self, start: usize, end: usize) {
        let name = self.read_tag_name(start, end);
        if !is_void_element(&name) {
            if let Some(position) = self.stack.iter().rposition(|element| *element == name) {
                while self.stack.len() > position {
                    self.pop_element();
                }
            } else if name == "p" {
                // Implicit open before close; its `onopentag` holds no class.
                self.emit_open_tag("p".to_string());
                self.close_current_tag();
            }
        }
        // `</br>` opens and closes a `br` with no attributes, which the handler never reads.
    }

    fn on_attrib_name(&mut self, start: usize, end: usize) {
        self.attrib_is_class = self.buffer[start..end].eq_ignore_ascii_case("class");
    }

    fn on_attrib_data(&mut self, start: usize, end: usize) {
        if self.reads_class() {
            self.attrib_value.push_str(&self.buffer[start..end]);
        }
    }

    fn on_attrib_end(&mut self) {
        // The first attribute of a name wins; the handler reads only `class`.
        if self.reads_class() {
            self.attribs = Some(Some(std::mem::take(&mut self.attrib_value)));
        }
    }

    fn on_cdata(&mut self, start: usize, end: usize) {
        // HTML reads CDATA as text in foreign content and as a comment elsewhere.
        if self.is_in_foreign_context() {
            let text = &self.buffer[start..end];
            self.handler.on_text(text);
        }
    }

    fn is_in_foreign_context(&self) -> bool {
        self.current_foreign_context() != Some(ForeignContext::None)
    }

    fn on_end(&mut self) {
        for element in std::mem::take(&mut self.stack).iter().rev() {
            self.handler.on_close_tag(element);
        }
        self.handler.on_end();
    }
}
