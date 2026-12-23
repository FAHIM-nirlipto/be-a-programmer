---
id: chain-evm
title: The Ethereum Virtual Machine
module: chain-evm
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [chain-transactions-gas]
objectives:
  - Explain how the EVM runs bytecode with a stack of 256-bit words.
  - Choose between storage, transient storage, memory and calldata.
  - Estimate the main storage costs of a function, cold and warm.
  - Explain how small variables share a storage slot.
challenges: [chain-evm-ch-mini-stack, chain-evm-ch-storage-packing]
projects: []
quiz:
  - type: choice
    question: Which data area keeps its values after the transaction ends?
    options: ["Memory", "Storage", "The stack", "Calldata"]
    answer: 1
    explanation: Storage is part of the global state. Memory and the stack disappear after the call, calldata is only the input, and transient storage is cleared at the end of the transaction.
  - type: output
    question: EVM words have 256 bits and raw ADD wraps around. What does this print?
    code: |
      WORD = 2**256
      top = WORD - 1
      print((top + 1) % WORD, (top + 5) % WORD)
    answer: "0 4"
    explanation: The largest word plus 1 is 0. Solidity 0.8 and later adds its own overflow check around this raw operation.
  - type: choice
    question: Why is writing a new storage slot so much more expensive than an addition?
    options:
      - "Storage uses an older and slower programming language than addition"
      - "The price punishes bad developers"
      - "Addition is done by the wallet"
      - "Every full node must keep the value"
    answer: 3
    explanation: An addition is done once and forgotten. A stored value is a long-term cost for all nodes, so the protocol charges for it.
  - type: choice
    question: A contract stores a password in a private state variable. Who can read it?
    options:
      - "Only the contract"
      - "Only the owner of the contract"
      - "Anyone who reads the chain's state or the transaction that set it"
    answer: 2
    explanation: The word private limits other contracts at the language level. The data itself is public.
exercise:
  prompt: >
    Each call to `sload` costs 2,100 gas the first time a slot is read in a transaction and 100 after that. The loop
    reads slot 0 again and again. Change `total` so that the slot is read only once. The result must stay the same.
  language: python
  starter: |
    storage = {0: 7}
    warm = set()
    gas = 0

    def sload(slot):
        global gas
        gas += 100 if slot in warm else 2100
        warm.add(slot)
        return storage.get(slot, 0)

    def total(prices):
        result = 0
        for price in prices:
            result += price * sload(0)   # TODO: read the slot once, before the loop
        return result

    print(total([1, 2, 3, 4, 5]), gas)
  expectedOutput: "105 2100"
  hint: "Copy the value into a local variable before the loop, then use the variable."
  solution: |
    storage = {0: 7}
    warm = set()
    gas = 0

    def sload(slot):
        global gas
        gas += 100 if slot in warm else 2100
        warm.add(slot)
        return storage.get(slot, 0)

    def total(prices):
        result = 0
        rate = sload(0)
        for price in prices:
            result += price * rate
        return result

    print(total([1, 2, 3, 4, 5]), gas)
---

## Why it matters

You will write Solidity, but Ethereum does not run Solidity. It runs **bytecode** on the Ethereum Virtual Machine, the
EVM. When you know what the machine does, many strange things become clear: why one line costs 22,100 gas and another
3, why "private" data is public, why a contract cannot call a web API, and why the order of your variables matters.

## The simple explanation

The EVM is a small computer that exists as a specification. Every node runs the same bytecode with the same input and
must get exactly the same result. So the EVM is **deterministic**: no internet, no files, no real random numbers, no
local clock.

It is a **stack machine**. Operations take their inputs from the top of a stack and put the result back. Every item is
a 256-bit word, and the stack holds at most 1,024 items. Programs use these data areas:

```text
              +--------------------------- one transaction ---------------------------+
              |  one call                                                              |
 calldata --->|  +-----------+     +-----------------+     +----------------------+    |
 (input,      |  |  stack    |<--->|  memory         |     | transient storage    |    |
  read only)  |  |  256-bit  |     |  bytes, grows,  |     | key->value, cleared  |    |
              |  |  words    |     |  gone after call|     | at end of transaction|    |
              |  +-----+-----+     +-----------------+     +----------------------+    |
              +--------|---------------------------------------------------------------+
                       | SLOAD / SSTORE
                       v
              +------------------------------------------------+
              | storage: 32-byte key -> 32-byte value          |  permanent, one per contract
              +------------------------------------------------+
```

Costs on Ethereum mainnet under the Fusaka rules (checked December 2026):

| Operation | Gas |
|---|---|
| `ADD`, `SUB`, `PUSH1`, `MLOAD`, `MSTORE` | 3 (plus memory growth for the last two) |
| `MUL` | 5 |
| `KECCAK256` | 30 + 6 per 32-byte word |
| `TLOAD`, `TSTORE` | 100 |
| `SLOAD`, first read of a slot in a transaction ("cold") | 2,100 |
| `SLOAD`, read again ("warm") | 100 |
| `SSTORE`, zero to non-zero, cold slot | 22,100 |
| `SSTORE`, non-zero to another non-zero, cold slot | 5,000 |

