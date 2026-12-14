# Write kernels

Groups, shared memory, subgroups and generic kernels.

A kernel is a top-level `kernel func` with no receiver. It can call ordinary Vertex functions, and the compiler checks everything a kernel reaches for the GPU it's built for.

## Threads and groups

Threads run in groups of up to 256, or of the size `@groupSize(N)` sets: a power of two up to 1024. The `gpu` package says where a thread is:

| Function | Returns |
| :--- | :--- |
| `gpu.index()` | The thread's index along `x`, across the whole launch |
| `gpu.globalId()`, `gpu.localId()`, `gpu.groupId()` | The thread's position in the launch, in its group, and the group's position, each a `gpu.Dim3` |
| `gpu.localIndex()` | The thread's index within its group |
| `gpu.groupSize()`, `gpu.gridGroups()`, `gpu.gridSize()` | The size of a group, the number of groups, and the number of threads |
| `gpu.laneId()`, `gpu.subgroupId()`, `gpu.subgroupSize()` | The thread's place in its subgroup |

## Share memory within a group

`group var` declares memory that every thread in a group shares, zero-filled at the start of the launch. `gpu.barrier()` waits until every thread in the group reaches it, so writes before it are seen after it. This kernel adds up each group's 256 values:

```vertex
package main

import "gpu"

@groupSize(256)
kernel func sums(xs: &[float32], out: &mut [float32]) {
    group var part: [float32; 256]
    let i = gpu.index()
    let t = gpu.localIndex()
    part[t] = if i < xs.len() { xs[i] } else { 0.0 }
    gpu.barrier()
    var step: uint = 128
    while step > 0 {
        if t < step {
            part[t] += part[t + step]
        }
        gpu.barrier()
        step /= 2
    }
    if t == 0 {
        out[gpu.groupId().x as uint] = part[0]
    }
}

func main() -> gpu.Result<()> {
    let xs: Vec<float32> = vec[1.0; 1024]
    var out: Vec<float32> = vec[0.0; 4]
    sums.launchBlocking(xs.len(), (&xs, &mut out))?
    println("{:?}", out) // [256.0, 256.0, 256.0, 256.0]
    Ok(())
}
```

Every thread in a group must reach the same barriers. The compiler checks this: calling `gpu.barrier()` under an `if` that depends on the thread's position or on memory is a compile error. A barrier in a loop whose condition every thread shares, like `step` here, is fine.

## Subgroups

A subgroup is a set of threads that run in lockstep: a warp on NVIDIA, a SIMD-group on Apple GPUs. `import "gpu/subgroup"` exchanges values between its lanes without shared memory:

```vertex
import "gpu"
import "gpu/subgroup"

kernel func subgroupSums(x: &[float32], sums: &mut [float32]) {
    let i = gpu.index()
    let s = subgroup.sum(x[i])
    if subgroup.isFirst() {
        sums[i / gpu.subgroupSize()] = s
    }
}
```

`subgroup` has `sum`, `min`, `max`, `inclusiveSum`, `exclusiveSum`, `shuffle`, `shuffleXor`, `shuffleUp`, `shuffleDown`, `broadcast`, `broadcastFirst`, `ballot`, `any`, `all`, `isFirst` and `barrier`, on `int32`, `uint32`, `float32`, `float16` and `bfloat16`. Like barriers, every lane must make the same call.

## Generic kernels

A kernel can be generic. Each launch from host code builds the version it needs:

```vertex
package main

import "gpu"

kernel func axpy<T: gpu.Float>(a: T, x: &[T], y: &mut [T]) {
    let i = gpu.index()
    if i < y.len() {
        y[i] = a * x[i] + y[i]
    }
}

func main() -> gpu.Result<()> {
    let x: Vec<float16> = vec[1.0; 8]
    var y: Vec<float16> = vec[0.5; 8]
    axpy.launchBlocking(y.len(), (2.0 as float16, &x, &mut y))?
    println("{}", y[7]) // 2.5
    Ok(())
}
```

`gpu.Float` is implemented by `float16`, `bfloat16`, `float32` and `float64`. `gpu.Plain` marks types where every bit pattern is a valid value: numbers, SIMD vectors, and arrays and structs made of them. It's derived for you, and `group var`, `&mut` kernel parameters and `gpu.Buffer<T>` require it.

## Math

Float methods work in kernels as they do on the CPU: `exp`, `ln`, `log2`, `log10`, `powf`, `sqrt`, `sin`, `cos`, `tan`, `tanh`, `sinh`, `cosh`, `cbrt`, `hypot` and more. The compiler turns them into the GPU's own math instructions. `mulAdd`, `asin`, `acos`, `atan` and `atan2` aren't available in kernels yet.

SIMD vectors such as `float32x4` and `float16x8` work in kernels too, and a `&mut [float32x4]` is a buffer of 16-byte vectors.

## What a kernel can't do

A kernel builds against `core` only: there's no heap and no I/O. No GPU can call C functions or use thread-locals, and Metal has no `float64`, recursion, `dyn` methods, function values or inline assembly. When something a kernel reaches breaks a rule, the error names the path from the kernel:

```text
error: `half`, reached from kernel `k`, uses `float64`, which Metal (air64) doesn't have
  = note: the path: `k` → `scaled` → `half`
```

A program's kernels must pass these checks for the host's GPU even if it never launches them.

## Code for one GPU

`@cfg(gpu = "cuda")`, `@cfg(gpu = "metal")` and `@cfg(gpu = "cpu")` choose code for one backend, and `@cfg(gpuArch = ...)` for one architecture. Two packages give access to hardware matrix units:

- `gpu/cuda`: tensor-core matrix multiply (`mmaM16n8k8F32F16` and others), `ldmatrix` loads, and asynchronous copies (`cpAsyncCa16`, `cpAsyncCommit`, `cpAsyncWaitAll`) on newer GPUs.
- `gpu/metal`: 8×8 SIMD-group matrices (`Matrix8x8F32`, `load8x8F32`, `mma8x8F32`, `store8x8F32`).

## Build kernels on their own

A package of kernels with no `main` builds for one GPU with `vsc --target`:

```bash
vsc --target air64-apple-macos14 --module-type cdylib -O kernels.vs   # kernels.metallib
vsc --target nvptx64-nvidia-cuda --module-type cdylib -O kernels.vs   # kernels.ptx
```

`vsc -Z dump-device-modules` writes the kernels built beside a program, as Obsidian IR and as the `.metallib` or PTX, to the current folder.
