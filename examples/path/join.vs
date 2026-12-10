// title: Build and take apart paths
// for: Path, Path.join, Path.fileName, Path.parent
package main

import { Path } from "path"

func main() {
    let dir = Path.from("/home/ada/projects")
    let file = dir.join("vertex").join("main.vs")
    println("{}", file.asStr())
    println("name: {}", file.fileName().unwrapOr("?"))
    println("stem: {}", file.fileStem().unwrapOr("?"))
    println("parent: {}", file.parent().unwrapOr("?"))
    println("absolute: {}", file.isAbsolute())
}
