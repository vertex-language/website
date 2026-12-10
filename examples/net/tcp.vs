// title: A TCP echo server
// for: TcpListener, TcpStream
// run: build
package main

import "io"
import "task"
import { TcpListener, TcpStream } from "net"
import { Reader, Writer } from "io"

async func echo(var stream: TcpStream) -> io.Result<()> {
    var buf = [0u8; 1024]
    loop {
        let n = stream.read(&mut buf).await?
        if n == 0 {
            return Ok(())
        }
        stream.writeAll(&buf[..n]).await?
    }
}

async func main() -> io.Result<()> {
    let listener = TcpListener.bind("127.0.0.1:7000").await?
    println("echo server on {}", listener.localAddress()?)
    loop {
        let (stream, peer) = listener.accept().await?
        println("connection from {peer}")
        task.spawn(echo(stream))
    }
}
