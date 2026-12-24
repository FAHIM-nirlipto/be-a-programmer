---
id: chain-security
title: "Smart Contract Security: Think Like a Reviewer"
module: chain-security
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [chain-indexing-oracles]
objectives:
  - Explain reentrancy and fix it with checks-effects-interactions and a guard.
  - Recognise missing access control, unsafe tx.origin checks, oracle manipulation and unchecked calls.
  - Review an unfamiliar contract in a fixed order instead of reading at random.
  - Write a finding with severity, impact, proof and fix.
  - Practise only on contracts you own or are clearly invited to test.
challenges: [chain-security-ch-reentrant-vault, chain-security-ch-tx-origin]
projects: [chain-security-review]
quiz:
  - type: choice
    question: In which order should a withdraw function work?
    options:
      - "Send the money, then update the balance, then check the balance"
      - "Update the balance, then send the money, then check that the caller was allowed"
      - "Check the conditions, update the state, then call the outside address"
      - "Any order is safe, because a transaction is atomic"
    answer: 2
    explanation: Checks, effects, interactions. The state is already correct when the outside code runs, so calling back in gains nothing.
  - type: output
    question: This model updates the credit after sending. What does it print?
    code: |
      cash, credit = 30, 10
      paid = 0
      def withdraw(depth):
          global cash, credit, paid
          if credit == 0 or cash < 10:
              return
          cash -= 10
          paid += 10
          if depth < 2:
              withdraw(depth + 1)
          credit = 0
      withdraw(0)
      print(paid, cash)
    answer: "30 0"
    explanation: The credit is still 10 during the nested calls, so three payments of 10 leave before it is set to 0.
  - type: choice
    question: A lending contract uses the current price of one small pool. Which finding is the best description?
    options:
      - "The price can be moved in one transaction, so an attacker may borrow against a false value; use a manipulation-resistant oracle"
      - "The pool is small, so gas will be too high"
      - "The code should use tx.origin, so that only a real person and never an attacking contract can borrow against the price of the pool"
      - "This is safe because Solidity 0.8 checks for overflow"
    answer: 0
    explanation: A good finding names the cause, the impact and the fix. Overflow checks do nothing against a wrong input value.
  - type: choice
    question: You find a serious bug in a live contract that belongs to a stranger. What should you do?
    options:
      - "Use it to move the funds to a safe address yourself, publish what you did, and then ask the project's owners for a reward"
      - "Do not exploit it. Look for the project's security policy or bug bounty, and report it privately through that channel"
      - "Post the exploit publicly so that everybody knows"
    answer: 1
    explanation: Good intentions do not give you permission. Report privately, follow the published rules, and get advice if no safe channel exists.
  - type: output
    question: The fee is computed with integer division. What does it print?
    code: |
      amount, rate = 199, 1
      print(amount // 100 * rate, amount * rate // 100, 33 * 3 // 100)
    answer: "1 1 0"
    explanation: Integer division drops the remainder, so 199 pays a fee of 1 either way, and 33 at 3 percent pays nothing. A reviewer checks who gains from the rounding.
  - type: choice
    question: A contract has nonReentrant on withdraw, but another contract reads its balances while withdraw is sending money, before the books are updated. What is true?
    options:
      - "The guard blocks every reader automatically"
      - "Reading during a call is impossible on the EVM"
      - "The guard does not help the other contract; update the state before the external call"
      - "Solidity 0.8 reverts on any read during a call"
    answer: 2
    explanation: The guard only stops entry into guarded functions of the same contract. A view function can still return half-updated numbers, which another contract may trust.
exercise:
  prompt: >
    `set_price` in this model has no access control, so the stranger's call succeeds. Add a check so only the owner can
    call it. The stranger's call must raise `Revert("not owner")`.
  language: python
  starter: |
    class Revert(Exception):
        pass

    class Shop:
        def __init__(self, owner):
            self.owner, self.price = owner, 100

        def set_price(self, sender, price):
            self.price = price          # TODO: who may do this?

    shop = Shop("rina")
    for sender, price in [("rina", 120), ("stranger", 1)]:
        try:
            shop.set_price(sender, price)
            print(sender, "ok")
        except Revert as error:
            print(sender, "reverted:", error)
    print("price", shop.price)
  expectedOutput: |
    rina ok
    stranger reverted: not owner
    price 120
  hint: "Compare sender with self.owner before you change the price, and raise Revert if they differ."
  solution: |
    class Revert(Exception):
        pass

    class Shop:
        def __init__(self, owner):
            self.owner, self.price = owner, 100

        def set_price(self, sender, price):
            if sender != self.owner:
                raise Revert("not owner")
            self.price = price

    shop = Shop("rina")
    for sender, price in [("rina", 120), ("stranger", 1)]:
        try:
            shop.set_price(sender, price)
            print(sender, "ok")
        except Revert as error:
            print(sender, "reverted:", error)
    print("price", shop.price)
---

## Why it matters

A contract is a public program that holds value, accepts calls from anyone, and often cannot be patched. A mistake that
would be a small bug on a website can empty a contract in one transaction, and nobody can press "undo".

This lesson teaches attacks in order to prevent them. Every example here runs in a small model of your own. Do not try
these techniques on contracts that belong to others unless a published programme clearly allows it. Breaking into a
live contract can be a crime, even when the code "allows" it.

## The simple explanation

Most serious bugs come from a wrong belief about one of four things:

| Belief | What can really happen | Bug family |
|---|---|---|
| "Only we will call this" | anyone can call any public or external function | access control |
| "Nothing happens while I send money" | the receiver's code runs, and may call you back | reentrancy |
| "This price is true" | somebody can move it, or it can be old | oracle manipulation |
| "The call worked" | a low-level call can return `false` quietly | unchecked calls |

The OWASP Smart Contract Top 10 for 2026 puts access control first, then business logic, oracle manipulation, flash
loans, missing input validation, unchecked external calls, arithmetic errors, reentrancy, integer overflow and
underflow, and proxy and upgrade problems. Use the list as a reminder of what to look for, not as a complete checklist.

### Reentrancy

When a contract sends ETH with `call`, the receiver's code runs **before** your function continues. If your books are
not updated yet, the receiver can call `withdraw` again, and your contract still believes that it owes the money.

```text
 Vault.withdraw()                    Attacker contract
   1. credit is 10, ok
   2. send 10  ------------------->  receive() runs
                                       calls withdraw() again
   1. credit is STILL 10, ok <-------
   2. send 10  ------------------->  receive() runs
                                       ...
   3. credit = 0   (too late)
```

The fix is one change in order: set the credit to 0 **before** you send.

## Real-world analogy

A bank clerk hands over the cash first and writes it in the book afterwards. A clever customer takes the cash and asks
again, before the pen touches the page: "How much is in my account?" The book still shows the old number. An honest
clerk writes first and pays second. If the payment fails, the line is crossed out, which is what a revert does.

## Code example

```python
class Revert(Exception):
    pass

class Vault:
    def __init__(self, safe):
        self.safe, self.credit, self.cash = safe, {}, 0

    def deposit(self, who, amount):
        self.credit[who] = self.credit.get(who, 0) + amount
        self.cash += amount

    def withdraw(self, who, receive):
        amount = self.credit.get(who, 0)              # check
        if amount == 0 or self.cash < amount:
            raise Revert("nothing to pay")
        if self.safe:
            self.credit[who] = 0                      # effect first
        self.cash -= amount
        receive(amount)                               # interaction: outside code runs here
        if not self.safe:
            self.credit[who] = 0                      # effect last: the bug

def simulate(safe):
    vault, got = Vault(safe), []
    vault.deposit("honest", 90)
    vault.deposit("mallory", 10)

    def receive(amount):
        got.append(amount)
        try:
            vault.withdraw("mallory", receive)        # calls back in
        except Revert:
            pass

    vault.withdraw("mallory", receive)
    return sum(got), vault.cash

print("unsafe order: mallory got %d, vault has %d left" % simulate(False))
print("safe order:   mallory got %d, vault has %d left" % simulate(True))
```

The same fix in Solidity, with a guard as a second layer:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SafeVault is ReentrancyGuard {
    mapping(address => uint256) public credit;

    error NothingToWithdraw();
    error SendFailed();

    function deposit() external payable {
        credit[msg.sender] += msg.value;
    }

    function withdraw() external nonReentrant {
        uint256 amount = credit[msg.sender];                  // checks
        if (amount == 0) revert NothingToWithdraw();
        credit[msg.sender] = 0;                               // effects
        (bool ok, ) = msg.sender.call{value: amount}("");     // interactions
        if (!ok) revert SendFailed();
    }
}
```

## Step-by-step walkthrough

1. Mallory deposits 10. The honest users have 90.
2. In the unsafe vault, `receive` runs while Mallory's credit is still 10, so every nested call passes the check. She
   gets 100 and the vault is empty.
3. In the safe vault, the credit is already 0 when `receive` runs. The nested call reverts, and Mallory gets only her
   own 10.
4. In Solidity, `ok` is checked. If the send fails, the revert also restores the credit, so the user loses nothing.
5. `nonReentrant` blocks a second entry into guarded functions of the **same** contract. It does not protect another
   contract that reads your half-updated state, so keep the order correct as well.

### How to review a contract

1. **Understand the purpose.** Write down what the contract promises, in plain words.
2. **List the assets and the roles.** What can be lost? Who can pause, mint, upgrade or withdraw?
3. **List every external and public function.** For each one: who may call it, with which values, in which state?
4. **Follow every external call.** What is already updated when it happens? Is the result checked?
5. **Check numbers.** Rounding direction, decimals, zero, the maximum, and division before multiplication.
6. **Write invariants and test them.** Then run a static analyser such as Slither. Tools find patterns; they do not
   understand your business rules.
7. **Write findings.** Ask someone else to read them.

A finding needs these parts: title, severity (from **impact** and **likelihood**), place in the code, explanation, a
small test that proves it, and a recommended fix.

## Another worked example

A prize contract must pay three winners. The first version pays everyone in one loop. One winner is a contract that
always refuses money. This model compares paying by push with letting each winner pull.

```python
class Revert(Exception):
    pass


def receive(name, amount, paid):
    if name == "grumpy":
        raise Revert(f"{name} refuses the money")
    paid[name] = paid.get(name, 0) + amount


def push_all(prizes):
    paid = {}
    try:
        for name, amount in prizes.items():
            receive(name, amount, paid)
    except Revert as error:
        return {}, str(error)        # a revert undoes every earlier payment too
    return paid, "ok"


def claim(prizes, name, paid):
    amount = prizes.get(name, 0)
    if amount == 0:
        return "nothing to claim"
    prizes[name] = 0                 # effect first
    try:
        receive(name, amount, paid)
    except Revert as error:
        prizes[name] = amount        # the revert restores this winner only
        return str(error)
    return "ok"


prizes = {"ana": 50, "grumpy": 30, "bob": 20}
print("push:", push_all(prizes))
paid = {}
for name in ["ana", "grumpy", "bob", "ana"]:
    print(name, "->", claim(prizes, name, paid))
print(paid, prizes)
```

What is new here:

* The attack here steals nothing. It blocks. This is called **denial of service**.
* In the push loop, one bad receiver makes the whole payment fail, even for people who did nothing wrong.
* With pull payments, each winner has a separate transaction, so a failure stays with the person who caused it.
* The second claim by `ana` gets `nothing to claim`, because her amount was set to 0 before the money moved.
* The output is `push: ({}, 'grumpy refuses the money')`, then `ana -> ok`, `grumpy -> grumpy refuses the money`,
  `bob -> ok` and `ana -> nothing to claim`, and last `{'ana': 50, 'bob': 20} {'ana': 0, 'grumpy': 30, 'bob': 0}`.

## Common mistakes

* **Authorising with `tx.origin`.** It is the account that started the transaction, not the direct caller. Use
  `msg.sender`.
* **Protecting only `withdraw`.** A second function that uses the same balance can be the way back in.
* **Sending money to many people in a loop.** One receiver who always reverts blocks everybody. Let each person
  withdraw.
* **Depending on `address(this).balance`.** Others can force ETH into a contract. Keep your own record.
* **Using block data as a random number.** Block producers can influence it, and everyone can predict or read it.
* **Believing that one audit makes code safe.** An audit is a review of one version, for a limited time.

## Try it yourself

Use your own copy of the models above. Predict each result before you run it.

1. In `simulate`, let the honest user deposit `40` instead of `90`. *Expected:* the unsafe vault pays Mallory `50` and
   keeps `0`, while the safe vault pays `10` and keeps `40`.
2. A fee is `amount * 3 // 100`. Print the fee for `33` and for `34`. *Expected:* `0` and `1`. Then write one sentence
   about how a user could abuse this.
3. Add `pause(caller)` to a small class with an `owner`, and make `withdraw` raise `Revert("paused")` afterwards. A
   stranger must not be able to pause. *Expected:* the stranger gets `not owner`, and after the owner pauses, a
   withdrawal gets `paused`.

Write down what you expected the code to forbid. A review finds the gap between that sentence and what the code allows.

## Mini assignment

Add `transfer(who, to, amount)` to the Python vault, which moves credit between users. Make the vault unsafe again and
let Mallory call `transfer` to a friend from inside `receive`, in place of `withdraw`. How much can the two of them take
now? Show that setting the credit first stops this too. Then write it as a finding, with all the parts listed above.

## Summary

* Assume that every public function is called by a stranger with the worst possible values.
* Use checks, effects, interactions. Add a reentrancy guard as a second layer.
* Prices, tokens and call results are untrusted input.
* Review in a fixed order: purpose, assets, roles, functions, calls, numbers, invariants.
* Practise on your own code, report privately, and never test on other people's contracts without permission.
