// title: Build responses
// for: Response.fromText, Response.withHeader, StatusCode
package main

import { Response, StatusCode } from "http"

func main() {
    let ok = Response.fromText("hello\n".toString()).withHeader("cache-control", "no-store")
    println("{} {}", ok.status(), ok.header("cache-control").unwrapOr("-"))

    let missing = Response.new(StatusCode.NOT_FOUND).withTextBody("no such page\n")
    println("{}", missing.status())

    let moved = Response.redirect("/new-home")
    println("{} -> {}", moved.status(), moved.header("location").unwrapOr("-"))
}
