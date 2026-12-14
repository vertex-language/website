// title: A desktop app, driven by a headless window in a test
package main

import "window"
import "window/testing"
import { Window, WindowOptions, Event, Key, KeyEvent, NamedKey } from "window"

// The whole app: a window whose title counts what you type. Escape quits.
async func notes(win: Window) {
    var typed = String.new()
    while let Some(event) = win.next().await {
        match &event {
            Event.CloseRequested => break
            Event.KeyDown(key) => match &key.key {
                Key.Named(NamedKey.Escape) => break
                Key.Character(text) => {
                    typed.pushStr(text)
                    win.setTitle(&format("Notes: {} characters", typed.len()))
                }
                _ => {}
            }
            _ => {}
        }
    }
}

async func main() {
    // `window.Window.open` gives a real window; `testing.open` gives one with
    // a Host that plays the OS, so the same app runs in CI with no display.
    let (win, host) = testing.open(WindowOptions.new().withTitle("Notes"))
    for c in ["h", "e", "y"] {
        host.send(Event.KeyDown(KeyEvent.character(c)))
    }
    host.send(Event.KeyDown(KeyEvent.named(NamedKey.Escape)))
    notes(win).await
    println("title: {}", host.title())
    println("closed: {}", host.isClosed())
}
