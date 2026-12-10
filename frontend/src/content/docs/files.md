# Files and I/O

Read and write files, and handle what goes wrong.

```snippet:files
```

## Read and write whole files

`fs.writeTextBlocking` and `fs.readTextBlocking` read and write a whole file as text. They return an `io.Result`, so `?` passes any error up.

## Blocking and async

Functions whose names end in `Blocking` block the current thread until they finish. Use them in programs and on threads; in async code, use the async versions instead so other tasks keep running.

## Lines

`text.lines()` iterates over the lines of a string, and `enumerate()` numbers them.
