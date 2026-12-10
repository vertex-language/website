// title: Many readers, one writer
// for: RwLock, RwLock.read, RwLock.write
package main

import { RwLock } from "sync"

func main() {
    let config = RwLock.new(vec["debug=false"])
    {
        let r1 = config.read()
        let r2 = config.read()
        println("two readers see {} setting(s)", r1.len() + r2.len() - r1.len())
    }
    config.write().push("port=8080")
    println("now {} settings", config.read().len())
}
