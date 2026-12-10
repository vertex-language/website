// title: Change a value behind a shared reference
// for: Cell, RefCell, RefCell.borrowMut
package main

import { Cell, RefCell } from "cell"

func main() {
    let hits = Cell.new(0)
    hits.set(hits.get() + 1)
    println("hits: {}", hits.get())

    let log = RefCell.new(vec[])
    log.borrowMut().push("started")
    log.borrowMut().push("stopped")
    println("{:?}", log.borrow())
}
