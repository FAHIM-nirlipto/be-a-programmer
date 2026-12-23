---
id: chain-intro
title: What Is a Blockchain?
module: chain-intro
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: []
objectives:
  - Describe a blockchain as a ledger that many independent computers keep and check together.
  - Explain what a node does and why every node can work out the same balances.
  - Tell the difference between public and permissioned chains.
  - Decide honestly whether a project needs a blockchain or an ordinary database.
challenges: [chain-intro-ch-ledger-replay, chain-intro-ch-need-a-chain]
projects: [chain-mini-blockchain]
quiz:
  - type: choice
    question: Which sentence describes a public blockchain best?
    options:
      - "A very fast database owned by one company and copied to several data centres for safety"
      - "An encrypted file that only its members can open"
      - "A shared ledger that independent computers check with the same rules"
      - "A website for buying coins"
    answer: 2
    explanation: The special part is not the storage. It is that many parties who do not trust each other can check and agree on one history.
  - type: output
    question: What does this ledger replay print?
    code: |
      balances = {"rina": 30, "omar": 5}
      for sender, receiver, amount in [("omar", "rina", 10), ("rina", "omar", 20)]:
          if balances[sender] >= amount:
              balances[sender] -= amount
              balances[receiver] += amount
      print(balances)
    answer: "{'rina': 10, 'omar': 25}"
    explanation: Omar has only 5, so his transfer of 10 is skipped. Then Rina sends 20 - she keeps 10 and Omar has 25.
  - type: choice
    question: A hospital wants to store its own patient records. It controls all the servers and must be able to delete data by law. What fits best?
    options:
      - "A normal database with backups, access control and an audit log"
      - "A public blockchain, because medical data is important"
      - "A public blockchain, but only with encrypted records and a secret key kept by the director"
      - "A new token for patients"
    answer: 0
    explanation: There is one trusted owner, the data is private and it must be deletable. Encrypted data on a public chain still cannot be deleted, and encryption may become weak later.
  - type: choice
    question: A sensor writes a wrong temperature to a blockchain. What does the blockchain guarantee?
    options:
      - "The temperature is corrected by the other nodes"
      - "The wrong value is recorded and later changes to it are visible, but nobody knows it is wrong"
      - "The sensor is automatically removed from the network"
    answer: 1
    explanation: A chain protects data after it is written. It cannot check facts about the outside world. This is often called "garbage in, garbage out".
exercise:
  prompt: >
    Five nodes report the fingerprint of their ledger. Most of them agree. Complete the program so it prints the
    majority fingerprint and then the names of the nodes that disagree, in the order they appear.
  language: python
  starter: |
    from collections import Counter

    reports = {"node-a": "9f2c", "node-b": "9f2c", "node-c": "71aa", "node-d": "9f2c", "node-e": "9f2c"}

    majority = "????"        # TODO: find the most common fingerprint
    different = []           # TODO: collect the nodes that report something else
    print("majority:", majority)
    print("check these:", ", ".join(different))
  expectedOutput: |
    majority: 9f2c
    check these: node-c
  hint: "Counter(reports.values()).most_common(1) returns a list with one (value, count) pair."
  solution: |
    from collections import Counter

    reports = {"node-a": "9f2c", "node-b": "9f2c", "node-c": "71aa", "node-d": "9f2c", "node-e": "9f2c"}

    majority = Counter(reports.values()).most_common(1)[0][0]
    different = [name for name, value in reports.items() if value != majority]
    print("majority:", majority)
    print("check these:", ", ".join(different))
---

## Why it matters

When you send money with a bank app, the bank keeps the ledger: the list of who owns what. This works well because
everyone agrees to trust the bank. But sometimes there is no single party that everyone trusts. Imagine twenty
companies in different countries that must share one record, where each company fears that another one will change it.

A blockchain is one answer to that problem. It is also a slow and expensive answer. A good blockchain developer can
do two things: build with it, and say "you do not need it here". This lesson teaches both.

## The simple explanation

A **ledger** is a list of changes: "Rina pays Omar 20". A **blockchain** is a ledger with four properties:

1. **Many copies.** Independent computers, called **nodes**, each keep the ledger.
2. **Same rules.** Every node checks every change with the same rules. A node ignores a change that breaks them.
3. **Linked groups.** Changes are packed into **blocks**. Each block contains a fingerprint of the block before it,
   so changing old data is visible. The next lesson shows how.
4. **Agreement.** A **consensus** method decides which block comes next when nodes see different things.

```text
     One owner (database)                 No single owner (blockchain)

     user    user    user                 node A <------> node B
        \     |     /                       ^  \          /  ^
         v    v    v                        |   \        /   |
       +-------------+                      |    v      v    |
       |  company    |                      |     node C     |
       |  ledger     |                      +------> <-------+
       +-------------+                    each node: full ledger + same rules

     trust the company                    trust the rules, and check them yourself
```

