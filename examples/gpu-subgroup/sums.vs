// title: Add up each subgroup's values
// for: sum, isFirst
package main

import "gpu"
import "gpu/subgroup"

kernel func subgroupSums(x: &[float32], sums: &mut [float32]) {
    let i = gpu.index()
    let s = subgroup.sum(x[i])
    if subgroup.isFirst() {
        sums[i / gpu.subgroupSize()] = s
    }
}

func main() -> gpu.Result<()> {
    let x: Vec<float32> = vec[1.0; 256]
    var sums: Vec<float32> = vec[0.0; 256]
    subgroupSums.launchBlocking(x.len(), (&x, &mut sums))?
    println("each subgroup adds up to {}", sums[0])
    Ok(())
}
