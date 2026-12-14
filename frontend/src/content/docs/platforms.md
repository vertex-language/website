# Platform bindings

Call Windows and Apple system APIs directly.

Two packages bind each system's own APIs for Vertex. Both link system libraries directly, with no C wrapper libraries and no SDK to install, and both are what [`window`](/docs/window) is built on.

## Windows

`windows` binds Win32, one package per API area: `windows/foundation`, `windows/user`, `windows/gdi`, `windows/system`, `windows/com`, `windows/shell`, `windows/dwm` and `windows/registry`.

```bash
vertex add windows --git https://github.com/vertex-language/windows
```

- Functions, structs, fields and constants keep their Win32 names, such as `CreateWindowExW` and `WM_DPICHANGED`, so Microsoft's documentation applies as written.
- camelCase helpers cover what's awkward to use raw: UTF-16 strings, errors, COM references, the clipboard, the registry and file dialogs.
- Each binding names its DLL, and Vertex's linker reads the DLL's exports directly, so there are no import libraries.
- Types and constants exist on every target, so cross-platform code can name them. Anything that calls a DLL is `@cfg(target_os = "windows")`.

## Apple platforms

`darwin` binds the Objective-C runtime and Apple's frameworks, one package per framework: `darwin/objc`, `darwin/foundation`, `darwin/appkit`, `darwin/coregraphics`, `darwin/quartzcore` and `darwin/metal`.

```bash
vertex add darwin --git https://github.com/vertex-language/darwin
```

- Every message send is a typed function with the exact calling convention, not a variadic call.
- `Retained<T>` retains on `clone` and releases when dropped, and `AutoreleasePool` drains when dropped.
- AppKit constructors take a `MainThread` token, so UI objects can't be made off the main thread.
- Classes and selectors are looked up once and cached.

```vertex
import { AutoreleasePool, MainThread } from "darwin/objc"
import { CGRect } from "darwin/coregraphics"
import { NSApplication, NSWindow, NS_WINDOW_STYLE_TITLED, NS_WINDOW_STYLE_CLOSABLE } from "darwin/appkit"

func main() {
    let _pool = AutoreleasePool.new()
    let mtm = MainThread.current().unwrap()
    let _app = NSApplication.shared(mtm).unwrap()
    let style = NS_WINDOW_STYLE_TITLED | NS_WINDOW_STYLE_CLOSABLE
    let win = NSWindow.new(mtm, CGRect.new(100.0, 100.0, 800.0, 600.0), style).unwrap()
    NSWindow.setTitle(&win, "Vertex")
}
```

See [`windows`](/packages/windows/user) and [`darwin`](/packages/darwin/appkit) for every function and type.
