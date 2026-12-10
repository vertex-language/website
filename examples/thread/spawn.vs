// title: Spawn threads and collect their results
// for: spawn, JoinHandle.join
package main

import "thread"

func main() {
    var handles = vec[]
    for id in 0..4 {
        handles.push(thread.spawn(func() -> uint64 {
            var sum: uint64 = 0
            for n in 0..1000 {
                sum += (n * id) as uint64
            }
            sum
        }))
    }
    var total: uint64 = 0
    for h in handles {
        total += h.join().unwrap()
    }
    println("total: {total}")
}
