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

## Targets

`vsc` builds native programs for macOS, Linux, Windows and Android.
