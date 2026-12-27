// title: Inspect what went wrong
// for: Error, ErrorKind, Error.kind
package main

import "fs"
import { ErrorKind } from "io"

func main() {
    let (text, err) = fs.readTextBlocking("does-not-exist.txt")
    if err != nil {
        match err.kind() {
            ErrorKind.NotFound => println("no such file")
            _ => println("other error: {err}")
        }
        return
    }
    println("found {} bytes", text.len())
}
