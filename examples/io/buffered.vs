// title: Read a file line by line
// for: BufReader, BufReader.linesBlocking
package main

import "fs"
import "io"
import { File } from "fs"
import { BufReader } from "io"

func main() -> io.Result<()> {
    fs.writeTextBlocking("log.txt", "INFO start\nWARN disk 91%\nINFO done\n")?
    let reader = BufReader.new(File.openBlocking("log.txt")?)
    for line in reader.linesBlocking() {
        let line = line?
        if line.startsWith("WARN") {
            println("{line}")
        }
    }
    fs.removeFileBlocking("log.txt")?
    Ok(())
}
