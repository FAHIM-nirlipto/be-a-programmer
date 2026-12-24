---
id: chain-consensus
title: Consensus and Finality
module: chain-consensus
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [chain-blocks-merkle]
objectives:
  - Explain why a network without an owner needs a cost for taking part in consensus.
  - Compare proof of work and proof of stake.
  - Describe forks, reorganisations and fork-choice rules.
  - Decide how long an application should wait before it treats a transaction as settled.
challenges: [chain-consensus-ch-fork-choice, chain-consensus-ch-stake-vote]
projects: [chain-mini-blockchain]
quiz:
  - type: choice
    question: Why can a public chain not simply use "one computer, one vote"?
    options:
      - "Computers in different countries are not allowed to vote on money"
      - "One person can start a million fake nodes"
      - "Voting would be too fast"
      - "Nodes do not have names"
    answer: 1
    explanation: Fake identities are called a Sybil attack. Proof of work ties influence to computing work; proof of stake ties it to deposited value.
  - type: output
    question: In this toy vote, at least two thirds of all stake must agree. What is printed?
    code: |
      total = 90
      for voted in (59, 60, 61):
          print(voted, voted * 3 >= total * 2)
    answer: |
      59 False
      60 True
      61 True
    explanation: Two thirds of 90 is 60. Comparing whole numbers (voted * 3 >= total * 2) avoids rounding errors.
  - type: choice
    question: An attacker controls most of the mining power of a proof-of-work chain. What can they NOT do?
    options:
      - "Replace recent blocks with their own"
      - "Leave out some transactions from the blocks they make"
      - "Spend from your account without your signature"
      - "Reverse their own recent payment"
    answer: 2
    explanation: Block producers choose order and inclusion. They cannot create a valid signature for your key, and other nodes reject invalid blocks.
  - type: choice
    question: Under Ethereum's proof of stake, what does "finalized" mean?
    options:
      - "Undoing the block would cost an attacker at least one third of all staked ETH"
      - "One validator has signed the block and sent it to all of its neighbours in the network"
      - "The block is 12 seconds old"
      - "Your wallet shows a green tick"
    answer: 0
    explanation: Finality needs votes from two thirds of the stake. Two conflicting finalized chains would need at least one third to vote for both, which is provable and punished.
  - type: output
    question: Each number is the work of one block. What does this print?
    code: |
      a = [3, 3, 3, 3]
      b = [8, 8]
      best = max((a, b), key=sum)
      print(len(best), sum(best))
    answer: "2 16"
    explanation: Chain b is shorter but has 16 units of work against 12, so the fork-choice rule follows it.
  - type: choice
    question: Your shop marked an order as paid when the payment appeared in a block. A reorganisation removes that block. What should a well-built application do?
    options:
      - "Nothing, because a transaction that was in a block can never disappear"
      - "Set the order back to waiting and check whether the payment is included again"
      - "Send the payment again from the customer's account"
      - "Delete the order and the customer"
    answer: 1
    explanation: Inclusion is reversible until finality. The application must be able to undo its own state. It cannot sign for the customer.
exercise:
  prompt: >
    Complete the toy miner. Find the smallest nonce (starting from 0) for which the SHA-256 hash of
    `block:<nonce>` starts with three zeros. Print the nonce and the first 6 characters of the hash.
  language: python
  starter: |
    import hashlib

    nonce = 0
    digest = hashlib.sha256(f"block:{nonce}".encode()).hexdigest()
    # TODO: keep increasing nonce and hashing until digest starts with "000"
    print(nonce, digest[:6])
  expectedOutput: |
    234 0003ac
  hint: "Use `while not digest.startswith(\"000\"):` and calculate the digest again inside the loop."
  solution: |
    import hashlib

    nonce = 0
    digest = hashlib.sha256(f"block:{nonce}".encode()).hexdigest()
    while not digest.startswith("000"):
        nonce += 1
        digest = hashlib.sha256(f"block:{nonce}".encode()).hexdigest()
    print(nonce, digest[:6])
---

## Why it matters

Two honest nodes on different continents can receive two valid blocks at almost the same moment. Both are correct.
Only one can be next. And some nodes are not honest: they want to spend the same coin twice. **Consensus** is the set
of rules that brings everyone to one history. For application developers this is a daily question: *when may I ship the
goods?*

## The simple explanation

Consensus has two jobs, and it helps to keep them apart:

1. **Who may propose the next block?** This must be costly, or one person would make a million fake voters.
2. **Which chain do we follow when there are several?** This is the **fork-choice rule**.

