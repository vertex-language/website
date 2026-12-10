// title: Give up after a deadline
// for: timeout, TimedOut
package main

import "task"
import "time"
import { Duration } from "time"

async func slow() -> &static string {
    time.sleep(Duration.fromSecs(5)).await
    "finished"
}

async func main() {
    match task.timeout(Duration.fromMillis(100), slow()).await {
        Ok(v) => println("{v}")
        Err(_) => println("timed out after 100ms")
    }
}
