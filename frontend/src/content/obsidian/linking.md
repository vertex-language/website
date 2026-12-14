# Objects and linking

Obsidian writes object files, static libraries, executables and shared libraries itself: every format, for every target, with no system linker.

## Formats

| Output | Format | Targets |
| --- | --- | --- |
| Object files | ELF, Mach-O, PE/COFF | Linux, macOS, Windows |
| Static libraries | `.a` archives, `.lib` | All |
| Executables | ELF, Mach-O, PE32+, static or dynamic | Linux, macOS, Windows |
| Shared libraries | `.so`, `.dylib`, `.dll` | Linux, macOS, Windows |
| WebAssembly | Wasm binary | `wasm32` |
| LLVM bitcode | `.bc` | For tools that read it |
| Metal libraries | `.metallib` | Apple GPUs |

## Object files

```bash
obsidian compile main.obs -O2 -o main.o
```

```rust
let bytes = obsidian::compile_module_to_object_opt(&mut module, OptLevel::Default);
```

## Executables

`build` compiles every input, links them, and writes a program:

```bash
obsidian build main.obs util.obs -O2 -o app
```

| Option | Effect |
| --- | --- |
| *(none)* | A static executable |
| `--dynamic` | Link against the system's shared C library |
| `--pie` | A position-independent executable |
| `--entry=<name>` | Start somewhere other than `main` |
| `--lib=<path[:sym1,sym2]>` | Link a library, optionally importing only the named symbols |
| `--no-sign` | Skip ad-hoc code signing on macOS |

On macOS, executables are ad-hoc signed so they run on Apple Silicon straight away. They load at any address under ASLR, with chained fixups for every pointer, and support thread-locals.

## Windows without an SDK

A Windows program imports each function from a named DLL. Obsidian reads the DLLs themselves, from the link's search directories and then `System32`, instead of import libraries from an SDK, so linking needs no Visual Studio and no `link.exe`. To link a Windows program on another system, point `OBSIDIAN_WINDOWS_SYSTEM_DIR` at a copy of a `System32` folder.

Frames of a page or more probe each page as they grow, as Windows requires, so a large frame can't skip the stack's guard page.

## Shared libraries

```bash
obsidian build lib.obs -O2 --shared --soname=libmath.so.1 -o libmath.so
```

Exported functions are the library's public symbols.

## Static libraries

```rust
let archive = obsidian::compile_modules_to_archive(&[
    ("math", &math_module),
    ("strings", &strings_module),
]);
std::fs::write("libtools.a", archive)?;
```

## Debug info and unwinding

Objects and executables carry:

- **DWARF line tables**, from the source locations attached to instructions, so debuggers and profilers map addresses to lines
- **`.eh_frame` unwind tables** on ELF and Mach-O, and **`.pdata`/`.xdata`** on Windows
- **`__unwind_info`** in arm64 macOS executables, so backtraces, crash reports and profilers walk every frame
- **Exception tables** for `call.unwind` landing pads, in the Itanium format

## Link-time optimization

Several modules can be merged and optimized as one before code generation. Whole-program optimization devirtualizes calls it can see the targets of and drops symbols nothing uses.