**Proof of work (PoW)**, used by Bitcoin: to propose a block, find a number (a **nonce**) that makes the block's hash
lower than a target. There is no shortcut, so you try billions of numbers. Checking the result takes one hash. Nodes
follow the valid chain with the most total work. Bitcoin adjusts the target every 2,016 blocks, aiming at two weeks
for that period, which is about 10 minutes per block.

**Proof of stake (PoS)**, used by Ethereum since September 2022: **validators** lock ETH as a deposit. The protocol
picks one of them at random for each time slot to propose a block, and others vote on it. A validator that signs two
conflicting blocks or votes can be proven guilty and loses part of its deposit. This is called **slashing**.

```text
 A fork and a reorganisation

             +--> [ B3 ] --> [ B4 ]              4 blocks, less total weight
 [1] --> [2]-|
             +--> [ C3 ]====================>    3 blocks, more total weight  <- nodes choose this one

 B3 and B4 are now "orphaned". Their transactions are not lost: valid ones can be put in a later block.
 But an app that already said "payment complete" because of B4 was wrong.
```

Ethereum's numbers (from ethereum.org, checked in December 2026): a **slot** is 12 seconds, 32 slots make an
**epoch**, and becoming a validator requires at least 32 ETH. The first block of each epoch is a **checkpoint**. When two
thirds of the staked ETH votes for a link between two checkpoints, the newer one becomes **justified** and the older
one becomes **finalized**.

## Real-world analogy

A group of friends chooses a restaurant in a chat. PoW is like a rule that a proposal counts only with a solved,
very hard puzzle attached: spamming the chat is expensive, and the proposal with the most puzzles behind it wins. Your
confidence grows slowly as more puzzles are added.

PoS is like everyone paying a deposit first. One person is drawn to propose, and the others sign yes or no. When two
thirds have signed, the table is booked. Anyone who signed for two different restaurants loses the deposit, because
both signatures are proof.

## Code example

First, work that is hard to do and easy to check:

```python
import hashlib


def digest(prev, data, nonce):
    return hashlib.sha256(f"{prev}|{data}|{nonce}".encode()).hexdigest()


def mine(prev, data, zeros):
    nonce = 0
    while not digest(prev, data, nonce).startswith("0" * zeros):
        nonce += 1
    return nonce


for zeros in (1, 2, 3, 4):
    nonce = mine("genesis", "rina pays omar 30", zeros)
    ok = digest("genesis", "rina pays omar 30", nonce).startswith("0" * zeros)
    print(f"{zeros} zeros: {nonce + 1:>6} hashes to find, 1 hash to check -> {ok}")
```

Second, a toy version of stake voting. It keeps only the most important idea of Ethereum's finality:

```python
STAKE = {"ada": 40, "ben": 35, "chi": 25}
TOTAL = sum(STAKE.values())


def supermajority(voters):
    return 3 * sum(STAKE[v] for v in set(voters)) >= 2 * TOTAL


def process(epochs):
    justified = finalized = 0                       # checkpoint 0 is genesis
    for number, voters in enumerate(epochs, start=1):
        if supermajority(voters):
            if justified == number - 1:             # the checkpoint before is justified too
                finalized = justified
            justified = number
        print(f"epoch {number}: votes={sorted(voters)} justified={justified} finalized={finalized}")


process([["ada", "ben", "chi"], ["ada", "ben"], ["ada", "chi"], ["ada", "ben"], ["ada", "ben", "chi"]])
```

## Step-by-step walkthrough

1. In the first program, each extra hex zero makes the search about 16 times longer *on average*. A single result can
   be lucky or unlucky. The check always costs one hash.
2. To rewrite an old block, an attacker must redo its work and the work of every block after it, faster than the
   honest miners add new ones. This is the help that the simple hash chain was missing.
3. In the second program, votes are weighted by stake. `set(voters)` makes sure that voting twice does not count
   twice.
4. We compare `3 * votes >= 2 * total` with whole numbers. Never use floating point for money or votes.
5. In epoch 3, Ada and Chi have only 65 of 100, so nothing is justified. The chain continues to grow, but finality
   waits.
6. Epoch 4 is justified, but the checkpoint before it is not, so nothing new is final. In epoch 5 the votes return,
   and checkpoint 4 becomes final. The older checkpoint 3 is part of the history of 4, so it is final too.

In real Ethereum, if finality stops for more than four epochs, an **inactivity leak** slowly reduces the stake of
validators that do not vote, until the active ones have two thirds again.

