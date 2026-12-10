// title: Agree on a shared secret
// for: PrivateKey.sharedSecret, PrivateKey.generate
package main

import "crypto"
import { Sha256, X25519MlKem768 } from "crypto"
import x25519 from "crypto/x25519"
import hybrid from "crypto/hybrid"

func main() -> Result<(), crypto.Error> {
    let alice = x25519.PrivateKey.generate()
    let bob = x25519.PrivateKey.generate()
    let aliceSecret = alice.sharedSecret(&bob.publicKey())?
    let bobSecret = bob.sharedSecret(&alice.publicKey())?
    let aliceKey = aliceSecret.deriveKey<Sha256>(b"salt", b"session key", 32)?
    let bobKey = bobSecret.deriveKey<Sha256>(b"salt", b"session key", 32)?
    println("x25519: both sides derived the same key: {}", aliceKey == bobKey)

    let receiver = hybrid.PrivateKey<X25519MlKem768>.generate()
    let (senderSecret, ciphertext) = receiver.publicKey().encapsulate()
    let receiverSecret = receiver.decapsulate(ciphertext.asSlice())?
    println("x25519mlkem768: {} byte ciphertext, same secret: {}", ciphertext.len(), senderSecret == receiverSecret)
    Ok(())
}
