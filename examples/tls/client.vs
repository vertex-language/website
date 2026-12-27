// title: Connect to a server and inspect the handshake
// for: connect, ConnectionInfo
// run: build
package main

import "env"
import "tls"
import { Reader, Writer } from "io"

async func main() -> error {
    let args = env.args()
    let addr = if args.len() > 1 { args[1].clone() } else { "example.com:443".toString() }
    let host = match addr.rfind(":") {
        Some(i) => string.from(&addr[0..i])
        None => addr.clone()
    }

    var stream = tls.connect(&addr).await?
    let info = stream.info()
    println("connected to {addr}")
    println("  version:      {:?}", info.version())
    println("  cipher suite: {}", info.cipherSuite())
    println("  key exchange: {}", info.group())
    let leaf = &info.peerCertificates()[0]
    println("  certificate:  {} (issued by {})", leaf.subject(), leaf.issuer())

    let request = format("GET / HTTP/1.1\r\nHost: {host}\r\nConnection: close\r\nUser-Agent: vertex-tls\r\n\r\n")
    let err = stream.writeAll(request.asBytes()).await
    if err != nil {
        println("write failed: {err}")
        return
    }
    var body: Vec<uint8> = Vec.new()
    let (_, err) = stream.readToEnd(&mut body).await
    if err != nil {
        println("(read ended: {err})")
    }
    let text = string.fromUtf8Lossy(body.asSlice()).intoOwned()
    match text.find("\r\n") {
        Some(i) => println("  response:     {}", &text[0..i])
        None => println("  response:     {} bytes", body.len())
    }
}
