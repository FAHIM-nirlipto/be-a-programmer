---
id: cf-boolean-bitwise
title: "Boolean Algebra and Bitwise Operations"
module: cf-boolean-bitwise
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [cf-data-representation]
objectives:
  - Build a truth table and use it to prove that two expressions are the same.
  - Simplify a Boolean expression with the basic laws and with De Morgan's laws.
  - Set, clear, toggle and test single bits with masks.
  - Use shifts to multiply, divide and pack several small values into one number.
challenges: [cf-boolean-bitwise-ch-control-register, cf-boolean-bitwise-ch-exam-hall]
quiz:
  - type: choice
    question: "Which expression is the same as NOT (A AND B)?"
    options:
      - "NOT A AND NOT B"
      - "NOT A OR NOT B"
      - "A OR B"
      - "NOT A AND B"
    answer: 1
    explanation: "De Morgan: the NOT goes to each part, and AND becomes OR. \"Not both\" means that at least one is missing. The first option means that both are missing."
  - type: output
    question: What does this print?
    code: |
      a, b = 0b1100, 0b1010
      print(f"{a & b:04b} {a | b:04b} {a ^ b:04b}")
    answer: "1000 1110 0110"
    explanation: "Column by column: AND is 1 only if both are 1, OR if at least one is 1, XOR if the two are different."
  - type: choice
    question: What is left of A + A·B after simplification? (+ is OR, · is AND)
    options: ["A·B", "B", "A + B", "A"]
    answer: 3
    explanation: "If A is 1, the whole is 1. If A is 0, A·B is also 0. So B has no influence, and the result is A. This is the absorption law."
  - type: output
    question: What does this print?
    code: |
      flags = 0b10110
      flags = flags & ~0b00100
      flags = flags | 0b00001
      print(f"{flags:05b}")
    answer: "10011"
    explanation: "AND with the inverted mask clears bit 2: 10010. OR with 00001 sets bit 0: 10011."
  - type: choice
    question: "You want to know whether bit 5 of x is set. Which test is correct?"
    options:
      - "(x & 5) != 0"
      - "x == (1 << 5)"
      - "(x & (1 << 5)) != 0"
      - "(x | (1 << 5)) != 0"
    answer: 2
    explanation: "The mask for bit 5 is 1 << 5 = 32, and AND keeps only this bit. x & 5 tests bits 0 and 2, because 5 is 101. The comparison with == is true only if no other bit is set, and OR always gives a result that is not 0."
  - type: output
    question: What does this print?
    code: |
      print(13 << 2, 13 >> 2)
    answer: "52 3"
    explanation: "Two places to the left multiplies by 4: 52. Two places to the right divides by 4 and drops the rest: 13 // 4 = 3."
  - type: choice
    question: Why does x ^ mask, applied twice with the same mask, give x again?
    options:
      - "Because XOR turns the bits of the mask around, and turning them twice restores them"
      - "Because XOR deletes the mask after use"
      - "Because x and mask are always equal"
      - "It does not; the result is always 0"
    answer: 0
    explanation: "A bit that is 1 in the mask changes the bit of x. The second time it changes it back. Only x ^ x is always 0."
exercise:
  prompt: >
    A lamp controller has eight lamps in one byte. The program should switch on lamp 3 and switch off lamp 0, without changing the
    others. For the start value `10000001` the result is `10001000`. The program writes a fixed value and so deletes lamp 7.
    Fix it with masks.
  language: python
  starter: |
    lamps = 0b10000001
    lamps = 0b00001000
    print(f"{lamps:08b}")
  expectedOutput: "10001000"
  hint: OR with a mask switches on, AND with the inverted mask switches off. The mask for lamp n is 1 << n.
  solution: |
    lamps = 0b10000001
    lamps = lamps | (1 << 3)
    lamps = lamps & ~(1 << 0)
    print(f"{lamps:08b}")
---

## Why it matters

Every `if` in your programs is Boolean algebra, and so is every circuit in the processor. When a condition has
three `not` and two `or`, people make mistakes. Somebody who knows a few laws turns it into a short condition and can prove
that it still means the same.

Bitwise operations are the second half. File permissions, network masks, colours, sensor registers and many file formats put
several values into one number. A device manual then says "set bit 3 and do not change the others", and this lesson shows how to do that.

## The simple explanation

A **Boolean** value has two states: 1 or 0, true or false. There are three basic operations.

