// title: Inspect what went wrong
// for: Error, ErrorKind, Error.kind
package main

import "fs"
import { ErrorKind } from "io"

func main() {
    try {
        let text = fs.readTextBlocking("does-not-exist.txt")?
        println("found {} bytes", text.len())
    } except e {
        match e.kind() {
            ErrorKind.NotFound => println("no such file")
            _ => println("other error: {e}")
        }
    }
}
