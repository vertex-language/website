# Values and types

Bind values, choose their types, and convert between them.

## Bind values

`let` binds a value for good, and `var` lets it change. The compiler infers most types, and you can write one after the name when you want to.

```snippet:values
```

## Types

Types are written in lowercase, with their size in the name.

| Kind | Types |
| :--- | :--- |
| Signed integers | `int8` `int16` `int32` `int64` `int` |
| Unsigned integers | `uint8` `uint16` `uint32` `uint64` `uint` |
| Floating point | `float16` `bfloat16` `float32` `float64` |
| Text | `string` (owned) and `&string` (borrowed) |
| Other | `bool` `char` `never` |

Tuples group values of different types, and arrays hold a fixed number of values of one type. `as` converts between number types.

## Half-precision floats

`float16` is IEEE 754 half precision. `bfloat16` is the top 16 bits of a `float32`: the same range with 8 bits of precision, the format machine learning uses. Both work on every target: GPUs do them in hardware, and CPUs compute in `float32` and round back, which gives the same results bit for bit.

```vertex
let h = 0.1f16
let b: bfloat16 = 3.0
let wide: float32 = h.into() // lossless
println("{h} {b} {wide}")    // 0.1 3 0.099975586
```

Literals take a suffix, `f16` or `bf16`, or their type from context. For math such as `sqrt` or `sin`, convert to `float32` and back.

## SIMD vectors

A SIMD vector holds several numbers of one type and operates on them together. The prelude names the common shapes, from 2 to 64 lanes: `float32x4`, `uint8x16`, `int32x3`, `float16x8` and so on.

```vertex
let a = float32x4.fromArray([1.0, 2.0, 3.0, 4.0])
let c = a * float32x4.splat(0.5) + a // lane by lane: [1.5, 3.0, 4.5, 6.0]
let total = c.reduceSum()            // 15.0
```

Arithmetic works lane by lane, and `reduceSum`, `reduceMin` and the other reductions work across the lanes. Where the processor has the shape natively, such as `float32x4`, an operation compiles to one vector instruction. The same code runs on CPUs and GPUs. See [`simd`](/packages/simd).

## Format strings

`println` and `format` take a format string. `{}` prints the next argument, `{name}` prints a variable in scope, and `{:?}` prints a value's debug form.
