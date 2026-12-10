// title: Transform sequences with iterator adapters
// for: Map, Filter, Enumerate, Zip
package main

func main() {
    let prices = vec[120, 45, 300, 80]

    let total: int32 = prices.iter().sum()
    println("total: {total}")

    let cheap: Vec<int32> = prices.iter().filter(func(p) { **p < 100 }).copied().collect()
    println("under 100: {:?}", cheap)

    let taxed: Vec<int32> = prices.iter().map(func(p) { *p * 11 / 10 }).collect()
    println("with tax: {:?}", taxed)

    for (i, p) in prices.iter().enumerate().skip(2) {
        println("#{i}: {p}")
    }

    let names = vec["tea", "coffee"]
    let sizes = vec[250, 330]
    for (n, s) in names.iter().zip(sizes.iter()) {
        println("{n} {s}ml")
    }
}
