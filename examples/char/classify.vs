// title: Inspect characters
// for: char
package main

func main() {
    for c in "Vx 9é!".chars() {
        println("{c:?}: alphabetic {}, digit {}, upper {}", c.isAlphabetic(), c.isDigit(10), c.isUppercase())
    }
    println("{:?}", '7'.toDigit(10))
    println("{}", 'é'.lenUtf8())
}
