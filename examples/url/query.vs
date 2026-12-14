// title: Read and change a query string
// for: QueryParams, QueryParams.parse, QueryParams.getAll, QueryParams.insert
package main

import { QueryParams } from "url"

func main() {
    var params = QueryParams.parse("tag=a&tag=b&q=x+y")
    println("{:?}", params.getAll("tag"))
    params.insert("page", "2")
    println("{}", params.toString())
}
