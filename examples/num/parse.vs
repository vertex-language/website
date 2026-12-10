// title: Parse numbers and do checked math
// for: int32
package main

func main() {
    let n: int32 = "1234".parse().unwrap()
    println("{}", n + 1)

    let bad: Result<int32, _> = "12ab".parse()
    println("{:?}", bad.isErr())

    println("{:?}", int32.MAX.checkedAdd(1))
    println("{}", int32.MAX.saturatingAdd(1))
    println("{}", 250u8.wrappingAdd(10))
    println("{:.4}", 2.0f64.sqrt())
    println("{}", (-7i32).abs().pow(2))
}
