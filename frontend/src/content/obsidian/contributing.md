# Contributing

Report bugs, suggest features, and run the tests.

## Report a problem

Share bug reports and feature requests through [GitHub issues](https://github.com/vertex-language/obsidian/issues). For a code generation bug, include the `.obs` file, the target and the optimization level: `obsidian verify --strict` and `obsidian opt` usually narrow it down.

## Run the tests

```bash
cargo check --workspace --tests
cargo test --workspace
cargo check --features jit
```

The end-to-end tests in `tests/e2e_macos/` build, link and run real programs on macOS, including JIT tests that compile and call code in memory.

## Find your way around

- `crates/ir`: start here to add an instruction. Each opcode is defined once and printed, parsed and verified from that definition.
- `crates/codegen/<arch>`: lowering for one architecture.
- `crates/isa/<arch>`: encoders, tested against known byte sequences.
- `crates/obj/<format>`: one file format each.

See the [architecture](/obsidian/architecture) for how the stages fit together.

## License

Obsidian is dual-licensed under the MIT license and the Apache License, Version 2.0, at your option.
