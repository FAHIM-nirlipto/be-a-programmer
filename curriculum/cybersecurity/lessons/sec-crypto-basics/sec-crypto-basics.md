---
id: sec-crypto-basics
title: "Cryptography Basics: Encoding, Encryption and Why Home-Made Ciphers Fail"
module: sec-crypto-basics
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [sec-linux]
objectives:
  - Tell encoding, encryption and hashing apart and say which one protects secrets.
  - Explain why Base64 is not encryption and spot it being misused in code.
  - Describe symmetric and public-key cryptography at a concept level and where each is used.
  - Break a toy cipher (Caesar or repeating-key XOR) to see why you must never invent your own.
challenges: [sec-crypto-basics-ch-xor-known-plaintext, sec-crypto-basics-ch-base64-is-not-encryption, sec-crypto-basics-ch-pick-the-tool]
quiz:
  - type: choice
    question: "A config file stores `password: UzNjcmV0IQ==` and the comment says it is encrypted. What is true?"
    options:
      - "It is safe - nobody can read Base64 without the key"
      - "It is only Base64 encoding; anyone can decode it with no key, so the password is effectively in plain text"
      - "It is a SHA-256 hash, so it cannot be reversed"
      - "It is safe as long as the file name is secret"
    answer: 1
    explanation: Base64 is an encoding - a public, keyless way to turn bytes into text. Decoding it needs no secret at all.
  - type: output
    question: What does this print?
    code: |
      import base64
      print(base64.b64decode("YWRtaW46aHVudGVyMg==").decode())
    answer: "admin:hunter2"
    explanation: One line of standard library code reverses Base64. This exact pattern appears in HTTP Basic auth headers, which is why Basic auth must only ever travel over HTTPS.
  - type: choice
    question: Which statement about symmetric and public-key cryptography is correct?
    options:
      - "Symmetric crypto uses one shared secret key; public-key crypto uses a key pair where the public key can be shared openly"
      - "Public-key crypto is faster, so it is used to encrypt large files directly"
      - "Symmetric crypto has no keys"
      - "They are the same thing with different names"
    answer: 0
    explanation: "AES is symmetric (one shared key, very fast). RSA and elliptic-curve schemes use key pairs. TLS uses public-key crypto to agree on a symmetric key, then AES (or ChaCha20) for the bulk data."
  - type: output
    question: Repeating-key XOR is "reversible with the same key". What does this print?
    code: |
      c = bytes([0x1b, 0x0e])
      p = b"AT"
      print(bytes(x ^ y for x, y in zip(c, p)))
    answer: "b'ZZ'"
    explanation: "If you know (or guess) part of the plaintext, ciphertext XOR plaintext gives you the key. Here the key byte is 'Z'. That is a known-plaintext attack."
  - type: choice
    question: Why does ECB mode leak information even with a strong cipher like AES?
    options:
      - "ECB uses a short key"
      - "ECB encrypts each block independently, so identical plaintext blocks produce identical ciphertext blocks and patterns show through"
      - "ECB does not use a key at all"
      - "ECB is fine; it is the recommended default"
    answer: 1
    explanation: Use an authenticated mode such as AES-GCM (or ChaCha20-Poly1305) from a well-reviewed library instead.
  - type: output
    question: A hash has a fixed size whatever the input is. What does this print?
    code: |
      import hashlib
      short = hashlib.sha256(b"a").hexdigest()
      long = hashlib.sha256(b"a" * 10000).hexdigest()
      print(len(short), len(long), short == long)
    answer: "64 64 False"
    explanation: SHA-256 always gives 256 bits, which is 64 hex characters, for 1 byte or 10000 bytes. Different inputs give different fingerprints.
  - type: choice
    question: A team encrypts customer phone numbers with AES-GCM and commits the key in the same Git repository as the code. What is the main problem?
    options:
      - "AES-GCM is too weak for phone numbers"
      - "Anyone who can read the repository has the key, so the encryption protects little; the key must be kept apart and access to it limited"
      - "Phone numbers cannot be encrypted"
      - "The data should be Base64 encoded instead"
    answer: 1
    explanation: The algorithm is fine. Encryption is only as strong as the secrecy of the key, and a key stored with the code also stays in the Git history.
