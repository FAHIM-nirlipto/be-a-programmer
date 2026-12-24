---
id: chain-blocks-merkle
title: Blocks and Merkle Trees
module: chain-blocks-merkle
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [chain-keys-wallets]
objectives:
  - Describe the difference between a block header and a block body.
  - Build a Merkle root from a list of transactions.
  - Create and verify a Merkle proof that uses only a few hashes.
  - Explain why leaves and inner nodes should be hashed differently.
challenges: [chain-blocks-merkle-ch-verify-proof, chain-blocks-merkle-ch-odd-leaves]
projects: [chain-mini-blockchain]
quiz:
  - type: choice
    question: A block has 1,024 transactions in a full binary Merkle tree. How many sibling hashes does a proof for one transaction need?
    options: ["1", "1,023", "512", "10"]
    answer: 3
    explanation: Each step halves the list. 1,024 is 2 to the power 10, so there are 10 levels and one sibling hash per level.
  - type: output
    question: How many levels does this list of 5 leaves need when a lonely last node moves up without change?
    code: |
      n = 5
      levels = 0
      while n > 1:
          n = (n + 1) // 2
          levels += 1
          print(levels, n)
    answer: |
      1 3
      2 2
      3 1
    explanation: 5 nodes become 3, then 2, then 1. The lonely node still counts in the next level.
  - type: choice
    question: A light client holds only block headers. What does a valid Merkle proof tell it?
    options:
      - "The transaction is in the set under that root"
      - "The transaction is final and can never be reverted"
      - "The block follows every rule of the network"
    answer: 0
    explanation: The proof is about membership only. Whether the header belongs to the agreed, final chain is a consensus question.
  - type: choice
    question: Why do careful designs add a different first byte when hashing leaves and inner nodes?
    options:
      - "It makes hashing faster"
      - "It hides the transactions from people who only download the block header"
      - "It stops someone from presenting an inner node as if it were a leaf"
      - "It makes the tree shorter"
    answer: 2
    explanation: Without this domain separation, the two joined child hashes could be shown as the "data" of a leaf, which gives a false proof.
  - type: output
    question: What does this print? (Strings are joined instead of hashed, and a lonely node is copied.)
    code: |
      def root(level):
          while len(level) > 1:
              if len(level) % 2:
                  level = level + [level[-1]]
              level = [level[i] + level[i + 1] for i in range(0, len(level), 2)]
          return level[0]

      print(root(["a", "b", "c"]), root(["a", "b", "c", "c"]))
    answer: "abcc abcc"
    explanation: With three items the code copies c, so it builds exactly the same tree as for the four-item list. This is the duplicate trap.
  - type: choice
    question: A server swaps the order of two transactions in a block body. What happens to the Merkle root that is calculated from the body?
    options:
      - "It stays the same, because the set of transactions is the same"
      - "It becomes different, so it no longer matches the header"
      - "Only the block's time changes"
    answer: 1
    explanation: Leaves are paired by position and H(left + right) differs from H(right + left), so the root covers the order too.
exercise:
  prompt: >
    Complete `merkle_root` for a toy tree that joins strings instead of hashing them, so you can see the shape. Join
    neighbours as `(left+right)`. A lonely last node moves up unchanged.
  language: python
  starter: |
    def merkle_root(level):
        while len(level) > 1:
            nxt = []
            for i in range(0, len(level), 2):
                nxt.append(level[i])      # TODO: join level[i] and level[i + 1] when both exist
            level = nxt
        return level[0]

    print(merkle_root(["a", "b", "c", "d"]))
    print(merkle_root(["a", "b", "c", "d", "e"]))
  expectedOutput: |
    ((a+b)+(c+d))
    (((a+b)+(c+d))+e)
  hint: "Check `if i + 1 < len(level)` before you read level[i + 1]."
  solution: |
    def merkle_root(level):
        while len(level) > 1:
            nxt = []
            for i in range(0, len(level), 2):
                if i + 1 < len(level):
                    nxt.append(f"({level[i]}+{level[i + 1]})")
                else:
                    nxt.append(level[i])
            level = nxt
        return level[0]

    print(merkle_root(["a", "b", "c", "d"]))
    print(merkle_root(["a", "b", "c", "d", "e"]))
---

## Why it matters

