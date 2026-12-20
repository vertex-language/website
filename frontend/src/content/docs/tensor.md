# Tensors

N-dimensional arrays on the GPU, or on the CPU.

`tensor` is the official package for N-dimensional arrays. Tensors live on a `gpu.Device`: Metal on a Mac, an NVIDIA or AMD GPU on Linux, or the CPU fallback. Each operation is a generic Vertex kernel, built for the element types a program uses.

```bash
vertex add tensor
```

## Make and combine tensors

```vertex
package main

import "tensor"
import { Tensor } from "tensor"

func main() raises tensor.Error {
    let x: Tensor<float32> = tensor.fromSlice(&[1.0, 2.0, 3.0, 4.0, 5.0, 6.0], &[2, 3])
    let w = tensor.ones<float32>(&[3, 2])
    let b = tensor.fromSlice(&[0.5f32, -0.5], &[2])

    let y = &x.matmul(&w) + &b // [2, 2], broadcasting b
    println("{y}")
    println("{}", y.sum(..).itemBlocking()?) // 42
}
```

```text
tensor([[6.5, 5.5],
        [15.5, 14.5]], dtype=float32, device=Apple M1 (Metal))
42
```

Nothing names a backend. Tensors go on `gpu.Device.default()`, so `VERTEX_GPU=cpu` moves a whole program to the CPU, and `tensor.on(&dev)` puts tensors on another device.

## What's in it

| | |
| :--- | :--- |
| Element types | `float32`, `float16`, `bfloat16`, `int32` and `uint32` |
| Creation | `zeros`, `ones`, `full`, `arange`, `linspace`, `eye` and `fromSlice`; `tryZeros` and `tryUpload` raise an error when memory runs out |
| Arithmetic | `+`, `-`, `*` and `/` between tensors with broadcasting, or with a scalar on either side; unary `-`, `maximum`, `minimum`, `clamp` and `abs` |
| Math | `exp`, `log`, `sqrt`, `rsqrt`, `tanh`, `sigmoid`, `sin`, `cos`, `pow` and `powScalar` |
| Reductions | `sum`, `max`, `min` and `mean`, over every axis (`..`), one axis, or one axis kept as size 1 with `tensor.keep(axis)` |
| Linear algebra | `matmul` over the last two axes, broadcasting the others, and `linear` |
| Transformers | `sdpa` for attention, `rope` for rotary positions, and `rmsNorm`, each one kernel |
| Indexing | `take` for rows, and `writeAt` to write in place |
| Conversion | `cast<U>()` between element types |
| Your own operations | `tensor.unary` and `tensor.binary`, over a type with an `apply` |
| Layout | `reshape`, `broadcastTo`, `contiguous`, `clone` and `to(&device)` |
| Reading | `toVecBlocking` and `itemBlocking`; `{}` prints the values, and `{:?}` the type, shape and device |

Broadcasting reads the smaller tensor through strides, so it copies nothing. Reductions of `float16` and `bfloat16` add up in `float32`, and integer arithmetic wraps.

## When work happens

An operation sends its kernel to the GPU and returns without waiting. The GPU runs kernels in order, and the program waits when it reads a tensor. To time something, call `tensor.finishBlocking()` before and after it.

A kernel that fails is reported later: the next read or `finishBlocking()` raises the error, or the next operation panics.

## Today's limits

- Tensors are contiguous: there are no strided views such as `slice`, `permute` or `transpose` yet.
- There's no `bool`, `int64` or `float64` element type, and no comparisons.

See [`tensor`](/packages/tensor) for every function and type.
