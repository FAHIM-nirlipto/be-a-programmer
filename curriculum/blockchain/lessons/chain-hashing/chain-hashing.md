---
id: chain-hashing
title: Hashing and Tamper Evidence
module: chain-hashing
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [chain-intro]
objectives:
  - State the properties of a cryptographic hash function in plain words.
  - Link records with hashes and find the first record that was changed.
  - Explain why a hash chain is tamper-evident but not tamper-proof.
  - Encode data in one fixed way before hashing it.
challenges: [chain-hashing-ch-verify-chain, chain-hashing-ch-ambiguous-fields]
projects: [chain-mini-blockchain]
quiz:
  - type: choice
    question: You change one letter in a 2 GB file. What happens to its SHA-256 hash?
    options:
      - "One character of the hash changes"
      - "The hash becomes longer"
      - "Nothing, because one letter is too small to matter in a file of this size"
      - "About half of the bits change, and the length stays 256 bits"
    answer: 3
    explanation: This is the avalanche effect. The output size is fixed, and a small input change gives a result that looks unrelated.
  - type: output
    question: What does this print?
    code: |
      import hashlib
      a = hashlib.sha256(b"block 1").hexdigest()
      b = hashlib.sha256(b"block 1").hexdigest()
      c = hashlib.sha256(b"Block 1").hexdigest()
      print(len(a), a == b, a == c)
    answer: "64 True False"
    explanation: SHA-256 gives 32 bytes, written as 64 hex characters. The same input always gives the same hash, and a capital letter is a different input.
  - type: choice
    question: An attacker owns the only copy of a hash chain, changes block 3 and recalculates every hash after it. Who notices?
    options:
      - "Nobody, unless someone kept an earlier hash or another copy to compare with"
      - "Everybody, because the hashes of old blocks can never be calculated a second time"
      - "The hash function reports an error"
    answer: 0
    explanation: Anyone can compute hashes. The chain only shows a change when it is compared with something the attacker does not control.
  - type: choice
    question: Which Python call gives the same result as Ethereum's keccak256?
    options:
      - "hashlib.sha256(data)"
      - "hashlib.sha3_256(data), because SHA-3 and Keccak are two names for the same function"
      - "Neither of these two"
      - "Both"
    answer: 2
    explanation: Ethereum uses the original Keccak padding. The final SHA-3 standard changed the padding, so sha3_256 gives a different result.
exercise:
  prompt: >
    Complete `link` so each entry's hash covers the previous hash and the text, joined as `previous + "|" + text`.
    Print the first 8 characters of each hash. The first entry uses 64 zeros as its previous hash.
  language: python
  starter: |
    import hashlib

    def sha(text):
        return hashlib.sha256(text.encode()).hexdigest()

    def link(previous, text):
        return sha(text)          # TODO: include the previous hash

    previous = "0" * 64
    for text in ["open shop", "sell 3 pens", "close shop"]:
        previous = link(previous, text)
        print(text, previous[:8])
  expectedOutput: |
    open shop f98dec14
    sell 3 pens ea111dbd
    close shop cb2c732c
  hint: "Build one string with an f-string: the previous hash, a | character, then the text."
  solution: |
    import hashlib

    def sha(text):
        return hashlib.sha256(text.encode()).hexdigest()

    def link(previous, text):
        return sha(f"{previous}|{text}")

    previous = "0" * 64
    for text in ["open shop", "sell 3 pens", "close shop"]:
        previous = link(previous, text)
        print(text, previous[:8])
---

## Why it matters

The word "chain" in blockchain means a chain of hashes. Hashes also create transaction ids, addresses, Merkle trees
and the storage locations of Solidity mappings. If you understand one small function well, half of this track becomes
easier. And many real bugs are not in the hash function but in *what was hashed*, so we will look at that too.

## The simple explanation

A **cryptographic hash function** takes any data and returns a short, fixed-size fingerprint. SHA-256 returns 256
bits. It has these properties:

* **Deterministic.** The same input always gives the same output.
* **Fixed size.** One letter or one film: the output is 32 bytes.
* **Avalanche.** A tiny change in the input gives a completely different output.
* **One-way (preimage resistance).** From a hash, there is no known practical way to calculate the input.
* **Collision resistance.** Two different inputs with the same hash must exist, because there are more inputs than
  outputs. But nobody can find such a pair in practice for SHA-256.

Now put the hash of record 1 inside record 2, the hash of record 2 inside record 3, and so on:

```text
  block 0               block 1               block 2
 +----------------+    +----------------+    +----------------+
 | data: "open"   |    | data: "pay 20" |    | data: "pay 5"  |
 | prev: 0000...  |    | prev: 5e1c...  |    | prev: b07a...  |
 +-------+--------+    +-------+--------+    +-------+--------+
         | hash                | hash                | hash
         +----> 5e1c... -------+----> b07a... -------+----> 91f3...  (the "tip")

 change "pay 20"  ->  block 1's hash is not b07a... any more  ->  block 2 points to nothing
```

The last hash, the **tip**, depends on every byte of the history. If you and I have the same tip, we have the same
history. We can compare a million records by comparing 32 bytes.

