// title: Operate on four floats at once
// for: Simd, Simd.fromArray, Simd.splat, Simd.reduceSum
package main

func main() {
    let a = float32x4.fromArray([1.0, 2.0, 3.0, 4.0])
    let c = a * float32x4.splat(0.5) + a
    println("{:?}", c)
    println("{}", c.reduceSum())
    println("{}", c[1])
}
