---
id: chain-transactions-gas
title: Accounts, Transactions and Gas
module: chain-transactions-gas
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [chain-consensus]
objectives:
  - Name the two kinds of Ethereum account and the four fields each one has.
  - Follow a transaction from signature to finality.
  - Calculate the fee, the burned part and the tip with exact whole-number maths.
  - Use nonces to understand waiting, blocked and replaced transactions.
challenges: [chain-transactions-gas-ch-fee-receipt, chain-transactions-gas-ch-nonce-queue]
projects: [chain-mini-blockchain]
quiz:
  - type: choice
    question: A transaction runs out of gas in the middle of a contract call. What happens?
    options:
      - "Its state changes are undone, but the sender still pays for the gas used"
      - "Nothing is charged, because it failed"
      - "The network lends it more gas"
      - "Half of the changes are kept"
    answer: 0
    explanation: Validators did the work, so the gas is paid. The state goes back to what it was before the call. The nonce is also used.
  - type: output
    question: The base fee is 10 gwei, the maximum fee is 12 gwei and the maximum tip is 5 gwei. What does this print?
    code: |
      base, max_fee, max_tip = 10, 12, 5
      tip = min(max_tip, max_fee - base)
      print(tip, base + tip)
    answer: "2 12"
    explanation: Only 2 gwei are left between the base fee and the maximum fee, so the tip becomes 2 and the total price is 12.
  - type: choice
    question: Your account sent nonces 0 to 6. You now submit a transaction with nonce 9. What happens?
    options:
      - "It is included first, because 9 is the highest"
      - "It replaces nonce 6"
      - "It waits for nonces 7 and 8"
      - "The node changes it to nonce 7 and includes it"
    answer: 2
    explanation: Nonces must be used in order without gaps. The number is part of the signed data, so nobody can change it for you.
  - type: choice
    question: Why should money code use integers of wei and not floating-point ether?
    options:
      - "Wei is a separate coin"
      - "Floats cannot hold 18 exact decimals"
      - "Integers are easier to read for people who are not programmers"
    answer: 1
    explanation: One ether is 10 to the power 18 wei. A 64-bit float keeps only about 15 to 17 significant digits, so amounts would silently change.
  - type: output
    question: A block is completely full, then the next one is completely empty. What does this print?
    code: |
      base = 800
      after_full = base + base // 8
      after_empty = after_full - after_full // 8
      print(after_full, after_empty)
    answer: "900 788"
    explanation: A full block adds 12.5 percent. The empty block then takes 12.5 percent of the new value, which is 112 with whole-number division, so the fee does not return to 800.
  - type: choice
    question: Your dApp received a transaction hash from the wallet. What do you know at this moment?
    options:
      - "The transaction succeeded"
      - "The transaction was submitted; it may still wait, be replaced or revert"
      - "The fee has already been paid"
      - "The transaction is finalized"
    answer: 1
    explanation: The hash is calculated from the signed transaction before it is in any block. Only the receipt shows inclusion and status.
exercise:
  prompt: >
    A plain transfer used 21,000 gas at a base fee of 8 gwei with a tip of 1 gwei. Complete the program so that it
    prints the burned amount, the tip for the validator and the total, all in wei. 1 gwei is 10**9 wei.
  language: python
  starter: |
    GWEI = 10**9
    gas_used = 21_000
    base_fee = 8 * GWEI
    tip = 1 * GWEI

    burned = 0        # TODO
    to_validator = 0  # TODO
    print("burned", burned)
    print("tip", to_validator)
    print("total", burned + to_validator)
  expectedOutput: |
    burned 168000000000000
    tip 21000000000000
    total 189000000000000
  hint: "The base fee part of the price is burned. Multiply each price by the gas used."
  solution: |
    GWEI = 10**9
    gas_used = 21_000
    base_fee = 8 * GWEI
    tip = 1 * GWEI

    burned = gas_used * base_fee
    to_validator = gas_used * tip
    print("burned", burned)
    print("tip", to_validator)
    print("total", burned + to_validator)
---

## Why it matters

"Why is my transaction stuck?" and "Why did I pay for something that failed?" are the two questions every dApp team
receives. Both have exact answers in this lesson. You also need gas to judge contract design: a feature that costs
ten times more than its value will not be used.

## The simple explanation

Ethereum is a shared computer with one global **state**: a table of accounts. There are two kinds.

* An **externally owned account (EOA)** is controlled by a private key.
* A **contract account** is controlled by its code. It has no private key.

Each account has the same four fields: **nonce** (a counter), **balance** (in wei), **codeHash** and **storageRoot**.
Since the Pectra upgrade (May 2025), an EOA can also delegate to a contract's code with EIP-7702.