## Real-world analogy

An old accounting book has numbered pages, sewn together. On the top of every page the clerk writes the total from
the page before. If someone changes a number on page 12, the total at the top of page 13 is wrong. The person must
then rewrite page 13, 14, 15 and so on. The book does not *stop* the change. It makes the change *visible* to
anyone who has seen a later page.

## Code example

This program builds a chain, checks it, changes one old record, and then shows the attack that a simple hash chain
cannot stop. We use SHA-256. Ethereum uses Keccak-256, which works the same way for our purpose.

```python
import hashlib
import json

GENESIS = "0" * 64


def block_hash(index, prev, data):
    # One fixed text form: sorted keys and no optional spaces.
    text = json.dumps({"index": index, "prev": prev, "data": data}, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def build(records):
    chain, prev = [], GENESIS
    for index, data in enumerate(records):
        digest = block_hash(index, prev, data)
        chain.append({"index": index, "prev": prev, "data": data, "hash": digest})
        prev = digest
    return chain


def first_problem(chain):
    prev = GENESIS
    for i, block in enumerate(chain):
        if block["prev"] != prev:
            return f"block {i}: wrong link"
        if block_hash(block["index"], block["prev"], block["data"]) != block["hash"]:
            return f"block {i}: data does not match its hash"
        prev = block["hash"]
    return None


chain = build(["open shop", "rina pays 20", "omar pays 5", "close shop"])
saved_tip = chain[-1]["hash"]                    # a friend writes this down
print("clean chain  :", first_problem(chain))

chain[1]["data"] = "rina pays 2"
print("simple edit  :", first_problem(chain))

chain[1]["hash"] = block_hash(1, chain[1]["prev"], chain[1]["data"])
print("fix one hash :", first_problem(chain))

rewritten = build([b["data"] for b in chain])     # the attacker recalculates everything
print("full rewrite :", first_problem(rewritten))
print("same tip?    :", rewritten[-1]["hash"] == saved_tip)
```

## Step-by-step walkthrough

1. `block_hash` turns the block into text in exactly one way. Without `sort_keys` and fixed separators, two programs
   could write the same data differently and get different hashes.
2. `build` starts from 64 zeros because the first block, the **genesis** block, has nothing before it.
3. `first_problem` checks two things for every block: does it point to the real previous hash, and does its own hash
   match its content?
4. After the simple edit, block 1 no longer matches its hash.
5. After fixing that hash, block 1 looks fine, but block 2 still points to the old one. The problem moved forward.
6. After recalculating everything, the chain is **perfectly valid**. Only the saved tip shows that history changed.

Step 6 is the most important line in this lesson. A hash chain is **tamper-evident**, not **tamper-proof**. It needs
help: other people with copies, signatures from the authors, and a consensus method that makes a rewrite expensive
or impossible to pass off as the agreed history.

## Encoding: the quiet bug

A hash protects bytes, not meaning. Look at this:

```python
import hashlib

def bad(name, amount):
    return hashlib.sha256((name + str(amount)).encode()).hexdigest()

print(bad("shop1", 23) == bad("shop12", 3))      # True! both hash the text "shop123"
```

Two different payments have the same hash because the border between the fields is lost. This is not a collision in
SHA-256; the input was the same. Fix it with a clear structure: JSON with fixed settings, or a length before each
field. In Solidity the same trap exists with `abi.encodePacked` and two or more dynamic values such as strings.
`abi.encode` keeps the borders.

## SHA-3 is not Keccak-256

Ethereum chose Keccak before the SHA-3 standard was finished. The final standard changed the padding step. So
`hashlib.sha3_256` gives **different** results from Ethereum's `keccak256`, although the names look related. For
empty input, Ethereum's hash starts with `c5d24601`, while SHA3-256 starts with `a7ffc6f8`. In real Ethereum work,
use a maintained library. In our labs we use SHA-256 and say so.

## Common mistakes

* **Calling hashing "encryption".** Encryption can be reversed with a key. A hash has no key and no way back.
* **Hiding small secrets with a hash.** If the input is a 4-digit PIN, an attacker hashes all 10,000 values and
  compares. Add a long random value (a salt) when you publish a hash as a promise.
* **Joining fields without borders.** Use a structured, fixed encoding.
* **Checking only the links.** You must also recalculate each block's own hash.
* **Using floats in hashed data.** `0.1 + 0.2` is printed differently in different systems. Store whole numbers of the
  smallest unit.

## Mini assignment

Add a function `append(chain, data)` that adds one block. Then write `same_history(a, b)` which first compares only
the tips and, if they differ, returns the index of the first different block. Test it with two chains that share
three blocks and then split. This is the beginning of what a node does when it meets a fork.

## Summary

* A cryptographic hash is a deterministic, fixed-size, one-way fingerprint.
* Each block stores the previous block's hash, so the tip depends on the whole history.
* A change is visible only when it is compared with an independent copy or a saved tip.
* Hash one fixed encoding with clear field borders.
* Ethereum's Keccak-256 and Python's `sha3_256` are different functions.
