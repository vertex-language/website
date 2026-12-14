package main

import "thread"
import { Rc } from "rc"

func main() {
    let cache = Rc.new(vec[1, 2, 3])
    let copy = cache.clone()
    let worker = thread.spawn(func() { copy.len() })
    println("{}", worker.join().unwrap() + cache.len())
}
