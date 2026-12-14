// title: A link shortener API
// run: build
package main

import "http"
import { Method, Request, Response, StatusCode } from "http"
import { Url } from "url"
import { HashMap } from "collections"
import { Mutex, OnceLock } from "sync"

static LINKS: OnceLock<Mutex<HashMap<String, Url>>> = OnceLock.new()

async func app(req: Request) -> Response {
    var links = LINKS.getOrInit(func() { Mutex.new(HashMap.new()) }).lock()

    if *req.method() == Method.Post && req.path() == "/links" {
        let body = req.text().unwrapOr("".toString())
        return match Url.parse(body.trim()) {
            Ok(url) if url.scheme() == "https" => {
                let code = format("{:x}", 4096 + links.len())
                links.insert(code.clone(), url)
                Response.fromText(format("http://localhost:8080/{code}\n")).withStatus(StatusCode.CREATED)
            }
            _ => Response.badRequest("send an https URL\n")
        }
    }
    match links.get(&String.from(req.path().trimStartMatches("/"))) {
        Some(url) => Response.redirect(url.asStr())
        None => Response.notFound()
    }
}

async func main() -> Result<(), http.Error> {
    println("listening on http://localhost:8080")
    http.serve("127.0.0.1:8080", app).await
}
