// title: Create a directory and list what's in it
// for: createDirAllBlocking, readDirBlocking, DirEntry
package main

import "fs"
import "io"

func main() -> io.Result<()> {
    fs.createDirAllBlocking("demo/assets")?
    fs.writeTextBlocking("demo/readme.txt", "hi")?
    var names = vec[]
    for entry in fs.readDirBlocking("demo")? {
        let kind = if entry.isDir() { "dir" } else { "file" }
        names.push(format("{} ({kind})", entry.fileName()))
    }
    names.sort()
    for n in &names {
        println("{n}")
    }
    fs.removeDirAllBlocking("demo")?
    Ok(())
}
