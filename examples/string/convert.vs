// title: Turn bytes and values into text
// for: String.fromUtf8, ToString
package main

func main() {
    let bytes = vec[104, 105]
    try {
        let text = string.fromUtf8(bytes)?
        println("decoded {text:?}")
    } except e {
        println("not UTF-8: {e}")
    }
    let n = 42.toString()
    println("{n} has {} digits", n.len())
}
