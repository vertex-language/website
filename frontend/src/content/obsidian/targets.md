# Targets

Obsidian builds native programs and libraries for three operating systems and four CPU architectures, and compute kernels for Apple and NVIDIA GPUs.

## CPUs

| Target | Architecture | ABI | Output |
| --- | --- | --- | --- |
| `aarch64-macos` | AArch64 | Darwin AAPCS64 | Mach-O |
| `x86_64-macos` | x86-64 | System V | Mach-O |
| `x86_64-linux` | x86-64 | System V | ELF |
| `aarch64-linux` | AArch64 | AAPCS64 | ELF |
| `x86_64-windows` | x86-64 | Win64 | PE/COFF |
| `aarch64-windows` | AArch64 | AAPCS64 | PE/COFF |
| `systemz-linux` | SystemZ (s390x) | s390x System V | ELF, big-endian |
| `m68k-bare` | Motorola 68000 | M68k | ELF32, big-endian |

## GPUs

| Target | GPU | Output |
| --- | --- | --- |
| `air64-macos13` to `air64-macos26` | Apple GPUs on macOS (AIR 2.5 to 2.8) | `.metallib` or `.air` |
| `air64-ios16` to `air64-ios26` | Apple GPUs on iOS | `.metallib` or `.air` |
| `air64-visionos1` to `air64-visionos26` | Apple GPUs on visionOS | `.metallib` or `.air` |
| `nvptx64-sm70` to `nvptx64-sm120` | NVIDIA GPUs (PTX) | `.ptx` |

See [GPU kernels](/obsidian/gpu).

## Choose a target

Name the target in the module:

```obs
target x86_64-linux
```

or spell it out:

```obs
target arch=aarch64, os=macos, abi=darwin
```

or override it when building:

```bash
obsidian build main.obs --target=x86_64-windows -o app.exe
```

In the library, pass a `Target` to `Module::new`:

```rust
use obsidian::ir::{Module, Target};

let linux = Module::new("app", Target::x86_64_linux());
let mac = Module::new("app", Target::aarch64_macos());
let metal = Module::new("kernels", Target::air64_macos(14, 0));
```

## Cross-compiling

Every target is built in: there's no SDK, sysroot or cross linker to install. A Mac can write Linux ELF executables and Windows PE files, and the other way around. To link against a system library, `--dynamic` and `--lib` name it; Obsidian writes the import without needing the library itself.

## What each target gets

- **Instruction selection** per CPU, using its idioms: address folding and `lea` on x86-64; shifted operands and paired loads and stores on AArch64; inline, PC-relative jump tables on both.
- **Its calling convention** for C calls, varargs, 128-bit integers, and two-value returns.
- **Register allocation** that knows the target's register files: general-purpose, pairs for `i128`, and floating-point and SIMD.
- **Thread-local storage** in the platform's model.
- **Unwind tables**: `.eh_frame` and the Itanium exception tables on ELF and Mach-O, and `.pdata` and `.xdata` on Windows.
- **Debug line tables** in DWARF.

The [instruction reference](/obsidian/instructions) lists every operation, all of which are lowered on x86-64 and AArch64.
