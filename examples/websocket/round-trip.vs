// title: Talk to a handler with no sockets
// for: WebSocket.sendText, Message
package main

import "websocket"
import testing from "websocket/testing"
import { Request, Response } from "http"
import { Message, WebSocket } from "websocket"

async func echo(var ws: WebSocket) -> websocket.Result<()> {
    while let Some(msg) = ws.recv().await? {
        ws.send(msg).await?
    }
    Ok(())
}

async func app(req: Request) -> Response {
    websocket.upgrade(&req, echo)
}

async func main() -> websocket.Result<()> {
    // A real handshake through `app`, over an in-memory connection.
    var ws = testing.connect(app, "/ws").await?
    ws.sendText("hello").await?
    match ws.recv().await? {
        Some(Message.Text(text)) => println("got {text}")
        other => println("unexpected {:?}", other)
    }
    Ok(())
}
