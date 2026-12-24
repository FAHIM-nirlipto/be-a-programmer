---
id: chain-keys-wallets
title: Keys, Signatures and Wallets
module: chain-keys-wallets
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [chain-hashing]
objectives:
  - Explain the roles of a private key, a public key, an address and a signature.
  - Say exactly what a valid signature proves and what it does not prove.
  - Describe how a seed phrase restores a wallet and how to protect it.
  - Prevent a signed message from being used twice or on another chain.
challenges: [chain-keys-wallets-ch-replayed-order, chain-keys-wallets-ch-address-checksum]
projects: [chain-mini-blockchain]
quiz:
  - type: choice
    question: What does a wallet app hold?
    options:
      - "The coins, stored as files"
      - "The keys that approve transactions"
      - "A complete copy of the blockchain, including every balance"
      - "A bank account number"
    answer: 1
    explanation: A wallet manages keys and talks to the chain. If you restore the same keys in another wallet app, you see the same accounts.
  - type: choice
    question: Someone in a support chat asks for your 12 words "to check your account". What do you do?
    options:
      - "Send only 6 of the words"
      - "Send them if the person has an official logo"
      - "Refuse. The words give full control of every account made from them"
      - "Send a photo instead of text"
    answer: 2
    explanation: No honest support person needs a seed phrase. Anyone who has it can sign as you, from anywhere, and nobody can reverse it.
  - type: output
    question: What does this toy account print?
    code: |
      used = set()
      for nonce, action in [(0, "pay 5"), (1, "pay 7"), (0, "pay 5")]:
          if nonce in used:
              print("replay refused:", action)
          else:
              used.add(nonce)
              print("accepted:", action)
    answer: |
      accepted: pay 5
      accepted: pay 7
      replay refused: pay 5
    explanation: The third message is an exact copy of the first. Its nonce was already used, so it is refused.
  - type: choice
    question: A signature over a message is valid. What have you learned?
    options:
      - "Someone with the private key signed exactly these bytes"
      - "The signer understood the message"
      - "The signer is the person whose name is shown on the website"
      - "The message has not been used before"
    answer: 0
    explanation: A signature proves key possession and message integrity. Understanding, real-world identity and freshness need other checks.
  - type: output
    question: What does this print?
    code: |
      for words, random_bits in [(12, 128), (24, 256)]:
          print(words * 11, words * 11 - random_bits)
    answer: |
      132 4
      264 8
    explanation: Each word stands for 11 bits. Whatever is not random data is the checksum, so 12 words carry 4 checksum bits and 24 words carry 8.
  - type: choice
    question: A wallet library uses the same one-time secret k for two different messages. What is the result?
    options:
      - "Only those two signatures become invalid"
      - "Nothing, as long as the private key is large"
      - "Anyone who sees both signatures can calculate the private key"
      - "The second message is refused as a replay"
    answer: 2
    explanation: The two signatures form two equations with the same unknown k, which can be removed. This has happened with real keys, which is why you use reviewed libraries.
exercise:
  prompt: >
    Ethereum takes the last 20 bytes of the Keccak-256 hash of the public key as the address. Write the same idea
    with SHA-256 (a toy address, not a real one): return `0x` plus the last 40 hex characters of the hash.
  language: python
  starter: |
    import hashlib

    def toy_address(public_key: bytes) -> str:
        digest = hashlib.sha256(public_key).hexdigest()
        return digest            # TODO: keep only the last 20 bytes and add 0x

    address = toy_address(b"toy public key of rina")
    print(address)
    print(len(address))
  expectedOutput: |
    0x00286f9b7db19bac743d12ee2dd3abb78f036fb2
    42
  hint: "20 bytes are 40 hex characters. A negative slice such as text[-3:] keeps the end of a string."
  solution: |
    import hashlib

    def toy_address(public_key: bytes) -> str:
        digest = hashlib.sha256(public_key).hexdigest()
        return "0x" + digest[-40:]

    address = toy_address(b"toy public key of rina")
    print(address)
    print(len(address))
---

## Why it matters

In the last two lessons, anyone could write "Rina pays Omar 30". A ledger without an owner needs a way to know that
Rina approved it, without a password server and without asking Rina each time. **Digital signatures** solve this.

