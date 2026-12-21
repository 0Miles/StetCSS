//! A port of htmlparser2 12.0.0's `Tokenizer` (`src/Tokenizer.ts`) for the options
//! `extractHTMLClasses` uses: HTML mode, `decodeEntities: false`, self-closing tags not
//! recognized, one buffer written at once. Entity states, XML-only states and callbacks that
//! carry nothing the HTML extraction reads (comments, declarations) are left out; every state
//! transition is kept, so indices match the TS tokenizer's.

/// The events the parser reads. Indices are byte offsets into the buffer; a `start` of `-1` is
/// the TS tokenizer's unset section start, which it can hand to `ontext` at the end of input.
pub trait Callbacks {
    fn on_text(&mut self, start: isize, end: usize);
    fn on_open_tag_name(&mut self, start: usize, end: usize);
    fn on_open_tag_end(&mut self);
    fn on_self_closing_tag(&mut self);
    fn on_close_tag(&mut self, start: usize, end: usize);
    fn on_attrib_name(&mut self, start: usize, end: usize);
    fn on_attrib_data(&mut self, start: usize, end: usize);
    fn on_attrib_end(&mut self);
    /// A closed CDATA section, `end` already short of its `]]>`.
    fn on_cdata(&mut self, start: usize, end: usize);
    fn is_in_foreign_context(&self) -> bool;
    fn on_end(&mut self);
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum State {
    Text,
    BeforeTagName,
    InTagName,
    InSelfClosingTag,
    BeforeClosingTagName,
    InClosingTagName,
    AfterClosingTagName,
    BeforeAttributeName,
    InAttributeName,
    AfterAttributeName,
    BeforeAttributeValue,
    InAttributeValueDq,
    InAttributeValueSq,
    InAttributeValueNq,
    BeforeDeclaration,
    InDeclaration,
    BeforeComment,
    CdataSequence,
    DeclarationSequence,
    InSpecialComment,
    InCommentLike,
    SpecialStartSequence,
    InSpecialTag,
    InPlainText,
}

/// The TS tokenizer's `Sequences`, compared by identity there.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Sequence {
    Empty,
    Cdata,
    CdataEnd,
    CommentEnd,
    Doctype,
    IframeEnd,
    NoembedEnd,
    NoframesEnd,
    Plaintext,
    ScriptEnd,
    StyleEnd,
    TitleEnd,
    TextareaEnd,
    XmpEnd,
}

impl Sequence {
    fn bytes(self) -> &'static [u8] {
        match self {
            Sequence::Empty => b"",
            Sequence::Cdata => b"CDATA[",
            Sequence::CdataEnd => b"]]>",
            Sequence::CommentEnd => b"--!>",
            Sequence::Doctype => b"doctype",
            Sequence::IframeEnd => b"</iframe",
            Sequence::NoembedEnd => b"</noembed",
            Sequence::NoframesEnd => b"</noframes",
            Sequence::Plaintext => b"</plaintext",
            Sequence::ScriptEnd => b"</script",
            Sequence::StyleEnd => b"</style",
            Sequence::TitleEnd => b"</title",
            Sequence::TextareaEnd => b"</textarea",
            Sequence::XmpEnd => b"</xmp",
        }
    }

    fn len(self) -> usize {
        self.bytes().len()
    }

    /// The byte at `index`; past the end, none matches (`undefined` in TS).
    fn at(self, index: usize) -> Option<u8> {
        self.bytes().get(index).copied()
    }
}

/// `specialStartSequences`: the sequence an HTML tag name starting with this lowercase byte may
/// match. Index 2 of each is the name's first byte, so matching continues from index 3.
fn special_start_sequence(lower: u8) -> Option<Sequence> {
    match lower {
        b'i' => Some(Sequence::IframeEnd),
        b'n' => Some(Sequence::NoembedEnd),
        b'p' => Some(Sequence::Plaintext),
        b's' => Some(Sequence::ScriptEnd),
        b't' => Some(Sequence::TitleEnd),
        b'x' => Some(Sequence::XmpEnd),
        _ => None,
    }
}

fn is_whitespace(c: u8) -> bool {
    matches!(c, b' ' | b'\n' | b'\t' | b'\x0C' | b'\r')
}