exercise:
  prompt: >
    A "secret" message was protected with a Caesar cipher that shifts every letter 3 places forward
    (A->D, X->A). Complete `decrypt` so it shifts letters 3 places BACK, keeps upper/lower case and leaves
    spaces and punctuation alone. The program must print the recovered message.
  language: python
  starter: |
    def decrypt(text, shift):
        result = ""
        for ch in text:
            # TODO: shift letters back, keep everything else
            result += ch
        return result

    print(decrypt("Wkh vhuyhu sdvvzrug lv qrw vdih khuh!", 3))
  expectedOutput: "The server password is not safe here!"
  hint: "For a lowercase letter: chr((ord(ch) - ord('a') - shift) % 26 + ord('a')). Do the same with 'A' for capitals."
  solution: |
    def decrypt(text, shift):
        result = ""
        for ch in text:
            if ch.islower():
                result += chr((ord(ch) - ord("a") - shift) % 26 + ord("a"))
            elif ch.isupper():
                result += chr((ord(ch) - ord("A") - shift) % 26 + ord("A"))
            else:
                result += ch
        return result

    print(decrypt("Wkh vhuyhu sdvvzrug lv qrw vdih khuh!", 3))
---

## Why it matters

Cryptography protects passwords, card numbers, chat messages and every HTTPS page you open. When it is used
wrongly, the damage is silent: the code still runs, the data still looks scrambled, and nobody notices until an
attacker reads it. "Cryptographic failures" is one of the OWASP Top 10 categories, and many of the incidents behind
it are not clever maths attacks - they are developers who called Base64 "encryption", wrote their own cipher, or
stored a key next to the data it protects.

You do not need to be a mathematician to defend a system. You need to know which tool does which job, recognise the
classic misuses in code review, and always reach for a well-tested library instead of something home-made.

## The simple explanation

Three operations look similar (they all turn readable data into strange-looking text) but do completely different
jobs:

| Operation | Needs a key? | Reversible? | Job | Examples |
|---|---|---|---|---|
| **Encoding** | No | Yes, by anyone | Make data fit a channel (text, URLs, email) | Base64, hex, URL encoding, UTF-8 |
| **Encryption** | Yes | Yes, only with the key | Keep data **confidential** | AES-GCM, ChaCha20-Poly1305, RSA-OAEP |
| **Hashing** | No | No (one-way) | Fingerprint data, check **integrity** | SHA-256, SHA-3 (MD5 and SHA-1 are broken) |

```text
 ENCODING     "hi" --base64--> "aGk="  --base64 decode-->  "hi"      (anyone can undo it)

 ENCRYPTION   "hi" --AES + key--> 9f3a...  --AES + same key--> "hi"  (only key holders)

 HASHING      "hi" --SHA-256--> 8f43...   --X-- no way back         (compare, never decrypt)
```

**Symmetric encryption** uses one secret key for both locking and unlocking - like a house key that you and your
family copy. It is fast, so it encrypts the actual data (AES is the standard). The hard part is sharing the key
safely.

**Public-key (asymmetric) cryptography** uses a key *pair*. The public key can be published; the private key never
leaves its owner. Anyone can encrypt to you with your public key, and only your private key can decrypt. The same
idea, reversed, gives **digital signatures**: you sign with the private key, and everyone verifies with the public
key. It is slower, so real systems combine both: TLS uses public-key crypto to authenticate the server and agree on
a fresh symmetric key, then encrypts the traffic with that symmetric key.

**Kerckhoffs's principle**: a system must stay secure even if the attacker knows everything about it except the
key. A cipher whose safety depends on "nobody knows how my algorithm works" is broken the day someone reads your
code.

