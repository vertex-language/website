// title: Make your own sequences
// for: successors, repeatN
package main

import "iter"

func main() {
    let powers: Vec<uint32> = iter.successors(Some(1), func(n) { if *n < 100 { Some(*n * 3) } else { None } }).collect()
    println("{:?}", powers)

    let dashes: string = iter.repeatN('-', 8).collect()
    println("{dashes}")

    let fib: Vec<uint64> = iter.successors(Some((0, 1)), func(p) { Some((p.1, p.0 + p.1)) })
        .map(func(p) { p.0 })
        .take(10)
        .collect()
    println("{:?}", fib)
}
