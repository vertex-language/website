// title: Turn bytes and values into text
// for: String.fromUtf8, ToString
package main

func main() {
    let bytes = vec[104, 105]
    let (text, err) = string.fromUtf8(bytes)
    if err != nil {
        println("not UTF-8: {err}")
    } else {
        println("decoded {text:?}")
    }
    let n = 42.toString()
    println("{n} has {} digits", n.len())
}
