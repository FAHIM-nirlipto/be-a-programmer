---
id: chain-solidity-state
title: Mappings, Events and Errors
module: chain-solidity-state
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [chain-solidity-basics]
objectives:
  - Model contract state with mappings and know their limits.
  - Use modifiers and custom errors to state rules clearly.
  - Emit events that frontends and indexers can search.
  - Order a function as checks, effects, interactions and explain why.
challenges: [chain-solidity-state-ch-safe-withdraw, chain-solidity-state-ch-event-filter]
projects: []
quiz:
  - type: choice
    question: How do you get a list of all keys of a Solidity mapping?
    options:
      - "mapping.keys()"
      - "You cannot; the keys are not stored"
      - "Loop from 0 to mapping.length and read each key"
      - "Use delete, which returns the keys"
    answer: 1
    explanation: The keys are not stored. Each value is placed at a hash of its key, so a mapping has no length and no list.
  - type: output
    question: This model reads a missing key like a Solidity mapping does. What does it print?
    code: |
      from collections import defaultdict
      balances = defaultdict(int)
      balances["rina"] += 5
      print(balances["rina"], balances["nobody"])
    answer: "5 0"
    explanation: Reading an unknown key gives the zero value of the type. It does not raise an error, in Solidity or in this model.
  - type: choice
    question: What is the safe order for a function that pays a user?
    options:
      - "Send the money, check the balance, update the balance"
      - "Update the balance, send the money, check the balance"
      - "Send the money, update the balance, check the result"
      - "Check the balance, update the balance, send the money"
    answer: 3
    explanation: Checks, effects, interactions. When the external call starts, the contract's own state must already be correct.
  - type: choice
    question: A contract emits an event with a price. Can another contract read that event later?
    options:
      - "Yes, with event.read()"
      - "Yes, but only in the same block and only if the parameter is indexed"
      - "No. Logs are for programs outside the chain; contracts cannot read them"
    answer: 2
    explanation: Logs are stored in receipts, not in contract state. If a contract needs the value, keep it in storage.
  - type: output
    question: One step fails and the snapshot is restored. What is printed?
    code: |
      state = {"rina": 10, "omar": 0}
      snapshot = dict(state)
      try:
          state["rina"] -= 10
          state["omar"] += 10
          raise RuntimeError("receiver refused")
      except RuntimeError:
          state = snapshot
      print(state)
    answer: "{'rina': 10, 'omar': 0}"
    explanation: A revert undoes every change of the call, not only the last one.
  - type: output
    question: A share is set to zero before it is sent. What does this print?
    code: |
      owed = {"rina": 40}

      def claim(name):
          amount = owed.get(name, 0)
          owed[name] = 0
          return amount

      print(claim("rina"), claim("rina"), claim("omar"))
    answer: "40 0 0"
    explanation: The first claim takes the share and leaves zero. The second claim and the unknown name both find zero.
  - type: choice
    question: A contract pays 500 winners in one loop, and one winner's contract refuses the payment. The loop reverts on failure. What is the result?
    options:
      - "The 499 others are paid and only the one is skipped"
      - "The winners before that one keep their money and the rest get nothing"
      - "Nobody is paid, so it is better to let each winner claim their own share"
      - "The network removes the refusing contract"
    answer: 2
    explanation: A revert undoes the whole call, including the payments made earlier in the same loop. The pull pattern isolates each failure.
exercise:
  prompt: >
    Add the missing `only_owner` rule. A stranger who calls `set_price` must get
    `revert NotOwner(omar)`, and the price must not change.
  language: python
  starter: |
    class NotOwner(Exception):
        pass

    def only_owner(function):
        def wrapper(self, sender, *args):
            # TODO: raise NotOwner(sender) when sender is not self.owner
            return function(self, sender, *args)
        return wrapper

    class Shop:
        def __init__(self, sender):
            self.owner = sender
            self.price = 10

        @only_owner
        def set_price(self, sender, price):
            self.price = price

    shop = Shop("rina")
    for sender, price in [("rina", 12), ("omar", 1)]:
        try:
            shop.set_price(sender, price)
            print(sender, "set the price")
        except NotOwner as error:
            print(f"revert NotOwner({error})")
    print(shop.price)
  expectedOutput: |
    rina set the price
    revert NotOwner(omar)
    12
  hint: "The check goes before the line that calls the function, like the code before _; in a Solidity modifier."
  solution: |
    class NotOwner(Exception):
        pass

    def only_owner(function):
        def wrapper(self, sender, *args):
            if sender != self.owner:
                raise NotOwner(sender)
            return function(self, sender, *args)
        return wrapper

    class Shop:
        def __init__(self, sender):
            self.owner = sender
            self.price = 10

        @only_owner
        def set_price(self, sender, price):
            self.price = price

    shop = Shop("rina")
    for sender, price in [("rina", 12), ("omar", 1)]:
        try:
            shop.set_price(sender, price)
            print(sender, "set the price")
        except NotOwner as error:
            print(f"revert NotOwner({error})")
    print(shop.price)
