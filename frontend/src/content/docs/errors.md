# Handle errors

Return failures as values and decide where to handle them.

Vertex has no exceptions. A function that can fail returns a `Result`, which is either `Ok(value)` or `Err(error)`.

```snippet:errors
```

## Pass an error up

`?` after an expression returns early with the error if there is one, and otherwise gives you the value. It works in any function that returns a `Result`.

## Handle an error

`match` on the `Result` to handle each case, or use a helper such as `unwrapOr` to fall back to a default.

## Errors in main

`main` can return a `Result` too, so `?` works there as well.

```vertex
func main() -> io.Result<()> {
    let text = fs.readTextBlocking("notes.txt")?
    println("{text}")
    Ok(())
}
```
