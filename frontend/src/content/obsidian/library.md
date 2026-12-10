# Use the library

Build IR from Rust, check it, optimize it and emit an object file, assembly, an archive or GPU code, from your own compiler or tool.

## Add the dependency

Obsidian is a Rust library. The top-level `obsidian` crate re-exports every stage under one API:

```toml
[dependencies]
obsidian = { git = "https://github.com/vertex-language/obsidian" }
```

Turn on the `jit` feature to [run code in memory](/obsidian/jit).

## Build a function

Create a module for a target, build a function, verify the module, optimize it and emit an object file:

```rust
use obsidian::ir::{self, Function, Module, Target, Type};
use obsidian::opt::OptLevel;

let mut module = Module::new("demo", Target::aarch64_macos());

let mut func = Function::export("add_one", &[Type::I64], &[Type::I64]);
let [x] = func.params();
let one = func.i64_const(1);
let sum = func.add(Type::I64, x, one);
func.ret(&[sum]);

module.add_function(func);
ir::verify_module(&module).expect("valid Obsidian IR");

let object = obsidian::compile_module_to_object_opt(&mut module, OptLevel::Default);
std::fs::write("demo.o", object)?;
```

`func.params()` returns the entry block's parameters as an array, so they destructure straight into names.

## Loops and blocks

`new_block` creates a block with typed parameters, and `switch_to` moves the builder into it and returns those parameters:

```rust
use obsidian::ir;

let mut f = ir::Function::export("sum_to_n", &[ir::Type::I64], &[ir::Type::I64]);
let [n] = f.params();

let loop_bb = f.new_block("loop", &[ir::Type::I64, ir::Type::I64]);
let exit_bb = f.new_block("exit", &[ir::Type::I64]);

let zero = f.i64_const(0);
f.br(loop_bb, &[zero, zero]);

let [i, sum] = f.switch_to(loop_bb);
let next_sum = f.i64_add(sum, i);
let next_i = f.i64_add_imm(i, 1);
let more = f.i64_cmp(ir::IntCC::Ult, next_i, n);
f.br_if(more, loop_bb, &[next_i, next_sum], exit_bb, &[next_sum]);

let [total] = f.switch_to(exit_bb);
f.ret(&[total]);
```

Printing a function gives its `.obs` text, and parsing that text gives the same function back.

## Read and write text

```rust
use obsidian::ir;

let source = std::fs::read_to_string("main.obs")?;
let module = ir::parse_module(&source)?;
println!("{module}");
```

## Compile

| Function | Returns |
| --- | --- |
| `compile_module_to_object(&module)` | Object file bytes: ELF, Mach-O or COFF for the module's target |
| `compile_module_to_object_opt(&mut module, level)` | The same, after optimizing at `level` |
| `compile_module_to_asm(&module)` | Assembly text, for reading |
| `compile_module_to_artifact(&module)` | The compiled sections, symbols and relocations, before they're written in a file format |
| `emit_object_bytes(&artifact)` | An artifact written as an object file |
| `compile_modules_to_archive(&[(name, &module)])` | A static library (`.a` or `.lib`) |
| `compile_module_to_metallib(&module, &options)` | An Apple GPU `.metallib` |
| `compile_module_to_ptx(&module, &options)` | NVIDIA PTX text |

## Optimization levels

| Level | `OptLevel` | Use it for |
| --- | --- | --- |
| `-O0` | `None` | The fastest builds |
| `-O1` | `Basic` | Quick cleanup |
| `-O2` | `Default` | Release builds |
| `-O3` | `Aggressive` | The fastest code |
| `-Os` | `Size` | Smaller code |
| `-Oz` | `SizeMin` | The smallest code |

A function can override the module's level with `opt(none)`, `opt(size)`, `opt(minsize)` or `opt(speed)`, and take `inline(…)` and `cold` hints.

The optimizer runs scalar replacement of aggregates, `mem2reg`, sparse conditional constant propagation, common subexpression elimination, loop-invariant code motion, store-to-load forwarding, tail-call conversion, dead-code elimination, inlining and cold-code outlining. Link-time optimization merges modules to devirtualize calls and drop unused symbols.

## No standard library

The IR, optimizer, register allocator, code generators and object writers depend only on `core` and `alloc` (`#![no_std]`). Only the JIT and the command-line tool use `std`, so the backend can run inside an embedded tool, a kernel or a WebAssembly host.
