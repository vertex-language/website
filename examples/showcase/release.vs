// title: Sign a release with a post-quantum signature
package main

import mldsa from "crypto/mldsa"
import { Blake3 } from "crypto"
import { MlDsa65 } from "crypto/mldsa"

func main() -> error {
    let release = "vertex-darwin-aarch64.tar.gz: 5964854 bytes".asBytes()
    let digest = Blake3.hash(release)

    let key = mldsa.PrivateKey<MlDsa65>.generate()
    let signature = key.sign(digest.asBytes(), "vertex release".asBytes())?
    println("digest     {}", digest.toHex())
    println("signature  {} bytes, ML-DSA-65", signature.asBytes().len())

    let publicKey = key.publicKey()
    publicKey.verify(digest.asBytes(), "vertex release".asBytes(), &signature)?
    println("verified   ok")

    let tampered = Blake3.hash("vertex-darwin-aarch64.tar.gz: 5964855 bytes".asBytes())
    let err = publicKey.verify(tampered.asBytes(), "vertex release".asBytes(), &signature)
    if err != nil {
        println("tampered   rejected: {}", err.message())
    }
}
