---
id: chain-upgrades
title: "Deployment and Upgrades: Proxies, Storage and Control"
module: chain-upgrades
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [chain-security]
objectives:
  - Prepare a repeatable deployment with a script, a safe key and source verification.
  - Explain how a proxy uses delegatecall to keep state while the logic changes.
  - Predict how a changed storage layout corrupts data.
  - Replace a constructor with a protected initializer.
  - Describe who controls an upgrade, and how a multisig and a timelock reduce that risk.
challenges: [chain-upgrades-ch-storage-layout, chain-upgrades-ch-missing-owner]
projects: [chain-crowdfund-dapp, chain-security-review]
quiz:
  - type: choice
    question: With a proxy, where are the user balances stored?
    options:
      - "In the proxy's storage, although the code comes from the implementation"
      - "In the implementation's storage, because the code that changes them is there"
      - "Half in each contract"
      - "In the transaction that deployed the proxy"
    answer: 0
    explanation: delegatecall runs the implementation's code with the caller's storage. The state stays when the code changes.
  - type: output
    question: Version 2 adds a variable at the front. What does this model print?
    code: |
      storage = {0: "alice", 1: 250}
      v2_layout = ["paused", "owner", "fee"]
      print({name: storage.get(slot) for slot, name in enumerate(v2_layout)})
    answer: "{'paused': 'alice', 'owner': 250, 'fee': None}"
    explanation: The names moved, but the stored values did not. Every variable now reads its neighbour's old value.
  - type: choice
    question: Why does a timelock help users of an upgradeable contract?
    options:
      - "It makes every transaction cheaper"
      - "It prevents bugs in the new version, because the compiler checks the storage layout during the delay"
      - "It hides the new code until the upgrade is done"
      - "It puts a public delay between proposing and running an upgrade, so people can inspect it or leave"
    answer: 3
    explanation: The delay gives time to react. It does not judge whether the new code is good.
  - type: choice
    question: Your UUPS implementation inherits UUPSUpgradeable. Which function must you protect?
    options:
      - "receive"
      - "_authorizeUpgrade, for example with onlyOwner"
      - "proxiableUUID, by deleting it"
    answer: 1
    explanation: _authorizeUpgrade decides who may change the implementation. Without a check, anyone could replace the logic.
  - type: output
    question: What does this print?
    code: |
      old = ["owner", "fee"]
      for new in (["owner", "fee", "limit"], ["fee", "owner"], ["owner"]):
          print(new[:len(old)] == old)
    answer: |
      True
      False
      False
    explanation: Only adding at the end keeps every old name in its old position. Reordering and removing both break the layout.
  - type: choice
    question: A deployment script creates a proxy in one transaction and calls initialize in a second one. What is the risk?
    options:
      - "Someone else can call initialize between the two transactions and become the owner"
      - "The second transaction is free, so it can be lost"
      - "A proxy cannot be called until a day after it is created"
    answer: 0
    explanation: Pending transactions are visible and the proxy is public once it exists. Pass the initialize call as data when you create the proxy.
exercise:
  prompt: >
    Version 2 of this contract inserted `paused` at the front of the layout, so `owner` reads the wrong slot. Change
    only `V2` so that the old values stay correct and the new variable comes last.
  language: python
  starter: |
    storage = {0: "rina", 1: 25}            # written by version 1: owner, fee
    V1 = ["owner", "fee"]
    V2 = ["paused", "owner", "fee"]         # TODO: a safe order

    def read(layout, name):
        return storage.get(layout.index(name), 0)

    print("owner", read(V2, "owner"))
    print("fee", read(V2, "fee"))
    print("paused", read(V2, "paused"))
  expectedOutput: |
    owner rina
    fee 25
    paused 0
  hint: "Keep the version 1 names in the same positions and add the new one at the end."
  solution: |
    storage = {0: "rina", 1: 25}
    V1 = ["owner", "fee"]
    V2 = ["owner", "fee", "paused"]

    def read(layout, name):
        return storage.get(layout.index(name), 0)

    print("owner", read(V2, "owner"))
    print("fee", read(V2, "fee"))
    print("paused", read(V2, "paused"))
---

## Why it matters

The code at a contract address normally stays the same. That is a promise to users: the rules will not change. It is
also a problem, because every team finds bugs. An **upgrade pattern** gives you a way to change the logic, but it
weakens the promise. The person who can upgrade the contract can change every rule, including who owns the money.

So this topic has two halves: the technical part (do not corrupt the data) and the human part (who holds this power?).

## The simple explanation

A **proxy** is a small contract that holds the data and has the address that users know. It forwards every call to an
**implementation**, the contract that holds the code. The proxy uses `delegatecall`, which means: *run your code, but
on my storage*.

