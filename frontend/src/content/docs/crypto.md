# Cryptography

Hash, sign and encrypt, in pure Vertex.

`crypto` is the official cryptography module: SHA-2, HMAC, HKDF and ChaCha20-Poly1305, constant-time where it matters.

```bash
vertex add crypto --git https://github.com/vertex-language/crypto
```

```snippet:crypto
```

## Hash

`Sha256.hash` returns a digest of any bytes. `b"…"` writes a byte string.

## Sign and verify

`Hmac<Sha256>.sign` makes a tag from a key and a message, and `verify` checks one in constant time.

## Derive keys

`Hkdf<Sha256>.deriveKey` turns a shared secret into a key of the length you need.

## Encrypt

`ChaCha20Poly1305` seals a message so it can't be read or changed without the key. Never reuse a nonce with the same key.
