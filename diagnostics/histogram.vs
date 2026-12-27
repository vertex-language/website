package main

import "gpu"

kernel func histogram(pixels: &[uint32], bins: &mut [uint32]) {
    let i = gpu.index()
    if i < pixels.len() {
        bins[pixels[i] as uint] += 1
    }
}

func main() {
    let pixels: Vec<uint32> = vec[0, 1, 1, 3, 3, 3, 2, 0]
    var bins: Vec<uint32> = vec[0; 4]
    let err = histogram.launchBlocking(pixels.len(), (&pixels, &mut bins))
    if err != nil {
        println("error: {err}")
        return
    }
    println("{:?}", bins)
}
