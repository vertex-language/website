# Calling C

Call C functions directly, with the unsafe parts marked.

Declare C functions in an `unsafe extern "C"` block. C's types, such as `c_int` and `c_char`, are already in scope.

```snippet:ffi
```

## Safe and unsafe calls

Raw pointers and calls the compiler can't check go inside `unsafe { … }`. Mark a function `safe func` when it can be called with any arguments, like `abs`, and it can be called without a block.

## No C toolchain needed

On macOS and Windows the compiler links programs itself, so calling into the system's C library needs no Xcode or Visual Studio. On Linux, programs link through the system C compiler, `cc`.