```text
  user ---- call ----> +-----------------+  delegatecall   +---------------------+
                       | Proxy           |---------------->| Implementation v1   |
                       | storage:        |                 | code only           |
                       |  slot 0: owner  |                 +---------------------+
                       |  slot 1: fee    |  after upgrade  +---------------------+
                       |  implementation |---------------->| Implementation v2   |
                       +-----------------+                 +---------------------+
```

The compiler does not store names. It only knows positions: `owner` is slot 0, `fee` is slot 1. If version 2 changes
the order, the new code reads old values under the wrong names. The layout rules are therefore strict: do not reorder,
do not change types, do not remove, and add new variables only at the end.

### Constructors do not work here

A constructor runs once, when the implementation is deployed, and it writes to the **implementation's** storage. The
proxy never sees those values. Upgradeable contracts use a normal function, usually called `initialize`, which can run
only once. Call it in the same transaction that creates the proxy. Otherwise, a stranger could call it first and become
the owner.

### Two common proxy types

| | Transparent proxy | UUPS proxy |
|---|---|---|
| Upgrade code lives in | the proxy | the implementation |
| Who can upgrade | the owner of a `ProxyAdmin` contract | whoever `_authorizeUpgrade` allows |
| Deployment | more expensive | cheaper; OpenZeppelin's current recommendation |
| Special danger | losing control of the admin | a new version without working upgrade code, or no check in `_authorizeUpgrade` |

## Real-world analogy

A proxy is a shop counter with a fixed address and a locked filing cabinet. The implementation is the clerk. You can
replace the clerk tomorrow, and the cabinet stays. But the new clerk must know the same drawer numbers. If they think
drawer 1 holds "prices" when it holds "owners", they will read nonsense with complete confidence. And whoever has the
right to change the clerk controls the shop.

## Code example

This model shows the proxy, the initializer and a storage collision.

```python
class Revert(Exception):
    pass

class LogicV1:
    layout = ["owner", "fee"]

    def initialize(self, s, sender, owner):
        if s.get("initialized"):
            raise Revert("already initialized")
        s["initialized"] = True
        self.write(s, "owner", owner)
        self.write(s, "fee", 25)

    def write(self, s, name, value):
        s[self.layout.index(name)] = value

    def read(self, s, name):
        return s.get(self.layout.index(name), 0)

class LogicV2Bad(LogicV1):
    layout = ["paused", "owner", "fee"]      # inserted at the front

class LogicV2Good(LogicV1):
    layout = ["owner", "fee", "paused"]      # added at the end

class Proxy:
    def __init__(self, logic, owner):
        self.storage, self.logic = {}, logic
        self.logic.initialize(self.storage, "deployer", owner)   # same step as creation

    def read(self, name):
        return self.logic.read(self.storage, name)               # "delegatecall": proxy storage

for new_logic in (LogicV2Bad(), LogicV2Good()):
    proxy = Proxy(LogicV1(), "rina")
    proxy.logic = new_logic
    print(type(new_logic).__name__, {n: proxy.read(n) for n in ["owner", "fee", "paused"]})
    try:
        proxy.logic.initialize(proxy.storage, "mallory", "mallory")
    except Revert as error:
        print("  second initialize:", error)
```

In Solidity with OpenZeppelin 5.x, the main parts look like this:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Initializable} from "@openzeppelin/contracts/proxy/utils/Initializable.sol";
import {UUPSUpgradeable} from "@openzeppelin/contracts/proxy/utils/UUPSUpgradeable.sol";
import {OwnableUpgradeable} from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract FeeBox is Initializable, OwnableUpgradeable, UUPSUpgradeable {
    uint256 public fee;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();                 // nobody can initialize the bare implementation
    }

    function initialize(address owner_) external initializer {
        __Ownable_init(owner_);
        fee = 25;                               // not in the field declaration
    }

    function _authorizeUpgrade(address) internal override onlyOwner {}
}
```

## Step-by-step walkthrough

1. `Proxy` creates its storage and calls `initialize` at once, so no stranger can get there first.
2. With `LogicV2Bad`, `paused` reads slot 0 and shows `rina`. `owner` reads slot 1 and shows `25`. Nothing crashed,
   and that is what makes this bug dangerous.
3. With `LogicV2Good`, the old values are correct and `paused` starts at 0.
4. The second `initialize` fails in both versions, because the flag is saved in the proxy.
5. In Solidity, the constructor contains only `_disableInitializers()`, which locks the implementation itself. The
   value 25 is set in `initialize`, because a value in the field declaration belongs to the constructor.

### A careful deployment

1. Pin the compiler and library versions. OpenZeppelin 5.x files use `pragma solidity ^0.8.20`, so they accept 0.8
   compilers from 0.8.20 and do not accept Solidity 0.9.0, which was released in December 2026.
2. Write a deployment script, and test the script itself on a local chain.
3. Simulate first. In Foundry, `forge script script/Deploy.s.sol` only simulates. Adding
   `--rpc-url $RPC_URL --broadcast --account deployer` sends transactions, signed with an encrypted keystore.
4. Deploy to a testnet. Ethereum's documentation recommends Sepolia for applications. Verify the source code there.
5. Read back every setting: owner, fees, linked addresses. Record the addresses and the commit.
6. Move ownership away from the deployer account.

Use OpenZeppelin's Upgrades plugins for Hardhat or Foundry. They compare storage layouts and stop unsafe upgrades.

### Who holds the power?

* A **multisig** is a contract that needs several approvals, for example 3 of 5 people. One stolen laptop is not
  enough.
* A **timelock** makes approved actions wait for a public period before they run.
* A **pause** stops risky actions in an emergency. Say who can use it, and keep a safe way out for users.
* **No upgrades at all** is a real option. It is simple, and users can verify it. The cost is that a bug needs a new
  contract and a migration.

Tell users which choice you made. "Our contract is decentralised" is false if one person can replace the code tonight.

## Another worked example

A team wants no single person to be able to upgrade their contract. This model needs 2 approvals out of 3 signers, and
then a public waiting time of 48 hours before the change runs.

```python
SIGNERS = {"ana", "bob", "cara"}
DELAY = 48                                   # hours


