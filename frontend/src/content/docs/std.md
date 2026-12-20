# Standard library

What every program gets without asking.

Every program gets `core`, `alloc` and `std`. Their packages are imported by bare name, with no `std/` prefix: `import "fs"`, `import { HashMap } from "collections"`.

| Area | Packages |
| :--- | :--- |
| Core | `fmt` · `ops` · `num` · `mem` · `iter` · `any` · `cmp` · `hash` · `macros` |
| Data | `collections` · `rc` · `bytes` · `encoding/hex` · `encoding/base64` · `random` |
| System | `fs` · `path` · `io` · `env` · `process` · `signal` · `ffi` |
| Concurrency | `thread` · `sync` · `sync/atomic` · `channel` · `task` · `time` |
| Networking | `net` |
| GPU | `gpu` · `gpu/subgroup` · `gpu/cuda` · `gpu/metal` · `simd` |

## Always in scope

`Option`, `Result`, `Vec`, `Box`, `println`, `format`, `vec` and the common traits need no import.

## Official modules

Beyond the standard library, the Vertex project publishes 22 modules with bare names, added with `vertex add <name>`.

| Module | What it does |
| :--- | :--- |
| [`http`](/docs/http) | HTTP/1.1 clients and servers, with HTTPS |
| [`websocket`](/docs/websocket) | WebSocket clients and servers, on top of `http` |
| [`url`](/docs/url) | URLs, parsed the way browsers parse them |
| [`tls`](/docs/tls) | TLS 1.3 clients and servers with post-quantum key exchange |
| [`crypto`](/docs/crypto) | Hashes, ciphers, signatures, X.509 certificates and post-quantum keys |
| [`serial`, `json`, `indexmap`](/docs/serial) | `@derive(Serialize, Deserialize)`, JSON and insertion-ordered maps |
| [`regex`](/docs/regex) | Linear-time Unicode regular expressions and raw byte matching |
| [`tensor`](/docs/tensor) | N-dimensional arrays on Metal, CUDA, AMD HIP or the CPU |
| [`safetensors`](/docs/safetensors) | Zero-copy, memory-mapped `.safetensors` and sharded checkpoints |
| [`hf`](/docs/hf) | Community Hugging Face Hub client with `$HF_HUB_CACHE` |
| [`llm`](/docs/llm) | Run language models on your own machine |
| [`nn`, `tokenizer`, `jinja`, `gguf`](/docs/llm) | Model layers, tokenizers, chat templates and GGUF files |
| [`window`](/docs/window) | Windows, input, the clipboard and native dialogs |
| [`windows`, `darwin`](/docs/platforms) | Bindings to Win32 and to Apple's frameworks |
| [`quote`, `syntax`](/docs/macros) | Token templating and AST parsing for procedural macros |
