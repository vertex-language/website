// title: Count across threads without a lock
// for: AtomicUint, AtomicUint.fetchAdd, Ordering
package main

import "thread"
import { Arc } from "sync"
import { AtomicUint, Ordering } from "sync/atomic"

func main() {
    let count = Arc.new(AtomicUint.new(0))
    var handles = vec[]
    for _ in 0..8 {
        let count = count.clone()
        handles.push(thread.spawn(func() {
            for _ in 0..1000 {
                count.fetchAdd(1, Ordering.Relaxed)
            }
        }))
    }
    for h in handles {
        h.join().unwrap()
    }
    println("{}", count.load(Ordering.SeqCst))
}
