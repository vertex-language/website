# Async

Wait on many things at once without a thread for each.

`async func` compiles to a state machine that keeps only what it needs across each `.await`. `async func main` runs without any setup: the runtime is part of `std`.

```snippet:async
```

## Await a result

`.await` pauses the current function until a value is ready, and lets other tasks run in the meantime.

## Run tasks together

`task.join` runs several futures at the same time and waits for all of them. In the example, two brews of 300ms and 200ms finish in 300ms, not 500.

## Where async is used

The official [`http`](/docs/http) module is built on `std`'s async runtime, so a server waits on many connections at once.
