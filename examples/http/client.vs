// title: Send a request with a configured client
// for: Client, Client.sendBlocking, Request.get
// run: build
package main

import "env"
import "http"
import { Client, Request } from "http"
import { Duration } from "time"

func main() -> Result<(), http.Error> {
    let args = env.args()
    let url = if args.len() > 1 { args[1].clone() } else { "http://127.0.0.1:8080/".toString() }

    let client = Client.new().withTimeout(Duration.fromSecs(5)).withMaxRedirects(5)
    let req = Request.get(url.asStr())?.withHeader("accept", "*/*")
    let res = client.sendBlocking(req)?

    println("{}", res.status())
    for field in res.headers().entries() {
        println("{}: {}", field.name, field.value)
    }
    println("")
    print("{}", res.text()?)
    Ok(())
}