---

## Why it matters

Almost every contract has the same skeleton: a mapping of who has what, rules about who may change it, events that tell
the world what happened, and sometimes a payment to somebody else. If you can write this skeleton correctly, you can
read most contracts on Ethereum. If you write the payment in the wrong order, you create the most famous bug in
the history of smart contracts.

## The simple explanation

* A **mapping** is a lookup table: `mapping(address => uint256) balances`. Every possible key exists from the
  start and has the value zero. It has no length, and you cannot loop over it.
* A **modifier** wraps a function with a repeated rule. The `_;` marks the place where the function body runs.
* A **custom error** names the reason of a failure and can carry values: `error NotOwner(address caller)`. It is usually
  cheaper than a text message, and programs can decode it.
* An **event** writes a log entry to the transaction receipt. Up to three parameters can be `indexed`, so programs
  can search by them.

The order inside a function that touches the outside world is **checks, effects, interactions**:

```text
 withdraw(amount)

   1. CHECKS         is the caller allowed? enough balance?        fail -> revert
          |
   2. EFFECTS        balances[caller] -= amount                    our books are correct now
          |          emit Withdrawn(...)
          v
   3. INTERACTIONS   caller.call{value: amount}("")  ----->  the caller's code runs HERE
                                                             it may call withdraw() again:
                                                             step 1 sees the new balance -> safe
```

Sending ether to a contract runs that contract's code. During that time your function is not finished. If your books
still show the old balance, a second call will pass the check again. This is **reentrancy**.

## Real-world analogy

A cloakroom gives you a ticket for your coat. A careful worker takes the ticket, crosses out the line in the book, and
only then hands over the coat. A careless one hands over the coat first and says "I will update the book when you have
gone". A fast visitor shows the same ticket again before the book is updated. The careful worker is not faster or
stronger. Only the order of the steps is better.

Events are the notice board outside the cloakroom: everyone can read it, but the worker inside never does.

