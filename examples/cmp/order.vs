// title: Compare, clamp and sort by key
// for: max, clamp, Ordering, Reverse
package main

import "cmp"
import { Reverse } from "cmp"

func main() {
    println("{}", cmp.max(3, 9))
    println("{}", cmp.clamp(150, 0, 100))
    println("{:?}", 2.cmp(&5))

    var scores = vec[("ada", 92), ("bo", 78), ("cy", 85)]
    scores.sortByKey(func(s) { Reverse { value: s.1 } })
    println("{:?}", scores)
}
