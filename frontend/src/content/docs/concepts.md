# Key concepts

The ideas the rest of Vertex builds on.

Vertex pairs compile-time memory safety with a light, familiar syntax: `func`, `var`, string imports and line breaks instead of semicolons.

## Ownership and borrowing

Every value has one owner. You can lend it to any number of readers (`&T`) or to one writer (`&mut T`), and the compiler checks every borrow. Memory is freed when its owner goes out of scope, without a garbage collector. [Learn more](/docs/ownership)

## Structs and enums

Structs hold data and get methods in an `implement` block. Enum variants can carry data, and `match` checks that every case is handled. [Learn more](/docs/structs)

## Traits and generics

A trait describes behavior. Generics work over any type that has it and are specialized at compile time, and `dyn` picks the implementation at run time. [Learn more](/docs/traits)

## Errors as values

A function that can fail says what it `raises`. `?` passes an error up to the caller, and `try … except` handles it. [Learn more](/docs/errors)

## Classes

A `class` is a shared object. Copying it shares the same object, and its methods can change its fields. [Learn more](/docs/classes)

## Concurrency

Threads share state through `Arc` and `Mutex`, and `async func` compiles to a small state machine. Either way, the compiler rules out data races. [Learn more](/docs/threads)

## GPU kernels

A `kernel func` runs on the GPU, written in Vertex beside the code that launches it. It runs on Metal on a Mac, NVIDIA GPUs on Linux, and the CPU anywhere else. [Learn more](/docs/gpu)

## Packages and modules

A folder is a package, a `vs.mod` makes a module, and imports are string paths. [Learn more](/docs/packages)

## Native code

`vsc` compiles to native code for macOS, Linux, Windows and Android through its own backend, Obsidian, and calls C functions directly. [Learn more](/docs/c)
