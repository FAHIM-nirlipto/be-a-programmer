---
id: chain-indexing-oracles
title: "Events, Indexing and Oracles"
module: chain-indexing-oracles
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [chain-dapp-frontend]
objectives:
  - Use events as the source for a searchable off-chain database.
  - Detect a chain reorganisation and undo the blocks that were removed.
  - Explain why a contract cannot fetch a web page, and what an oracle does instead.
  - Check an oracle answer for sign, age, decimals and plausibility before using it.
challenges: [chain-indexing-oracles-ch-reorg-ghost, chain-indexing-oracles-ch-safe-price]
projects: [chain-crowdfund-dapp]
quiz:
  - type: choice
    question: A contract emitted an event. Can another contract read that event later?
    options:
      - "Yes, with the emit keyword"
      - "Yes, but only in the same block, because the node deletes old logs when the next block arrives"
      - "No. Logs are for software outside the chain, so a contract that needs the data must keep it in storage"
      - "No, because events are encrypted"
    answer: 2
    explanation: Contracts cannot read logs. Events are cheaper than storage because they serve only off-chain readers.
  - type: output
    question: The indexer compares the parent hash of a new block with the last block it saved. What does this print?
    code: |
      saved = ["a1", "b2", "c3"]
      new_parent = "a1"
      removed = 0
      while saved and saved[-1] != new_parent:
          saved.pop()
          removed += 1
      print(removed, saved)
    answer: "2 ['a1']"
    explanation: Blocks c3 and b2 are not ancestors of the new block, so both must be undone before it is applied.
  - type: choice
    question: Why is the current price in a single trading pool a poor oracle for a lending contract?
    options:
      - "A large trade can move it for a moment, and the lending contract would believe the false price"
      - "Pools do not store any numbers"
      - "Reading it costs more gas than a full block allows, so the lending contract would always run out of gas"
    answer: 0
    explanation: An attacker can move the price, use it, and move it back in one transaction. Flash loans make the capital easy to get.
  - type: choice
    question: A price feed returns a positive number that was last updated nine hours ago. The feed normally updates every hour. What should your contract do?
    options:
      - "Use it, because the number is positive"
      - "Double it to be safe"
      - "Emit an event and continue with the price"
      - "Refuse to act on it, or switch to a planned safe mode"
    answer: 3
    explanation: An old price can be very wrong. Stopping the action is normally safer than acting on false data.
  - type: output
    question: Three reporters answer and one of them is wildly wrong. What does this print?
    code: |
      answers = [101, 99, 5000]
      print(sorted(answers)[len(answers) // 2], sum(answers) // len(answers))
    answer: "101 1733"
    explanation: The sorted list is 99, 101, 5000, so the median is 101. The average is 5200 divided by 3, which one false report has pushed far from the truth.
  - type: choice
    question: An indexer stores events in a database. It crashes after saving the events of a block but before saving that block as processed. How do you avoid counting the events twice?
    options:
      - "Restart from the genesis block every time"
      - "Save the events and the processed block in one database transaction"
      - "Mark every event as indexed in the contract"
    answer: 1
    explanation: One transaction makes both changes happen together or not at all, so after a restart the indexer sees a consistent position.
exercise:
  prompt: >
    The feed answers with 8 decimals, but the program treats the answer as if it had 18. Fix `to_18` so it scales by
    the feed's own number of decimals. One unit costs 2,000.5, so the value of 3 units must print as 6001.5.
  language: python
  starter: |
    ANSWER, DECIMALS = 200_050_000_000, 8

    def to_18(answer, decimals):
        return answer                       # TODO: scale to 18 decimals

    value = 3 * to_18(ANSWER, DECIMALS)
    print(value / 10**18)
  expectedOutput: "6001.5"
  hint: "Multiply by 10 to the power of (18 - decimals)."
  solution: |
    ANSWER, DECIMALS = 200_050_000_000, 8

    def to_18(answer, decimals):
        return answer * 10 ** (18 - decimals)

    value = 3 * to_18(ANSWER, DECIMALS)
    print(value / 10**18)
---

## Why it matters

A contract is good at one thing: applying rules to its own state. It is bad at two things that every product needs. It
cannot answer "show me all my payments from last year, newest first", and it cannot know what happened outside the
chain, such as a price or the weather.

**Indexers** solve the first problem. **Oracles** solve the second. Both add new software that can be wrong, so you
must know how they fail.

## The simple explanation

An **event** is a line that a contract writes in the transaction log. Up to three parameters of a normal event can be
marked `indexed`, which makes them searchable. An **indexer** is a program that reads blocks in order, picks out the
events it knows, and saves them in a normal database that your website can query.

An **oracle** brings outside information into a contract. The EVM must give the same result on every node, so a
contract cannot call a web address: two nodes could get two different answers. Instead, someone sends the data to the
chain in a transaction, and your contract reads it from there.

```text
   outside world                    chain                         your servers
  +--------------+   transaction  +----------------+   events   +-----------+    +---------+
  | data sources |--------------->| oracle contract|            |  indexer  |--->| database|
  +--------------+                +-------+--------+            +-----^-----+    +----+----+
                                          | read                      |               |
                                  +-------v--------+                  |          +----v----+
                                  | your contract  |------------------+          | website |
                                  +----------------+                             +---------+
```

### Reorganisations

The newest blocks are not certain yet. Sometimes the network replaces them with a different branch. This is a
**reorg**. If your indexer saved a payment from a removed block, your database now contains something that never
happened. A correct indexer notices this because the new block's **parent hash** does not match the last saved block.

Two defences work well together:

* **Undo.** Keep enough information to reverse each recent block, then go back until the parent matches.
* **Wait.** For important actions, such as sending goods, use only blocks the network reports as finalised. In viem you
  can ask for logs with `toBlock: 'finalized'`.

## Real-world analogy

An indexer is like a librarian who writes a catalogue while a newspaper is still being printed. Sometimes the printer
calls and says, "throw away the last two pages, here are new ones". A good librarian removes the old catalogue cards
first. An oracle is like the thermometer reading that a messenger writes on the noticeboard. The board does not
measure anything. Before you trust it, look at the time written beside the number.

## Code example

This indexer handles a reorg. To keep it short, hashes are simple labels.

```python
class Indexer:
    def __init__(self):
        self.blocks = []          # list of (hash, transfers), oldest first
        self.balance = {}

    def _change(self, transfers, sign):
        for sender, to, amount in transfers:
            self.balance[sender] = self.balance.get(sender, 0) - sign * amount
            self.balance[to] = self.balance.get(to, 0) + sign * amount

    def add(self, block_hash, parent, transfers):
        undone = []
        while self.blocks and self.blocks[-1][0] != parent:
            old_hash, old_transfers = self.blocks.pop()
            self._change(old_transfers, -1)
            undone.append(old_hash)
        self._change(transfers, +1)
        self.blocks.append((block_hash, transfers))
        note = f" (undid {', '.join(undone)})" if undone else ""
        print(f"added {block_hash}{note}: {self.balance}")

index = Indexer()
index.add("A1", None, [("bank", "rina", 100)])
index.add("B1", "A1", [("rina", "karim", 60)])
index.add("B2", "A1", [("rina", "karim", 10)])     # the network chose B2, not B1
index.add("C2", "B2", [("karim", "rina", 5)])
```

This is how a contract should read a Chainlink-style price feed. The interface matches Chainlink's current API
reference.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IPriceFeed {
    function decimals() external view returns (uint8);
    function latestRoundData()
        external view
        returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound);
}

contract PriceReader {
    IPriceFeed public immutable feed;
    uint256 public immutable maxAge;      // choose it from the feed's documented heartbeat

    error BadAnswer(int256 answer);
    error StalePrice(uint256 updatedAt);

    constructor(IPriceFeed feed_, uint256 maxAge_) {
        feed = feed_;
        maxAge = maxAge_;
    }

    function price18() public view returns (uint256) {
        (, int256 answer, , uint256 updatedAt, ) = feed.latestRoundData();
        if (answer <= 0) revert BadAnswer(answer);
        if (block.timestamp - updatedAt > maxAge) revert StalePrice(updatedAt);
        uint8 d = feed.decimals();
        require(d <= 18, "unsupported decimals");
        return uint256(answer) * 10 ** (18 - d);
    }
}
```

## Step-by-step walkthrough

1. `add` compares the parent of the new block with the last saved hash. If they match, nothing is undone.
2. When `B2` arrives, its parent is `A1`, but the last saved block is `B1`. The loop removes `B1` and applies its
   transfers in reverse.
3. Then `B2` is applied. Karim has 10, not 70. An indexer that only adds would show 70.
4. In the Solidity code, `answer` is an `int256`, so a zero or negative value is possible and is refused.
5. `updatedAt` gives the age. Each feed has its own update rules, so `maxAge` is set for each feed and is not a magic
   number for all of them.
6. `decimals()` is read from the feed, and the answer is scaled to 18 decimals. The field `answeredInRound` is
   deprecated, so the code ignores it.

### Choosing an oracle design

| Design | Strength | Weakness |
|---|---|---|
| One trusted sender | simple and cheap | one stolen key controls the data |
| Many reporters, median answer | one liar cannot move the result | you trust the group and its rules |
| Time-weighted average from a pool | expensive to move for a long time | slow to react, weak when the pool is small |
| Current pool price | nothing to set up | can be moved within one transaction |

An oracle also has an off switch problem: decide now what your contract does when no good price is available. Users
should normally still be able to repay or withdraw safely.

### Tools

You can write a small indexer yourself with a node connection and a database. The Graph is a common alternative: you
describe a **subgraph** with a manifest (which contracts and events), a GraphQL schema (which data) and mappings (how
events become data).

## Another worked example

A crop insurance contract needs the rainfall of one village. Five reporters send a reading with a time stamp. This
model throws away old readings, takes the **median** of the rest and refuses when too few are left.

```python
def median(values):
    ordered = sorted(values)
    middle = len(ordered) // 2
    if len(ordered) % 2:
        return ordered[middle]
    return (ordered[middle - 1] + ordered[middle]) // 2


def rainfall(reports, now, max_age=3600, minimum=3):
    fresh = [mm for mm, at in reports.values() if mm >= 0 and now - at <= max_age]
    if len(fresh) < minimum:
        return f"no answer: only {len(fresh)} fresh reports"
    return median(fresh)


NOW = 10_000
reports = {
    "r1": (40, 9_900),
    "r2": (42, 9_500),
    "r3": (41, 5_000),
    "r4": (900, 9_990),      # a broken or dishonest reporter
    "r5": (-1, 9_999),
}

print("fresh median:", rainfall(reports, NOW))
print("an hour later:", rainfall(reports, NOW + 3600))
values = [mm for mm, _ in reports.values()]
print("plain average:", sum(values) // len(values))
```

What is new here:

* The median ignores how large the wild value is. Changing `900` to `9_000_000` gives the same answer.
* The plain average is pulled far away by that one reporter, so it is a poor way to combine reports.
* Age and sign are checked for each report **before** combining them. `r3` is too old and `r5` is impossible.
* Refusing is a result too. The contract needs a planned path for "no answer".
* The output is `fresh median: 42`, then `an hour later: no answer: only 0 fresh reports`, then `plain average: 204`.

## Common mistakes

* **Treating the newest block as final.** Show recent data as "confirming".
* **Using the event's block number as a unique key.** After a reorg the same number can hold another block. Use the
  block hash with the log index.
* **Processing the same event twice after a restart.** Save the last block and its data in one database transaction.
* **Hiding secrets in events or private variables.** All chain data is public.
* **Reading a price without checking its age.** This is easy to forget because it works every day until the day it
  matters.
* **Mixing decimals.** Feeds and tokens often have different values.

## Try it yourself

Use `Indexer` and `rainfall` from above. Predict each result before you run it.

1. After the four `add` calls, call `index.add("C3", "B2", [])`. *Expected:* the line says `undid C2`, and `karim` has
   `10` again.
2. Call `rainfall(reports, NOW, max_age=3600, minimum=4)`. *Expected:* `no answer: only 3 fresh reports`.
3. Write `check(answer, updated_at, now, max_age)` that returns `bad answer`, `stale` or `ok`, in that order of
   checking. Test a zero price, an old price and a good one. *Expected:* `bad answer`, `stale`, `ok`.

For every number that comes from outside, ask who can change it, how old it may be and what happens if it is missing.

## Mini assignment

Extend the Python indexer with `safe_balance(who, depth)`, which returns the balance without counting the last `depth`
blocks. Then write a short test: rina receives 50 in the newest block, `safe_balance` with depth 1 does not show it,
and after one more block it does. Finally, write three sentences about what a shop should do when it sees a payment
that is not yet safe.

## Summary

* Events are cheap public logs for software outside the chain. Contracts cannot read them.
* Indexers turn logs into a searchable database, and must undo removed blocks.
* Oracles carry outside data in. They move trust to someone else; they do not remove it.
* Check sign, age, decimals and plausibility, and plan for the day the feed stops.
* Never use the current price of one pool as the truth.
