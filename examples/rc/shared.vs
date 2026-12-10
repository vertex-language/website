// title: Share a value inside one thread
// for: Rc, Rc.strongCount, Weak
package main

import { Rc } from "rc"

func main() {
    let config = Rc.new(vec["debug", "verbose"])
    let a = config.clone()
    let b = config.clone()
    println("{} owners", Rc.strongCount(&config))
    drop(a)
    drop(b)
    println("{} owner", Rc.strongCount(&config))
}
