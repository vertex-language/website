# Handle errors

Say what can fail, pass errors up, and handle them where it makes sense.

A function that can fail says so with `raises`, before the `->`. Errors are ordinary values, so the compiler knows every call that can fail and checks that you deal with it.

```snippet:errors
```

## Raise an error

`raises E` goes in the signature, and `raise` fails with an error. The last value of the function is its result, as in any other function.

```vertex
package main

func half(n: int) raises string -> int {
    if n % 2 != 0 {
        raise format("{n} is odd")
    }
    n / 2
}

func main() raises string {
    println("{}", half(10)?)
    println("{}", half(7).unwrapOr(0))
}
```

A function that returns nothing leaves out the `->`: `func save(text: &string) raises io.Error`. A `kernel func` can't raise, because a GPU thread has no caller to return an error to.

## Pass an error up

`?` after a call gives you its value. If the call failed, `?` returns the error from your function instead. It works in any function that raises, including `main`:

```vertex
package main

import "fs"
import "io"

func main() raises io.Error {
    fs.writeTextBlocking("notes.txt", "buy milk")?
    let text = fs.readTextBlocking("notes.txt")?
    println("{text}")
}
```

When an error gets out of `main`, the program prints it and exits with a failure code.

## Handle an error

A `?` or `raise` inside `try` goes to `except`, which has the error under the name you give it. `match` on it to tell errors apart, and `raise` it again to pass it on.

`try … except` is an expression, so it can give a value. Leave the name out when you don't need the error:

```vertex
let port = try { readPort("app.conf")? } except { 8080 }
```

`return`, `break` and `continue` work in both blocks, and leave the function or the loop around them.

## Combine error types

`?` and `raise` convert an error with `From`. Give your error type a `From` for each error it can hold, and one function can pass up all of them:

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
```

It prints:

```text
good.txt: port 8080
bad.txt: invalid digit found in string
missing.txt: can't read it
```

In a `try` block, every error has the same type. When they differ, name the type to convert them to, with `try raises ConfigError { … }`.

## Work with the result

Without `?`, a call that can fail gives you a `Result`, which is either `Ok(value)` or `Err(error)`. Use its helpers when they're shorter than a `try`:

| | |
| :--- | :--- |
| `unwrapOr(value)` | The value, or a fallback |
| `ok()` | The value as an `Option`, without the error |
| `mapErr(func(e) { … })` | The same result with a different error |
| `isOk()`, `isErr()` | Whether it worked |
| `unwrap()` | The value, or a panic |

`raises E -> T` and `-> Result<T, E>` are the same type, so either kind of function can call the other.

In a function that raises, and in a `try` block, a call whose error you neither handle nor pass on is a compile error. Write `let _ = save()` to ignore it on purpose.

## Next

- [`result`](/packages/result): every method of `Result`
- [`error`](/packages/error): the `Error` trait, and `AnyError` for any error at all
