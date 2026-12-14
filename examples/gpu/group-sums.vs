// title: Share memory within a group
// for: barrier, localIndex, groupId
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
