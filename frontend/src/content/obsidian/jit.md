# Run code in memory

Compile IR and call it from the same process, without writing a file. The JIT maps code into executable memory, links it, and gives back function pointers.

## Turn it on

The JIT is behind the `jit` feature:

```toml
[dependencies]
obsidian = { git = "https://github.com/vertex-language/obsidian", features = ["jit"] }
```

## Compile and call a function

```rust
use obsidian::ir::{CallConv, Function, Module, Target, Type};
use obsidian::jit::JitModule;

// Build for the machine you're running on.
let mut module = Module::new("calc", Target::aarch64_macos());
let mut f = Function::export("double", &[Type::I64], &[Type::I64]);
f.set_call_conv(CallConv::C);
let [x] = f.params();
let two = f.i64_const(2);
let r = f.mul(Type::I64, x, two);
f.ret(&[r]);
module.add_function(f);

let artifact = obsidian::compile_module_to_artifact(&module);
let jit = JitModule::from_artifact(&artifact)?;

let double: unsafe extern "C" fn(i64) -> i64 = unsafe { jit.get_fn("double") }.expect("exported");
assert_eq!(unsafe { double(21) }, 42);
```

`get_fn` returns a typed function pointer, and `get_symbol_ptr` a raw address. Give a function the C calling convention to call it from Rust, and make sure the type you ask for matches its signature. A pointer from the JIT must not outlive the `JitModule`, which unmaps its pages when dropped.

## Call into the host

Code in the JIT can call functions in your program. Pass a resolver that maps each external name to an address:

```rust
extern "C" fn log_value(v: i64) {
    println!("value: {v}");
}

let jit = JitModule::from_artifact_with_resolver(&artifact, |name| match name {
    "log_value" => Some(log_value as *const u8),
    _ => None,
})?;
```

Each external call gets a trampoline next to the code, so a host function can be anywhere in the address space.

## From the command line

`obsidian run` compiles a file, loads it into memory and calls one function:

```bash
obsidian run sum.obs -O2 --fn=main
```

## How it works

- Pages are writable or executable, never both. On macOS the JIT uses `MAP_JIT` and invalidates the instruction cache; on Linux, `mmap` and `mprotect`; on Windows, `VirtualAlloc` and `VirtualProtect`.
- Relocations are patched in place, and a small table of addresses is built for symbols the code imports.
- Code is compiled for the machine it runs on: an artifact built for another architecture is refused.
