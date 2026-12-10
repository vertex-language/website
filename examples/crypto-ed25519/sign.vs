// title: Sign a message and verify it
// for: PrivateKey, PrivateKey.sign, PublicKey.verify
package main

import "crypto"
import { P256 } from "crypto"
import ed25519 from "crypto/ed25519"
import ecdsa from "crypto/ecdsa"

func main() -> Result<(), crypto.Error> {
    let key = ed25519.PrivateKey.generate()
    let sig = key.sign(b"sign this message")
    key.publicKey().verify(b"sign this message", &sig)?
    println("ed25519: signature verifies")
    match key.publicKey().verify(b"another message", &sig) {
        Ok(_) => println("ed25519: verified the wrong message (unexpected)")
        Err(e) => println("ed25519: other message: {e}")
    }

    let ec = ecdsa.PrivateKey<P256>.generate()
    let ecSig = ec.sign(b"hello ecdsa")
    let der = ecSig.toDer()
    let parsed = ecdsa.Signature<P256>.fromDer(der.asSlice())?
    ec.publicKey().verify(b"hello ecdsa", &parsed)?
    println("ecdsa p-256: {} byte DER signature verifies", der.len())
    Ok(())
}
