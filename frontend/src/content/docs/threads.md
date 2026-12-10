# Threads

Run work in parallel, free of data races.

`thread.spawn` runs a function literal on a new thread. The literal owns what it captures, so the compiler can check that no two threads change the same data at once.

```snippet:threads
```

## Share state

`Arc` shares a value between threads, and `Mutex` lets one thread at a time change it. `total.clone()` makes another handle to the same `Arc`, which each thread takes with it.

## Wait for a thread

`thread.spawn` returns a handle. `join()` waits for the thread to finish and gives back its result.

## Send values between threads

The `channel` package passes values from one thread to another without sharing them.
