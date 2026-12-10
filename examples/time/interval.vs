// title: Tick on a fixed schedule
// for: interval, Interval.tick, sleep
package main

import "time"
import { Duration } from "time"

async func main() {
    var ticker = time.interval(Duration.fromMillis(50))
    for i in 0..3 {
        ticker.tick().await
        println("tick {i}")
    }
    time.sleep(Duration.fromMillis(10)).await
    println("done")
}