fn is_end_of_tag_section(c: u8) -> bool {
    c == b'/' || c == b'>' || is_whitespace(c)
}

pub struct Tokenizer<'a> {
    buffer: &'a [u8],
    state: State,
    section_start: isize,
    index: usize,
    is_special: bool,
    current_sequence: Sequence,
    sequence_index: usize,
}

impl<'a> Tokenizer<'a> {
    pub fn new(buffer: &'a str) -> Self {
        Self {
            buffer: buffer.as_bytes(),
            state: State::Text,
            section_start: 0,
            index: 0,
            is_special: false,
            current_sequence: Sequence::Empty,
            sequence_index: 0,
        }
    }

    /// `parser.end(content)`: tokenizes the whole buffer, then the trailing data, then `on_end`.
    pub fn run(mut self, cbs: &mut impl Callbacks) {
        while self.index < self.buffer.len() {
            let c = self.buffer[self.index];
            match self.state {
                State::Text => self.state_text(cbs, c),
                State::InPlainText => self.index = self.buffer.len() - 1,
                State::SpecialStartSequence => self.state_special_start_sequence(cbs, c),
                State::InSpecialTag => self.state_in_special_tag(cbs, c),
                State::CdataSequence => self.state_cdata_sequence(c),
                State::DeclarationSequence => self.state_declaration_sequence(c),
                State::InAttributeValueDq => self.handle_in_attribute_value(cbs, c, b'"'),
                State::InAttributeName => self.state_in_attribute_name(cbs, c),
                State::InCommentLike => self.state_in_comment_like(cbs, c),
                State::InSpecialComment => self.state_in_special_comment(c),
                State::BeforeAttributeName => self.state_before_attribute_name(cbs, c),
                State::InTagName => self.state_in_tag_name(cbs, c),
                State::InClosingTagName => self.state_in_closing_tag_name(cbs, c),
                State::BeforeTagName => self.state_before_tag_name(cbs, c),
                State::AfterAttributeName => self.state_after_attribute_name(cbs, c),
                State::InAttributeValueSq => self.handle_in_attribute_value(cbs, c, b'\''),
                State::BeforeAttributeValue => self.state_before_attribute_value(cbs, c),
                State::BeforeClosingTagName => self.state_before_closing_tag_name(c),
                State::AfterClosingTagName => self.state_after_closing_tag_name(c),
                State::InAttributeValueNq => self.state_in_attribute_value_no_quotes(cbs, c),
                State::InSelfClosingTag => self.state_in_self_closing_tag(cbs, c),
                State::InDeclaration => self.state_in_declaration(c),
                State::BeforeDeclaration => self.state_before_declaration(c),
                State::BeforeComment => self.state_before_comment(c),
            }
            self.index += 1;
        }
        self.cleanup(cbs);
        self.handle_trailing_data(cbs);
        cbs.on_end();
    }

    fn section_start(&self) -> usize {
        self.section_start as usize
    }

    fn set_section_start(&mut self, start: usize) {
        self.section_start = start as isize;
    }

    fn state_text(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'<' || self.fast_forward_to(b'<') {
            if self.index as isize > self.section_start {
                cbs.on_text(self.section_start, self.index);
            }
            self.state = State::BeforeTagName;
            self.set_section_start(self.index);
        }
    }

    fn enter_tag_body(&mut self) {
        if self.current_sequence == Sequence::Plaintext {
            self.current_sequence = Sequence::Empty;
            self.state = State::InPlainText;
        } else if self.is_special {
            self.state = State::InSpecialTag;
            self.sequence_index = 0;
        } else {
            self.state = State::Text;
        }
    }

