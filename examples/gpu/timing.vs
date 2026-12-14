// title: Time GPU work with events
// for: Device.queue, Queue, Queue.record, Event.elapsedSince
package main

import "gpu"

kernel func square(xs: &mut [float32]) {
    let i = gpu.index()
    if i < xs.len() {
        xs[i] = xs[i] * xs[i]
    }
}

func main() -> gpu.Result<()> {
    let dev = gpu.Device.default()?
    let queue = dev.queue()?
    var xs = dev.zeros<float32>(1 << 20)?
    let start = queue.record()?
    square.on(&queue).launchBlocking(xs.len(), (&mut xs,))?
    let end = queue.record()?
    end.wait()?
    let took = end.elapsedSince(&start)?
    println("squared {} floats in {:?}", xs.len(), took)
    Ok(())
}
