---
id: chain-testing
title: "Testing Smart Contracts: Unit, Fuzz, Invariant and Fork Tests"
module: chain-testing
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [chain-tokens]
objectives:
  - Write unit tests that check success, failure, events and state changes.
  - Turn an example into a property and let a fuzzer search for a counterexample.
  - State invariants for a contract and test them with random sequences of calls.
  - Decide when a fork test is useful and keep it reproducible.
  - Compare Foundry and Hardhat 3 and run the basic commands of each.
challenges: [chain-testing-ch-invariant-handler, chain-testing-ch-test-proves-nothing]
projects: [chain-crowdfund-dapp]
quiz:
  - type: choice
    question: "Which sentence is an invariant of a vault contract?"
    options:
      - "Depositing 5 gives a balance of 5"
      - "After any sequence of calls, the vault holds at least the sum of all user balances"
      - "The owner is Alice"
      - "withdraw uses less than 50,000 gas in the first test, and less than that in every later test"
    answer: 1
    explanation: An invariant must hold after every possible sequence of calls. The first option is a single example.
  - type: output
    question: This toy fuzzer checks that splitting an amount loses nothing. What does it print?
    code: |
      def split(amount):
          half = amount // 2
          return half, half

      for amount in [0, 2, 4, 7, 9]:
          if sum(split(amount)) != amount:
              print("counterexample:", amount)
              break
    answer: "counterexample: 7"
    explanation: Even amounts pass. The first odd amount, 7, splits into 3 and 3, and one unit is lost. Hand-picked examples are often round numbers and miss this.
  - type: choice
    question: Why do people pin a block number in a fork test?
    options:
      - "Because forks work only on old blocks"
      - "So that the test pays less gas on mainnet"
      - "To let the test send real transactions"
      - "So the test sees the same chain state every time it runs"
    answer: 3
    explanation: Without a pinned block, live state changes between runs and a test can fail without any change to your code. A fork is local and never changes the real chain.
  - type: choice
    question: Line coverage of your contract is 100%. What does that prove?
    options:
      - "Every line ran at least once during the tests, and nothing about whether the results were checked"
      - "The contract has no bugs"
      - "The contract is ready for real funds, because no line is left that could behave in an unexpected way"
    answer: 0
    explanation: Coverage shows what was not tested. A line that ran without a useful assertion is still unproven.
  - type: output
    question: This campaign stores only the successful calls. What does it print?
    code: |
      balance, done = 0, []
      for call, amount in [("withdraw", 5), ("withdraw", 2), ("deposit", 3), ("withdraw", 4)]:
          if call == "deposit":
              balance += amount
          elif amount <= balance:
              balance -= amount
          else:
              continue
          done.append(call)
      print(len(done), balance)
    answer: "1 3"
    explanation: Three withdrawals ask for more than the balance and are skipped, so only the deposit succeeds. If most calls in a real campaign revert like this, it tests almost nothing.
  - type: choice
    question: A test computes the expected fee with the same formula that the contract uses. Why is that weak?
    options:
      - "The test runs twice as slowly"
      - "If the formula is wrong, the test repeats the mistake and still passes"
      - "Foundry does not allow arithmetic inside a test"
    answer: 1
    explanation: A test is useful when it knows the right answer independently. Check a property, such as fee plus payout equals the amount, or use values worked out by hand.
exercise:
  prompt: >
    The fuzzer below calls `check` with random amounts but the property only says that the fee is not negative. Replace
    it with a stronger property - fee plus payout must equal the amount - so that the bug is found. Do not change
    `pay`.
  language: python
  starter: |
    import random

    def pay(amount):
        fee = amount * 3 // 100
        payout = amount * 97 // 100
        return fee, payout

    def check(amount):
        fee, payout = pay(amount)
        return fee >= 0            # TODO: a property that can really fail

    random.seed(1)
    bad = [a for a in range(0, 200) if not check(a)]
    print("smallest counterexample:", bad[0] if bad else None)
  expectedOutput: "smallest counterexample: 1"
  hint: "Return the comparison `fee + payout == amount`."
  solution: |
    def pay(amount):
        fee = amount * 3 // 100
        payout = amount * 97 // 100
        return fee, payout

    def check(amount):
        fee, payout = pay(amount)
        return fee + payout == amount

    bad = [a for a in range(0, 200) if not check(a)]
    print("smallest counterexample:", bad[0] if bad else None)
---

## Why it matters

On a normal website you can fix a bug on Monday that you released on Friday. A deployed contract may be impossible to
change, and it may hold other people's money from its first hour. Attackers can read the bytecode, copy your contract
to their own machine and try millions of inputs. Your tests should do that before they do.

Testing will not prove that a contract is perfect. It gives you evidence, and it tells you where evidence is missing.

