# Cryptography

Hash, encrypt, sign and exchange keys, in pure Vertex.

`crypto` is the official cryptography module, with no C underneath. Algorithms are types, such as `Sha256`, `Aes256Gcm` and `ecdsa.PrivateKey<P256>`, so there are no algorithm names to misspell. Keys are wiped when dropped and hidden from `{:?}`, comparisons of secrets run in constant time, and keys and nonces come from the operating system's random number generator.

```bash
vertex add crypto --git https://github.com/vertex-language/crypto
```

```snippet:crypto
```

## Hash and authenticate

`Sha256.hash` returns a digest of any bytes, and SHA-3, SHAKE and BLAKE3 work the same way. `Hmac<Sha256>.sign` makes a tag from a key and a message, and `verify` checks one in constant time. `Hkdf<Sha256>.deriveKey` turns a shared secret into a key of the length you need.

## Encrypt

`sealBox` encrypts with a fresh random nonce, so there's no nonce to manage:

```vertex
import { SymmetricKey, sealBox, unbox } from "crypto"

let key = SymmetricKey.generate(32)?
let sealed = sealBox(&key, b"top secret payload")?
let plaintext = unbox(&key, sealed.asSlice())?
```

For control over nonces and associated data, use `Aes128Gcm`, `Aes256Gcm`, `Aes256GcmSiv`, `ChaCha20Poly1305` or `XChaCha20Poly1305` directly. Never reuse a nonce with the same key.

## Sign and verify

Ed25519 is the default choice. ECDSA over P-256, P-384 and P-521, and RSA-PSS, PKCS #1 v1.5 and OAEP, are in `crypto/ecdsa` and `crypto/rsa`.

```vertex
import ed25519 from "crypto/ed25519"

let privateKey = ed25519.PrivateKey.generate()
let sig = privateKey.sign(b"sign this message")
privateKey.publicKey().verify(b"sign this message", &sig)?
```

Keys read and write raw bytes, DER and PEM.

## Exchange keys

`crypto/x25519` and `crypto/ecdh` agree on a shared secret. For security against quantum computers, `crypto/mlkem` has ML-KEM (FIPS 203), and `crypto/hybrid` combines it with X25519 as TLS does:

```vertex
import { X25519MlKem768 } from "crypto"
import hybrid from "crypto/hybrid"

let receiver = hybrid.PrivateKey<X25519MlKem768>.generate()
let (senderSecret, ciphertext) = receiver.publicKey().encapsulate()
let receiverSecret = receiver.decapsulate(ciphertext.asSlice())?
```

`crypto/mldsa` has ML-DSA (FIPS 204) post-quantum signatures, and `crypto/hpke` has HPKE (RFC 9180).

## Hash passwords

`crypto/password` hashes with Argon2id and stores the result as a standard PHC string. `verify` also reads older bcrypt and scrypt hashes, and `needsRehash` says when to upgrade one.

```vertex
import password from "crypto/password"

let encoded = password.hash(b"correct horse battery staple").await
password.verify(b"correct horse battery staple", encoded.asStr()).await?
```

## Certificates

`crypto/x509` parses X.509 certificates, verifies chains, matches names, and issues certificates for tests, private CAs and ACME.

See [`crypto`](/packages/crypto) for every package, function and type.
