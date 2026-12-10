// title: Search, split and trim text
package main

func main() {
    let line = "  name = Ada Lovelace  "
    let trimmed = line.trim()
    println("{trimmed:?}")

    if let Some((key, value)) = trimmed.splitOnce(" = ") {
        println("key: {key}, value: {value}")
    }
    println("starts with name: {}", trimmed.startsWith("name"))
    println("contains Ada: {}", trimmed.contains("Ada"))

    let csv = "red,green,blue"
    let parts: Vec<&string> = csv.split(",").collect()
    println("{:?}", parts)
    println("{}", csv.replace(",", " | "))
}
