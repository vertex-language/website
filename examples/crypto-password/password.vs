// title: Hash and verify a password
// for: hashBlocking, verifyBlocking, needsRehash
package main

import "env"
import password from "crypto/password"

func main() -> error {
    let args = env.args()
    let pw = if args.len() > 1 { args[1].clone() } else { "correct horse battery staple".toString() }

    let encoded = password.hashBlocking(pw.asBytes())
    println("{}", encoded.asStr())
    password.verifyBlocking(pw.asBytes(), encoded.asStr())?
    println("right password: verified")
    let err = password.verifyBlocking(b"wrong password", encoded.asStr())
    if err != nil {
        println("wrong password: {err}")
    }
    println("needs rehash: {}", password.needsRehash(encoded.asStr()))
}
