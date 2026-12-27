// title: Make your own type printable
// for: Display, Debug, Formatter
package main

import "fmt"

@derive(Debug)
struct Point {
    x: int32
    y: int32
}

implement fmt.Display for Point {
    func fmt(&self, f: &mut fmt.Formatter) -> error<fmt.Error> {
        write(f, "({}, {})", self.x, self.y)?
    }
}

func main() {
    let p = Point { x: 3, y: -4 }
    println("{p}")
    println("{p:?}")
    println("{:>12}|", format("{p}"))
    println("{:.3} {:08.2} {:x} {:#b}", 3.14159, 2.5, 255, 5)
}
