use rustc_hash::FxHashSet;
fn main() {
    let dir = std::env::args().nth(1).unwrap();
    let files: Vec<String> = std::fs::read_dir(&dir).unwrap().map(|e| std::fs::read_to_string(e.unwrap().path()).unwrap()).collect();
    // Class values only, via simple find of class=".
    let vals: Vec<Vec<&str>> = files.iter().map(|f| f.split("class=\"").skip(1).map(|s| &s[..s.find('"').unwrap()]).collect()).collect();
    for _ in 0..3 {
        let t = std::time::Instant::now(); let mut n = 0;
        for v in &vals { for s in v { n += s.split_ascii_whitespace().count() } }
        let split = t.elapsed();
        let t = std::time::Instant::now();
        for v in &vals { let mut set = FxHashSet::default(); let mut out = Vec::new(); for s in v { for b in s.split_ascii_whitespace() { if set.insert(b) { out.push(b) } } } n += out.len() }
        let hash = t.elapsed();
        let t = std::time::Instant::now();
        for v in &vals { let mut set = FxHashSet::with_capacity_and_hasher(1024, Default::default()); let mut out = Vec::with_capacity(1024); for s in v { for b in s.split_ascii_whitespace() { if set.insert(b) { out.push(b) } } } n += out.len() }
        println!("split {:?} split+set {:?} presized {:?} {}", split, hash, t.elapsed(), n);
    }
}