They also move responsibility. In a bank app, "forgot password" works because the bank is in control. With your own
keys, there is no reset button. As a developer you will design screens and contracts that ask people to sign, so you
must know what a signature means.

## The simple explanation

You start with a very large random number, the **private key**. From it, mathematics produces a **public key**. Going
back from public to private is not practical. From the public key we make a shorter **address**.

```text
 random number         one-way maths          hash, keep last 20 bytes
 PRIVATE KEY  ------------------->  PUBLIC KEY  ------------------->  ADDRESS
 (never share)                      (can be public)                   (you share this)
      |                                  |
      | sign(message)                    | verify(message, signature)
      v                                  v
  SIGNATURE  ------ travels with the message ------>  True / False
```

* **sign(private key, message)** gives a signature for exactly that message.
* **verify(public key, message, signature)** tells anyone if it is correct. No secret is needed.

Normal Ethereum accounts use the ECDSA algorithm on a curve called secp256k1. The address is the last 20 bytes of the
Keccak-256 hash of the public key, written as `0x` and 40 hex characters.

A **wallet** is a program or device that stores keys, shows your accounts and signs when you agree. The coins are
not inside it. They are entries in the ledger.

## Real-world analogy

Imagine a personal wax seal in old times. You press it on a letter, and everyone who knows your seal can check it.
Two things are better with digital signatures. First, the mark depends on the letter: nobody can cut it off and glue
it to another letter. Second, seeing a thousand of your marks does not help anyone to copy the seal.

One thing is the same: whoever *steals* the seal can sign as you, and the marks look perfect.

## Code example

**This is toy cryptography.** The numbers are so small that the program breaks the key at the end. It shows how a
signature scheme behaves (this one is a small Schnorr signature). Never use it, or anything you invent yourself, for
real data.

```python
import hashlib

P, Q, G = 2039, 1019, 4        # TOY parameters: real systems use numbers of about 256 bits or more


def h(*parts):
    text = "|".join(str(p) for p in parts)
    return int.from_bytes(hashlib.sha256(text.encode()).digest(), "big") % Q


def public_key(private):
    return pow(G, private, P)


def sign(private, message):
    k = h("one-time secret", private, message) or 1
    r = pow(G, k, P)
    e = h(r, public_key(private), message)
    return r, (k + e * private) % Q


def verify(public, message, signature):
    r, s = signature
    e = h(r, public, message)
    return pow(G, s, P) == r * pow(public, e, P) % P


rina_private = 777                          # toy value; a real key is a random 256-bit number
rina_public = public_key(rina_private)
order = "chain=toy-1|nonce=0|rina pays omar 30"
signature = sign(rina_private, order)

print("original order :", verify(rina_public, order, signature))
print("changed amount :", verify(rina_public, order.replace("30", "300"), signature))
print("other key      :", verify(public_key(500), order, signature))

guess = next(x for x in range(1, Q) if public_key(x) == rina_public)
print("toy key broken by trying every number:", guess)
```

## Step-by-step walkthrough

1. `public_key` uses modular power. It is easy to calculate, and for *large* numbers it is not practical to reverse.
2. `sign` creates a one-time secret `k`. The same `k` must never be used for two different messages, because then
   anyone can calculate the private key. Real libraries handle this for you. That is one reason to use them.
3. The value `e` is a hash that includes the message. This is why changing `30` to `300` breaks the signature.
4. `verify` uses only public values. A node can check a million signatures without knowing any secret.
5. The last lines try all 1,018 possible keys and find Rina's in a moment. With a 256-bit key, the same loop would
   never finish. Security comes from the size of the numbers and from well-studied algorithms, not from secrecy of
   the code.

## Another worked example

The walkthrough said that the one-time secret `k` must never be used twice. This program shows why. A careless
developer keeps `k` fixed, Rina signs two different orders, and an observer calculates her private key from public
data alone. It uses the same **toy** numbers as before.

