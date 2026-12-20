# Files and I/O

Read and write files, and handle what goes wrong.

```vertex
package main

import "fs"
import "io"

func main() raises io.Error {
    fs.writeTextBlocking("notes.txt", "buy milk\ncall mom\nship it\n")?
    let text = fs.readTextBlocking("notes.txt")?
    for (i, line) in text.lines().enumerate() {
        println("{}. {line}", i + 1)
    }
}
```

## Read and write whole files

`fs.writeTextBlocking` and `fs.readTextBlocking` read and write a whole file as text. They raise an `io.Error` when something goes wrong, and `?` passes it up.

## Blocking and async

Functions whose names end in `Blocking` block the current thread until they finish. Use them in programs and on threads; in async code, use the async versions instead so other tasks keep running.

## Lines

`text.lines()` iterates over the lines of a string, and `enumerate()` numbers them.

## File locks, permissions and memory mapping

- `File.lock`, `tryLock`, `lockShared` and `unlock` (plus `…Blocking` forms) provide cross-platform advisory file locking (`flock` on Unix, `LockFileEx` on Windows).
- `OpenOptions.mode(0o600)` sets Unix permission bits when creating files.
- `fs.Mmap.openBlocking(path)` memory-maps a file read-only as a `&[uint8]` slice with zero copies (`mmap` on Unix, Win32 file mapping on Windows).