## The simple explanation

There are four useful kinds of test. Each one asks a wider question than the one before.

```text
 kind         question                                          who picks the inputs
 ----------   -----------------------------------------------   -------------------------
 unit         Does this call do what I expect?                  you, one example
 fuzz         Does this rule hold for any input?                the tool, many inputs
 invariant    Does this rule hold after any order of calls?     the tool, many sequences
 fork         Does it work with the real deployed contracts?    you, on a copy of the chain
```

* A **unit test** sets up a state, makes one call and checks the result.
* A **fuzz test** takes parameters. The tool fills them with random and extreme values and reports a failing input,
  called a **counterexample**.
* An **invariant test** calls many functions in random order and checks a rule after the calls. It finds bugs that
  need three or four steps.
* A **fork test** copies the state of a real network to your machine. Your test can use real contracts, but every
  change stays local.

Always test the unhappy path too. For each function ask: who must not be able to call this, and with which values must
it fail?

## Real-world analogy

Imagine testing a new bridge. A unit test drives one car across. A fuzz test sends vehicles of every weight, including
strange ones. An invariant test sends mixed traffic all week and keeps asking, "is the bridge still level?" A fork test
builds a copy of the real river, with today's water level, and tries the bridge there.

## Code example

This is a Foundry test file. In Foundry, tests are written in Solidity and functions that start with `test` are run.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {Vault} from "../src/Vault.sol";

contract VaultTest is Test {
    Vault vault;
    address alice = makeAddr("alice");

    function setUp() public {          // runs before every test
        vault = new Vault();
        vm.deal(alice, 100 ether);     // local test money
    }

    function test_DepositUpdatesBalance() public {
        vm.prank(alice);               // the next call comes from alice
        vault.deposit{value: 3 ether}();
        assertEq(vault.balanceOf(alice), 3 ether);
    }

    function test_RevertWhen_WithdrawTooMuch() public {
        vm.prank(alice);
        vm.expectRevert();             // better: pass the exact custom error
        vault.withdraw(1 ether);
    }

    function testFuzz_DepositThenWithdraw(uint256 amount) public {
        amount = bound(amount, 1, 100 ether);
        vm.startPrank(alice);
        vault.deposit{value: amount}();
        vault.withdraw(amount);
        vm.stopPrank();
        assertEq(alice.balance, 100 ether);
        assertEq(vault.balanceOf(alice), 0);
    }
}
```

The next program shows the idea of invariant testing in plain Python. The vault has a planted bug, and random sequences
find it.

```python
import random

class Vault:
    def __init__(self, buggy):
        self.buggy, self.credit, self.cash = buggy, {}, 0

    def deposit(self, who, amount):
        self.credit[who] = self.credit.get(who, 0) + amount
        self.cash += amount

    def withdraw(self, who, amount):
        if self.credit.get(who, 0) < amount:
            return
        self.credit[who] -= amount
        self.cash -= amount

    def move(self, sender, to, amount):
        a, b = self.credit.get(sender, 0), self.credit.get(to, 0)
        if a < amount:
            return
        if self.buggy:                       # reads both, then writes both
            self.credit[sender] = a - amount
            self.credit[to] = b + amount     # wrong when sender == to
        else:
            self.credit[sender] = a - amount
            self.credit[to] = self.credit.get(to, 0) + amount

def solvent(vault):
    return vault.cash >= sum(vault.credit.values())

def campaign(buggy, runs=200, depth=20):
    rng = random.Random(7)                   # fixed seed: the same result every time
    people = ["ana", "bob"]
    for run in range(runs):
        vault, history = Vault(buggy), []
        for _ in range(depth):
            call = rng.choice(["deposit", "withdraw", "move"])
            args = [rng.choice(people)] + ([rng.choice(people)] if call == "move" else []) + [rng.randint(1, 9)]
            getattr(vault, call)(*args)
            history.append((call, *args))
            if not solvent(vault):
                return f"broken after {len(history)} calls, last call {history[-1]}"
    return f"held for {runs} runs"

