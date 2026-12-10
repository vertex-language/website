# Install Vertex

Build the compiler from source and install it with the standard library.

Vertex installs from a checkout of the [`vertex`](https://github.com/vertex-language/vertex) repository. Cargo fetches [`obsidian`](https://github.com/vertex-language/obsidian), the native backend, at the commit pinned in `Cargo.lock`. Obsidian writes object files and links programs itself, so you don't need a C toolchain, Xcode or Visual Studio.

## Requirements

- [rustup](https://rustup.rs), which fetches the toolchain the compiler builds with
- `git`

## macOS and Linux

```bash
git clone https://github.com/vertex-language/vertex
cd vertex && ./x install
```

## Windows

```bash
git clone https://github.com/vertex-language/vertex
cd vertex
.\x.ps1 install
```

## Add Vertex to your PATH

`./x install` builds a release `vsc` and `vertex`, then installs them with the standard library into `~/.vertex`. Add its `bin` folder to your `PATH`:

```bash
export PATH="$HOME/.vertex/bin:$PATH"
vertex --version
```

## What gets installed

Everything Vertex installs or caches lives in one folder:

| Path | Contents |
| :--- | :--- |
| `~/.vertex/bin` | `vertex` and `vsc` |
| `~/.vertex/lib/vsc/library` | The sources of `core`, `alloc` and `std` |
| `~/.vertex/lib/vsc/cache` | Compiled metadata for the standard library, built at install |
| `~/.vertex/git` | Git modules that `vertex add --git` fetches, shared by every project |

Set `VERTEX_HOME` to move it, or pass `./x install --prefix DIR` to install somewhere else. The installed toolchain doesn't need the checkout, so you can move or delete it afterwards.

## Update or uninstall

To update, pull and install again. This replaces the binaries and the library and rebuilds the cache.

```bash
git pull && ./x install
```

To uninstall, delete `~/.vertex`.

> **Why not `cargo install`?** It installs only a binary, and `vsc` also needs the standard library's sources and a writable cache beside them. `./x install` installs all three together.
