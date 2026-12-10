# Quickstart

Install Vertex, write your first program, and run it in a few minutes.

Vertex is a general-purpose language for AI, cloud, systems and apps. It compiles to fast, native code, and it checks ownership and borrowing at compile time, so programs are memory safe and free of data races before they ever run.

## Install Vertex

Vertex is built from source. You need `git` and [rustup](https://rustup.rs), which fetches the toolchain the compiler builds with. The installer builds the compiler, `vsc`, and the module tool, `vertex`, then puts them in `~/.vertex` with the standard library.

```bash
git clone https://github.com/vertex-language/vertex
cd vertex && ./x install
```

Add the `bin` folder to your `PATH` (the installer prints the line for your shell), then check that it worked:

```bash
export PATH="$HOME/.vertex/bin:$PATH"
vertex --version
```

See [Install Vertex](/docs/install) for Windows, custom locations and updating.

## Write your first program

Create a file called `hello.vs`:

```snippet:hello
```

A program starts at `func main()` in package `main`. `println` formats and prints a line.

## Run it

```bash
vertex run hello.vs
```

`vertex run` compiles the file to a native program and runs it. There is no virtual machine and no garbage collector.

## Create a module

Real projects live in a module: a folder with a `vs.mod` manifest. `vertex new` creates one with a `main.vs` ready to run.

```bash
vertex new hello
cd hello
vertex run
```

## Next steps

- [Key concepts](/docs/concepts): the ideas the rest of the language builds on
- [Values and types](/docs/values): start the language tour
- [Packages and modules](/docs/packages): how code is organized and shared
- [Packages](/packages): the standard library and official modules, with every function and type
