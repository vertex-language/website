// title: Open a window and handle its events
// for: Window, Window.open, WindowOptions, Event
// run: build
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
            Event.Resized(size) => println("resized to {:?}", size)
            _ => {}
        }
    }
    Ok(())
}
