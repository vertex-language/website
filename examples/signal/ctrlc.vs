// title: Shut down cleanly on Ctrl-C
// for: ctrlC, on, Signal
// run: build
package main

import "signal"
import "time"
import "task"
import { Duration } from "time"

async func work() {
    loop {
        println("working…")
        time.sleep(Duration.fromSecs(1)).await
    }
}

async func main() -> error {
    let worker = task.spawn(work())
    signal.ctrlC().await?
    println("stopping")
    worker.cancel()
}