A phone cannot store every transaction of a big chain. But its owner still wants to know: "Is my payment in block
1,000?" Trusting a server's answer brings back the middleman. A **Merkle tree** lets the server *prove* the answer
with a few hundred bytes. The same idea is used in airdrop lists, rollups, bridges, Git-like systems and backup tools.

## The simple explanation

A block has two parts:

* The **body**: the list of transactions. It can be large.
* The **header**: a small summary. It has the previous block's hash, a time, and one or more **roots**: single hashes
  that stand for large sets of data.

A Bitcoin header is only 80 bytes and contains one Merkle root for the transactions. In Ethereum, the execution block
header has several roots, including one for the transactions, one for the receipts (results) and one for the whole
state. Ethereum builds them with a related structure, the **Merkle Patricia trie**, which also supports looking up a
key. Here we study the simpler binary tree.

To build it, hash every transaction. Then hash the hashes in pairs until one is left:

```text
                       ROOT = H(AB + CD)              <- goes into the block header
                      /                 \
              AB = H(A + B)          CD = H(C + D)
               /        \              /        \
          A = H(t1)  B = H(t2)    C = H(t3)  D = H(t4)

   Proof that t3 is included:   D (right side), AB (left side)

   check:  C  = H(t3)
           CD = H(C + D)        uses D from the proof
           R  = H(AB + CD)      uses AB from the proof
           R == ROOT ?          ROOT comes from the header
```

The verifier never sees t1, t2 or t4. For 4 transactions this saves little. For a million it needs only 20 hashes,
because each level halves the count.

## Real-world analogy

A football tournament of 1,024 teams has 1,023 matches. To check that one team really reached the final, you do not
need every result. You need the ten matches of that team: one per round. A Merkle proof is that short path from one
player to the winner. The header stores only the winner, and a changed result anywhere would produce another winner.

## Code example

We add a prefix byte: `0x00` for leaves and `0x01` for inner nodes. The certificate transparency standard RFC 6962
uses the same rule. When a level has an odd number of nodes, the last one moves up unchanged.

```python
import hashlib


def leaf(data: str) -> bytes:
    return hashlib.sha256(b"\x00" + data.encode()).digest()


def node(left: bytes, right: bytes) -> bytes:
    return hashlib.sha256(b"\x01" + left + right).digest()


def build_levels(items):
    levels = [[leaf(x) for x in items]]
    while len(levels[-1]) > 1:
        level, nxt = levels[-1], []
        for i in range(0, len(level), 2):
            pair = level[i:i + 2]
            nxt.append(node(*pair) if len(pair) == 2 else pair[0])
        levels.append(nxt)
    return levels


def make_proof(levels, index):
    proof = []
    for level in levels[:-1]:
        sibling = index ^ 1                       # 0<->1, 2<->3, 4<->5 ...
        if sibling < len(level):
            side = "R" if sibling > index else "L"
            proof.append((side, level[sibling]))
        index //= 2
    return proof


def verify(data, proof, root):
    current = leaf(data)
    for side, sibling in proof:
        current = node(current, sibling) if side == "R" else node(sibling, current)
    return current == root


txs = ["rina->omar 30", "omar->sadia 25", "sadia->rina 5", "omar->rina 1", "rina->tareq 9"]
levels = build_levels(txs)
root = levels[-1][0]
print("root:", root.hex()[:16], "levels:", [len(x) for x in levels])

proof = make_proof(levels, 2)
print("proof for tx 2:", [(side, h.hex()[:8]) for side, h in proof])
print("real transaction   :", verify("sadia->rina 5", proof, root))
print("changed transaction:", verify("sadia->rina 500", proof, root))
print("proof size of last :", len(make_proof(levels, 4)))
```

## Step-by-step walkthrough

1. `leaf` and `node` use different prefixes, so a leaf hash can never be confused with an inner node.
2. `build_levels` keeps every level. The last level has one item: the root.
3. In `make_proof`, `index ^ 1` finds the neighbour. For index 2 it is 3; for index 5 it is 4.
4. The proof stores the **side** of each neighbour. `H(left + right)` and `H(right + left)` are different, so the
   side matters.
5. `index //= 2` moves to the parent's position in the next level.
6. The last transaction has no neighbour on two levels. It moves up alone and its proof has only one hash.
7. `verify` needs the data, the proof and a **trusted root**. It never needs the full block.

