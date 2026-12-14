// title: Sign a release with a post-quantum signature
package main

import "crypto"
import mldsa from "crypto/mldsa"
import { Blake3 } from "crypto"
import { MlDsa65 } from "crypto/mldsa"

func main() -> crypto.Result<()> {
    let release = "vertex-darwin-aarch64.tar.gz: 4546530 bytes".asBytes()
    let digest = Blake3.hash(release)

    let key = mldsa.PrivateKey<MlDsa65>.generate()
    let signature = key.sign(digest.asBytes(), "vertex release".asBytes())?
    println("digest     {}", digest.toHex())
    println("signature  {} bytes, ML-DSA-65", signature.asBytes().len())

    let publicKey = key.publicKey()
    publicKey.verify(digest.asBytes(), "vertex release".asBytes(), &signature)?
    println("verified   ok")

    let tampered = Blake3.hash("vertex-darwin-aarch64.tar.gz: 4546531 bytes".asBytes())
    match publicKey.verify(tampered.asBytes(), "vertex release".asBytes(), &signature) {
        Ok(()) => println("tampered   accepted?!")
        Err(e) => println("tampered   rejected: {}", e.message())
    }
    Ok(())
}
