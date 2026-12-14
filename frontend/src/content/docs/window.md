# Windows and input

Open windows and handle input, over each system's own APIs.

`window` is the official windowing package: windows, input, the clipboard and native dialogs. A window is a value you own, and its events are an async stream you read on the main thread, in an ordinary `async func main`. There's no callback-driven event loop: `main` returning is the only exit, and dropping a `Window` closes it.

```bash
vertex add window --git https://github.com/vertex-language/window
```

## Open a window

```vertex
package main

import "window"
import { Window, WindowOptions, Event, Key, NamedKey, LogicalSize } from "window"

async func main() -> window.Result<()> {
    let win = Window.open(
        WindowOptions.new()
            .withTitle("Vertex")
            .withSize(LogicalSize.new(1280.0, 720.0))
    ).await?

    while let Some(event) = win.next().await {
        match &event {
            Event.CloseRequested => break
            Event.KeyDown(key) if key.key == Key.Named(NamedKey.Escape) => break
            _ => {}
        }
    }
    Ok(())
}
```

## Draw every frame

`win.nextFrame().await` waits for the display's next refresh, and `win.tryNext()` drains input without waiting, so a render loop doesn't busy-poll. `win.windowHandle()` gives the native handles a renderer needs, such as the Metal layer on macOS.

## Clipboard and dialogs

`window/clipboard` reads and writes the system clipboard. `window/dialog` shows native file pickers and message boxes, as a sheet on macOS when given a parent window.

## Where it runs

| System | Built on |
| :--- | :--- |
| macOS | AppKit, through the [`darwin`](/docs/platforms) bindings |
| Windows | Win32, through the [`windows`](/docs/platforms) bindings |

On other systems `Window.open` returns an `Unsupported` error. `window/testing` provides a headless backend for tests.

See [`window`](/packages/window) for every function and type.
