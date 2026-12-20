// title: Combine errors of different types
// for: Error
package main

import "fs"
import "io"
import { ParseIntError } from "num"

@derive(Debug)
enum ConfigError {
    Io(io.Error)
    Parse(ParseIntError)
}

implement From<io.Error> for ConfigError {
    func from(e: io.Error) -> Self { ConfigError.Io(e) }
}

implement From<ParseIntError> for ConfigError {
    func from(e: ParseIntError) -> Self { ConfigError.Parse(e) }
}

func readPort(path: &string) raises ConfigError -> uint16 {
    let text = fs.readTextBlocking(path)?
    text.trim().parse<uint16>()?
}

func main() raises io.Error {
    fs.writeTextBlocking("good.txt", "8080")?
    fs.writeTextBlocking("bad.txt", "eighty")?

    for path in ["good.txt", "bad.txt", "missing.txt"] {
        try {
            println("{path}: port {}", readPort(path)?)
        } except e {
            match e {
                ConfigError.Io(_) => println("{path}: can't read it")
                ConfigError.Parse(e) => println("{path}: {e}")
            }
        }
    }
}
