// title: Work with operations that can fail
// for: Result, Result.map, Result.mapErr, Result.unwrapOr, Result.andThen
package main

func parsePort(s: &string) -> Result<uint16, string> {
    s.parse().mapErr(func(_) { format("{s:?} isn't a port") })
}

func main() {
    println("{:?}", parsePort("8080"))
    println("{:?}", parsePort("http"))
    println("{}", parsePort("oops").unwrapOr(80))

    let doubled = parsePort("1000").map(func(p) { p * 2 })
    println("{:?}", doubled)

    let checked = parsePort("80").andThen(func(p) {
        if p < 1024 { Err("needs root".toString()) } else { Ok(p) }
    })
    println("{:?}", checked)
}
