# WebSockets

Serve and connect to WebSockets, on top of `http`.

`websocket` is the official WebSocket package. A WebSocket endpoint is a route in an `http` server: `websocket.upgrade(&req, session)` returns a `Response`, so routing, authentication and TLS stay where they are.

```bash
vertex add websocket --git https://github.com/vertex-language/websocket
```

## Serve a WebSocket

A session is an `async func` that takes the `WebSocket`. `recv()` returns the next whole message, and `None` once the client closes. Pings, pongs, fragments and the close handshake are handled for you.

```vertex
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
```

`ServerConfig` picks subprotocols, allowed origins and message limits before upgrading.

## Connect to a server

```vertex
var ws = websocket.connect("wss://echo.example.com/ws").await?
ws.sendText("hello").await?
match ws.recv().await? {
    Some(Message.Text(text)) => println("got {text}")
    Some(Message.Binary(bytes)) => println("{} bytes", bytes.len())
    None => println("server closed: {:?}", ws.closeInfo())
}
ws.close(CloseCode.NORMAL, "done").await?
```

`websocket.connectWith(url, config)` takes a `ClientConfig` with subprotocols, headers, a TLS configuration and a timeout.

## Send and receive at once

`ws.intoSplit()` gives a `Sender`, which any number of tasks can clone, and a `Receiver`. Each message goes out whole.

## Safe defaults

Messages are limited to 16 MiB, checked before they're buffered. The server checks the `Origin` header against cross-site hijacking, sends keepalive pings, and validates UTF-8 as text fragments arrive.

## Test without sockets

`websocket/testing` runs a real handshake through a handler over an in-memory connection, or gives two connected `WebSocket`s:

```vertex
import testing from "websocket/testing"

@test
async func echoesText() {
    var ws = testing.connect(app, "/ws").await.unwrap()
    ws.sendText("hi").await.unwrap()
    assertEq(ws.recv().await.unwrap(), Some(Message.text("hi")))
}
```

See [`websocket`](/packages/websocket) for every function and type.
