// title: Build URLs from a base
// for: Url.joinPath, Url.withQueryParam, Url.resolve
package main

import { Url, ParseError } from "url"

func main() -> Result<(), ParseError> {
    let api = Url.parse("https://api.example.com/v1/")?
    println("{}", api.clone().joinPath("users")?.joinPath("ada/lovelace")?)
    println("{}", api.clone().joinPath("search")?.withQueryParam("q", "café & co"))

    let page = Url.parse("https://example.com/docs/intro")?
    println("{}", page.resolve("../img/a.png")?)
    println("{}", page.resolve("//cdn.example.com/x")?)
    Ok(())
}
