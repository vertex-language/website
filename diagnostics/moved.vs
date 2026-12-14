package main

func publish(report: String) {
    println("sent {} bytes", report.len())
}

func main() {
    let report = String.from("q3 numbers")
    publish(report)
    println("{report}")
}
