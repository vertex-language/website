// title: Initialize a value once
// for: OnceLock, OnceLock.getOrInit
package main

import { OnceLock } from "sync"

func main() {
    let cell: OnceLock<string> = OnceLock.new()
    let first = cell.getOrInit(func() { "computed once".toString() })
    println("{first}")
    let second = cell.getOrInit(func() { "never runs".toString() })
    println("{second}")
}