* **AND** (A·B): 1 only if both are 1.
* **OR** (A + B): 1 if at least one is 1. The + is not an addition; 1 + 1 = 1.
* **NOT** (A'): turns the value around.

A fourth one, **XOR** (A ⊕ B), is 1 if the two are *different*.

A **truth table** lists all input combinations. With n inputs there are 2ⁿ rows. Two expressions are equal if they have the same
result in every row.

| A | B | A·B | A + B | A ⊕ B | (A·B)' | A' + B' |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

The last two columns are the same. That is one of **De Morgan's laws**, and the table is its proof.

| Law | With AND | With OR |
|---|---|---|
| Neutral value | A·1 = A | A + 0 = A |
| Dominating value | A·0 = 0 | A + 1 = 1 |
| Complement | A·A' = 0 | A + A' = 1 |
| Distribution | A·(B + C) = A·B + A·C | A + B·C = (A + B)·(A + C) |
| Absorption | A·(A + B) = A | A + A·B = A |
| De Morgan | (A·B)' = A' + B' | (A + B)' = A'·B' |

**Simplify by hand:** A·B + A·B' + A'·B

1. Take A out of the first two terms: A·(B + B') + A'·B
2. B + B' = 1, so this is A + A'·B
3. Distribution: (A + A')·(A + B) = 1·(A + B) = **A + B**

Three terms became one OR.

**Bitwise** operations do the same with whole numbers, in every column separately: `&`, `|`, `^`, `~`. The **shifts** `<<` and `>>` move
all bits to the left or right. One place to the left doubles the value.

A **mask** is a number that marks the bits you mean. `1 << n` marks bit n; we count from the right and begin at 0.

| Aim | Operation | Why |
|---|---|---|
| set | `x \| mask` | OR with 1 gives 1, OR with 0 changes nothing |
| clear | `x & ~mask` | AND with 0 gives 0, AND with 1 changes nothing |
| toggle | `x ^ mask` | XOR with 1 turns around, XOR with 0 changes nothing |
| test | `(x & mask) != 0` | everything except the marked bits disappears |

## Real-world analogy

Think of a switchboard with eight switches in the corridor of a school. A mask is a strip of cardboard with holes. Lay it over the
board, and you can reach only the switches at the holes. "Set" means: press everything you can reach to on. "Toggle" means: change
everything you can reach. The covered switches stay as they were, and that is the whole point. Without the cardboard
you would have to remember the state of all the others.

De Morgan is known from the doorman: "You need a ticket **and** an identity card." Who is refused? Everybody who has **no**
ticket **or no** identity card. One missing thing is enough.

## Visual explanation

```text
 bit number     7 6 5 4 3 2 1 0

 set bit 3      1 0 0 0 0 0 0 1        clear bit 0    1 0 0 0 1 0 0 1
 mask  1<<3   | 0 0 0 0 1 0 0 0        ~(1<<0)      & 1 1 1 1 1 1 1 0
                ---------------                       ---------------
                1 0 0 0 1 0 0 1                       1 0 0 0 1 0 0 0

 shift left     0 0 0 0 1 1 0 1   13
      << 2      0 0 1 1 0 1 0 0   52 = 13 x 4     (zeros come in on the right)
```

## Code example

The program proves two statements with all rows of the truth table. Then it works with a status byte.

```python
from itertools import product

def same(f, g, inputs):
    """True if both functions agree in every row of the truth table."""
    return all(f(*row) == g(*row) for row in product([False, True], repeat=inputs))

print("De Morgan:", same(lambda a, b: not (a and b), lambda a, b: not a or not b, 2))
print("wrong version:", same(lambda a, b: not (a and b), lambda a, b: not a and not b, 2))

READY, ERROR, DOOR_OPEN = 1 << 0, 1 << 1, 1 << 4

status = 0b00010001
print("door open?", (status & DOOR_OPEN) != 0)
status |= ERROR
status &= ~READY
print(f"after the error: {status:08b}")
status ^= DOOR_OPEN
print(f"door changed:    {status:08b}")
print("ready or error?", (status & (READY | ERROR)) != 0)
```

Output:

```text
De Morgan: True
wrong version: False
door open? True
after the error: 00010010
door changed:    00000010
ready or error? True
```

## Step-by-step walkthrough

1. `product([False, True], repeat=inputs)` produces all rows: for two inputs four rows, for three inputs eight.
2. `same` compares both functions in each row. A test with one example proves nothing; all rows together are a proof.
3. The "wrong version" is the most frequent mistake: the NOT was distributed, but the `and` was not changed into `or`.
4. The three constants give names to the bits. `1 << 4` is 16, or `00010000`. In a real project the names come from the
   manual of the device.
5. `status |= ERROR` sets bit 1, and `status &= ~READY` clears bit 0. Bit 4 stays, because both masks leave it alone:
   `00010010`.
6. `status ^= DOOR_OPEN` turns bit 4 around, here from 1 to 0.
7. `READY | ERROR` joins two masks. The test asks whether at least one of them is set. If you want *both*, compare
   with the mask: `(status & mask) == mask`.

## Another worked example

Two teachers share a computer lab. Each week plan fits in seven bits: bit 0 is Sunday, bit 1 Monday, up to bit 6 for Saturday. By
hand: Rahim teaches on Sunday, Tuesday and Thursday, so his bits are 1 + 4 + 16 = 21 = `0010101`. Mina teaches on Monday, Tuesday and
Wednesday: 2 + 4 + 8 = 14 = `0001110`. The conflict is `0010101 & 0001110` = `0000100`, which is Tuesday.

```python
DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

def to_mask(names):
    mask = 0
    for name in names:
        mask |= 1 << DAYS.index(name)
    return mask

def to_names(mask):
    return [day for i, day in enumerate(DAYS) if mask >> i & 1]

rahim = to_mask(["Sun", "Tue", "Thu"])
mina = to_mask(["Mon", "Tue", "Wed"])
workdays = 0b0011111                       # Sunday to Thursday

print("masks:", rahim, mina)
print("conflict:", to_names(rahim & mina))
print("lab used:", to_names(rahim | mina))
print("free workdays:", to_names(workdays & ~(rahim | mina)))
print("days in use:", (rahim | mina).bit_count())

packed = (rahim << 7) | mina               # both plans in one number
print("packed:", packed, "->", packed >> 7, packed & 0b1111111)
```

Output:

```text
masks: 21 14
conflict: ['Tue']
lab used: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu']
free workdays: []
days in use: 5
packed: 2702 -> 21 14
```

What is new here:

* **A set in one number.** AND is the intersection, OR the union, and AND with the inverse is the difference. No loops are needed
  to compare the plans.
* `mask >> i & 1` moves bit i to the far right and keeps only this bit. With it you can walk through all bits.
* `bit_count()` counts the ones.
* **Packing.** A shift by 7 makes room for the second plan. The way back is a shift to the right, and a mask with seven ones for the
  lower part: 21 × 128 + 14 = 2702.

## Common mistakes

* **De Morgan done halfway.** `not (a or b)` is `not a and not b`. If you move the `not` inside, the operator must change too.
* **Forgetting the brackets in a test.** C reads `x & 4 == 4` as `x & (4 == 4)`, which tests another bit. Python reads it as you mean it.
  Write `(x & 4) == 4` in every language, and nobody has to think about it.
* **Mixing `and` with `&`.** `and` works with whole truth values, `&` with every bit. `6 and 1` gives 1 in Python, but `6 & 1` gives 0.
* **Setting with `=` or `+`.** `x = mask` deletes the other bits. `x + mask` gives a wrong result if the bit is already set.
* **Being surprised by `~`.** `~5` is -6 in Python, because the numbers have no fixed width. For a byte, write `~5 & 0xFF`, which is 250.
* **Counting bits from 1.** The bit on the far right is bit 0 and has the value 1.

## Try it yourself

Three drills. Do the first one on paper only.

1. **Simplify.** Simplify (A + B)·(A + B') with the laws. *Expected:* `A`.
2. **Masks by hand.** x = `01101100`. Set bit 0, clear bit 3, toggle bit 7. *Expected:* `11100101`.
3. **Pack a time.** Pack 14 hours and 35 minutes into one number with `hours << 6 | minutes`, and unpack it again. *Expected:*
   `931`, and back `14` and `35`.

In the third drill ask yourself why it is 6 places: minutes go up to 59, and 2⁶ is 64.

## Mini assignment

A sluice gate may open if the water level is high, the emergency stop is not pressed, and either the operator has confirmed or
automatic mode is on. First write this as a Boolean expression with four letters. Then write the condition for "the gate must
**stay closed**", first with one NOT in front, and then without a NOT in front of a bracket, using De Morgan step by step. Prove with
the function `same` that both versions agree in all 16 rows. Finally store the four inputs in one byte with named masks, and write a function
`may_open(status)`.

## Summary

* A truth table with 2ⁿ rows shows all cases and proves that two expressions are equal.
* De Morgan: if NOT moves into the bracket, AND becomes OR, and OR becomes AND.
* `|` sets, `& ~` clears, `^` toggles, `&` tests. The mask for bit n is `1 << n`.
* A shift by n places to the left multiplies by 2ⁿ, to the right it divides and drops the rest.
* Next you will see how the CPU uses such operations to run a program, step by step.
