// title: Define an error type
// for: Error, AnyError
package main

import "error"
import "fmt"
import { AnyError } from "error"

@derive(Debug)
enum ConfigError {
    Missing(string)
    Invalid { key: string; value: string }
}

implement fmt.Display for ConfigError {
    func fmt(&self, f: &mut fmt.Formatter) raises fmt.Error {
        match self {
            ConfigError.Missing(key) => write(f, "missing key {key}")?
            ConfigError.Invalid { key, value } => write(f, "{key} can't be {value:?}")?
        }
    }
}

implement error.Error for ConfigError {}

func load() raises AnyError {
    raise AnyError.new(ConfigError.Invalid { key: "port".toString(), value: "abc".toString() })
}

func main() {
    try { load()? } except e {
        println("error: {e}")
        println("is a ConfigError: {}", e.is<ConfigError>())
    }
}
