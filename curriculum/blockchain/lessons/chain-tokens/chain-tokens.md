---
id: chain-tokens
title: "Token Standards: ERC-20, ERC-721 and ERC-1155"
module: chain-tokens
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [chain-solidity-state]
objectives:
  - Explain a token as a ledger inside one contract, not as coins stored in a wallet.
  - Choose between ERC-20, ERC-721 and ERC-1155 for a given need.
  - Trace approve and transferFrom, and name the risk of an unlimited allowance.
  - Convert between human amounts and base units using decimals without floating point.
  - Build a token on audited OpenZeppelin code instead of writing the ledger yourself.
challenges: [chain-tokens-ch-allowance-ledger, chain-tokens-ch-predict-base-units]
projects: [chain-crowdfund-dapp]
quiz:
  - type: choice
    question: Where is your balance of an ERC-20 token stored?
    options:
      - "In your wallet app, encrypted with your seed phrase"
      - "In your account's nonce"
      - "In the token contract's storage, in a mapping from address to amount"
      - "In every block, copied again for each holder"
    answer: 2
    explanation: The token contract keeps the ledger. Your wallet holds the key that lets you ask the contract to move your balance.
  - type: output
    question: What does this print?
    code: |
      decimals = 6
      raw = 2_500_000
      print(raw // 10**decimals, raw % 10**decimals)
    answer: "2 500000"
    explanation: The contract stores whole base units. With 6 decimals, 2,500,000 base units are 2 whole tokens and 500,000 millionths, which people read as 2.5.
  - type: choice
    question: Rina approves a shop contract for 100 tokens. The shop then calls transferFrom for 30. What is the remaining allowance in a normal ERC-20?
    options:
      - "70"
      - "100, because allowances never change"
      - "0, because an approval works once"
      - "30"
    answer: 0
    explanation: transferFrom spends the allowance. OpenZeppelin makes one exception - the maximum uint256 value is treated as unlimited and is not reduced.
  - type: choice
    question: A game has 500 kinds of items, and players often move ten kinds at once. Which standard fits best?
    options:
      - "500 separate ERC-20 contracts, so that each kind of item has its own total supply"
      - "ERC-1155, one contract with many ids, a balance per id, and batch transfers"
      - "ERC-721, with one contract deployed for every player"
    answer: 1
    explanation: ERC-1155 was designed for many token types in one contract and includes batch operations.
  - type: output
    question: What does this print?
    code: |
      allowance = {("rina", "shop"): 50}
      allowance[("rina", "shop")] = 20
      allowance[("rina", "shop")] -= 15
      print(allowance[("rina", "shop")], allowance.get(("shop", "rina"), 0))
    answer: "5 0"
    explanation: A new approval replaces the old value, so it is 20 and then 5 after spending 15. The key is an ordered pair, so Rina approving the shop gives the shop nothing in the other direction.
  - type: choice
    question: Your contract accepts deposits of a token that charges a fee on every transfer. A user sends 100. How should the contract decide how much to credit?
    options:
      - "Credit 100, because that is the amount in the function call"
      - "Read its own balance before and after the transfer and credit the difference"
      - "Credit 100 and ask the user to send the fee later"
      - "Call decimals() and divide the amount by it"
    answer: 1
    explanation: The requested amount and the received amount can differ. Only the change in the contract's balance shows what really arrived.
exercise:
  prompt: >
    `to_base_units` uses floating point, so it loses a base unit for some amounts. Rewrite it to work on the text
    only, using integers. Both lines must then print the exact number of base units for an 18-decimal token.
  language: python
  starter: |
    def to_base_units(text, decimals):
        return int(float(text) * 10**decimals)   # TODO: no floats

    print(to_base_units("1.1", 18))
    print(to_base_units("0.000000000000000001", 18))
  expectedOutput: |
    1100000000000000000
    1
  hint: 'Split the text on ".", pad the fraction with zeros on the right to `decimals` digits, join the two parts, and call int().'
  solution: |
    def to_base_units(text, decimals):
        whole, _, fraction = text.partition(".")
        if len(fraction) > decimals:
            raise ValueError("too many decimal places")
        return int(whole + fraction.ljust(decimals, "0"))

    print(to_base_units("1.1", 18))
    print(to_base_units("0.000000000000000001", 18))
---

## Why it matters

A token can represent loyalty points, a vote, a ticket or a claim on something outside the chain. Wallets, explorers
and other contracts can work with a token they have never seen before, because most tokens follow a shared
**standard**: an agreed list of functions and events. If you follow the standard, everything connects. If you break it
in a small way, tokens get stuck or stolen.

Tokens are also the first place where your code holds something other people care about, so this lesson is about
careful bookkeeping more than about new syntax.

## The simple explanation

A token is **a table inside a contract**. The contract stores who owns how much, and it changes the table when the
right person asks. Your wallet does not contain tokens. It contains a key, and the key signs requests to the
contract.

Three standards cover most needs:

| Standard | What it models | Main question it answers |
|---|---|---|
| ERC-20 | identical units, like points | `balanceOf(address)`: how many? |
| ERC-721 | unique items, like numbered seats | `ownerOf(tokenId)`: who owns this one? |
| ERC-1155 | many types in one contract | `balanceOf(address, id)`: how many of this type? |

Units of an ERC-20 token are **fungible**: any unit can replace any other. An ERC-721 token is **non-fungible**: seat
12 is not seat 13. Owning an ERC-721 token proves only what the contract says. It does not automatically give you
copyright or any other legal right.

### Allowances

A contract cannot take your tokens on its own. For a contract to collect a payment, ERC-20 uses two steps:

```text
 Rina                       Token contract                    Shop contract
  |  approve(shop, 100)          |                                 |
  |----------------------------->| allowance[Rina][shop] = 100     |
  |  buy(item)                   |                                 |
  |--------------------------------------------------------------->|
  |                              |   transferFrom(Rina, shop, 30)  |
  |                              |<--------------------------------|
  |                              | allowance -= 30                 |
  |                              | balance[Rina] -= 30             |
  |                              | balance[shop] += 30             |
```

The allowance is powerful. If you approve an unlimited amount and the shop contract has a bug, all your tokens of that
type are at risk, including tokens you receive later. Ask for the amount you need and no more.

### Decimals

Solidity has no usable decimal numbers, so contracts store integers called **base units**. The `decimals()` function
tells user interfaces where to put the dot. Many tokens use 18, but not all of them: some well-known tokens use 6. Read
the value from the contract. Never assume it.

## Real-world analogy

Think of a cloakroom with a book. Coats never leave the room; the attendant changes the name written beside each
ticket. ERC-721 is this book: one line per coat. ERC-20 is a book of points: one line per person, with a number. An
allowance is a signed note at the desk: "my brother may move up to three of my coats". The note stays valid until it
is used up or cancelled, even if you have forgotten it.

## Code example

This is a real token built on OpenZeppelin Contracts 5.x. It cannot run in this sandbox; compile it with Foundry or
Hardhat.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract ClassPoints is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000 ether; // "ether" here only means 10**18

    error CapExceeded(uint256 wouldBe, uint256 cap);

    constructor(address owner_) ERC20("Class Points", "CPT") Ownable(owner_) {}

    function mint(address to, uint256 amount) external onlyOwner {
        uint256 next = totalSupply() + amount;
        if (next > MAX_SUPPLY) revert CapExceeded(next, MAX_SUPPLY);
        _mint(to, amount);
    }
}
```

Now the same ledger as a small Python model that you can run and break safely.

```python
class Revert(Exception):
    pass