A **transaction** is a signed request from an EOA. It always starts there: a contract acts only when somebody calls
it. The main fields are:

| Field | Meaning |
|---|---|
| `nonce` | How many transactions this account sent before. Used once, in order |
| `to` | A person, a contract, or empty when creating a contract |
| `value` | Wei to send |
| `data` | Which function to call, with its arguments |
| `gasLimit` | The most gas you allow it to use |
| `maxFeePerGas` | The most you pay per unit of gas, everything included |
| `maxPriorityFeePerGas` | The most you tip the validator per unit of gas |

The signed data also includes the **chain id**, so the transaction is not valid on another network.

**Gas** counts work. Each operation has a fixed gas number. The **price** of gas in wei changes with demand:

```text
 fee = gas used x (base fee + tip)

 base fee : set by the protocol from the fullness of the last block; it is BURNED
 tip      : min(maxPriorityFeePerGas, maxFeePerGas - base fee); goes to the validator

 wallet signs -> node checks -> waiting in mempool -> included in block -> justified -> finalized
                     |                 |                     |
                  rejected          replaced             may be success
                 (bad nonce,       (same nonce,          or REVERTED
                  no balance)       higher fee)          (fee is paid)
```

Units: 1 gwei = 10^9 wei, 1 ether = 10^18 wei.

## Real-world analogy

A taxi with a meter. The distance is the gas used: it depends on the trip, not on the time of day. The price per
kilometre is the base fee, and it rises when many people want a taxi. The tip makes the driver choose you first. Your
gas limit is you saying "stop when the meter shows 30 km". If the car stops in the middle, you still pay for the
distance driven, but you are not at your destination.

The analogy breaks in one place: here the base part is not paid to the driver. It is destroyed.

## Code example

This program calculates the next base fee with the EIP-1559 rule and then the fee of one transaction.

```python
GWEI = 10**9
ETHER = 10**18


def next_base_fee(base_fee, gas_used, gas_limit):
    """EIP-1559: moves at most 1/8 (12.5 %) per block, around a target of half the limit."""
    target = gas_limit // 2
    if gas_used == target:
        return base_fee
    if gas_used > target:
        return base_fee + max(base_fee * (gas_used - target) // target // 8, 1)
    return base_fee - base_fee * (target - gas_used) // target // 8


def pay(gas_limit, gas_used, base_fee, max_fee, max_tip):
    if max_tip > max_fee:
        raise ValueError("the tip limit is above the fee limit")
    if max_fee < base_fee:
        raise ValueError("not includable now: max fee is below the base fee")
    tip = min(max_tip, max_fee - base_fee)
    return {"price": base_fee + tip, "burned": gas_used * base_fee, "tip": gas_used * tip,
            "unused gas": gas_limit - gas_used}


LIMIT = 60_000_000
fee = 10 * GWEI
for used in (60_000_000, 60_000_000, 30_000_000, 0):
    new = next_base_fee(fee, used, LIMIT)
    print(f"block used {used:>10,}: base fee {fee / GWEI:.4f} -> {new / GWEI:.4f} gwei")
    fee = new

receipt = pay(gas_limit=30_000, gas_used=21_000, base_fee=10 * GWEI, max_fee=25 * GWEI, max_tip=1 * GWEI)
total = receipt["burned"] + receipt["tip"]
print(receipt)
print(f"total: {total} wei = {total // ETHER}.{total % ETHER:018d} ether")
```

## Step-by-step walkthrough

1. `next_base_fee` uses `//` everywhere. The protocol uses whole numbers, so our model must do the same.
2. A full block raises the base fee by 12.5 %. An empty block lowers it by 12.5 %. A block at the target changes
   nothing. Wallets can therefore set `maxFeePerGas` with some space above the current base fee.
3. `pay` checks the two rules first. A transaction whose maximum is below the base fee is not illegal forever; it
   waits until the base fee falls.
4. The sender allowed 25 gwei but pays only 11: base fee 10 plus tip 1. The rest is never charged.
5. 9,000 units of gas were not used, so they are not paid.
6. The last line prints ether without a float: whole part, then the remainder with 18 digits.

## Another worked example

Two transactions carry data. One is a normal function call: a little data and a lot of computing. The other only
stores a long message in the transaction data. The program applies the data rules from "Numbers you will meet"
(EIP-7623) to see which price each one pays. The execution gas numbers are invented for the example.

