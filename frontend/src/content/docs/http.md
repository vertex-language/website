# HTTP

Serve and fetch HTTP, with HTTPS built in.

`http` is the official HTTP/1.1 module, built on `std`'s async runtime. It fetches `https://` URLs out of the box and serves HTTPS with a `tls.ServerConfig`.

```bash
vertex add http --git https://github.com/vertex-language/http
```

## Serve HTTP

A handler is an `async func` that takes a `Request` and returns a `Response`. `http.serve` listens on an address and calls it for every request.

```snippet:http
```

## Fetch a page

`http.get` sends a `GET` request with the default client. HTTPS works the same way.

```vertex
let res = http.get("https://example.com/").await?
println("{} -> {}", res.status(), res.text()?)
```

## Configure a client

`Client` sets timeouts, redirects and body limits.

```vertex
let client = Client.new()
    .withTimeout(Duration.fromSecs(5))
    .withMaxRedirects(5)
    .withMaxBodyBytes(4 * 1024 * 1024)

let posted = client
    .post("http://127.0.0.1:8080/echo", Bytes.from("hello from vertex"))
    .await?
```

Outside async code, `http.getBlocking` and `client.sendBlocking` work without a runtime.

## Serve HTTPS

Pass a `tls.ServerConfig` to `http.serveTls`. Everything else about the server stays the same. See [TLS](/docs/tls).
