# Quickstart

Install Vertex, write your first program, and run it in a few minutes.

Vertex is a general-purpose language for AI, cloud, systems and apps. It compiles to fast, native code, and it checks ownership and borrowing at compile time, so programs are memory safe and free of data races before they ever run.

## Install Vertex

On macOS or Linux:

```bash
curl -fsSL https://vertex-language.github.io/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://vertex-language.github.io/install.ps1 | iex
```

The installer puts the compiler, `vsc`, and the module tool, `vertex`, in `~/.vertex` with the standard library, and adds them to your `PATH`. Open a new terminal and check that it worked:

```bash
vertex --version
```

See [Install Vertex](/docs/install) for supported platforms, installer settings and building from source.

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
