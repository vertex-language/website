// title: Read and write without blocking
// for: writeText, readText
package main

import "fs"
import "io"

async func main() -> io.Result<()> {
    fs.writeText("greeting.txt", "hello from an async task").await?
    let text = fs.readText("greeting.txt").await?
    println("{text}")
    fs.removeFile("greeting.txt").await?
    Ok(())
}