## The contract

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract SavingsClub {
    address public immutable owner;
    bool public paused;
    mapping(address => uint256) public balances;

    event Deposited(address indexed member, uint256 amount);
    event Withdrawn(address indexed member, uint256 amount);

    error NotOwner(address caller);
    error Paused();
    error NothingSent();
    error InsufficientBalance(uint256 requested, uint256 available);
    error PaymentFailed();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner(msg.sender);
        _;                                      // the function body runs here
    }

    constructor() {
        owner = msg.sender;
    }

    function setPaused(bool value) external onlyOwner {
        paused = value;
    }

    function deposit() external payable {
        if (paused) revert Paused();
        if (msg.value == 0) revert NothingSent();
        balances[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external {
        uint256 available = balances[msg.sender];
        if (amount > available) revert InsufficientBalance(amount, available);   // checks

        balances[msg.sender] = available - amount;                               // effects
        emit Withdrawn(msg.sender, amount);

        (bool ok, ) = msg.sender.call{value: amount}("");                        // interactions
        if (!ok) revert PaymentFailed();
    }
}
```

A design detail: `paused` stops deposits but not withdrawals. An owner who can lock other people's money is a risk that
users should know about.

## Code example

The same contract as a Python model. `call` copies the state first and restores it after an error, like the EVM does.

```python
import copy


class Revert(Exception):
    pass


class SavingsClub:
    def __init__(self):
        self.state = {"balances": {}, "cash": 0}
        self.logs = []

    def call(self, function, *args):
        """Run one call. On a revert, restore the state and the logs."""
        snapshot, log_count = copy.deepcopy(self.state), len(self.logs)
        try:
            return function(*args)
        except Revert:
            self.state, self.logs = snapshot, self.logs[:log_count]
            raise

    def deposit(self, sender, value):
        if value == 0:
            raise Revert("NothingSent()")
        balances = self.state["balances"]
        balances[sender] = balances.get(sender, 0) + value
        self.state["cash"] += value
        self.logs.append(("Deposited", sender, value))

    def withdraw(self, sender, amount, receive):
        available = self.state["balances"].get(sender, 0)
        if amount > available:                                              # checks
            raise Revert(f"InsufficientBalance({amount}, {available})")
        self.state["balances"][sender] = available - amount                 # effects
        self.state["cash"] -= amount
        self.logs.append(("Withdrawn", sender, amount))
        if not receive(amount):                                             # interactions
            raise Revert("PaymentFailed()")


def attempt(club, label, function, *args):
    try:
        club.call(function, *args)
        print(f"{label}: ok")
    except Revert as error:
        print(f"{label}: revert {error}")


club = SavingsClub()
attempt(club, "rina deposits 100", club.deposit, "rina", 100)
attempt(club, "omar deposits 0", club.deposit, "omar", 0)
attempt(club, "rina withdraws 30", club.withdraw, "rina", 30, lambda amount: True)
attempt(club, "rina withdraws 90", club.withdraw, "rina", 90, lambda amount: True)
attempt(club, "wallet refuses 20", club.withdraw, "rina", 20, lambda amount: False)
print(club.state)
print(club.logs)
```

## Step-by-step walkthrough

1. `balances.get(sender, 0)` copies the mapping rule: an unknown address has a balance of zero.
2. The check for 90 fails because only 70 are left. The error carries both numbers, so a frontend can show a helpful
   message.
3. In the last attempt, the balance was already reduced to 50 and a log was written before the payment failed. The
   revert restores **both**. That is why effects before interactions is safe: if the payment fails, everything is undone.
4. The final logs contain only two entries. Failed calls leave no events.
5. In real Solidity you do not write the snapshot code. The EVM does it for each call.

## Another worked example

A prize must be paid to three members, and Omar's account is a contract that refuses ether. This model compares two
designs: one loop that pays everybody, and the **pull** pattern, where each member claims their own share.

```python
class Revert(Exception):
    pass


def send(name, amount):
    return name != "omar"                        # Omar's contract refuses ether


def push_all(owed):
    for name, amount in owed.items():
        if not send(name, amount):
            raise Revert(f"PaymentFailed({name})")


def claim(owed, name):
    amount = owed.get(name, 0)
    if amount == 0:
        raise Revert("NothingOwed()")            # checks
    owed[name] = 0                               # effects
    if not send(name, amount):                   # interactions
        owed[name] = amount                      # a revert would restore this
        raise Revert(f"PaymentFailed({name})")
    return amount


owed = {"rina": 40, "omar": 25, "sadia": 35}
try:
    push_all(owed)
except Revert as error:
    print("push: revert", error)

for name in ["rina", "omar", "sadia", "rina"]:
    try:
        print(name, "claimed", claim(owed, name))
    except Revert as error:
        print(name, "revert", error)
print(owed)
```

What is new here:

* In the loop, one failure reverts the whole call. On the chain even Rina's payment, made just before, is undone, and
  trying again fails in the same way.
* With claims, Omar's problem stays Omar's problem. Rina and Sadia are paid in their own transactions.
* Setting the share to zero before sending also stops a second claim.
* The output is `push: revert PaymentFailed(omar)`, `rina claimed 40`, `omar revert PaymentFailed(omar)`,
  `sadia claimed 35`, `rina revert NothingOwed()` and finally `{'rina': 0, 'omar': 25, 'sadia': 0}`.

## Events that are useful

For each event, the first **topic** is the Keccak-256 hash of its signature, such as
`Deposited(address,uint256)`. The indexed parameters are the next topics. Everything else goes into the data part. So a
website can ask a node for "all `Deposited` logs where `member` is this address". Good habits:

* emit an event for each important state change;
* index the things people search by, such as addresses and ids, not amounts;
* remember that a log can disappear in a reorganisation, so the reader must handle that.

## Common mistakes

* **External call before the state update.** Reorder it, or use a well-reviewed reentrancy guard as a second layer.
  A later security lesson goes deeper.
* **Ignoring the result of `call`.** It returns `false` on failure and does not revert by itself.
* **Paying many people in one loop.** One refusing receiver blocks everybody, and a long list can need more gas than a
  transaction may use. Let each person withdraw their own share (the *pull* pattern).
* **Expecting `delete` to empty a mapping.** `delete balances[key]` resets one entry. A whole mapping cannot be cleared.
* **Big logic hidden in modifiers.** Keep modifiers short. Since Solidity 0.9.0 they can no longer be `virtual` or
  overridden.
* **Using events as storage.** Contracts cannot read them.

## Try it yourself

Three short drills. Use the Python `SavingsClub` model and `attempt` from the code example, with a new club each time.

1. **In and out.** Sadia deposits 50 and then withdraws 50. Print `club.state`.
   *Expected:* `{'balances': {'sadia': 0}, 'cash': 0}`.
2. **One too many.** Rina deposits 100 and tries to withdraw 101. Print the message and `len(club.logs)`.
   *Expected:* `revert InsufficientBalance(101, 100)` and `1`.
3. **Add a pause.** Put `"paused": False` in the state and make `deposit` raise `Paused()` when it is true. Deposit 10,
   set the flag, try to deposit again, then withdraw 10. *Expected:* `ok`, `revert Paused()`, `ok`.

For each drill, name the checks, the effects and the interaction in the function you called.

## Mini assignment

Write a Python model of a "ticket sale" contract. State: `owner`, `price`, `sold` (mapping from address to count) and
a maximum of 3 tickets per address. Include three custom errors, one event and a `withdraw` for the owner. Test one
failing case for each error and check that the state did not change. Then write the same contract in Solidity and
compile it in Remix.

## Summary

* Mappings give zero for unknown keys and have no length, no key list and no complete delete.
* Modifiers hold repeated checks; custom errors say exactly what went wrong.
* Events are searchable logs for programs outside the chain. Contracts cannot read them.
* Use the order checks, effects, interactions, because an external call can run someone else's code.
* A revert undoes all state changes and logs of the call.