    fn state_special_start_sequence(&mut self, cbs: &mut impl Callbacks, c: u8) {
        let lower = c | 0x20;

        // Still matching: check for an alternate sequence at branch points.
        if self.sequence_index < self.current_sequence.len() {
            if Some(lower) == self.current_sequence.at(self.sequence_index) {
                self.sequence_index += 1;
                return;
            }

            if self.sequence_index == 3 {
                if self.current_sequence == Sequence::ScriptEnd
                    && Some(lower) == Sequence::StyleEnd.at(3)
                {
                    self.current_sequence = Sequence::StyleEnd;
                    self.sequence_index = 4;
                    return;
                }
                if self.current_sequence == Sequence::TitleEnd
                    && Some(lower) == Sequence::TextareaEnd.at(3)
                {
                    self.current_sequence = Sequence::TextareaEnd;
                    self.sequence_index = 4;
                    return;
                }
            } else if self.sequence_index == 4
                && self.current_sequence == Sequence::NoembedEnd
                && Some(lower) == Sequence::NoframesEnd.at(4)
            {
                self.current_sequence = Sequence::NoframesEnd;
                self.sequence_index = 5;
                return;
            }
        } else if is_end_of_tag_section(c) {
            // Full match on a valid tag boundary: keep the sequence.
            self.sequence_index = 0;
            self.state = State::InTagName;
            self.state_in_tag_name(cbs, c);
            return;
        }

        // No match: abandon special-tag detection.
        self.is_special = false;
        self.current_sequence = Sequence::Empty;
        self.sequence_index = 0;
        self.state = State::InTagName;
        self.state_in_tag_name(cbs, c);
    }

    fn state_cdata_sequence(&mut self, c: u8) {
        if Some(c) == Sequence::Cdata.at(self.sequence_index) {
            self.sequence_index += 1;
            if self.sequence_index == Sequence::Cdata.len() {
                self.state = State::InCommentLike;
                self.current_sequence = Sequence::CdataEnd;
                self.sequence_index = 0;
                self.set_section_start(self.index + 1);
            }
        } else {
            self.sequence_index = 0;
            self.state = State::InSpecialComment;
            self.state_in_special_comment(c);
        }
    }

    /// Skips to the next `c` after the current index; without one, stops at the last byte.
    fn fast_forward_to(&mut self, c: u8) -> bool {
        self.index += 1;
        while self.index < self.buffer.len() {
            if self.buffer[self.index] == c {
                return true;
            }
            self.index += 1;
        }
        self.index = self.buffer.len() - 1;
        false
    }

    fn emit_comment(&mut self) {
        self.sequence_index = 0;
        self.set_section_start(self.index + 1);
        self.state = State::Text;
    }

    fn state_in_comment_like(&mut self, cbs: &mut impl Callbacks, c: u8) {
        let comment = self.current_sequence == Sequence::CommentEnd;
        if comment
            && self.sequence_index <= 1
            && self.index as isize == self.section_start + self.sequence_index as isize
            && c == b'>'
        {
            // Abruptly closed empty HTML comment.
            self.emit_comment();
        } else if comment && self.sequence_index == 2 && c == b'>' {
            // `!` is optional here, so the same sequence also accepts `-->`.
            self.emit_comment();
        } else if comment && self.sequence_index == self.current_sequence.len() - 1 && c != b'>' {
            self.sequence_index = usize::from(c == b'-');
        } else if Some(c) == self.current_sequence.at(self.sequence_index) {
            self.sequence_index += 1;
            if self.sequence_index == self.current_sequence.len() {
                if self.current_sequence == Sequence::CdataEnd {
                    cbs.on_cdata(self.section_start(), self.index - 2);
                }
                self.sequence_index = 0;
                self.set_section_start(self.index + 1);
                self.state = State::Text;
            }
        } else if self.sequence_index == 0 {
            // Fast-forward to the first byte of the sequence.
            if self.fast_forward_to(self.current_sequence.bytes()[0]) {
                self.sequence_index = 1;
            }
        } else if Some(c) != self.current_sequence.at(self.sequence_index - 1) {
            // Allow long sequences, eg. `--->`, `]]]>`.
            self.sequence_index = 0;
        }
    }

    fn state_in_special_tag(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if self.sequence_index == self.current_sequence.len() {
            if is_end_of_tag_section(c) {
                let end_of_text = self.index - self.current_sequence.len();
                if self.section_start < end_of_text as isize {
                    cbs.on_text(self.section_start, end_of_text);
                }
                self.is_special = false;
                // Skip over the `</`.
                self.set_section_start(end_of_text + 2);
                self.state_in_closing_tag_name(cbs, c);
                return;
            }
            self.sequence_index = 0;
        }

        if Some(c | 0x20) == self.current_sequence.at(self.sequence_index) {
            self.sequence_index += 1;
        } else if self.sequence_index == 0 {
            // RCDATA tags (`<title>`, `<textarea>`) read on byte by byte to decode entities, which
            // `decodeEntities: false` turns off; raw text tags fast-forward to `<`.
            if self.current_sequence != Sequence::TitleEnd
                && self.current_sequence != Sequence::TextareaEnd
                && self.fast_forward_to(b'<')
            {
                self.sequence_index = 1;
            }
        } else {
            // A `<` sets the sequence index to 1; useful for eg. `<</script>`.
            self.sequence_index = usize::from(c == b'<');
        }
    }