If the root comes from the same server as the proof, the check is worthless: the server can invent both. The root
must come from a header that you accepted through consensus.

## Another worked example

The duplicate trap is easier to believe when you see it. This program calculates a Merkle root with two different
rules for a lonely node: Bitcoin's "copy the last one", and our "move it up". Then it compares an honest list with a
list that repeats the last payment.

```python
import hashlib


def sha(data: bytes) -> bytes:
    return hashlib.sha256(data).digest()


def root(items, duplicate_last):
    level = [sha(b"\x00" + x.encode()) for x in items]
    while len(level) > 1:
        if len(level) % 2 == 1 and duplicate_last:
            level = level + [level[-1]]
        nxt = []
        for i in range(0, len(level), 2):
            pair = level[i:i + 2]
            nxt.append(sha(b"\x01" + pair[0] + pair[1]) if len(pair) == 2 else pair[0])
        level = nxt
    return level[0]


honest = ["pay rina 5", "pay omar 7", "pay sadia 9"]
padded = honest + ["pay sadia 9"]                 # the last payment appears twice

for name, rule in (("duplicate last", True), ("move up", False)):
    print(f"{name:14} same root: {root(honest, rule) == root(padded, rule)}")
```

What is new here:

* The two lists are different: the second one pays Sadia twice. With the duplicate rule they still have one root,
  because the program makes that same copy by itself.
* A header with that root therefore does not tell you which list is in the body. A node must reject the repeated
  transaction with a separate check.
* The move-up rule never invents data, so the two roots differ.
* The output is `duplicate last same root: True` and then `move up        same root: False`.

## Odd levels and the duplicate trap

Bitcoin handles an odd level in another way: it joins the last hash with a copy of itself. This has a side effect. The
lists `[a, b, c]` and `[a, b, c, c]` give the **same root**. Two different lists should never have the same root, so
Bitcoin nodes need an extra check for duplicated transactions. Moving the lonely node up, as we do, avoids this case.
The lesson for your own designs: write down how you handle odd counts, empty lists and leaf prefixes, and test them.

## Common mistakes

* **Forgetting the side.** A proof is a list of (side, hash), or you must know the leaf's index to calculate it.
* **Trusting a root from the prover.** Get it from an independent, accepted header.
* **Hashing the hex text instead of the bytes.** `sha256("ab12")` and `sha256(bytes.fromhex("ab12"))` differ. Choose
  one and write it down.
* **Believing "included" means "settled".** The block can still be replaced before it is final.
* **Thinking absence is easy to prove.** A plain Merkle proof shows that something *is* there. Showing that something
  is *not* there needs a sorted tree or a key-based trie.

## Try it yourself

Three short drills. Use `build_levels`, `make_proof` and `verify` from the code example.

1. **The smallest tree.** Build the tree for `["a"]`. Print the level sizes, the proof length for index 0 and the
   result of `verify`. *Expected:* `[1]`, `0` and `True`.
2. **A full tree.** Build a tree for eight transactions `"t0"` to `"t7"`. Print the level sizes and the set of proof
   lengths for all eight indexes. *Expected:* `[8, 4, 2, 1]` and `{3}`.
3. **Lie about the side.** Take the proof for index 2 of the five transactions, change the side of its first step
   from `"R"` to `"L"`, and verify the real transaction. *Expected:* `False`.

If a proof fails, print each `current` value inside `verify` and compare it with the values in `levels`. The first
difference shows the wrong step.

## Mini assignment

Write `prove_all(items)` which builds the tree and checks a proof for every item. Run it for lists of 1 to 9 items.
Then remove the prefixes from `leaf` and `node`, and try to pass off an inner node as a leaf: use the joined bytes of
two leaf hashes as "data" (you will need a version of `leaf` that accepts bytes). Put the prefixes back and confirm
that the trick fails.

## Summary

* The header is a small summary; the body holds the transactions.
* A Merkle root is one hash that depends on every transaction and on their order.
* A proof needs about log2(n) sibling hashes, each with its side.
* Use separate prefixes for leaves and nodes, and define what happens with odd counts.
* A proof shows membership under a root. Trust in the root comes from consensus.
