// title: Write and read binary data
// for: ByteBuffer, BufMut, Buf, Bytes
package main

import { ByteBuffer, Bytes } from "bytes"

func main() {
    var buf = ByteBuffer.new()
    buf.putUint16Be(0xCAFE)
    buf.putUint32Le(7)
    buf.putSlice(b"ok")
    println("{} bytes written", buf.len())

    println("magic {:x}", buf.getUint16Be())
    println("count {}", buf.getUint32Le())
    println("{} bytes left", buf.remaining())

    let frame = Bytes.fromStatic(b"header:body")
    let header = frame.slice(0..6)
    println("{:?}", header)
}
