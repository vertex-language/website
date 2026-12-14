# URLs

Parse, read and build URLs the way browsers do.

`url` is the official URL package. It follows the WHATWG URL Standard, as browsers do, so a URL your service checks means the same thing to the browser or server that follows it. `http` and `websocket` take a `Url`.

```bash
vertex add url --git https://github.com/vertex-language/url
```

## Parse a URL

`Url.parse` normalizes as it parses: the scheme and host are lowercased, default ports are dropped, and `.` and `..` segments are resolved.

```vertex
let url = Url.parse("HTTPS://user:pw@Example.COM:443/a/./b/../c%20d?q=caf%C3%A9+au+lait#top")?

url.asStr()           // "https://user:pw@example.com/a/c%20d?q=caf%C3%A9+au+lait#top"
url.hostStr()         // Some("example.com")
url.port()            // None: 443 is https's default
url.path()            // "/a/c%20d"
url.queryParam("q")   // Some("café au lait"), decoded
```

## Build URLs

`joinPath`, `withQueryParam` and the other builders percent-encode each value for the part it goes in, so user input can't add a path segment or a query parameter.

```vertex
let api = Url.parse("https://api.example.com/v1/")?
api.clone().joinPath("users")?.joinPath("ada/lovelace")?
// https://api.example.com/v1/users/ada%2Flovelace
api.clone().joinPath("search")?.withQueryParam("q", "café & co")
// https://api.example.com/v1/search?q=caf%C3%A9+%26+co
```

`resolve` follows a relative reference, such as a link or a redirect's `Location`, from a base URL.

## Query strings

`QueryParams` reads and edits a query string, keeping repeated keys in order:

```vertex
var params = QueryParams.parse("tag=a&tag=b&q=x+y")
params.getAll("tag")         // ["a", "b"]
params.insert("page", "2")   // replaces every "page", or adds one
```

`percentEncode` and `percentDecode` work on a single value.

See [`url`](/packages/url) for every function and type.
