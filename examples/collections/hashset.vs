// title: Keep unique values with a HashSet
// for: HashSet, HashSet.insert, HashSet.contains
package main

import { HashSet } from "collections"

func main() {
    var seen = HashSet.new()
    for n in vec[3, 1, 3, 2, 1] {
        if !seen.insert(n) {
            println("{n} again")
        }
    }
    println("{} unique, has 2: {}", seen.len(), seen.contains(&2))
}
