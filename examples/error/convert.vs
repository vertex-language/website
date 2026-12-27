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

func readPort(path: &string) -> (uint16, error<ConfigError>) {
    let text = fs.readTextBlocking(path)?
    text.trim().parse<uint16>()?
}

func main() -> error {
    fs.writeTextBlocking("good.txt", "8080")?
    fs.writeTextBlocking("bad.txt", "eighty")?

    for path in ["good.txt", "bad.txt", "missing.txt"] {
        let (port, err) = readPort(path)
        if err != nil {
            match err {
                ConfigError.Io(_) => println("{path}: can't read it")
                ConfigError.Parse(e) => println("{path}: {e}")
            }
            continue
        }
        println("{path}: port {port}")
    }
}
