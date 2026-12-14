// title: Scaled dot-product attention with tensors
package main

import "tensor"
import { Tensor } from "tensor"

// softmax over the last axis, kept as size 1 so it broadcasts back.
func softmax(x: &Tensor<float32>) -> Tensor<float32> {
    let e = (x - &x.max(tensor.keep(-1))).exp()
    &e / &e.sum(tensor.keep(-1))
}

func main() -> tensor.Result<()> {
    // 4 tokens, 8 features each. Keys are stored transposed: [features, tokens].
    let q = (tensor.arange<float32>(0.0, 32.0, 1.0) * 0.21f32).sin().reshape(&[4, 8])
    let kT = (tensor.arange<float32>(0.0, 32.0, 1.0) * 0.17f32).cos().reshape(&[8, 4])
    let v = tensor.arange<float32>(0.0, 32.0, 1.0).reshape(&[4, 8]) / 32.0f32

    let weights = softmax(&(q.matmul(&kT) * (1.0f32 / 8.0f32.sqrt())))
    let out = weights.matmul(&v)

    println("weights {weights}")
    println("each row sums to {}", weights.sum(-1))
    println("out {:?}", out)
    Ok(())
}
