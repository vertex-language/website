// title: A live WebSocket route, tested without a network
package main

import "websocket"
import testing from "websocket/testing"
import { Request, Response } from "http"
import { Message, WebSocket } from "websocket"

// Numbers each message and sends it back, until the client says bye.
async func room(var ws: WebSocket) raises websocket.Error {
    ws.sendText("welcome").await?
    var count = 0
    while let Some(Message.Text(text)) = ws.recv().await? {
        if text.asStr() == "bye" {
            break
        }
        count += 1
        ws.sendText(&format("#{count} {}", text.asStr().toUppercase())).await?
    }
}

async func app(req: Request) -> Response {
    match req.path() {
        "/live" => websocket.upgrade(&req, room)
        _ => Response.notFound()
    }
}

async func main() raises websocket.Error {
    // A real handshake through `app`, over an in-memory connection.
    var ws = testing.connect(app, "/live").await?
    for line in ["hello", "is anyone there?", "bye"] {
        ws.sendText(line).await?
    }
    while let Some(Message.Text(reply)) = ws.recv().await? {
        println("{reply}")
    }
}