## Real-world analogy

Encoding is writing a letter in Morse code: it looks strange, but anyone with the public Morse table can read it.
Encryption is putting the letter in a safe: only someone with the key opens it. Hashing is taking a fingerprint of
the letter: you can check later that a letter matches the fingerprint, but you cannot rebuild the letter from the
fingerprint.

A home-made cipher is like a lock you built yourself from a door handle and a paper clip. It feels secure because
*you* cannot open it without the key - but professional locksmiths open it in seconds.

## Code example

This program shows three things: Base64 gives no protection, a hash cannot be reversed but can be compared, and a
repeating-key XOR "cipher" collapses as soon as an attacker knows a few characters of the message.

```python
import base64
import hashlib

# 1. Encoding is not encryption
secret = b"db_password=S3cret!"
encoded = base64.b64encode(secret)
print("encoded:", encoded.decode())
print("decoded by anyone:", base64.b64decode(encoded).decode())

# 2. Hashing is one-way, but deterministic
fingerprint = hashlib.sha256(b"hello").hexdigest()
print("sha256:", fingerprint[:16], "...")
print("same input, same hash:", hashlib.sha256(b"hello").hexdigest() == fingerprint)

# 3. A home-made XOR cipher and a known-plaintext attack
def xor(data, key):
    return bytes(b ^ key[i % len(key)] for i, b in enumerate(data))

key = b"k3y"
ciphertext = xor(b"Meeting moved to Friday 10am, bring the report.", key)
print("ciphertext:", ciphertext.hex()[:24], "...")

# The attacker guesses that internal memos start with "Mee" (e.g. "Meeting")
guess = b"Mee"
recovered_key = xor(ciphertext[:3], guess)
print("recovered key:", recovered_key.decode())
print("full message:", xor(ciphertext, recovered_key).decode())
```

## Step-by-step walkthrough

1. `base64.b64encode` turns bytes into safe printable characters. The output `ZGJfcGFzc3dvcmQ9UzNjcmV0IQ==` *looks*
   scrambled, but `b64decode` reverses it with no key. The `==` padding at the end is a typical Base64 giveaway.
2. `hashlib.sha256` produces a fixed-size 256-bit fingerprint (64 hex characters). The same input always gives the
   same hash, which is what makes hashes useful for integrity checks - and why passwords need extra protection
   (salts and slow hashes), which you will learn in the next module.
3. `xor` combines every message byte with a key byte, repeating the key. XOR is its own inverse:
   `(p ^ k) ^ k == p`. That is why the same function both encrypts and decrypts.
4. The weakness: `c ^ p == k`. If the attacker knows or guesses some plaintext - a file header, a greeting, a
   standard log prefix - they get the key bytes for free. With a 3-byte key, guessing three characters breaks the
   whole message.
5. A Caesar cipher (the exercise) is even weaker: there are only 25 possible keys, so an attacker simply tries them
   all, or counts letters (in English, `e` is the most common letter) and finds the shift.
6. **ECB mode** shows that even a strong cipher can be used badly. ECB encrypts each 16-byte block separately, so
   identical blocks of plaintext give identical blocks of ciphertext. Encrypt a picture with AES-ECB and you can
   still see the outline of the picture. Modern code uses authenticated modes (AES-GCM, ChaCha20-Poly1305) that
   also detect tampering.

```text
  AES-ECB:   [block A][block A][block B]  ->  [X1][X1][Y7]     repeated pattern visible
  AES-GCM:   [block A][block A][block B]  ->  [Q4][M9][T2]+tag  random-looking, tamper-evident
```