The nodes do not vote on whether a transfer is *nice*. They check whether it is *valid*. A transfer of money that the
sender does not have is rejected by every honest node, even if the sender owns a powerful computer.

There are two broad families:

| | Public chain | Permissioned chain |
|---|---|---|
| Who can run a node? | Anyone | Invited members |
| Who can read it? | Anyone | Usually only members |
| Example | Bitcoin, Ethereum | A chain run by a group of companies |
| Main trust question | Are enough independent people taking part? | Do I trust the group of members? |

## Real-world analogy

Think of a chess club where two rivals play by post. Neither trusts the other to keep the only board. So both keep
their own board at home and write down every move. When a letter arrives with a move, each player first checks that
the move is legal, then updates the board. If one player says "my queen was here", the other replays the list of
moves and shows that it was not.

Nobody owns the "real" board. The real position is whatever you get by replaying the agreed list of legal moves.
A blockchain works the same way: **balances are not sent around; they are calculated from the history**.

## Code example

Three nodes start from the same balances and replay the same transfers. Then one node cheats.

```python
import hashlib
import json

START = {"rina": 100, "omar": 40}
HISTORY = [("rina", "omar", 30), ("omar", "rina", 500), ("omar", "sadia", 25)]


def replay(start, history):
    """Apply every valid transfer in order and return the final balances."""
    balances = dict(start)
    for sender, receiver, amount in history:
        if amount <= 0 or balances.get(sender, 0) < amount:
            continue                      # every honest node rejects this transfer
        balances[sender] -= amount
        balances[receiver] = balances.get(receiver, 0) + amount
    return balances


def fingerprint(balances):
    text = json.dumps(balances, sort_keys=True)
    return hashlib.sha256(text.encode()).hexdigest()[:12]


nodes = {name: replay(START, HISTORY) for name in ("node-a", "node-b", "node-c")}
nodes["node-c"]["omar"] = 9999           # node-c edits its own copy

for name, balances in nodes.items():
    print(name, balances, fingerprint(balances))

honest = fingerprint(replay(START, HISTORY))
print("node-c believed?", fingerprint(nodes["node-c"]) == honest)
```

## Step-by-step walkthrough

1. `START` and `HISTORY` are the only facts the nodes share. Nobody sends "the balance of Omar".
2. `replay` copies the starting balances and applies transfers one by one. **Order matters**: Omar can send 25 only if he
   has enough *at that point* in the list.
3. The transfer of 500 is skipped. Omar has 70 at that moment, so the rule fails. All nodes skip it, because all
   nodes run the same rule.
4. `fingerprint` turns the balances into a short string. `sort_keys=True` is important: two nodes must build exactly
   the same text to get the same fingerprint.
5. `node-c` changes its own copy. It can do that, because it is its computer. But the fingerprint no longer
   matches, and anyone can replay the history to see who is right.

Notice what we did **not** solve. How do we know that Rina really approved her transfer? That needs signatures. What
if two nodes receive transfers in a different order? That needs consensus. You will build both.

## Do you really need one?

Ask these questions in order. Stop at the first "no".

1. Do **several parties** need to write to the same data?
2. Is there **no one** that all of them accept as the owner of the database?
3. Is it acceptable that data is **public or shared**, and almost impossible to delete?
4. Can the rules be checked **by a computer from data on the chain**, without trusting a person's report?
5. Is it worth paying more and waiting longer than with a database?

Five times "yes" means a blockchain may help. A single "no" usually means a normal database is better. If the
parties only want to *detect* changes, a signed audit log is often enough. Saying this to a client is professional
work, not a failure.

## Common mistakes

* **"Blockchain data is always true."** It is hard to change after it is written. It can still be false when it is written.
* **"Everything on a chain is encrypted."** On a public chain, data is readable by everyone. Signatures prove
  approval; they do not hide anything.
* **"It is just a distributed database."** Copies of a normal database trust the owner. Blockchain nodes assume that
  some other nodes may lie.
* **"Decentralised" as a yes/no word.** Ask how many independent people run nodes, who can change the software and
  who holds admin keys. The answer is usually somewhere in the middle.
* **Choosing the technology first.** Start with the problem and who trusts whom.

## Mini assignment

Choose three systems: a school's exam results, a shared warehouse record between eight rival companies, and a
personal to-do list. For each, answer the five questions above in one line each and write your decision. Then change
the example so that `node-b` receives `HISTORY` in reverse order. Print its balances and explain in two sentences
why nodes must agree on the order of transactions, not only on the list.

## Summary

* A blockchain is a shared ledger that many independent nodes store and check with the same rules.
* State, such as balances, is calculated by replaying the agreed history in order.
* Invalid changes are rejected by the rules, not by a manager.
* A chain protects data after it is written; it cannot know whether outside facts are true.
* If one trusted owner exists, or data must be private or deletable, a normal database is usually the right tool.