class Upgrades:
    def __init__(self):
        self.version, self.approvals, self.ready_at = "v1", {}, {}

    def approve(self, who, version, now):
        if who not in SIGNERS:
            return "not a signer"
        voters = self.approvals.setdefault(version, set())
        voters.add(who)
        if len(voters) >= 2 and version not in self.ready_at:
            self.ready_at[version] = now + DELAY
        return f"{len(voters)} of 2"

    def execute(self, version, now):
        if version not in self.ready_at:
            return "not approved"
        if now < self.ready_at[version]:
            return f"wait {self.ready_at[version] - now} hours"
        self.version = version
        del self.ready_at[version], self.approvals[version]
        return "upgraded"


box = Upgrades()
print(box.approve("ana", "v2", now=0))
print(box.approve("ana", "v2", now=1))
print(box.approve("mallory", "v2", now=2))
print(box.approve("bob", "v2", now=5))
print(box.execute("v2", now=40))
print(box.execute("v2", now=53), box.version)
print(box.execute("v2", now=54))
```

What is new here:

* Approvals are a **set**, so one signer who clicks twice still counts once.
* The clock starts when the second approval arrives, not at the first proposal. That is hour 5, so the change is ready
  at hour 53.
* Approval and execution are separate steps. Users can read the new code during the gap.
* The used approvals are deleted, so the same decision cannot run a second time.
* The output is `1 of 2`, `1 of 2`, `not a signer`, `2 of 2`, `wait 13 hours`, `upgraded v2` and `not approved`, one
  per line.

## Common mistakes

* **Setting values in the constructor or in field declarations.** The proxy does not see them. Constants are fine.
* **Leaving `initialize` open** on the proxy or on the implementation.
* **Adding a variable to a base contract.** It moves every variable of the child contract. Use namespaced storage
  (ERC-7201) or a storage gap.
* **Testing only the new version by itself.** Test the upgrade: deploy v1, write data, upgrade, then read the data.
* **Keeping the upgrade key on a daily laptop,** or pasting it into a `.env` file that ends up in Git.
* **Hiding the admin.** Write the upgrade power in the README.

## Try it yourself

Use the models above. Predict each result before you run it.

1. Make a new `Upgrades()` box, let `bob` and `cara` approve `"v3"` at `now=10`, then call `execute("v3", now=57)`.
   *Expected:* `wait 1 hours`.
2. Write `safe_layout(old, new)` that returns `True` only when `new[:len(old)] == old`. Test it with the layouts of
   `LogicV2Bad` and `LogicV2Good` against `LogicV1`. *Expected:* `False`, then `True`.
3. A proxy that was never initialized has empty storage. Start with `s = {}`, call `initialize` on a `LogicV1()` with
   `"mallory"` as sender and owner, then read `owner`. *Expected:* `mallory`, which is why creation and `initialize`
   belong in one step.

When you read an upgrade, look at two lists: the variables in order, and the people who can press the button.

## Mini assignment

Add a real change to the model: version 2 stores the fee in basis points, so the old value 25 must become 2500. Write
a `migrate` function that can run only once, and only by the owner. Then answer in writing: what happens if a user
calls the contract between the upgrade and the migration, and how can both happen in one transaction?

## Summary

* A proxy keeps the address and the data; the implementation supplies the code.
* Storage is found by position. Only add at the end, and never reorder or change types.
* Use a one-time `initialize`, and lock the implementation.
* Script, simulate, test, verify and record every deployment.
* The upgrade key is part of your security. Use a multisig and a timelock, and tell users the truth about it.
