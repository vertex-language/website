// title: A panic in a kernel is an error
// for: Error
package main

import "gpu"

kernel func shift(xs: &mut [float32]) {
    let i = gpu.index()
    xs[i + 1] = xs[i] // the last thread reads past the end
}

func main() {
    var xs: Vec<float32> = vec[1.0; 4]
    let err = shift.launchBlocking(xs.len(), (&mut xs,))
    if err != nil {
        println("error: {err}")
        return
    }
    println("ok")
}
