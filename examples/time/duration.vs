// title: Measure how long something takes
// for: Instant, Duration, sleepBlocking
package main

import "time"
import { Duration, Instant } from "time"

func main() {
    let start = Instant.now()
    time.sleepBlocking(Duration.fromMillis(120))
    let took = start.elapsed()
    println("slept for at least 120ms: {}", took >= Duration.fromMillis(120))

    let timeout = Duration.fromSecs(90)
    println("{} seconds is {} minutes", timeout.asSecs(), timeout.asSecs() / 60)
}
