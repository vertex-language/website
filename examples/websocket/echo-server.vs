// title: An echo server, as a route in an http server
// for: upgrade, WebSocket, WebSocket.recv, WebSocket.send
// run: build
package main

import "http"
import "websocket"
import { Request, Response } from "http"
import { WebSocket } from "websocket"

async func echo(var ws: WebSocket) -> websocket.Result<()> {
    while let Some(msg) = ws.recv().await? {
        ws.send(msg).await?
    }
    Ok(()) // the client closed cleanly
}

async func app(req: Request) -> Response {
    match req.path() {
        "/ws" => websocket.upgrade(&req, echo)
        _ => Response.notFound()
    }
}

async func main() -> Result<(), http.Error> {
    http.serve(":8080", app).await
}