print("buggy:", campaign(True))
print("fixed:", campaign(False))
```

## Step-by-step walkthrough

1. `setUp` gives every test a fresh contract, so tests cannot affect each other.
2. `vm.prank` and `vm.deal` are **cheatcodes**. They work only in the test environment: one changes the caller, the
   other sets a balance.
3. `bound` moves a random number into a useful range. This is better than throwing away most inputs.
4. In the Python model, `campaign` starts many vaults and makes 20 random calls on each one.
5. After every call it checks `solvent`. The buggy vault breaks when a person moves credit to themselves: both values
   were read before either was written, so credit appears from nowhere.
6. No single-call unit test with two different people would find this. The failing history tells you exactly how to
   repeat the problem. Copy it into a unit test before you fix the bug.

### Invariants in Foundry

Invariant functions start with `invariant_`. You normally give Foundry a **handler**: a small contract that calls your
contract with sensible, bounded inputs and records totals in "ghost" variables. In `setUp`, `targetContract` points
Foundry at the handler. According to the Foundry reference, checked in December 2026, the defaults are 256 runs with a
depth of 500 calls, and a revert inside a handler does not fail the test. Watch for that last point: if almost every
call reverts, your campaign tests nothing.

### The two main tools

| | Foundry | Hardhat 3 |
|---|---|---|
| Tests written in | Solidity | Solidity, or TypeScript/JavaScript |
| New project | `forge init my_project` | `npx hardhat --init` |
| Run tests | `forge test` (add `-vvv` for traces) | `npx hardhat test` |
| Fuzz and invariant tests | built in | built in for Solidity tests |
| Local chain | `anvil` | built-in simulated network |
| Gas | `forge test --gas-report`, `forge snapshot` | gas statistics included |

Hardhat 3 needs Node.js 22.13 or later. Use Solidity tests for contract rules, and TypeScript tests for the longer path
that your frontend will use. Many teams use both tools.

For a fork test, pin the block:
`forge test --fork-url $RPC_URL --fork-block-number 18000000`.

## Another worked example

A shop owner asks you to test that only the owner can change a price. A weak test only checks that "some error
happened", and it can pass for the wrong reason. This model runs both kinds of check against the same calls.

```python
class NotOwner(Exception):
    pass


class BadPrice(Exception):
    pass


class Shop:
    def __init__(self, owner):
        self.owner, self.price = owner, 10

    def set_price(self, caller, price):
        if price <= 0:
            raise BadPrice()
        if caller != self.owner:
            raise NotOwner()
        self.price = price


def outcome(caller, price):
    shop = Shop("alice")
    try:
        shop.set_price(caller, price)
    except (NotOwner, BadPrice) as error:
        return type(error).__name__
    return "ok"


cases = [("alice", 25, "ok"), ("mallory", 25, "NotOwner"), ("mallory", 0, "NotOwner")]
for caller, price, expected in cases:
    got = outcome(caller, price)
    weak = (got == "ok") == (expected == "ok")   # only asks "did it fail?"
    print(caller, price, got, "weak", weak, "exact", got == expected)
```

What is new here:

* The cases are a table. Adding one more caller or value is one line, not one more function.
* Every case builds its own `Shop`, which does the job of `setUp`.
* The third case fails for a different reason than the test intended: the price check runs before the owner check. The
  weak test passes and hides this; the exact test reports it.
* The test found a question to settle. Here you would move the owner check first, so that strangers learn nothing else.
* The output is `alice 25 ok weak True exact True`, then `mallory 25 NotOwner weak True exact True`, then
  `mallory 0 BadPrice weak True exact False`.

## Common mistakes

* **Testing only success.** Missing access control passes every happy-path test.
* **A bare `expectRevert`.** The call may revert for a different reason. Name the exact error you expect.
* **Ignoring the result of a low-level call.** `call` returns `false` and does not stop the test, so assert the result.
* **Copying the contract's formula into the test.** Both will have the same mistake. Check a property instead.
* **An unpinned fork.** It breaks at random and teaches the team to ignore red tests.
* **Treating 100% coverage as the goal.** Delete one `require` and run the tests. If nothing fails, a test is missing.

## Try it yourself

Use the Python models above. Predict each result before you run it.

1. In the `Shop` model, move the owner check above the price check and run the table again. *Expected:* all three
   lines end with `exact True`.
2. Call `campaign(True, runs=50, depth=1)` and `campaign(False, runs=50, depth=1)` for the vault. *Expected:* both
   return `held for 50 runs`, because one call on an empty vault cannot create credit.
3. Write a property check for `half = lambda n: (n // 2, n - n // 2)`: the two parts add up to `n` and differ by at
   most 1. Try every `n` from 0 to 999 and print the number of failures. *Expected:* `0`.

A test that has never failed has not proved much yet. Break the code on purpose once and watch the test turn red.

## Mini assignment

Add a `fee` to the Python vault: `move` takes 1 unit from the sender and stores it in `vault.fees`. Decide the new
invariant before you write code (what must `cash` equal now?). Then plant a bug, such as forgetting to subtract the fee
from the sender, and check that your campaign finds it. Write down the shortest failing sequence that you can make by
hand.

## Summary

* Unit tests check examples, fuzz tests check rules, invariant tests check rules across sequences, and fork tests check
  integration with real contracts.
* Test who must be refused, and which values must fail, with the exact error.
* Handlers and `bound` keep random calls useful. Count reverts to be sure.
* Turn each counterexample into a permanent unit test.
* Coverage shows gaps. It does not show safety.