MAX = 2**256 - 1

class Token:
    def __init__(self):
        self.balance, self.allowance, self.supply = {}, {}, 0

    def mint(self, to, amount):
        self.supply += amount
        self.balance[to] = self.balance.get(to, 0) + amount

    def _move(self, sender, to, amount):
        have = self.balance.get(sender, 0)
        if have < amount:
            raise Revert(f"insufficient balance: have {have}, need {amount}")
        self.balance[sender] = have - amount
        self.balance[to] = self.balance.get(to, 0) + amount

    def transfer(self, caller, to, amount):
        self._move(caller, to, amount)

    def approve(self, caller, spender, amount):
        self.allowance[(caller, spender)] = amount          # replaces the old value

    def transfer_from(self, caller, owner, to, amount):
        allowed = self.allowance.get((owner, caller), 0)
        if allowed < amount:
            raise Revert(f"insufficient allowance: have {allowed}, need {amount}")
        self._move(owner, to, amount)
        if allowed != MAX:
            self.allowance[(owner, caller)] = allowed - amount

token = Token()
token.mint("rina", 100)
token.approve("rina", "shop", 40)
token.transfer_from("shop", "rina", "shop", 30)
print(token.balance, "left to spend:", token.allowance[("rina", "shop")])
try:
    token.transfer_from("shop", "rina", "shop", 30)
except Revert as error:
    print("reverted:", error)