```python
import hashlib

P, Q, G = 2039, 1019, 4        # TOY parameters


def h(*parts):
    text = "|".join(str(p) for p in parts)
    return int.from_bytes(hashlib.sha256(text.encode()).digest(), "big") % Q


private, k = 777, 123          # BUG: k stays the same for every message
public = pow(G, private, P)


def bad_sign(message):
    r = pow(G, k, P)
    return r, (k + h(r, public, message) * private) % Q


first, second = "rina pays omar 30", "rina pays sadia 5"
r1, s1 = bad_sign(first)
r2, s2 = bad_sign(second)
print("same r:", r1 == r2)

e1, e2 = h(r1, public, first), h(r2, public, second)
found = (s1 - s2) * pow(e1 - e2, -1, Q) % Q       # uses only public values
print("recovered key:", found)
print("matches public key:", pow(G, found, P) == public)
```

What is new here:

* The attacker does not try all keys. Each signature is one equation, `s = k + e * private`. With the same `k`,
  subtracting the two equations removes `k`, and only `private` is left.
* `r` gives the mistake away: two signatures with the same `r` used the same `k`, and anyone can see that on a chain.
* `pow(x, -1, Q)` is the modular inverse, which is "division" in this kind of arithmetic.
* The output is `same r: True`, then `recovered key: 777` and `matches public key: True`. A large real key would
  fall in the same way, because the method does not depend on the size of the numbers.

## Seed phrases

Most wallets show 12 or 24 words at the start. The common standard, BIP-39, works like this:

* 12 words hold 128 bits of random data plus a 4-bit checksum. 24 words hold 256 bits plus an 8-bit checksum.
* Each word is chosen from a list of 2,048 words, so it stands for 11 bits.
* The words (and an optional passphrase) are turned into a seed. From the seed, the wallet calculates many private
  keys, always in the same order.

So the words are not a password for an app. They **are** the keys, in readable form. The words must be made by the
wallet's random generator, never chosen by a person. For learning, use a wallet that holds only testnet funds, and
never paste a phrase or a private key into source code, chat, a screenshot or a website.

## What a signature does not say

A signature has no idea of time or place. If "pay 30" is valid once, the same bytes are valid again. This is a
**replay**. So the signed message must contain:

* a **nonce**: a number that is used only once per account;
* a **chain id**, so an order for a test network is not valid on another chain (Ethereum added this in EIP-155);
* for messages to one application: the application's name and contract address. The EIP-712 standard gives a
  structure for this. EIP-712 does not count nonces for you; your contract must do it.

Also read before you sign. Attackers rarely break the maths. They show a person a friendly button and ask for a
signature that gives away tokens or control of the account. Since the Pectra upgrade in 2025, an ordinary account can
also sign an authorisation to run a contract's code (EIP-7702). That is useful, and very powerful in the wrong hands.

## Common mistakes

* **Saying "my coins are in my wallet app".** Losing the phone is fine if the seed is safe. Losing the seed is not.
* **Storing keys in a repository.** Bots scan public code. A key that was committed once must be treated as stolen,
  even after you delete the file.
* **Writing your own cryptography.** Use maintained, reviewed libraries.
* **Signing without nonce and chain id.** The signature will be used again by someone.
* **Treating an address as an identity.** One person can have many addresses, and one address can belong to a group.

## Try it yourself

Three short drills. The first two use the toy `sign` and `verify` functions from the code example.

1. **Another chain.** Verify Rina's `signature` against the same order with `chain=toy-2` instead of `chain=toy-1`.
   *Expected:* `False`.
2. **Damaged signature.** Take `r, s = signature` and verify the original order with `(r, (s + 1) % Q)`.
   *Expected:* `False`.
3. **Count the words.** A wallet shows 18 words. Each word stands for 11 bits, and BIP-39 adds 1 checksum bit for
   every 32 random bits. Work out the total, random and checksum bits. *Expected:* 198 total, 192 random, 6 checksum.

Keep using invented toy keys for practice. A key that controls anything of value never belongs in a test script.

## Mini assignment

In the example, add a small `Account` class with a `next_nonce`. Its `accept(order, signature)` method must refuse a
wrong signature, a wrong chain name and a nonce that is not the next one, each with a different message. Test all
three cases, then test the same valid order twice.

## Summary

* The private key signs, the public key verifies, and the address is a short form of the public key.
* A valid signature proves that a key holder signed these exact bytes, nothing more.
* A seed phrase is a readable form of all keys of a wallet. Whoever has it controls the accounts.
* Nonce, chain id and application details in the message stop replays.
* Use reviewed libraries for real keys; the code in this lesson is a toy.
