// title: Turn bytes and values into text
// for: String.fromUtf8, ToString
package main

func main() {
    let bytes = vec[104, 105]
    match String.fromUtf8(bytes) {
        Ok(text) => println("decoded {text:?}")
        Err(e) => println("not UTF-8: {e}")
    }
    let n = 42.toString()
    println("{n} has {} digits", n.len())
}