print("supply still matches:", sum(token.balance.values()) == token.supply)
```

## Step-by-step walkthrough

1. `ClassPoints` inherits the whole ledger from `ERC20`. We wrote only the rule that is special to us: a capped mint.
2. `Ownable(owner_)` sets who may mint. In OpenZeppelin 5.x you must pass the first owner explicitly.
3. In the Python model, `caller` plays the part of `msg.sender`. Real functions never receive it as a parameter,
   because the EVM supplies it and nobody can fake it.
4. `transfer` moves the caller's own balance. `transfer_from` moves someone else's, so it checks the allowance first.
5. The second call fails: 10 units of allowance are left and it needs 30. In Solidity a revert undoes every change
   made by that call.
6. The last line checks an **invariant**, a rule that must always hold: all balances add up to the supply. The next
   lesson turns this idea into automatic tests.

### Tokens that do not behave

Some older ERC-20 tokens return no value from `transfer`. Some charge a fee, so the receiver gets less than you sent.
If your contract accepts tokens you do not control, use OpenZeppelin's `SafeERC20` (`safeTransfer`,
`safeTransferFrom`, `forceApprove`), and measure the balance before and after when the received amount matters. The
safest choice is a short list of tokens you have checked.

## Another worked example

A library hands out numbered reading-room seats as ERC-721 style tokens. A member wants a friend to be able to move
**one** seat for her, not all of them. This model shows ownership per id and an approval for a single token.

```python
owner_of = {}      # token id -> owner
approved = {}      # token id -> the one address that may move it


def mint(to, token_id):
    if token_id in owner_of:
        raise ValueError(f"token {token_id} already exists")
    owner_of[token_id] = to


def approve(caller, spender, token_id):
    if owner_of.get(token_id) != caller:
        raise ValueError("only the owner may approve")
    approved[token_id] = spender


def transfer_from(caller, sender, to, token_id):
    if owner_of.get(token_id) != sender:
        raise ValueError(f"{sender} does not own token {token_id}")
    if caller != sender and approved.get(token_id) != caller:
        raise ValueError(f"{caller} is not allowed")
    approved.pop(token_id, None)      # an approval never follows the token
    owner_of[token_id] = to


mint("rina", 7)
mint("rina", 8)
approve("rina", "omar", 7)
transfer_from("omar", "rina", "sadia", 7)
for call in [("omar", "rina", "omar", 8), ("omar", "sadia", "omar", 7)]:
    try:
        transfer_from(*call)
    except ValueError as error:
        print("reverted:", error)
print(owner_of)
```

What is new here:

* There are no amounts. The question is "who owns id 7?", so the table maps each id to one owner.
* The approval belongs to one token id. Omar may move seat 7, but the same approval says nothing about seat 8.
* A transfer deletes the approval. After Sadia receives seat 7, Omar cannot take it back with the old permission.
* Minting an id that already exists is refused, because each id must have only one owner.
* The output is `reverted: omar is not allowed`, then `reverted: omar is not allowed`, then `{7: 'sadia', 8: 'rina'}`.

## Common mistakes

* **Writing the ledger yourself.** Use a pinned release of an audited library and write only your own rules.
* **Assuming 18 decimals.** An amount for a 6-decimal token becomes a trillion times too large.
* **Asking for unlimited approval by default.** It is convenient, but it turns one bug into a total loss for the user.
* **Changing a non-zero allowance to another value without thinking.** A spender who acts quickly may use the old
  allowance and then the new one. Set it to zero first, or use an exact approval for each payment.
* **Minting an ERC-721 with `_mint` to a contract.** `_safeMint` checks that a receiving contract implements
  `onERC721Received`. It is also an external call, so update your own state first.
* **Sending tokens to the token contract's address.** Most contracts have no way to give them back.

## Try it yourself

Use the Python models above. Predict each result before you run it.

1. A token has 6 decimals. Print `12_345_678` base units as a human amount using `//`, `%` and `zfill`, without floats.
   *Expected:* `12.345678`.
2. With the `Token` model, mint 50 to `rina`, approve `shop` for 20, then approve `shop` for 5. Print the allowance.
   *Expected:* `5`, because `approve` replaces the old value and does not add to it.
3. With the `Token` model, mint 10 to `rina`, approve `shop` for `MAX`, and call `transfer_from` once for 4. Print
   `rina`'s balance and whether the allowance is still `MAX`. *Expected:* `6 True`.

For every call, say out loud who the caller is and whose balance changes. Most token bugs come from mixing these up.

## Mini assignment

Extend the Python model with `burn(caller, amount)`, which removes units from the caller and from the supply. Then add
`batch_transfer(caller, items)` in which either all transfers happen or none do. Test the case where the third item
fails, and confirm that the first two were undone. Finally, write one paragraph: would you use ERC-20, ERC-721 or a
normal database for library membership cards, and why?

## Summary

* A token is a ledger inside a contract; wallets hold keys, not tokens.
* ERC-20 is for identical units, ERC-721 for unique items, ERC-1155 for many types in one contract.
* `approve` plus `transferFrom` lets a contract collect payment. Keep allowances small.
* Amounts are integers in base units. Read `decimals()` and never use floating point.
* Inherit audited code, and treat unknown tokens as untrusted input.