In real projects, Python's standard library has no general-purpose cipher on purpose. You use a reviewed package
(for example the `cryptography` library's Fernet or AESGCM) and spend your effort on **key management**: where the
key lives, who can read it, and how it is rotated.

## Another worked example

The first example broke a cipher because the attacker knew some plaintext. Here the attacker knows **nothing**, and
the data still leaks. We build a toy block cipher that, like ECB mode, encrypts each 8-byte block on its own, and then
simply count repeated blocks in the output.

```python
def toy_ecb(data, key):
    blocks = []
    for start in range(0, len(data), 8):
        block = data[start:start + 8]
        blocks.append(bytes(b ^ key[i] for i, b in enumerate(block)))
    return blocks

key = b"K9#mQ2!x"   # a toy key for your own demo data only
marks = b"ROLL01:FROLL02:AROLL01:FROLL03:AROLL01:F"

encrypted = toy_ecb(marks, key)
for number, block in enumerate(encrypted, start=1):
    print(number, block.hex())

print("blocks:", len(encrypted), "different:", len(set(encrypted)))

repeats = [n for n, block in enumerate(encrypted, start=1) if block == encrypted[0]]
print("same as block 1:", repeats)
```

What is new here:

* No key and no guessed word is needed: equal plaintext blocks give equal ciphertext blocks, and that is visible.
* The observer learns that records 1, 3 and 5 are identical. If they know one of them, they know all three.
* `set` keeps each different value once, so a set smaller than the list means something repeated.
* The program prints five lines of hex, then `blocks: 5 different: 3` and `same as block 1: [1, 3, 5]`.
* A real authenticated mode such as AES-GCM does not show these repeats. Do not fix a toy cipher; replace it.

## Common mistakes

* **Calling Base64 (or hex, or URL encoding) "encryption".** Secrets in config files, cookies or API responses that
  are only Base64-encoded are readable by anyone.
* **Inventing a cipher.** XOR with a password, letter shifting, reversing strings or "mixing" bytes all fall to
  known-plaintext and frequency analysis. Use a standard algorithm from a maintained library.
* **Hard-coding the key next to the data.** Encryption with the key in the same repository or database row protects
  nothing. Keep keys in a secrets manager or environment-specific configuration.
* **Using ECB mode or reusing a nonce** with AES-GCM. Both leak information about the plaintext.
* **Using MD5 or SHA-1 for security.** Both have practical collision attacks; use SHA-256 or better.
* **Encrypting when you should hash.** Passwords should be hashed with a slow password hash, not encrypted - you
  never need to read a user's password back.

## Try it yourself

Three short drills. Write each one in the Playground, using only text you made up yourself.

1. **Encode.** Base64-encode `b"hello"` and print the result as text.
   *Expected:* `aGVsbG8=`.
2. **Decode hex.** Use `bytes.fromhex` on `"6869207468657265"` and print the decoded text.
   *Expected:* `hi there`.
3. **Too few keys.** Encrypt `b"meet at noon"` with the `xor` function and the one-byte key `bytes([42])`. Then try all
   256 one-byte keys on the result and print every key whose output contains `b" at "`.
   *Expected:* `42`.

Count the possible keys for one, two and three bytes, and you will see why real keys are at least 16 bytes.

## Mini assignment

Search one of your own old projects (or a practice repository you own) for `b64encode`, `base64`, `encrypt`,
`xor` and `secret`. For every hit, write one line: is it encoding, encryption or hashing - and is that the right
tool for the job? Then write three sentences explaining to a teammate why `base64` in a "password encryption"
function is a vulnerability, and what they should use instead. Only ever analyse code and systems you own or have
written permission to review.

## Summary

* Encoding (Base64, hex) changes format and protects nothing; anyone can reverse it.
* Encryption keeps data confidential and needs a key; symmetric crypto (AES) is fast, public-key crypto (RSA,
  elliptic curves) solves key exchange and signatures, and TLS combines both.
* Hashing is a one-way fingerprint for integrity; MD5 and SHA-1 are broken for security use.
* Home-made ciphers such as Caesar and repeating-key XOR break with brute force, frequency analysis or a few known
  characters.
* Use standard algorithms, authenticated modes like AES-GCM and maintained libraries - and protect the keys.
