// title: Build and change strings
// for: String, String.pushStr, String.insert
package main

func main() {
    var s = String.new()
    s.pushStr("hello")
    s.push(' ')
    s.pushStr("world")
    println("{s} ({} bytes)", s.len())

    s.insert(0, '>')
    s.truncate(6)
    println("{s}")
    println("{}", "ab".repeat(3))
    println("{}", "Hello Vertex".toUppercase())
}
