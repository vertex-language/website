// title: Run two things at once
// for: join
package main

import "task"
import "time"
import { Duration, Instant } from "time"

async func brew(drink: &static string, ms: uint64) -> &static string {
    time.sleep(Duration.fromMillis(ms)).await
    drink
}

async func main() {
    let start = Instant.now()
    let (a, b) = task.join(brew("tea", 300), brew("coffee", 200)).await
    println("{a} and {b}, together in about {}ms", start.elapsed().asMillis() / 100 * 100)
}