    fn state_before_tag_name(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'!' {
            self.state = State::BeforeDeclaration;
            self.set_section_start(self.index + 1);
        } else if c == b'?' {
            self.state = State::InSpecialComment;
            self.set_section_start(self.index);
        } else if c.is_ascii_alphabetic() {
            self.set_section_start(self.index);
            let special = if cbs.is_in_foreign_context() {
                None
            } else {
                special_start_sequence(c | 0x20)
            };
            match special {
                None => self.state = State::InTagName,
                Some(sequence) => {
                    self.is_special = true;
                    self.current_sequence = sequence;
                    self.sequence_index = 3;
                    self.state = State::SpecialStartSequence;
                }
            }
        } else if c == b'/' {
            self.state = State::BeforeClosingTagName;
        } else {
            self.state = State::Text;
            self.state_text(cbs, c);
        }
    }

    fn state_in_tag_name(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if is_end_of_tag_section(c) {
            cbs.on_open_tag_name(self.section_start(), self.index);
            self.section_start = -1;
            self.state = State::BeforeAttributeName;
            self.state_before_attribute_name(cbs, c);
        }
    }

    fn state_before_closing_tag_name(&mut self, c: u8) {
        if is_whitespace(c) {
            self.state = State::InSpecialComment;
            self.set_section_start(self.index);
        } else if c == b'>' {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        } else {
            self.state = if c.is_ascii_alphabetic() {
                State::InClosingTagName
            } else {
                State::InSpecialComment
            };
            self.set_section_start(self.index);
        }
    }

    fn state_in_closing_tag_name(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if is_end_of_tag_section(c) {
            cbs.on_close_tag(self.section_start(), self.index);
            self.section_start = -1;
            self.state = State::AfterClosingTagName;
            self.state_after_closing_tag_name(c);
        }
    }

    fn state_after_closing_tag_name(&mut self, c: u8) {
        // Skip everything until `>`.
        if c == b'>' || self.fast_forward_to(b'>') {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        }
    }

    fn state_before_attribute_name(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'>' {
            cbs.on_open_tag_end();
            self.enter_tag_body();
            self.set_section_start(self.index + 1);
        } else if c == b'/' {
            self.state = State::InSelfClosingTag;
        } else if !is_whitespace(c) {
            self.state = State::InAttributeName;
            self.set_section_start(self.index);
        }
    }

    fn state_in_self_closing_tag(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'>' {
            cbs.on_self_closing_tag();
            self.set_section_start(self.index + 1);
            // Self-closing tags are not recognized, so text-only tags still enter their body.
            self.enter_tag_body();
        } else if !is_whitespace(c) {
            self.state = State::BeforeAttributeName;
            self.state_before_attribute_name(cbs, c);
        }
    }

    fn state_in_attribute_name(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'=' || is_end_of_tag_section(c) {
            cbs.on_attrib_name(self.section_start(), self.index);
            self.set_section_start(self.index);
            self.state = State::AfterAttributeName;
            self.state_after_attribute_name(cbs, c);
        }
    }

    fn state_after_attribute_name(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'=' {
            self.state = State::BeforeAttributeValue;
        } else if c == b'/' || c == b'>' {
            cbs.on_attrib_end();
            self.section_start = -1;
            self.state = State::BeforeAttributeName;
            self.state_before_attribute_name(cbs, c);
        } else if !is_whitespace(c) {
            cbs.on_attrib_end();
            self.state = State::InAttributeName;
            self.set_section_start(self.index);
        }
    }

