use stet_source_proto::core::{extract_html, Collector};
fn main() {
    let dir = std::env::args().nth(1).unwrap();
    let mut files: Vec<String> = std::fs::read_dir(&dir).unwrap().map(|e| std::fs::read_to_string(e.unwrap().path()).unwrap()).collect();
    files.sort();
    let bytes: usize = files.iter().map(|f| f.len()).sum();
    for _ in 0..5 {
        let t = std::time::Instant::now();
        let mut n = 0;
        for f in &files { let mut c = Collector::default(); extract_html(f, &mut c); n += c.out.len() }
        let t1 = t.elapsed();
        let t = std::time::Instant::now();
        let mut lt = 0usize;
        for f in &files { lt += f.bytes().filter(|&b| b == b'<').count() }
        println!("extract {:?} cands {} bytes {} | byte-scan {:?} {}", t1, n, bytes, t.elapsed(), lt);
    }
}
