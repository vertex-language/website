// title: Hash and verify a password
// for: hashBlocking, verifyBlocking, needsRehash
package main

import "env"
import "crypto"
import password from "crypto/password"

func main() raises crypto.Error {
    let args = env.args()
    let pw = if args.len() > 1 { args[1].clone() } else { "correct horse battery staple".toString() }

    let encoded = password.hashBlocking(pw.asBytes())
    println("{}", encoded.asStr())
    password.verifyBlocking(pw.asBytes(), encoded.asStr())?
    println("right password: verified")
    try {
        password.verifyBlocking(b"wrong password", encoded.asStr())?
        println("wrong password: verified (unexpected)")
    } except e {
        println("wrong password: {e}")
    }
    println("needs rehash: {}", password.needsRehash(encoded.asStr()))
}
