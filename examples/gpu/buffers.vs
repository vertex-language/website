// title: Keep data on the GPU between launches
// for: Device, Device.upload, Buffer, Buffer.download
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