```python
def gas_charged(data, execution_gas):
    zeros = data.count(0)
    others = len(data) - zeros
    normal = 21_000 + 4 * zeros + 16 * others + execution_gas
    floor = 21_000 + 10 * zeros + 40 * others
    return zeros, others, normal, floor, max(normal, floor)


call = bytes.fromhex("a9059cbb" + "00" * 12 + "11" * 20 + "00" * 31 + "64")
message = b"x" * 1000

for name, data, execution in (("function call", call, 30_000), ("data only", message, 0)):
    zeros, others, normal, floor, charged = gas_charged(data, execution)
    print(f"{name}: {zeros} zero + {others} other bytes")
    print(f"  normal={normal} floor={floor} charged={charged}")
```

What is new here:

* Gas has a part that you can calculate **before** execution: the fixed 21,000 and the price of every data byte.
* The floor is not an extra fee. The transaction pays the larger of the two numbers, not their sum.
* For the call, computing dominates, so the floor changes nothing. For the data-only transaction, the floor is much
  higher than the normal price.
* The output shows `43 zero + 25 other bytes` with `normal=51572 floor=22430 charged=51572`, then
  `0 zero + 1000 other bytes` with `normal=37000 floor=61000 charged=61000`.

## Numbers you will meet

These are Ethereum mainnet rules in December 2026, after the Fusaka upgrade:

* A simple ETH transfer uses **21,000** gas.
* The block gas limit in the ethereum.org documentation is 60 million, with a target of 30 million. Validators can move
  it in small steps.
* One transaction can use at most 16,777,216 gas (EIP-7825).
* Input data normally costs 4 gas for a zero byte and 16 for another byte. Transactions that mostly carry data pay a
  higher minimum of 10 and 40 (EIP-7623).

Gas prices of operations can change in network upgrades. The next one, **Glamsterdam**, was active on the Sepolia and
Hoodi test networks but not on mainnet when this was written. It changes several costs: for example, sending ETH to
an address that does not exist yet becomes much more expensive. So never write a gas number into a contract as if it
were a law of nature, and check the current documentation.

## Nonces in practice

* A transaction with a nonce that is **too low** is rejected: that number was used.
* A transaction with a **gap** before it waits in the queue.
* Two transactions with the **same nonce** compete, and only one can be included. This is how wallets "speed up" or
  "cancel": they sign a new transaction with the same nonce and a higher fee. The Geth client asks for at least 10 %
  more by default before it replaces the old one.

"Cancel" is therefore only a race. If the first one is already in a block, it cannot be cancelled.

## Common mistakes

* **Retrying a payment with a new nonce.** If the first one was only slow, you pay twice. Use the *same* nonce to
  replace it.
* **Showing "success" when the transaction has a hash.** A hash exists before inclusion. Read the receipt and its
  status.
* **Using floats for wei.** In JavaScript use `BigInt`; `Number` is exact only up to 2^53 - 1.
* **Confusing gas limit with gas price.** A higher limit does not make a transaction faster. A higher tip may.
* **Signing from two servers with one account.** Both read the same nonce and one transaction fails. Use one place
  that gives out nonces.

## Try it yourself

Three short drills. Use `next_base_fee` and `pay` from the code example.

1. **A busy block.** The base fee is 10 gwei and a block uses 45,000,000 of a 60,000,000 limit. Print the next base
   fee in wei. *Expected:* `10625000000`.
2. **The fee limit is close.** Call `pay` with `gas_limit=50_000`, `gas_used=40_000`, `base_fee=20 * GWEI`,
   `max_fee=21 * GWEI` and `max_tip=3 * GWEI`. *Expected:* a price of `21000000000`, burned `800000000000000`, tip
   `40000000000000` and `10000` unused gas.
3. **When does it double?** Start at 10 gwei and count how many full blocks pass until the base fee is above 20 gwei.
   *Expected:* `6`.

Write every amount in wei while you calculate, and convert to gwei only when you print it for a person.

## Mini assignment

Write `blocks_until_affordable(base_fee, max_fee)`: assume all next blocks are empty and count how many blocks pass
until the base fee is not above `max_fee`. Try a base fee of 40 gwei and a maximum of 25. Then write three short
messages for a user interface: one for "waiting because of the fee", one for "waiting because of an earlier
transaction" and one for "failed, and the fee was paid".

## Summary

* EOAs are controlled by keys, contracts by code; every transaction starts from an EOA.
* Gas measures work. The fee is gas used times (base fee + tip); the base fee is burned.
* A failed transaction still pays for its gas and still uses its nonce.
* Nonces must be used in order; the same nonce with a higher fee replaces a waiting transaction.
* Calculate in whole wei, and check gas numbers again after each network upgrade.
