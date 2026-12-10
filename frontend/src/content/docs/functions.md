# Functions and closures

Declare functions and pass them around as values.

## Declare a function

`func` declares a function. Parameters have types, and `->` gives the return type. The last expression in the body is the result, so `return` is only needed to return early.

```vertex
func double(x: int32) -> int32 { x * 2 }
```

## Function literals

A function literal is a `func` without a name. It borrows what it uses while it stays where it was made, and owns what it captures when it's stored, returned or spawned.

```snippet:closures
```

## Function types

`Fn(int32) -> int32` is a trait for anything callable with an `int32`. Use it as a generic bound, as in `applyTwice`, or return `impl Fn(…)` to hand back a literal, as in `makeAdder`.
