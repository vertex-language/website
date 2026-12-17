# The vertex command

Create, build, run, test and manage modules.

`vertex` is the one command you use day to day. It resolves `vs.mod` and `vs.sum` and invokes the compiler, `vsc`, for you.

| Command | What it does |
| :--- | :--- |
| `vertex new NAME [--lib \| --macro]` | Create a new application, library or procedural macro module |
| `vertex init [--lib \| --macro]` | Initialize the current folder as a module |
| `vertex build [--release]` | Compile the module, its programs and its dependencies |
| `vertex run [DIR \| FILE.vs]` | Build and run a program, or a single `.vs` file |
| `vertex test [FILTER…]` | Build and run tests (including `devDeps`) |
| `vertex add SPEC [-F FEAT] [--dev]` | Add a dependency (`http`, `@owner/repo`, `../path`, or `--git URL`) |
| `vertex remove NAME` | Remove a dependency from `vs.mod` |
| `vertex update [NAME]` | Update git dependencies and rewrite `vs.sum` |
| `vertex sync` | Download and verify everything in `vs.sum` without building |
| `vertex tree` | Display the resolved dependency tree |
| `vertex clean` | Remove `target/` |

Global flags: `-F` / `--features`, `--all-features`, `--no-default-features`, `--locked`, `--offline`.

## Run a program

```bash
vertex run                      # the program in this folder
vertex run ./examples/hello     # another program in the module
vertex run hello.vs             # a single file
vertex run -- --port 8080       # pass arguments after --
```

## Release builds

`--release` turns on optimizations. Builds go to `target/`.

## GPU programs

A program with `kernel func`s needs nothing extra: `vertex run` builds its kernels for the GPU and puts them in the executable.

```bash
vertex run                        # on this machine's GPU, or the CPU without one
VERTEX_GPU=cpu vertex run         # on the CPU fallback
VERTEX_GPU=hip vertex run         # force AMD ROCm HIP on Linux
vertex run --gpu-check            # on the CPU, checking for data races
vertex test --gpu-check
```

See [Run code on the GPU](/docs/gpu).

## Targets

`vsc` builds native programs for these targets, and `--target` builds for another one.

| System | Targets |
| :--- | :--- |
| macOS | `aarch64-apple-darwin`, `x86_64-apple-darwin` |
| Linux | `x86_64-unknown-linux-gnu`, `aarch64-unknown-linux-gnu` |
| Windows | `x86_64-pc-windows-msvc`, `aarch64-pc-windows-msvc` |
| Android | `aarch64-linux-android` |
| GPUs | `air64-apple-macos14` (Metal), `nvptx64-nvidia-cuda` (NVIDIA), `amdgcn-amd-amdhsa` (AMD HIP) |
