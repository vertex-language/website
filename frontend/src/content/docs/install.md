# Install Vertex

Install the latest release with one command on macOS, Linux or Windows, or build it from source.

The installer downloads the [latest release](https://github.com/vertex-language/vertex/releases/latest) for your platform and checks it against the release's `SHA256SUMS.txt`. It installs `vertex`, `vsc` and the standard library into `~/.vertex`, builds the standard library's metadata, and adds `~/.vertex/bin` to your `PATH`.

## macOS and Linux

```bash
curl -fsSL https://vertex-language.github.io/install.sh | sh
```

Then open a new terminal and check that it worked:

```bash
vertex --version
```

On Linux, programs link through the system C compiler, so install `cc` too. On Debian or Ubuntu, run `sudo apt install build-essential`. The Linux builds need glibc; on a musl system such as Alpine, [build from source](#build-from-source).

## Windows

In PowerShell 5.1 or 7:

```powershell
irm https://vertex-language.github.io/install.ps1 | iex
```

It installs into `%USERPROFILE%\.vertex` and adds its `bin` folder to your user `PATH`. `vsc` links Windows programs itself, so there's no Visual Studio to install.

## Supported platforms

| System | Architectures |
| :--- | :--- |
| macOS | Apple silicon (arm64), Intel (x86-64) |
| Linux (glibc) | x86-64, arm64 |
| Windows | x86-64, arm64 |

## Read the script first

To read the installer before you run it:

```bash
curl -fsSL https://vertex-language.github.io/install.sh -o install.sh
less install.sh && sh install.sh
```

## Installer settings

| Setting | Default | What it does |
| :--- | :--- | :--- |
| `VERTEX_VERSION` | `latest` | The release tag to install, such as `v0.1.1` |
| `VERTEX_HOME` | `~/.vertex` | Where to install |
| `VERTEX_NO_MODIFY_PATH` | unset | Set to `1` to leave your shell profile, or your user `PATH` on Windows, alone |

```bash
curl -fsSL https://vertex-language.github.io/install.sh | VERTEX_VERSION=v0.1.1 sh
```

## What gets installed

Everything Vertex installs or caches lives in one folder:

| Path | Contents |
| :--- | :--- |
| `~/.vertex/bin` | `vertex` and `vsc` |
| `~/.vertex/lib/vsc/library` | The sources of `core`, `alloc` and `std` |
| `~/.vertex/lib/vsc/cache` | Compiled metadata for the standard library, built at install |
| `~/.vertex/git` | Git modules that `vertex add --git` fetches, shared by every project |

## Update or uninstall

To update, run the installer again. It replaces the binaries and the library, rebuilds the cache, and keeps `~/.vertex/git`.

To uninstall, delete `~/.vertex` and the line the installer added to your shell profile.

## Build from source

You need [rustup](https://rustup.rs) and `git`. Cargo fetches [`obsidian`](https://github.com/vertex-language/obsidian), the native backend, at the commit pinned in `Cargo.lock`. On Linux, install `cc` first, as above.

```bash
git clone https://github.com/vertex-language/vertex
cd vertex && ./x install
```

On Windows, run `.\x.ps1 install` instead.

`./x install` builds a release `vsc` and `vertex` and installs them with the standard library into the same `~/.vertex` layout as the installer. Set `VERTEX_HOME` or pass `./x install --prefix DIR` to install somewhere else. The installed toolchain doesn't need the checkout, so you can move or delete it afterwards. To update, run `git pull && ./x install`.

> **Why not `cargo install`?** It installs only a binary, and `vsc` also needs the standard library's sources and a writable cache beside them. `./x install` installs all three together.
