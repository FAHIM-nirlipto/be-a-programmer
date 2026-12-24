---
id: chain-solidity-basics
title: Solidity Basics
module: chain-solidity-basics
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [chain-evm]
objectives:
  - Read and write a small Solidity contract with state, a constructor and functions.
  - Choose the right visibility and mutability for a function.
  - Explain what msg.sender, msg.value and tx.origin contain.
  - Avoid mistakes with integer division, overflow and default values.
challenges: [chain-solidity-basics-ch-lost-fee, chain-solidity-basics-ch-who-is-sender]
projects: []
quiz:
  - type: choice
    question: Rina calls contract A, and A calls contract B. What is msg.sender inside B?
    options:
      - "Rina's address"
      - "The address of B"
      - "The address of A"
      - "The zero address"
    answer: 2
    explanation: msg.sender is the direct caller. Rina is tx.origin in this case, which must not be used for permission checks.
  - type: output
    question: Solidity integer division on positive numbers works like // in Python. What does this print?
    code: |
      amount = 999
      print(amount // 1000 * 25, amount * 25 // 1000)
    answer: "0 24"
    explanation: Dividing first throws the value away. Multiply first, divide last.
  - type: choice
    question: Which keyword says that a function reads state but does not change it?
    options: ["view", "pure", "payable", "external"]
    answer: 0
    explanation: view may read state. pure may not even read it. payable allows receiving ether, and external is about who can call.
  - type: choice
    question: In Solidity 0.8 or later, a uint8 variable holds 255 and normal code adds 1. What happens?
    options:
      - "It becomes 0 silently"
      - "It becomes 256"
      - "The compiler changes the type to uint16"
      - "The call reverts with a Panic error"
    answer: 3
    explanation: Arithmetic is checked by default since version 0.8.0. Inside an unchecked block it would wrap around to 0.
  - type: output
    question: A payment of 100 is split into three equal parts of 3333 basis points. What does this print?
    code: |
      value = 100
      parts = [value * 3333 // 10_000 for _ in range(3)]
      print(parts, value - sum(parts))
    answer: "[33, 33, 33] 1"
    explanation: Each part is 33.33 rounded down to 33. One unit is left over, and the contract must decide what happens to it.
  - type: choice
    question: A function is not marked payable. A caller sends 1 ether together with the call. What happens?
    options:
      - "The function runs and the ether is kept in the contract"
      - "The function runs and the ether is returned later"
      - "The call reverts, so the ether is not transferred"
      - "The ether goes to the owner"
    answer: 2
    explanation: The compiler adds a check that the sent value is zero for functions that are not payable. The revert also undoes the transfer.
exercise:
  prompt: >
    Model checked uint8 addition. Complete `checked_add` so that it raises `Panic("0x11")` when the result does not
    fit in 8 bits (0 to 255). 0x11 is the real Solidity panic code for arithmetic overflow.
  language: python
  starter: |
    class Panic(Exception):
        pass

    def checked_add(a, b):
        return (a + b) % 256       # TODO: this wraps silently, like an unchecked block

    for a, b in [(200, 55), (200, 56)]:
        try:
            print(checked_add(a, b))
        except Panic as error:
            print("revert: Panic", error)
  expectedOutput: |
    255
    revert: Panic 0x11
  hint: "Calculate the sum first, compare it with 255, and raise the exception before returning."
  solution: |
    class Panic(Exception):
        pass

    def checked_add(a, b):
        result = a + b
        if result > 255:
            raise Panic("0x11")
        return result

    for a, b in [(200, 55), (200, 56)]:
        try:
            print(checked_add(a, b))
        except Panic as error:
            print("revert: Panic", error)
---

## Why it matters

Solidity is the most used language for contracts on Ethereum and compatible chains. It looks like JavaScript or Java,
and this is a trap. Behind the familiar brackets are different rules: every function may be called by a stranger,
there are no decimal numbers, and a deployed mistake may stay for ever. This lesson gives you the words to read a
contract and the habits to write a careful one.

**Versions.** Solidity 0.9.0 was released on 8 December 2026, and 0.8.39 in November 2026. Our contracts use
`pragma solidity ^0.8.39;`, because most libraries and tutorials you will meet are written for 0.8. Nothing in this
lesson uses the features that 0.9.0 removed. Solidity does not run in this app's sandbox, so we show real Solidity and
run a Python model of the same behaviour. To run the contract itself, use the Remix website with its built-in local VM.

## The simple explanation

A **contract** is similar to an object that lives at an address. It has state variables (in storage), functions, and a
**constructor** that runs one time, at deployment.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract TipJar {
    address public immutable owner;     // set one time in the constructor
    uint256 public tipCount;            // starts at 0 automatically
    uint256 public constant FEE_BPS = 250;   // 250 basis points = 2.5 %

    constructor() {
        owner = msg.sender;             // the account that deploys the contract
    }

    function tip() external payable {
        require(msg.value > 0, "Send some ether");
        tipCount += 1;
    }

    function feeFor(uint256 amount) public pure returns (uint256) {
        return amount * FEE_BPS / 10_000;    // multiply first, divide last
    }

    function balance() external view returns (uint256) {
        return address(this).balance;   // in wei
    }

    function withdraw() external {
        require(msg.sender == owner, "Not the owner");
        (bool ok, ) = payable(owner).call{value: address(this).balance}("");
        require(ok, "Transfer failed");
    }
}
```

```text
 who can call?            private      internal      public      external
 -------------------------------------------------------------------------
 this contract              yes          yes          yes        only this.f()
 child contracts            no           yes          yes        only this.f()
 everyone else              no           no           yes        yes

 what may it do?          pure: no state read     view: read only
                          payable: may receive ether     (nothing): may change state
```

Common types: `uint256` (whole number, not negative), `int256`, `bool`, `address`, `bytes32`, `string`, arrays,
`struct` and `enum`. `uint` is a short name for `uint256`. There is no usable decimal type; amounts are whole numbers
of the smallest unit. There is also no `null`: every variable starts with a zero value (`0`, `false`, the zero
address, an empty string).

## Real-world analogy

A contract is a vending machine in a public street. Everybody can press the buttons (public and external functions).
Some doors open only with the owner's key (a check on `msg.sender`). The machinery inside cannot be touched from
outside (internal and private functions), but the front is glass: anyone can look inside. Nobody stands next to it
to say "that is not what the button is for". If a button combination opens the cash box, someone will find it.

## Code example

A Python model of `TipJar`. It shows the parts that surprise new developers: `msg.sender`, `msg.value`, and reverts.

```python
class Revert(Exception):
    pass


class TipJar:
    FEE_BPS = 250

    def __init__(self, sender):                  # constructor
        self.owner = sender
        self.tip_count = 0
        self.balance = 0

    def tip(self, sender, value):                # external payable
        if value <= 0:
            raise Revert("Send some ether")
        self.balance += value
        self.tip_count += 1

    def fee_for(self, amount):                   # public pure
        return amount * self.FEE_BPS // 10_000

    def withdraw(self, sender):                  # external
        if sender != self.owner:
            raise Revert("Not the owner")
        paid, self.balance = self.balance, 0
        return paid


def send(label, action):
    try:
        print(label, "->", action())
    except Revert as error:
        print(label, "-> reverted:", error)


jar = TipJar(sender="rina")
send("omar tips 500 ", lambda: jar.tip("omar", 500))
send("omar tips 0   ", lambda: jar.tip("omar", 0))
send("fee for 999   ", lambda: jar.fee_for(999))
send("omar withdraws", lambda: jar.withdraw("omar"))
send("rina withdraws", lambda: jar.withdraw("rina"))
print("tips:", jar.tip_count, "balance:", jar.balance)
```

## Step-by-step walkthrough

1. In Solidity, you do not pass `msg.sender` as an argument. The EVM provides it, and the caller cannot fake it. In
   the model we pass it by hand to make it visible.
2. `owner` is `immutable`: it is written in the constructor and is part of the deployed code, so it is cheap to read.
   `constant` values are fixed when compiling.
3. `tip` is `payable`. Without that word, a call that sends ether to the function reverts.
4. `require(condition, message)` reverts when the condition is false. A **revert** undoes all state changes of the
   call and returns the unused gas.
5. `feeFor(999)` gives 24, not 24.975. Integer division drops the rest. Decide who gets the rounding difference, and
   write it in a comment.
6. `withdraw` uses `call{value: ...}("")` and checks `ok`. The older `transfer` and `send` are deprecated since
   compiler version 0.8.31.

`withdraw` in this contract pays only the owner. When you pay *other* people, the order of steps becomes critical.
That is a main topic of the next lesson.

## Another worked example

Three people share every payment to a small shop contract. The shares are written in basis points. With whole numbers,
the parts often do not add up to the payment, so the contract must say who gets the rest. This Python model also
checks its input in the constructor.

```python
class Revert(Exception):
    pass


class Splitter:
    def __init__(self, sender, shares):                # constructor
        if sum(shares.values()) != 10_000:
            raise Revert("Shares must add up to 10000")
        if sender not in shares:
            raise Revert("The owner needs a share")
        self.owner = sender
        self.shares = dict(shares)
        self.owed = {name: 0 for name in shares}

    def pay(self, value):                              # external payable
        if value <= 0:
            raise Revert("Send some ether")
        parts = {name: value * bps // 10_000 for name, bps in self.shares.items()}
        parts[self.owner] += value - sum(parts.values())    # the rest goes to the owner
        for name, part in parts.items():
            self.owed[name] += part
        return parts


splitter = Splitter("rina", {"rina": 5000, "omar": 3333, "sadia": 1667})
print(splitter.pay(1000))
print(splitter.pay(7))
print("owed:", splitter.owed, "total:", sum(splitter.owed.values()))

try:
    Splitter("rina", {"rina": 5000, "omar": 4000})
except Revert as error:
    print("deploy reverted:", error)
```

What is new here:

* A **constructor** can reject bad settings. If it reverts, the contract is never created.
* Each part is rounded down, so the sum can be smaller than the payment. The extra units go to the owner, and no wei
  is left without an owner.
* The contract only records what each person is owed. Nothing is sent yet.
* The output is `{'rina': 501, 'omar': 333, 'sadia': 166}`, then `{'rina': 4, 'omar': 2, 'sadia': 1}`, then
  `owed: {'rina': 505, 'omar': 335, 'sadia': 167} total: 1007` and
  `deploy reverted: Shares must add up to 10000`.

## msg.sender and tx.origin

If Rina calls contract A, and A calls contract B, then inside B `msg.sender` is **A** and `tx.origin` is **Rina**.
Never write `require(tx.origin == owner)`. A bad contract can wait until the owner calls it, then call your contract;
`tx.origin` is still the owner, so the check passes. Use `msg.sender`.

## Data location

For strings, arrays and structs you must say where a value lives: `calldata` (read-only input, usually the best choice
for parameters of external functions), `memory` (a temporary copy) or `storage` (a reference to permanent state). If you
write `Item memory x = items[0];` and change `x`, you change only a copy.

## Common mistakes

* **No access check on a sensitive function.** Ask for every external function: "What if a stranger calls this now?"
* **Dividing before multiplying.** The result is often zero for small amounts.
* **Believing `unchecked` is a speed button.** It removes overflow checks. Use it only when you can prove that no
  overflow is possible.
* **Treating zero as "not found".** An unknown value also reads as zero. Store a separate flag when the difference
  matters.
* **Leaving visibility too open.** Start with `private` or `external`, and open more only when needed.

## Try it yourself

Three short drills. Use the Python `TipJar` model from the code example, and create a new `jar` for each drill.

1. **Small amounts.** Print `fee_for(10_000)` and `fee_for(39)`. *Expected:* `250`, then `0`.
2. **Withdraw twice.** Let Omar tip 300 and then 200. Let Rina withdraw two times and print both results.
   *Expected:* `500`, then `0`.
3. **A minimum tip.** Change `tip` so that it reverts with `Tip too small` when the value is under 100. Tip 99, then
   100. *Expected:* the first call is reverted with that message, and `tip_count` is `1` at the end.

After each drill, say which `require` line you would write in Solidity for the same rule.

## Mini assignment

In Remix, deploy `TipJar` on the local VM. Call `tip` with a value from a second test account, then try `withdraw` from
it and read the error. After that, write a contract `Counter` on your own: `increment()` for everybody, `reset()` only
for the owner, and a maximum of 100. Write the same contract as a Python class and test the limit in it.

## Summary

* A contract has permanent state, a constructor that runs once, and functions that anyone may try to call.
* Visibility says who can call; `view`, `pure` and `payable` say what a function may do.
* `msg.sender` is the direct caller and the right base for permission checks.
* Numbers are integers: multiply first, divide last. Overflow reverts since version 0.8.0.
* `require` stops a call and undoes its changes.
