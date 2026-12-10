// title: Encode bytes as hex and decode them back
// for: encode, decode
package main

import "encoding/hex"

func main() {
    let text = hex.encode(b"vertex")
    println("{text}")
    let bytes = hex.decode(&text).unwrap()
    println("{} bytes back", bytes.len())
}
