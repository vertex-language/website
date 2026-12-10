// title: Handle a value that may be missing
// for: Option, Option.map, Option.unwrapOr, Option.okOr
package main

func findUser(id: uint32) -> Option<&static string> {
    if id == 1 { Some("ada") } else { None }
}

func main() {
    let name = findUser(1).map(func(n) { n.toUppercase() })
    println("{:?}", name)
    println("{}", findUser(7).unwrapOr("guest"))

    if let Some(n) = findUser(1) {
        println("found {n}")
    }
    let checked: Result<&string, &string> = findUser(7).okOr("no such user")
    println("{:?}", checked)
}
