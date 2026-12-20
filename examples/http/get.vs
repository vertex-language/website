// title: Fetch a page
// for: get, getBlocking
// run: build
package main

import "http"

async func main() raises http.Error {
    let res = http.get("https://example.com").await?
    println("{}", res.status())
    println("{}", res.text()?)
}
