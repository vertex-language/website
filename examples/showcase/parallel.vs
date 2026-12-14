// title: Count primes on every core
package main

import "thread"
import { Instant } from "time"

func isPrime(n: uint64) -> bool {
    if n < 2 {
        return false
    }
    var d: uint64 = 2
    while d * d <= n {
        if n % d == 0 {
            return false
        }
        d += 1
    }
    true
}

func main() {
    let limit: uint64 = 5_000_000
    let cores = thread.availableParallelism() as uint64
    let start = Instant.now()

    // Each thread owns its start and step, and hands back a count: nothing to race on.
    let handles: Vec<_> = (0..cores).map(func(c) {
        thread.spawn(func() { (c..limit).stepBy(cores as uint).filter(func(n) { isPrime(*n) }).count() as uint64 })
    }).collect()
    let total: uint64 = handles.intoIter().map(func(h) { h.join().unwrap() }).sum()

    println("{total} primes below {limit}")
    println("{cores} threads, {:?}", start.elapsed())
}
