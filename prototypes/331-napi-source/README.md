# #331 prototype: Rust source extraction through napi

Throwaway code for the #331 gate. This branch is never merged; results and conclusions are on #331.

- `src/core.rs`: minimal HTML `class` extraction. It covers the paths the large fixtures take (ASCII-whitespace blocks, leading `name=` and trailing punctuation trim, keep and reject checks), and gives the same per-file output as TS on large-2000 (hash `201b1ce0bb1477c4`). Quotes, template placeholders, character references and script text are not ported.
- `src/node.rs`: the napi API shapes measured. `src/wasm.rs`: a raw Wasm ABI with no wasm-bindgen.
- `h.mjs <mode>`: one fresh Node process and one pass over large-2000, the same in-process method as #329. Verification hashing runs outside the timed region.
- `run.sh` / `run2.sh`: interleaved rounds. `runs*.txt`: raw output.

```bash
cargo build --release && cp target/release/libstet_source_proto.dylib ../proto.node
cargo build --release --target wasm32-unknown-unknown
```

The harness paths point at the session scratch directory: the large-2000 JSON from `benchmarks/fixtures/large.ts`, and the workspace written from it.
