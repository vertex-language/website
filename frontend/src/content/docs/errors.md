# Handle errors

Say what can fail, pass errors up, and handle them where it makes sense.

A function that can fail returns an `error` last. Errors are ordinary values, so the compiler knows every call that can fail and checks that you deal with it.

```snippet:errors
```

## Return an error

`-> (T, error)` returns a `T` or fails. Success is just the value, as in any other function. To fail, write `return (nil, err)`. `error("…")` makes an error from a message, with no import, and fills in `{x}` as `println` does.

```vertex
package main

func half(n: int) -> (int, error) {
    if n % 2 != 0 {
        return (nil, error("{n} is odd"))
    }
    n / 2
}

func main() -> error {
    println("{}", half(10)?)
    println("{}", half(7).unwrapOr(0))
}
```

A function that returns nothing says `-> error`, and fails with `return err`:

```vertex
package main

import "fs"

func save(path: &string, text: &string) -> error {
    if text.isEmpty() {
        return error("nothing to save")
    }
    fs.writeTextBlocking(path, text)?
}

func main() {
    let err = save("notes.txt", "")
    if err != nil {
        println("not saved: {err}")
    }
}
```

With several values, write one `nil` for each: `-> (string, uint16, error)` fails with `return (nil, nil, err)`. A `kernel func` can't return an error, because a GPU thread has no caller to return it to.

## Pass an error up

`?` after a call gives you its value. If the call failed, `?` returns the error from your function instead. It works in any function that returns an `error`, including `main`:

```vertex
package main

import "fs"

func main() -> error {
    fs.writeTextBlocking("notes.txt", "buy milk")?
    let text = fs.readTextBlocking("notes.txt")?
    println("{text}")
}
```

When an error gets out of `main`, the program prints it and exits with a failure code.

`.context("…")` says what you were doing, before the error goes up. This prints `Error: loading the config: ` and what went wrong:

```vertex
package main

import "fs"
import { ErrorContext } from "error"

func main() -> error {
    let text = fs.readTextBlocking("missing.conf").context("loading the config")?
    println("{text}")
}
```

## Handle an error

Give the error a name, and check it on the next line:

```vertex
package main

import "fs"

func main() {
    let (text, err) = fs.readTextBlocking("missing.txt")
    if err != nil {
        println("can't read it: {err}")
        return
    }
    println("{text}")
}
```

You can't use `text` where the call failed, so the block leaves with `return`, `break` or `continue`, or the rest goes in an `else`. Skipping the check is a compile error. The value has no `nil`: it only exists where there was no error.

## Use an exact error type

A plain `error` holds any error. When callers need to tell errors apart, name the type with `error<E>`, and they can `match` on it. `?` converts an error with `From`, so give your type a `From` for each error it can hold:

```vertex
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
```

It prints:

```text
good.txt: port 8080
bad.txt: invalid digit found in string
missing.txt: can't read it
```

A type of your own becomes a plain `error` with `?` once it implements `Display` and `Error`. `err.is<E>()` and `err.downcastRef<E>()` find out which error a plain one holds.

## Work with the result

A call that can fail is a `Result`, which is either `Ok(value)` or `Err(error)`. Use its helpers when they're shorter than a check:

| | |
| :--- | :--- |
| `unwrapOr(value)` | The value, or a fallback |
| `ok()` | The value as an `Option`, without the error |
| `mapErr(func(e) { … })` | The same result with a different error |
| `isOk()`, `isErr()` | Whether it worked |
| `unwrap()` | The value, or a panic |

`(T, error<E>)` and `Result<T, E>` are the same type, so either kind of function can call the other.

A call whose error you neither handle nor pass on is a compile error. Write `let _ = save()` to ignore it on purpose.

## Next

- [`result`](/packages/result): every method of `Result`
- [`error`](/packages/error): the `Error` trait, and `AnyError`, which a plain `error` is
