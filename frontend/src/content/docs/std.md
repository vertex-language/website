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

## Always in scope

`Option`, `Result`, `Vec`, `Box`, `println`, `format`, `vec` and the common traits need no import.

## Official modules

Beyond the standard library, the Vertex project publishes modules with bare names, like std's, added with `vertex add`. They're written in Vertex, with no C underneath.

| Module | What it does |
| :--- | :--- |
| [`http`](/docs/http) | HTTP/1.1 clients and servers, with HTTPS |
| [`crypto`](/docs/crypto) | Hashes, MACs, key derivation and authenticated encryption |
| [`tls`](/docs/tls) | TLS 1.3 clients and servers |
