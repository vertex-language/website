# Standard library

What every program gets without asking.

Every program gets `core`, `alloc` and `std`. Their packages are imported by bare name, with no `std/` prefix: `import "fs"`, `import { HashMap } from "collections"`.

| Area | Packages |
| :--- | :--- |
| Core | `fmt` · `ops` · `num` · `mem` · `iter` |
| Data | `collections` · `rc` · `bytes` |
| System | `fs` · `io` · `env` · `process` · `ffi` |
| Concurrency | `thread` · `sync` · `channel` · `task` · `time` |
| Networking | `net` |
| GPU | `gpu` · `gpu/subgroup` · `simd` |

## Always in scope

`Option`, `Result`, `Vec`, `Box`, `println`, `format`, `vec` and the common traits need no import.

## Official modules

Beyond the standard library, the Vertex project publishes modules with bare names, like std's, added with `vertex add`. They're written in Vertex, with no C underneath.

| Module | What it does |
| :--- | :--- |
| [`http`](/docs/http) | HTTP/1.1 clients and servers, with HTTPS |
| [`websocket`](/docs/websocket) | WebSocket clients and servers, on top of `http` |
| [`url`](/docs/url) | URLs, parsed the way browsers parse them |
| [`crypto`](/docs/crypto) | Hashes, ciphers, signatures, post-quantum keys and certificates |
| [`tls`](/docs/tls) | TLS 1.3 clients and servers |
| [`tensor`](/docs/tensor) | N-dimensional arrays on the GPU or the CPU |
| [`window`](/docs/window) | Windows, input, the clipboard and native dialogs |
| [`windows`, `darwin`](/docs/platforms) | Bindings to Win32 and to Apple's frameworks |
