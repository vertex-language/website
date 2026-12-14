# The vertex command

Create, build, run and test modules.

`vertex` is the one command you use day to day. It calls the compiler, `vsc`, for you.

| Command | What it does |
| :--- | :--- |
| `vertex new NAME [--lib]` | Create a new module in folder `NAME` |
| `vertex init [--lib]` | Make the current folder a module |
| `vertex build [--release]` | Compile the module, its programs and its dependencies |
| `vertex run [DIR \| FILE.vs]` | Build and run a program, or a single `.vs` file |
| `vertex test [FILTER…]` | Build and run tests |
| `vertex add NAME --git URL` | Add a dependency to `vs.mod` |
| `vertex remove NAME` | Remove a dependency |
| `vertex update [NAME]` | Update git dependencies in `vs.sum` |
| `vertex clean` | Remove `target/` |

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
| GPUs | `air64-apple-macos14` (Metal), `nvptx64-nvidia-cuda` (NVIDIA) |
