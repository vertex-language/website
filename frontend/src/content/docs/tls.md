# TLS

TLS 1.3 clients and servers, written in Vertex.

Most programs never import `tls`: [`http`](/docs/http) fetches `https://` URLs by default. Import it to set roots, ALPN or client certificates, or to secure a protocol other than HTTP.

```bash
vertex add tls --git https://github.com/vertex-language/tls
```

## Connect to a server

```vertex
import tls from "tls"
import { Reader, Writer } from "io"

var stream = tls.connect("example.com:443").await?
println("{} with {}", stream.info().cipherSuite(), stream.info().group())
stream.writeAll(b"GET / HTTP/1.1\r\nHost: example.com\r\nConnection: close\r\n\r\n").await?
```

## What it supports

- TLS 1.3 only, client and server, including HelloRetryRequest, ALPN, SNI, mutual TLS, KeyUpdate and `close_notify`
- Post-quantum key exchange by default: X25519MLKEM768 first, then X25519, P-256 and P-384
- AES-128-GCM, AES-256-GCM and ChaCha20-Poly1305
- Ed25519, ECDSA and RSA certificates, checked against the operating system's trusted roots

## Configuration

`ClientConfig` and `ServerConfig` are immutable values, cheap to clone, that other packages accept, as `http.serveTls` does.

## Run the examples

```bash
vertex run ./examples/client -- www.google.com:443
vertex run ./examples/echo-server
```