    fn state_before_attribute_value(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if c == b'"' {
            self.state = State::InAttributeValueDq;
            self.set_section_start(self.index + 1);
        } else if c == b'\'' {
            self.state = State::InAttributeValueSq;
            self.set_section_start(self.index + 1);
        } else if !is_whitespace(c) {
            self.set_section_start(self.index);
            self.state = State::InAttributeValueNq;
            self.state_in_attribute_value_no_quotes(cbs, c);
        }
    }

    fn handle_in_attribute_value(&mut self, cbs: &mut impl Callbacks, c: u8, quote: u8) {
        if c == quote || self.fast_forward_to(quote) {
            cbs.on_attrib_data(self.section_start(), self.index);
            self.section_start = -1;
            cbs.on_attrib_end();
            self.state = State::BeforeAttributeName;
        }
    }

    fn state_in_attribute_value_no_quotes(&mut self, cbs: &mut impl Callbacks, c: u8) {
        if is_whitespace(c) || c == b'>' {
            cbs.on_attrib_data(self.section_start(), self.index);
            self.section_start = -1;
            cbs.on_attrib_end();
            self.state = State::BeforeAttributeName;
            self.state_before_attribute_name(cbs, c);
        }
    }

    fn state_before_declaration(&mut self, c: u8) {
        if c == b'[' {
            self.state = State::CdataSequence;
            self.sequence_index = 0;
        } else if c | 0x20 == b'd' {
            self.state = State::DeclarationSequence;
            self.current_sequence = Sequence::Doctype;
            self.sequence_index = 1;
        } else if c == b'>' {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        } else if c == b'-' {
            self.state = State::BeforeComment;
        } else {
            self.state = State::InSpecialComment;
        }
    }

    fn state_declaration_sequence(&mut self, c: u8) {
        if self.sequence_index == self.current_sequence.len() {
            self.state = State::InDeclaration;
            self.state_in_declaration(c);
        } else if Some(c | 0x20) == self.current_sequence.at(self.sequence_index) {
            self.sequence_index += 1;
        } else if c == b'>' {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        } else {
            self.state = State::InSpecialComment;
        }
    }

    fn state_in_declaration(&mut self, c: u8) {
        if c == b'>' || self.fast_forward_to(b'>') {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        }
    }

    fn state_before_comment(&mut self, c: u8) {
        if c == b'-' {
            self.state = State::InCommentLike;
            self.current_sequence = Sequence::CommentEnd;
            self.sequence_index = 0;
            self.set_section_start(self.index + 1);
        } else if c == b'>' {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        } else {
            self.state = State::InSpecialComment;
        }
    }

    fn state_in_special_comment(&mut self, c: u8) {
        if c == b'>' || self.fast_forward_to(b'>') {
            self.state = State::Text;
            self.set_section_start(self.index + 1);
        }
    }

    /// Emits the text or attribute value read up to the end of the buffer.
    fn cleanup(&mut self, cbs: &mut impl Callbacks) {
        if self.section_start == self.index as isize {
            return;
        }
        match self.state {
            State::Text | State::InPlainText => {}
            State::InSpecialTag if self.sequence_index == 0 => {}
            State::InAttributeValueDq | State::InAttributeValueSq | State::InAttributeValueNq => {
                cbs.on_attrib_data(self.section_start(), self.index);
                self.set_section_start(self.index);
                return;
            }
            _ => return,
        }
        cbs.on_text(self.section_start, self.index);
        self.set_section_start(self.index);
    }

    fn handle_trailing_data(&mut self, cbs: &mut impl Callbacks) {
        let end = self.buffer.len();
        match self.state {
            // Comments, CDATA (a bogus comment in HTML when unclosed) and declarations end here.
            State::InCommentLike
            | State::BeforeDeclaration
            | State::InSpecialComment
            | State::BeforeComment
            | State::CdataSequence
            | State::DeclarationSequence
            | State::InDeclaration => return,
            _ => {}
        }
        if self.section_start >= end as isize {
            return;
        }
        match self.state {
            // An unfinished opening or closing tag is dropped.
            State::InTagName
            | State::BeforeAttributeName
            | State::BeforeAttributeValue
            | State::AfterAttributeName
            | State::InAttributeName
            | State::InAttributeValueSq
            | State::InAttributeValueDq
            | State::InAttributeValueNq
            | State::InClosingTagName => {}
            _ => cbs.on_text(self.section_start, end),
        }
    }
}
