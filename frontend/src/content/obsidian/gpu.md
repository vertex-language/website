# GPU kernels

Write compute kernels in the same IR and compile them for Apple GPUs, as a `.metallib`, or NVIDIA GPUs, as PTX.

## A kernel

A kernel is an exported function marked `kernel`. Pointer parameters name their address space, element type and access:

```obs
module @k02_saxpy
target arch=air64, os=macos, abi=none, os_version=14.0

export kernel fn @saxpy(%x: ptr(device, f32, read), %y: ptr(device, f32), %alpha: f32, %n: i32) {
entry:
    %i = gpu.thread_id.x
    %ok = i32.cmp.ult %i, %n
    br_if %ok, work, done

work:
    %i64 = i64.ext.u %i
    %four = i64.const 4
    %off = i64.mul %i64, %four
    %px = ptr.add %x, %off
    %py = ptr.add %y, %off
    %vx = f32.load %px
    %vy = f32.load %py
    %res = f32.fma %alpha, %vx, %vy
    f32.store %py, %res
    br done

done:
    ret
}
```

`gpu.thread_id.x` and the other GPU instructions give each invocation its position in the grid.

## Apple GPUs

Target `air64` with the operating system version to build for. The result is a Metal library, ready for `MTLDevice.makeLibrary(data:)`:

```rust
use obsidian::codegen_air::AirOptions;

let metallib = obsidian::compile_module_to_metallib_opt(&mut module, OptLevel::Default, &AirOptions::default())?;
std::fs::write("kernels.metallib", metallib)?;
```

Each kernel becomes its own AIR module inside the library. Without an `os_version`, the target is macOS 13.

## NVIDIA GPUs

Target `nvptx64` with the compute capability. The result is PTX text, loaded with `cuModuleLoadData`:

```rust
use obsidian::codegen_nvptx::PtxOptions;

let ptx = obsidian::compile_module_to_ptx_opt(&mut module, OptLevel::Default, &PtxOptions::default())?;
std::fs::write("kernels.ptx", ptx)?;
```

Without a `gpu` set on the target, PTX is written for `sm_75`.

## What's covered

The test kernels cover vector add, SAXPY, reductions, prefix scans, dot products, histograms, naive and tiled matrix work, softmax with subgroup operations, and half-precision vectors.
