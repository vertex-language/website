// title: Encode bytes as Base64
// for: encode, encodeUrlNoPad, decode
package main

import "encoding/base64"

func main() {
    println("{}", base64.encode(b"hello, vertex"))
    println("{}", base64.encodeUrlNoPad(b"\xfb\xff"))
    let back = base64.decode("aGVsbG8=").unwrap()
    println("{}", String.fromUtf8(back).unwrap())
}
