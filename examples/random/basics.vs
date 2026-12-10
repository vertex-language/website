// title: Random numbers, choices and shuffles
// for: int, choice, shuffle, Seeded
package main

import "random"
import { Seeded } from "random"

func main() {
    let roll = random.int(1..7)
    println("rolled a number from 1 to 6: {}", roll >= 1 && roll <= 6)

    // A seeded generator gives the same sequence every run.
    var rng = Seeded.new(42)
    var cards = vec["A", "K", "Q", "J"]
    rng.shuffle(&mut cards)
    println("{:?}", cards)
}
