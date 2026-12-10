// title: Count words with a HashMap
// for: HashMap, HashMap.entry, HashMap.get
package main

import { HashMap } from "collections"

func main() {
    var counts = HashMap.new()
    for word in "the cat and the hat and the bat".split(" ") {
        *counts.entry(word).orInsert(0) += 1
    }
    println("the: {}", counts.get(&"the").unwrap())
    println("cat: {}", counts.get(&"cat").unwrap())
    println("dog: {:?}", counts.get(&"dog"))
}
