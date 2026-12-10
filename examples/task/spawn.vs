// title: Spawn tasks on the worker pool
// for: spawn, joinAll, TaskHandle
package main

import "task"

async func square(n: uint64) -> uint64 {
    n * n
}

async func main() {
    var handles = vec[]
    for n in 1..6 {
        handles.push(task.spawn(square(n)))
    }
    let results = task.joinAll(handles).await
    println("{:?}", results)
}
