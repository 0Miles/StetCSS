fn main() {
    // Links the napi addon against the Node process it loads into; the Wasm build has no addon.
    if std::env::var("CARGO_CFG_TARGET_ARCH").as_deref() != Ok("wasm32") {
        napi_build::setup();
    }
}
