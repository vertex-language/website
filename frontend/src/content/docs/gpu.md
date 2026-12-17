# Run code on the GPU

Write GPU kernels in Vertex, beside the code that launches them.

A `kernel func` runs on the GPU, once per thread of a launch. `vertex run` builds the program's kernels for the GPU beside the program and puts them in the executable, so there's nothing else to install or ship. A program with no GPU, or on a machine without one, runs its kernels on the CPU instead.

```snippet:saxpy
```

`gpu.index()` says which thread this is. A launch of `y.len()` threads runs in groups, and the last group can run past the end of the data, which is why the kernel tests `i < y.len()`.

## Launch a kernel

`saxpy.launchBlocking(grid, (arguments))` runs the kernel on the default GPU and waits for it. The arguments are a tuple, checked at compile time against the kernel's parameters.

- A scalar parameter, such as `a: float32`, is passed by value.
- A `&[T]` or `&mut [T]` parameter is a GPU buffer and its length, so `len()` and bounds checks work in the kernel. It takes a slice, a `&Vec<T>`, an array, a `&gpu.Buffer<T>`, or part of a buffer from `buf.slice(a..b)` or `buf.sliceMut(a..b)`.
- Slices from the host are copied to the GPU for the launch, and `&mut` ones are copied back when it succeeds.

The grid is a thread count `n`, a 2D or 3D count `(w, h)` or `(w, h, d)`, a `gpu.Dim3`, or an exact count of groups and their size with `gpu.Grid.groups(count, size)`.

A kernel can only be launched, not called like a function.

## Keep data on the GPU

`gpu.Device.default()` opens the GPU, and `gpu.devices()` lists every device, the CPU fallback included. A `gpu.Buffer<T>` lives in the device's memory: arguments that are buffers stay on the GPU with no copy, so a chain of launches only copies at the ends.

```vertex
package main

import "gpu"

kernel func scale(k: float32, xs: &mut [float32]) {
    let i = gpu.index()
    if i < xs.len() {
        xs[i] *= k
    }
}

async func main() -> gpu.Result<()> {
    let dev = gpu.Device.default()?
    println("{} ({})", dev.name(), dev.backend())

    var xs = dev.upload(&[1.0, 2.0, 3.0, 4.0])?
    scale.on(&dev).launch(xs.len(), (3.0, &mut xs)).await?
    scale.on(&dev).launch(xs.len(), (0.5, &mut xs)).await?
    println("{:?}", xs.download().await?) // [1.5, 3.0, 4.5, 6.0]
    Ok(())
}
```

- `device.upload(&data)` and `device.zeros<T>(n)` make buffers. `buffer.download().await` and `downloadBlocking()` copy them back, and `copyFrom` copies between buffers on the GPU.
- On unified memory, such as Apple silicon, `asSlice()` and `asMutSlice()` read and write a buffer in place.
- `name()`, `backend()`, `memory()`, `limits()` and `supports(feature)` describe a device.

## Run asynchronously

`kernel.launch(grid, args).await` runs a launch from async code. It's submitted when first polled, and if the future is dropped early it waits for the GPU before returning the arguments' memory. `kernel.on(&device)` or `kernel.on(&queue)` picks where it runs.

`device.queue()` makes a command queue: work on one queue runs in order. `queue.record()` returns an event, `otherQueue.wait(&event)` orders work across queues, and `event.elapsedSince(&start)` times the work between two events.

## Where kernels run

| System | GPU |
| :--- | :--- |
| macOS | Metal, on Apple silicon and Intel Macs. Kernels are built into a `.metallib`. |
| Linux (NVIDIA) | NVIDIA GPUs from Turing on, through the driver. Kernels are built as PTX, which the driver compiles for the GPU it finds, so there's no CUDA toolkit to install. |
| Linux (AMD) | AMD GPUs (RDNA3, RDNA4 and CDNA3) through ROCm's HIP runtime. |
| Anywhere | The CPU fallback. Every program also builds its kernels for the host CPU and runs their groups in parallel on a thread pool. |

When there's no GPU, the CPU fallback runs the kernels instead, with the same results. Set `VERTEX_GPU=cpu`, `metal`, `cuda` or `hip` to choose. The GPU libraries are loaded when the first kernel launches, never linked, so the program starts on machines without them.

## Handle errors

Launches and buffer operations return a `gpu.Result`. `gpu.Error` says what went wrong: `NoDevice`, `OutOfMemory`, `Unsupported(why)`, `Driver(step)`, `Failed`, or `Panic`.

A panic inside a kernel, such as a failed bounds check, an overflow, `unwrap()` on `None`, or a failed `assert`, ends that thread and makes the launch return an error, on every backend. It doesn't take the GPU down with it, so later launches still work.

```text
error: kernel `shift` panicked at main.vs:7:5 (thread (3, 0, 0)): index out of bounds
```

## Check kernels for races

`vertex run --gpu-check` and `vertex test --gpu-check` run kernels on the CPU fallback and check every access to GPU and group memory. Two threads touching the same element without a barrier between them, or a barrier that only some threads reach, makes the launch fail with the thread and line:

```text
error: kernel `total` panicked at main.vs:8:9 (thread (1, 0, 0)): data race detected on GPU memory read (--gpu-check)
```

## Next

- [Write kernels](/docs/gpu-kernels): groups, shared memory, subgroups and generic kernels
- [Tensors](/docs/tensor): N-dimensional arrays on any device
- [`gpu`](/packages/gpu): every function and type
