// title: Borrow local data from threads with a scope
// for: scope, Scope.spawn
package main

import "thread"

func main() {
    let words = vec["alpha", "beta", "gamma", "delta"]
    let (left, right) = words.splitAt(2)
    thread.scope(func(s) {
        let a = s.spawn(func() { left.len() })
        let b = s.spawn(func() { right.len() })
        println("{} + {} words", a.join().unwrap(), b.join().unwrap())
    })
}
