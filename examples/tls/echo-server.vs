// title: An echo server over TLS
// for: ServerConfig, Identity, listen
// run: build
package main

import "fs"
import "env"
import "tls"
import { Reader, Writer } from "io"
import { TcpListener } from "net"
import testing from "tls/testing"
import "task"

async func main() -> error {
    let args = env.args()
    let addr = if args.len() > 1 { args[1].clone() } else { "127.0.0.1:8443".toString() }
    let ca = testing.Authority.new()
    let _ = fs.writeText("ca.pem", &ca.certificate().toPem()).await
    let config = tls.ServerConfig.new(ca.issue(&["localhost", "127.0.0.1"])).withAlpn(&["http/1.1"])

    let listener = TcpListener.bind(addr.asStr()).await.unwrap()
    println("listening on {addr} (CA in ca.pem)")
    loop {
        let (tcp, peer) = listener.accept().await.unwrap()
        let config = config.clone()
        task.spawn(async {
            var (stream, err) = config.accept(tcp).await
            if err != nil {
                println("{peer}: handshake failed: {err}")
                return
            }
            println("{peer}: {} {} alpn={:?}", stream.info().cipherSuite(), stream.info().group(), stream.info().alpn())
            var buf: [uint8; 4096] = [0; 4096]
            loop {
                let (n, err) = stream.read(&mut buf).await
                if err != nil {
                    println("{peer}: {err}")
                    break
                }
                if n == 0 {
                    break
                }
                // Answer HTTP requests so curl gets a response.
                if string.fromUtf8Lossy(&buf[0..n]).startsWith("GET ") {
                    let _ = stream.writeAll(b"HTTP/1.1 200 OK\r\nContent-Length: 13\r\nConnection: close\r\n\r\nhello, tls!\r\n").await
                    break
                }
                if stream.writeAll(&buf[0..n]).await.isErr() {
                    break
                }
            }
            let _ = stream.close().await
        })
    }
}