## Another worked example

A shop saw Rina's payment in a block and showed "paid". Then a heavier branch appeared. This program chooses the
branch by total weight and calculates which transactions the application must treat as unpaid again. The number after
`#` is the sender's nonce.

```python
# each block: (name, work, transactions)
branch_b = [("B2", 10, ["rina->shop 30 #7", "omar->sadia 5 #2"]),
            ("B3", 10, []),
            ("B4", 10, ["sadia->tareq 2 #0"])]
branch_c = [("C2", 20, ["omar->sadia 5 #2"]),
            ("C3", 20, ["rina->rina2 30 #7"])]


def total_work(branch):
    return sum(work for _, work, _ in branch)


def transactions(branch):
    return [tx for _, _, txs in branch for tx in txs]


best = max((branch_b, branch_c), key=total_work)
print("work B:", total_work(branch_b), "C:", total_work(branch_c), "-> follow", best[-1][0])

used = {(tx.split("->")[0], tx.split("#")[1]) for tx in transactions(best)}
for tx in transactions(branch_b):
    if tx not in transactions(best):
        key = (tx.split("->")[0], tx.split("#")[1])
        print(f"{tx}: {'replaced, never valid again' if key in used else 'back to pending'}")
```

What is new here:

* Branch B has more blocks (3 against 2) but less work (30 against 40), so nodes follow C.
* A transaction that is in both branches, such as Omar's, stays included. Nothing changes for the app.
* Sadia's payment only dropped out. It can be put in a later block.
* Rina used nonce 7 again for a payment to her own second account. This is a **double spend**: the shop's payment can
  never be included on this chain.
* The output is `work B: 30 C: 40 -> follow C3`, then `rina->shop 30 #7: replaced, never valid again` and
  `sadia->tareq 2 #0: back to pending`.

## When is a transaction settled?

| Status | Meaning | Sensible use |
|---|---|---|
| Pending | Seen by some nodes, in no block | Show "waiting", promise nothing |
| Included | In a block at the tip | Show "received", still reversible |
| Deeper (PoW) | More blocks on top | Risk falls with each block, never exactly zero |
| Finalized (PoS) | Two thirds of stake voted | Release goods of high value |

On Ethereum, finality normally takes about two epochs or a little more: 2 x 32 x 12 seconds is 12.8 minutes. A coffee
shop can accept a small risk after one block. An exchange should wait for finality. Choose by value at risk, and
write the rule down.

## Common mistakes

* **"The longest chain wins."** It is the chain with the most accumulated *work* (or stake votes), not the most
  blocks. A long chain of easy blocks is cheap to make.
* **"51% can steal any coins."** Majority power can reorder, censor and reverse recent payments. It cannot forge your
  signature or make honest nodes accept invalid blocks.
* **Treating one confirmation as final.** Your database must be able to undo it.
* **Assuming finality is always on time.** Write software that handles a delay.
* **"PoS means the rich own the chain."** Stake gives weight in choosing blocks, but every node still checks the
  rules. Concentrated stake is a real risk for censorship, so discuss it honestly instead of ignoring it.

## Try it yourself

Three short drills. Use the functions from the two programs in the code example.

1. **Count the stake.** Print `supermajority(["ben", "chi"])` and `supermajority(["ada", "ben"])`. Work both out on
   paper first. *Expected:* `False`, then `True`.
2. **Two good epochs.** Call `process([["ada", "ben"], ["ada", "ben"]])`. *Expected:* after epoch 2,
   `justified=2 finalized=1`.
3. **Measure the average.** For `i` in `range(50)`, mine `("genesis", f"tx {i}", 2)` and count `nonce + 1` hashes.
   Print the average, the smallest and the largest count. *Expected:* `224.0 5 653`; the theory says 256 on average,
   but single searches differ a lot.

For each drill, say in one sentence what a real network would do with the result. That connects the toy to the
protocol.

## Mini assignment

Write a function `settled(value, status, depth)` for an online shop. It returns `ship`, `wait` or `ask a human`. Use
three value levels and explain each rule in one comment. Then extend `process` so that a validator who votes for two
different checkpoints in the same epoch is reported as slashable and its vote is not counted.

## Summary

* Consensus answers who may propose and which chain to follow.
* PoW makes proposing expensive through computation; PoS through a deposit that can be destroyed.
* Fork choice uses the heaviest valid chain, not the longest one.
* Finality means that reversing would require a provable and very expensive attack.
* Applications should pick a waiting rule that fits the value at risk, and be ready for reorganisations.
