// title: Parse a URL and read its parts
// for: Url, Url.parse, Url.queryParam, Url.portOrDefault
package main

import { Url, ParseError } from "url"

func main() -> Result<(), ParseError> {
    let url = Url.parse("HTTPS://user:pw@Example.COM:443/a/./b/../c%20d?q=caf%C3%A9+au+lait#top")?
    println("{}", url)
    println("scheme:   {}", url.scheme())
    println("host:     {:?}", url.hostStr())
    println("port:     {:?} (default {:?})", url.port(), url.portOrDefault())
    println("path:     {}", url.path())
    println("q:        {:?}", url.queryParam("q"))
    println("fragment: {:?}", url.fragment())
    Ok(())
}