Setting a slot back to zero gives a refund of 4,800 gas, and total refunds are limited to one fifth of the gas used.
The Glamsterdam upgrade, on test networks when this was written, raises the price of creating new state a lot. The
*relation* stays: new storage is by far the most expensive thing you do.

## Real-world analogy

Picture a cook in a rented kitchen. The **stack** is what the cook holds in the hands: very quick, very little space.
**Memory** is the worktop: useful during cooking, cleaned afterwards. **Calldata** is the customer's order on paper:
you can read it but not change it. **Transient storage** is a whiteboard that is wiped when the whole order is
finished. **Storage** is a shelf in a museum. Everything you put there is kept and guarded for ever by thousands of
museums, so you pay a lot for each box and you think carefully about what goes in.

## Code example

A tiny EVM with real opcode names. The gas numbers are the real ones for these few operations, but the model ignores
memory growth, refunds and calls.

```python
WORD = 2**256


class OutOfGas(Exception):
    pass


def run(program, storage, gas_limit):
    stack, warm, gas = [], set(), 0
    working = dict(storage)                       # changes count only if the program finishes

    def charge(amount):
        nonlocal gas
        gas += amount
        if gas > gas_limit:
            raise OutOfGas()

    def touch(slot):
        cost = 0 if slot in warm else 2100
        warm.add(slot)
        return cost

    try:
        for op, *arg in program:
            if op == "PUSH":
                charge(3); stack.append(arg[0] % WORD)
            elif op == "ADD":
                charge(3); stack.append((stack.pop() + stack.pop()) % WORD)
            elif op == "MUL":
                charge(5); stack.append((stack.pop() * stack.pop()) % WORD)
            elif op == "SLOAD":
                slot = stack.pop()
                charge(touch(slot) or 100); stack.append(working.get(slot, 0))
            elif op == "SSTORE":
                slot, value = stack.pop(), stack.pop()
                old = working.get(slot, 0)
                extra = touch(slot)
                charge(extra + (100 if value == old else 20000 if old == 0 else 2900))
                working[slot] = value
    except OutOfGas:
        return storage, gas_limit, "out of gas - state unchanged"
    return working, gas, "ok"


# counter = counter + 1, where counter lives in slot 0
increment = [("PUSH", 1), ("PUSH", 0), ("SLOAD",), ("ADD",), ("PUSH", 0), ("SSTORE",)]

print(run(increment, {}, 50_000))
print(run(increment, {0: 41}, 50_000))
print(run(increment, {0: 41}, 4_000))
```

## Step-by-step walkthrough

1. `counter = counter + 1` becomes six operations. `SLOAD` reads the slot, `ADD` works on the stack, `SSTORE` writes.
2. The first run starts from 0. The read makes the slot warm (2,100). The write changes zero to non-zero (20,000). With
   four cheap operations of 3 gas each, the total is 22,112.
3. The second run changes 41 to 42. Changing an existing value costs 2,900, so the total is 5,012.
4. The third run has too little gas. The function returns the **old** storage, but reports that the full limit was
   used. This is what users see as "failed, but I paid".
5. `% WORD` keeps each result inside 256 bits. The raw machine wraps around silently. Solidity adds checks.

The model is for one write to a slot. Real rules for writing the same slot several times are longer; read EIP-2200,
EIP-2929 and EIP-3529 when you need them.

## Where variables live

Solidity numbers the slots from 0 in the order you declare the variables. Small neighbours share a slot when they fit
in 32 bytes:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract Loose {            // 3 slots
    uint128 public a;       // slot 0 (16 bytes used)
    uint256 public b;       // slot 1 (does not fit next to a)
    uint128 public c;       // slot 2
}

contract Packed {           // 2 slots
    uint128 public a;       // slot 0
    uint128 public c;       // slot 0, next to a
    uint256 public b;       // slot 1
}
```

A **mapping** cannot have one fixed place, because it has a possible value for every key. The value for key `k` of a
mapping at slot `p` is stored at `keccak256(k . p)`: the padded key and the slot number, joined and hashed. The result
looks random, so different entries do not meet. This explains why a mapping has no list of keys: the machine
stores only the values at hashed places.

## Common mistakes

* **Reading the same slot in a loop.** Copy it to a local variable first.
* **Storing what nobody on the chain needs.** If only a website reads it, an event is much cheaper.
* **Thinking `private` hides data.** It does not.
* **Asking the EVM for randomness or outside data.** It has neither. Later you will learn about oracles.
* **Packing everything.** Packing helps when variables are read or written together. A `uint8` alone in a slot saves
  nothing, because the machine still works with 256-bit words.
* **Saving gas before the code is correct.** Clear and tested first; then measure; then optimise.

## Mini assignment

Add a `SUB` operation to `run` (the top item minus the second item) and a check for a stack with too few items. Then
write the program for `slot1 = slot0 * 2 + slot0` in two ways: one with two `SLOAD` operations and one that uses a
new `DUP` operation (3 gas) to copy the top item. Compare the gas and explain the difference.

## Summary

* The EVM is a deterministic stack machine with 256-bit words and a limit of 1,024 stack items.
* Storage is permanent and expensive; memory, transient storage and calldata are temporary and cheap.
* The first access to a slot in a transaction is cold (2,100 gas), later reads are warm (100).
* Declaration order decides slots, and small neighbours can share one.
* Running out of gas undoes the changes, not the payment.
