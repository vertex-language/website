# Quickstart

Build Obsidian, write a program in its IR, and turn it into a native executable in a few minutes.

## Build Obsidian

Obsidian is written in Rust with no external dependencies. Install Rust 1.85 or newer with [rustup](https://rustup.rs), then build the command-line tool:

```bash
git clone https://github.com/vertex-language/obsidian
cd obsidian
cargo build --release -p obsidian-cli
```

The tool is written to `target/release/obsidian`. Put it on your `PATH`, or call it by its full path.

## Write a program

Programs reach Obsidian as IR: a module of functions in SSA form. Create a file called `hello.obs`. This one targets Apple Silicon Macs and prints a line with `puts` from the C library:

```obs
module @hello
target aarch64-macos

const @MSG: [17 x i8] = "Hello, Obsidian!\0", align=1
extern cc(c) fn @puts(%p0: ptr) -> i32

export fn @main() -> i32 {
entry:
    %v0 = ptr.sym @MSG
    %v1 = call @puts(%v0) -> i32
    %v2 = i32.const 0
    ret %v2
}
```

On an Intel Mac, Linux or Windows, change the `target` line to `x86_64-macos`, `x86_64-linux`, `aarch64-linux` or `x86_64-windows`.

## Build and run it

`build` compiles, links and writes an executable. `--dynamic` links against the system's C library:

```bash
obsidian build hello.obs -O2 --dynamic -o app
./app
```

```text
Linked dynamic executable (33268 bytes, entry=@main, macho) -> app
Hello, Obsidian!
```

No assembler, system linker or SDK is involved: Obsidian encodes the instructions, writes the Mach-O file and links it itself.

## Run without linking

`run` compiles a function into memory and calls it. Save this as `sum.obs`:

```obs
module @demo
target aarch64-macos

export fn @sum_to(%n: i64) -> i64 {
entry:
    %zero = i64.const 0
    br loop(%zero, %zero)

loop(%i: i64, %acc: i64):
    %more = i64.cmp.slt %i, %n
    br_if %more, body, exit

body:
    %acc2 = i64.add %acc, %i
    %one = i64.const 1
    %i2 = i64.add %i, %one
    br loop(%i2, %acc2)

exit:
    ret %acc
}

export fn @main() -> i64 {
entry:
    %n = i64.const 101
    %r = call @sum_to(%n) -> i64
    ret %r
}
```

```bash
obsidian run sum.obs -O2 --fn=main
```

```text
5050
```

## The command line

| Command | What it does |
| --- | --- |
| `obsidian verify main.obs --strict` | Check that the IR is well formed |
| `obsidian opt main.obs -O2 -o main.opt.obs` | Optimize IR and write the result as IR |
| `obsidian compile main.obs -O2 -o main.o` | Compile IR to an object file |
| `obsidian build a.obs b.obs -O2 -o app` | Compile and link one or more files into a program |
| `obsidian run main.obs -O2 --fn=main` | Optimize and run a function in memory |

`build` also takes:

| Option | What it does |
| --- | --- |
| `--target=<target>` | Build for another target than the one in the file |
| `--dynamic` | Link against the system's shared C library |
| `--pie` | Write a position-independent executable |
| `--shared [--soname=<name>]` | Write a shared library instead of an executable |
| `--lib=<path[:sym1,sym2]>` | Link a library, optionally importing only some symbols |
| `--entry=<name>` | Start at a function other than `main` |
| `--no-sign` | Skip ad-hoc code signing on macOS |

## Next steps

- [The IR](/obsidian/ir): types, instructions, blocks and the text format
- [Use the library](/obsidian/library): build IR from Rust and compile it in your own compiler
- [Targets](/obsidian/targets): every operating system, CPU and GPU Obsidian builds for
