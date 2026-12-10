// title: Inspect what went wrong
// for: Error, ErrorKind, Error.kind
package main

import "fs"
import { ErrorKind } from "io"

func main() {
    match fs.readTextBlocking("does-not-exist.txt") {
        Ok(_) => println("found it")
        Err(e) if e.kind() == ErrorKind.NotFound => println("no such file")
        Err(e) => println("other error: {e}")
    }
}
