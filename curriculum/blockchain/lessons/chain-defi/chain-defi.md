---
id: chain-defi
title: "DeFi Mechanics: Pools, Slippage, Lending and Liquidation"
module: chain-defi
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [chain-upgrades]
objectives:
  - Calculate a swap in a constant-product pool with integers and a fee.
  - Explain price impact, slippage and why a swap needs a minimum output and a deadline.
  - Calculate a lending position's health factor and say when it can be liquidated.
  - Name the technical risks of combining contracts, including flash loans and oracle failure.
challenges: [chain-defi-ch-constant-product-swap, chain-defi-ch-predict-health-factor]
projects: [chain-security-review]
quiz:
  - type: choice
    question: In a constant-product pool, what happens to the price as one trade gets larger?
    options:
      - "It stays the same until the pool is empty"
      - "The buyer gets a discount for size"
      - "The average price gets worse for the buyer, because each unit moves the reserves further"
      - "The contract asks an oracle for a new price after every unit, so the buyer always pays the market price"
    answer: 2
    explanation: The reserves must stay on the curve x * y = k, so each extra unit costs more than the one before.
  - type: output
    question: What does this print?
    code: |
      x, y = 1000, 1000
      amount_in = 1000
      out = y - (x * y) // (x + amount_in)
      print(out)
    answer: "500"
    explanation: k is 1,000,000. After adding 1000 to x, y must be 500, so 500 leaves the pool. The trader paid 1000 for 500 although the starting price was 1 to 1.
  - type: choice
    question: What does the minimum output parameter of a swap protect against?
    options:
      - "Receiving much less than the user saw on the screen, because the pool moved before the swap ran"
      - "Paying gas"
      - "Bugs in the token contract"
      - "Losses after the swap, if the price of the token falls during the next week and the user wants the money back"
    answer: 0
    explanation: If the result is below the minimum, the swap reverts. It says nothing about later prices.
  - type: choice
    question: "Collateral is worth 1,000, the liquidation threshold is 80% and the debt is 640. What is the health factor?"
    options:
      - "0.80"
      - "1.25"
      - "1.56"
    answer: 1
    explanation: 1000 times 0.80 is 800, and 800 / 640 is 1.25. The position can be liquidated when the value falls below 1.
  - type: output
    question: What does this print?
    code: |
      shares = 7 * 100 // 30
      print(shares, shares * 30 // 100, 7 // 30 * 100)
    answer: "23 6 0"
    explanation: 700 // 30 is 23, and converting back gives only 6, so rounding down keeps one unit in the pool. Dividing first gives 0 and loses everything.
  - type: choice
    question: A lending protocol's liquidation bonus is very small and gas is expensive. What is a likely problem?
    options:
      - "Borrowers can no longer repay their own debt"
      - "The health factor stops being calculated"
      - "Nobody finds it worth liquidating small unsafe positions, so bad debt can build up"
    answer: 2
    explanation: Liquidators are strangers who act only when the reward is larger than their cost. Incentives are part of the safety design.
exercise:
  prompt: >
    The swap below has no protection. Add a `min_out` check to `swap`: if the output is smaller than `min_out`, raise
    `Revert("too much slippage")` before any reserve changes.
  language: python
  starter: |
    class Revert(Exception):
        pass

    pool = {"x": 1000, "y": 1000}

    def swap(amount_in, min_out):
        out = pool["y"] * amount_in // (pool["x"] + amount_in)
        # TODO: check min_out here
        pool["x"] += amount_in
        pool["y"] -= out
        return out

    for amount_in, min_out in [(100, 90), (100, 90)]:
        try:
            print("received", swap(amount_in, min_out))
        except Revert as error:
            print("reverted:", error)
    print(pool)
  expectedOutput: |
    received 90
    reverted: too much slippage
    {'x': 1100, 'y': 910}
  hint: "Compare out with min_out directly after you calculate out."
  solution: |
    class Revert(Exception):
        pass

    pool = {"x": 1000, "y": 1000}

    def swap(amount_in, min_out):
        out = pool["y"] * amount_in // (pool["x"] + amount_in)
        if out < min_out:
            raise Revert("too much slippage")
        pool["x"] += amount_in
        pool["y"] -= out
        return out

    for amount_in, min_out in [(100, 90), (100, 90)]:
        try:
            print("received", swap(amount_in, min_out))
        except Revert as error:
            print("reverted:", error)
    print(pool)
---

## Why it matters

**DeFi** (decentralised finance) means financial services written as smart contracts: exchanging one token for
another, lending, and borrowing. For a developer it is the best place to study how small rounding rules, prices and
incentives work together, and how they break. Many of the largest losses in this field came from code that did exactly
what it said, in a situation the authors did not imagine.

This lesson explains mechanics and risks. It is not investment advice, and it does not suggest that you use any
protocol. In some countries, including Bangladesh, using such services may not be permitted; the last lesson of this
track covers that. Practise with models and test tokens.

## The simple explanation

### The pool

A classic exchange matches buyers with sellers. An **automated market maker** (AMM) uses a pool of two tokens and a
formula instead. The simplest formula is the **constant product**:

```text
   x * y = k          x = reserve of token X,  y = reserve of token Y

   y |*
     | *                 A trader adds X and takes Y.
     |  *                The point slides along the curve to the right.
     |    *  <- before
     |       *           The more you take, the steeper the price.
     |            *  <- after
     |                      *
     +---------------------------- x
```

The **spot price** of X is y / x. A trade changes both reserves, so the price you really pay is different from the
spot price. That difference, caused by your own trade, is **price impact**. **Slippage** is the difference between what
you expected when you signed and what you got when the transaction ran. Other trades may come first.

People who put tokens in the pool are **liquidity providers**. They earn fees, but when the price moves, their share
can be worth less than if they had simply kept the two tokens. This is called **impermanent loss**, and it becomes a
real loss when they withdraw.

### Lending

A lending contract does not know who you are, so it asks for **collateral** worth more than the loan. Safety is
measured with the **health factor**:

```text
  health factor = collateral value * liquidation threshold / debt value

  1.80   comfortable
  1.05   a small price change is enough
  0.99   others may repay part of the debt and take collateral, plus a bonus
```

The last step is **liquidation**. The bonus pays strangers to do it quickly, so that the lenders are not left with a
debt that is larger than the collateral.

## Real-world analogy

A pool is like a balance scale with rice on one side and lentils on the other, and a rule that the two amounts
multiplied must never fall. If you want lentils, you add rice. The first cup is a fair exchange. When few lentils are
left, each cup costs a lot of rice. Lending is like a pawn shop with an automatic clerk: when the value of your watch
falls near your loan, the clerk sells it at once and does not phone you first.

## Code example

```python
class Revert(Exception):
    pass

class Pool:
    """x * y = k with a 0.3% fee. All amounts are integers, as in Solidity."""

    def __init__(self, x, y):
        self.x, self.y = x, y

    def quote(self, dx):
        paid = dx * 997                                   # 0.3% stays in the pool
        return paid * self.y // (self.x * 1000 + paid)    # rounds down, in favour of the pool

    def swap(self, dx, min_out, now, deadline):
        if now > deadline:
            raise Revert("expired")
        out = self.quote(dx)
        if out < min_out:
            raise Revert(f"output {out} is below the minimum {min_out}")
        before = self.x * self.y
        self.x, self.y = self.x + dx, self.y - out
        assert self.x * self.y >= before                  # invariant: k never falls
        return out

for dx in (1_000, 100_000, 1_000_000):
    out = Pool(1_000_000, 1_000_000).quote(dx)
    print(f"put in {dx:>9,}  get {out:>7,}  average price {dx / out:.3f}")

pool = Pool(1_000_000, 1_000_000)
expected = pool.quote(10_000)
minimum = expected * 99 // 100                            # accept up to 1% less
pool.swap(50_000, 0, now=1, deadline=9)                   # somebody else goes first
try:
    pool.swap(10_000, minimum, now=2, deadline=9)
except Revert as error:
    print("my swap reverted:", error)

def health(collateral, price, threshold_percent, debt):
    return collateral * price * threshold_percent / 100 / debt

for price in (100, 80, 70):
    h = health(10, price, 80, 600)
    print(f"price {price}: health {h:.2f}", "-> can be liquidated" if h < 1 else "")
```

## Step-by-step walkthrough

1. `quote` takes 0.3% from the input and then uses the constant-product formula. This is the calculation that Uniswap
   v2 pools use. Other designs use other formulas and fees.
2. Integer division rounds down, so the trader gets slightly less and the pool slightly more. Rounding must always
   favour the pool. If it favours the trader, thousands of tiny trades can drain it.
3. The table shows price impact. Putting in 1,000,000 returns less than half of the other side.
4. `minimum` is the user's protection. Another trade came first and moved the price, so the swap reverts and the user
   loses only gas.
5. The assertion is an invariant: the product of the reserves never falls during a swap.
6. The position has 10 units of collateral and a debt of 600. At price 100 the health factor is 1.33. At 70 it is
   0.93, and the position can be liquidated.

### How things go wrong together

* **Sandwich trades.** Pending transactions can be visible to others. Someone may trade before and after yours, so
  that you get the worst price you accepted. A tight minimum output limits the damage.
* **Flash loans.** Some contracts lend a very large amount with no collateral, if it is returned in the same
  transaction. If not, everything reverts. This is a normal tool, but it also means an attacker does not need to be
  rich. Assume that every caller has unlimited capital for one transaction.
* **Oracle failure.** If the lending contract believes a wrong price, it lets people borrow too much, or liquidates
  healthy users.
* **Composability.** Your contract may depend on five others. A pause, an upgrade or a bug in any one becomes your
  problem.
* **Congestion.** When prices move quickly, blocks are full, and people cannot add collateral in time.

## Another worked example

The price of the collateral falls and a stranger liquidates the position. This model uses integers only. The liquidator
repays half of the debt and receives collateral worth that amount plus a 5% bonus.

```python
def health_percent(units, price, debt):
    return units * price * 80 // debt          # 80 is the liquidation threshold


def liquidate(units, price, debt):
    if health_percent(units, price, debt) >= 100:
        raise ValueError("position is healthy")
    repay = debt // 2
    seized = min(units, repay * 105 // (100 * price))
    return units - seized, debt - repay, seized


for price in (100, 70, 40):
    units, debt = 100, 6000
    try:
        left, rest, seized = liquidate(units, price, debt)
    except ValueError as error:
        print(price, error)
        continue
    print(price, f"seized {seized}, left {left}, debt {rest}, health {health_percent(left, price, rest)}")
```

What is new here:

* The health factor is kept in percent, so `100` means 1.00 and no decimal numbers are needed.
* Liquidation is refused for a healthy position. Without that check, anyone could take a user's collateral.
* At price 70 the health was 93. After liquidation it is 102, so the position is safe again and the owner keeps 55
  units.
* At price 40 the collateral is worth less than the debt. The health was 53 and falls to 23, because the bonus takes
  value away. The remaining hole is called **bad debt**.
* The output is `100 position is healthy`, then `70 seized 45, left 55, debt 3000, health 102`, then
  `40 seized 78, left 22, debt 3000, health 23`.

## Common mistakes

* **`min_out = 0` in a frontend.** It tells the world that the user accepts any price.
* **Calculating the minimum inside the contract from the current reserves.** The reserves have already been moved by
  then. The limit must come from the user, before signing.
* **Dividing before multiplying.** `a / b * c` loses precision in integers. Multiply first, and check the range.
* **Using the spot price of a pool as an oracle.**
* **Accepting any token.** Tokens with a transfer fee or a callback can break your accounting.
* **Showing a yearly return without the risks.** That is marketing. State the risks beside every number.

## Try it yourself

Use `Pool` and `health_percent` from above. Predict each result before you run it.

1. Make `Pool(1_000, 1_000)` and print `quote(100)`. *Expected:* `90`, clearly below the `100` that the spot price of 1
   to 1 suggests.
2. Call `swap(100, 0, now=10, deadline=9)` on that pool and catch the error. *Expected:* `expired`, and `x` and `y`
   are still `1000`.
3. With `units=100` and `debt=6000`, find the highest whole price at which `health_percent` is below `100`.
   *Expected:* `74`.

Check every formula with very small and very large inputs. Rounding only hurts someone when you look at the edges.

## Mini assignment

Add a function `sandwich(pool, victim_in, victim_min, attacker_in)` to your own model. It lets the attacker swap first,
then the victim, then the attacker back. (You need a swap in the other direction.) Print the victim's result with a
minimum of 0 and with a minimum of 99% of the quote. In two sentences, explain to a non-technical user why the second
transaction failed and why that is good news.

## Summary

* A constant-product pool keeps x * y from falling, and large trades pay a worse average price.
* Users need a minimum output and a deadline, both chosen before they sign.
* Health factor = collateral x threshold / debt. Below 1, a position can be liquidated.
* Round in favour of the protocol, multiply before dividing, and test the invariant.
* Assume attackers have unlimited capital for one transaction, and that every dependency can fail.
