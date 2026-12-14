// title: Ask with a native dialog
// for: Window.open
// run: build
package main

import "window"
import "window/clipboard"
import { FileDialog, MessageDialog, MessageLevel, MessageButtons } from "window/dialog"

async func main() -> window.Result<()> {
    let path = FileDialog.new()
        .withTitle("Open Project")
        .withFilter("Vertex", &["vs"])
        .pickFile().await?
    println("picked {:?}", path)

    let answer = MessageDialog.new()
        .withTitle("Copy the path?")
        .withLevel(MessageLevel.Info)
        .withButtons(MessageButtons.YesNo)
        .show().await?
    println("answered {:?}", answer)
    if let Some(p) = path {
        clipboard.writeText(format("{:?}", p).asStr()).await?
    }
    Ok(())
}
