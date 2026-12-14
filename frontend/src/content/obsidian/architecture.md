# Architecture

How Obsidian is put together: one crate per stage, from IR to linked program, with no dependencies outside the repository.

## The pipeline

```text
.obs text · .obsbc bitcode · Rust builder API
        │
        ▼
  ir         SSA IR, verifier, parser and bitcode
  opt        optimization passes and LTO
  abi        calling conventions
  regalloc   register allocation
  codegen    instruction selection, per target
  isa        instruction encoding, per target
  obj        ELF · Mach-O · PE/COFF · Wasm · LLVM BC · MetalLib · archives · DWARF
        │
        ▼
  ld         executables and shared libraries     jit   in-memory execution
```

## Stages

1. **IR** (`obsidian-ir`). Frontends build SSA with the builder API or parse `.obs` text, and the verifier checks structure, types and dominance.
2. **Optimization** (`obsidian-opt`). Rounds of passes run to a fixed point: CFG simplification, scalar replacement of aggregates, `mem2reg`, memory optimization, simplification, constant propagation, common subexpression elimination, loop-invariant code motion, dead-code elimination, inlining and tail-call conversion.
3. **ABI and registers** (`obsidian-abi`, `obsidian-regalloc`). Lays out arguments and returns for each convention, computes live ranges, folds stack addresses into instructions, allocates general-purpose, paired and floating-point/SIMD registers, keeps values that live across calls in callee-saved registers, and coalesces loop block parameters.
4. **Instruction selection** (`obsidian-codegen-*`). Lowers every opcode for x86-64, AArch64, SystemZ and M68k, and for Apple and NVIDIA GPUs.
5. **Encoding** (`obsidian-isa-*`). Encodes machine instructions byte for byte, one crate per architecture.
6. **Objects** (`obsidian-obj`, `-elf`, `-macho`, `-coff`, `-wasm-bin`, `-llvm-bc`, `-metallib`, `-ar`, `-dwarf`). Writes sections, symbols, relocations, debug info and unwind tables in each format.
7. **Linking and running** (`obsidian-ld`, `obsidian-jit`). Links executables and shared libraries, or loads code into memory.

## Crates

| Crate | What it does |
| --- | --- |
| `obsidian` | Re-exports every stage, with one API for compiling, emitting and archiving |
| `obsidian-ir` | The IR, builder, printer, parser, bitcode and verifier |
| `obsidian-opt` | Optimization passes and link-time optimization |
| `obsidian-abi` | Calling conventions for every target |
| `obsidian-regalloc` | Liveness and linear-scan register allocation |
| `obsidian-codegen-x86`, `-aarch64`, `-systemz`, `-m68k` | Instruction selection for CPUs |
| `obsidian-codegen-air`, `-nvptx` | Kernels for Apple and NVIDIA GPUs |
| `obsidian-isa-x86`, `-aarch64`, `-systemz`, `-m68k` | Instruction encoders |
| `obsidian-obj` | The compiled artifact: sections, symbols, relocations |
| `obsidian-elf`, `-macho`, `-coff`, `-wasm-bin` | Object file writers |
| `obsidian-llvm-bc`, `obsidian-metallib` | LLVM bitcode and Metal library writers |
| `obsidian-ar` | Static archives |
| `obsidian-dwarf` | Line tables, unwind tables and exception tables |
| `obsidian-ld` | The linker |
| `obsidian-jit` | In-memory execution |
| `obsidian-cli` | The `obsidian` command |

## No standard library

Every crate except the JIT and the command-line tool is `#![no_std]`, using only `core` and `alloc`. Obsidian can be embedded anywhere Rust's `alloc` runs.

## In Vertex

`vsc`, the Vertex compiler, lowers Vertex to this IR and hands it to Obsidian. Obsidian writes the object files and, on macOS and Windows, links the executable itself, so a Vertex install there needs no Xcode or Visual Studio. On Linux, `vsc` links Obsidian's objects through the system C compiler. A program's GPU kernels go through Obsidian too: once for the GPU, as a `.metallib` or PTX, and once for the host CPU, as the fallback when there's no GPU.
