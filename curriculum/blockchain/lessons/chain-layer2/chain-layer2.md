---
id: chain-layer2
title: "Layer 2: Rollups, Data and Bridges"
module: chain-layer2
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [chain-defi]
objectives:
  - Explain how a rollup shares the cost of a main-chain transaction between many users.
  - Compare optimistic rollups with validity (ZK) rollups.
  - Say what data availability means and why it matters for leaving a rollup.
  - List the trust that a rollup, a sidechain and a bridge each ask for.
challenges: [chain-layer2-ch-withdrawal-window, chain-layer2-ch-bridge-trust]
projects: [chain-crowdfund-dapp]
quiz:
  - type: choice
    question: Why is a transaction on a rollup normally cheaper than on Ethereum itself?
    options:
      - "Rollups do not check signatures, so each transaction needs less work and less data than on Ethereum"
      - "Rollups pay users to join"
      - "Execution happens elsewhere, and many transactions share the cost of publishing compressed data"
      - "Rollup blocks are never stored"
    answer: 2
    explanation: The main chain stores the data and settles results. It does not execute every rollup transaction again.
  - type: output
    question: A batch costs a fixed 90,000 units plus 100 units for each transaction. What does this print?
    code: |
      for n in (1, 100, 900):
          print(n, 90_000 // n + 100)
    answer: |
      1 90100
      100 1000
      900 200
    explanation: The fixed cost is shared. With 900 transactions, each pays 100 for its share and 100 for its own data.
  - type: choice
    question: Why does a normal withdrawal from an optimistic rollup take about a week?
    options:
      - "Other people need time to prove that a published result is wrong"
      - "Ethereum accepts only one block per week from each rollup, to limit the load"
      - "The coins must be printed again"
    answer: 0
    explanation: Results are accepted unless they are challenged. The waiting period gives honest checkers time to act.
  - type: choice
    question: A network posts only its results on Ethereum and keeps the transaction data with a small committee. What is the extra risk?
    options:
      - "Gas is higher than on a rollup"
      - "Solidity contracts cannot run there"
      - "The network cannot use proofs"
      - "If the committee withholds the data, users may be unable to prove their balances and leave"
    answer: 3
    explanation: This is the data availability problem. A rollup publishes the data on Ethereum so that anyone can rebuild the state.
  - type: output
    question: A batch posted on day 3 has a challenge period of 7 days. What does this print?
    code: |
      posted, period = 3, 7
      for day in (8, 10):
          print(day, "final" if day >= posted + period else "waiting")
    answer: |
      8 waiting
      10 final
    explanation: The period ends at day 10. Before that the result can still be challenged, so it is not final on L1.
  - type: choice
    question: The sequencer of a rollup is offline for a day, but the data and proof system work. What is the best description?
    options:
      - "All user balances are lost"
      - "Ethereum stops as well"
      - "New transactions stall on the usual path, but users may still send through L1 and the published data keeps the state recoverable"
    answer: 2
    explanation: A stopped sequencer is mainly a liveness problem. The state can be rebuilt from L1 data, and many rollups offer a way to force a transaction.
exercise:
  prompt: >
    `cost_per_tx` forgets that the fixed cost of a batch is shared. Fix it so that every transaction pays its own data
    cost plus an equal share of the fixed cost, rounded up.
  language: python
  starter: |
    FIXED, PER_TX = 90_000, 100

    def cost_per_tx(count):
        return FIXED + PER_TX            # TODO: share FIXED between count transactions

    for count in (1, 7, 1000):
        print(count, cost_per_tx(count))
  expectedOutput: |
    1 90100
    7 12958
    1000 190
  hint: "Integer division that rounds up is (a + b - 1) // b."
  solution: |
    FIXED, PER_TX = 90_000, 100

    def cost_per_tx(count):
        return (FIXED + count - 1) // count + PER_TX

    for count in (1, 7, 1000):
        print(count, cost_per_tx(count))
---

## Why it matters

On the Ethereum main chain, every full node executes every transaction. That gives strong security, and it limits how
much work fits in a block. **Layer 2** (L2) networks move the work elsewhere and use the main chain (**layer 1**, L1)
to publish data and settle results. Many dApps today run on an L2, so you will probably deploy to one.

Fees are lower, but new questions appear. Who orders the transactions? Can you leave if the operator disappears? A
developer should answer these before a user has to ask.

## The simple explanation

A **rollup** executes many transactions outside L1, compresses them into a **batch**, and publishes the batch data and
the resulting state on L1.

```text
  users --> [ sequencer ]  orders and executes transactions (fast, cheap)
                 |
                 |  batch: compressed data + new state root
                 v
  +---------------------------- Ethereum L1 --------------------------+
  |  data: anyone can rebuild the L2 state from it                    |
  |  proof system: decides whether the state root is accepted         |
  |  bridge contract: holds deposits, pays withdrawals                |
  +-------------------------------------------------------------------+
```

How does L1 know that the new state is correct? There are two answers:

| | Optimistic rollup | Validity (ZK) rollup |
|---|---|---|
| Idea | accept the result, unless someone proves it wrong | accept the result only with a mathematical proof |
| Who must act | at least one honest checker, in time | the prover, for every batch |
| Normal withdrawal to L1 | about seven days for the challenge period | after the proof is accepted on L1 |
| Hard part | the challenge game must work under attack | proof systems are complex and costly to build |

### Data availability

A correct result is not enough. To prove "I own 5 tokens" without the operator's help, you need the data behind the
state. A rollup publishes this data on L1. Since EIP-4844 it can use **blobs**: a cheaper kind of data that nodes
delete after about 18 days. That is long enough for anyone who wants to check or save it. The Fusaka upgrade in
December 2025 added PeerDAS, which makes this data more efficient for the network to handle. Contracts cannot read
the contents of a blob, only a commitment to it.

If the data is kept somewhere else, the system depends on whoever keeps it. Such a design can be useful, but it is not
a rollup in the strict sense.

### Sidechains and bridges

A **sidechain** is a separate chain with its own validators. Ethereum does not check its results. A **bridge** connects
two chains: it locks tokens on one side and creates representations on the other. The representation is only as good as
the bridge. If someone steals the locked tokens, the copies are worth nothing. Bridges hold large amounts in one place
and have been the target of some of the biggest thefts in this field.

## Real-world analogy

Imagine a busy court. Instead of bringing every small sale to the judge, the market keeps its own records and brings
one summary per day, with all the receipts. In the optimistic market, the summary stands if nobody objects within a
week. In the validity market, a certified mathematician signs a proof with each summary. In both, the receipts must be
public. If the market hides the receipts, nobody can object and nobody can prove what they own.

## Code example

This model shows the optimistic idea. A checker repeats the work and challenges a false result. It uses SHA-256, not
Ethereum's Keccak-256.

```python
import hashlib
import json

def root(state):
    text = json.dumps(state, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def execute(state, txs):
    state = dict(state)
    for sender, to, amount in txs:
        if state.get(sender, 0) >= amount:
            state[sender] -= amount
            state[to] = state.get(to, 0) + amount
    return state

class L1Contract:
    PERIOD = 7

    def __init__(self, genesis):
        self.accepted = genesis          # the last final state, kept whole to stay simple
        self.batch = None

    def post(self, day, txs, claimed_root):
        self.batch = (day, txs, claimed_root)
        print(f"day {day}: batch posted, claimed root {claimed_root}")

    def challenge(self, day):
        posted, txs, claimed = self.batch
        if day >= posted + self.PERIOD:
            return print(f"day {day}: too late to challenge")
        correct = root(execute(self.accepted, txs))
        if correct != claimed:
            self.batch = None
            print(f"day {day}: challenge won, correct root is {correct}")
        else:
            print(f"day {day}: challenge failed, the claim was honest")

    def finalise(self, day):
        if self.batch is None:
            return print(f"day {day}: nothing to finalise")
        posted, txs, claimed = self.batch
        if day < posted + self.PERIOD:
            return print(f"day {day}: wait {posted + self.PERIOD - day} more day(s)")
        self.accepted, self.batch = execute(self.accepted, txs), None
        print(f"day {day}: final, state {self.accepted}")

genesis = {"rina": 10, "operator": 0}
txs = [("rina", "karim", 4)]

l1 = L1Contract(genesis)
l1.post(1, txs, root({"operator": 10}))       # the operator lies
l1.challenge(3)
l1.finalise(8)
l1.post(9, txs, root(execute(genesis, txs)))  # an honest batch
l1.challenge(10)
l1.finalise(12)
l1.finalise(16)
```

## Step-by-step walkthrough

1. `root` turns a whole state into one short value. L1 stores this value, not every balance.
2. The operator publishes the transactions but claims a false result.
3. A checker executes the same transactions on day 3 and gets another root, so the batch is removed. This was possible
   only because the transactions were public.
4. Real systems do not execute the whole batch again on L1. The two sides narrow the disagreement to one small step,
   and L1 checks that step.
5. The honest batch survives a challenge and becomes final seven days after it was posted.
6. If nobody had checked by day 8, the false result would have become final. "Optimistic" needs at least one honest and
   awake checker.

### Questions to ask about any L2

* **Is the data on L1?** Can I rebuild the state without the operator?
* **Can results be challenged or proven today,** by anyone, or only by an approved list?
* **Who can upgrade the contracts, and how fast?** An instant upgrade by a few people can change every other answer.
* **What if the sequencer stops or ignores me?** Many rollups let you send a transaction through L1. Look for the
  delay.
* **How do I leave?** The official bridge, or a fast bridge with other risks?

ETHBEAT, formerly called L2BEAT, publishes such facts for each project. Its **Stages** go from 0 (still largely
controlled by a few operators) to 2 (controlled by code, with at least 30 days to leave before an unwanted upgrade).
Check the current page, because projects change.

### What changes for your code

Most Solidity code works the same way on an EVM-compatible L2, but read the network's own documentation. Block times
differ, `block.number` may not mean what you expect, fees have an L1 data part, and some opcodes or precompiles behave
differently. A sequencer can also stop for some time, so price checks need a plan for that. Test on the L2's testnet,
not only on a local chain.

## Another worked example

A sequencer refuses to include Sadia's withdrawal. Many rollups let a user put a transaction in a queue on L1, which
the sequencer must include within a fixed time. This model uses a delay of 2 days. Real delays differ per network.

```python
DELAY = 2                      # days the sequencer may wait


class Rollup:
    def __init__(self, blocked):
        self.blocked, self.queue, self.done = blocked, [], []

    def send_to_sequencer(self, who, action):
        if who in self.blocked:
            return "ignored"
        self.done.append((who, action))
        return "included"

    def send_through_l1(self, who, action, day):
        self.queue.append((day, who, action))
        return "queued on L1"

    def force(self, day):
        due = [item for item in self.queue if day >= item[0] + DELAY]
        for item in due:
            self.queue.remove(item)
            self.done.append(item[1:])
        return len(due)


net = Rollup(blocked={"sadia"})
print(net.send_to_sequencer("rina", "pay"))
print(net.send_to_sequencer("sadia", "withdraw"))
print(net.send_through_l1("sadia", "withdraw", day=1))
for day in (2, 3):
    print("day", day, "forced", net.force(day))
print(net.done)
```

What is new here:

* Censorship is a different failure from a false result. Proofs do not help a transaction that is never included.
* The queue lives on L1, so the sequencer cannot delete Sadia's request.
* The escape works but it is slow and costs L1 gas. Read the delay before you promise users quick withdrawals.
* `force` removes each request after it runs, so it cannot run twice.
* The output is `included`, `ignored`, `queued on L1`, `day 2 forced 0`, `day 3 forced 1` and
  `[('rina', 'pay'), ('sadia', 'withdraw')]`, one per line.

## Common mistakes

* **"It is an L2, so it is as safe as Ethereum."** That depends on proofs, data and upgrade keys.
* **Calling every cheap chain a layer 2.** A sidechain has its own security.
* **Showing an L2 transaction as final at once.** The sequencer's answer is fast, but it is a promise until the batch
  is on L1 and L1 has finalised.
* **Treating a bridged token as the same asset.** Two bridges can create two different tokens with the same name.
* **Sending tokens to the same contract address on another chain.** Your contract may not exist there.
* **Hiding the withdrawal delay from users.**

## Try it yourself

Use the models above. Predict each result before you run it.

1. With fixed cost 90,000 and 100 per transaction, compute `90_000 // n + 100` for `n = 450`. *Expected:* `300`.
2. Make a new `L1Contract`, post an honest batch on day 1, then call `finalise(7)`. *Expected:*
   `day 7: wait 1 more day(s)`.
3. In the `Rollup` model, queue one request on day 1 and one on day 4, then call `force(4)`. *Expected:* `1`, and one
   request stays in the queue.

For every network you read about, write one line each: who orders, who checks, who can upgrade, and how you leave.

## Mini assignment

Choose one L2 that you could use for a project. From its official documentation and from ETHBEAT, answer the five
questions above and give the date and link for each answer. Finish with one paragraph for users titled "What you
trust when you use this network".

## Summary

* Rollups execute elsewhere and use L1 for data and settlement, so many users share the cost.
* Optimistic rollups wait for challenges; validity rollups provide proofs.
* Without available data, users cannot check the state or prove what they own.
* A bridged token is a claim on the bridge.
* Before you choose a network, ask who can order, prove, upgrade and stop it.
