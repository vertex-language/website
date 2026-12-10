// title: Open a file with options and append to it
// for: File, OpenOptions, metadataBlocking
package main

import "fs"
import "io"
import { File } from "fs"
import { BlockingWriter } from "io"

func main() -> io.Result<()> {
    var log = File.createBlocking("app.log")?
    log.writeAllBlocking(b"started\n")?

    var again = File.options().write(true).append(true).openBlocking("app.log")?
    again.writeAllBlocking(b"stopped\n")?

    let meta = fs.metadataBlocking("app.log")?
    println("{} bytes, file: {}", meta.len(), meta.isFile())
    fs.removeFileBlocking("app.log")?
    Ok(())
}
