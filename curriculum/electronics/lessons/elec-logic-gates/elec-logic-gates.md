---
id: elec-logic-gates
title: Logic Gates and Combinational Circuits
module: elec-logic-gates
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-opamps]
objectives:
  - Describe the basic gates with truth tables and know the voltage levels behind 0 and 1.
  - Turn a truth table into an expression and simplify it with Boolean rules and a Karnaugh map.
  - Build a full adder and a ripple-carry adder and extend it to subtraction.
  - Explain what multiplexers and decoders do and where a computer uses them.
challenges: [elec-logic-gates-ch-lost-carry, elec-logic-gates-ch-corner-group]
quiz:
  - type: choice
    question: The output is 1 only when exactly one of the two inputs is 1. Which gate is it?
    options: ["OR", "NAND", "XOR", "NOR"]
    answer: 2
    explanation: XOR gives 1 for different inputs. OR also gives 1 when both inputs are 1.
  - type: output
    question: What does this print for the sum and the carry of a full adder?
    code: |
      a, b, c = 1, 0, 1
      s = a ^ b ^ c
      carry = (a & b) | (c & (a ^ b))
      print(s, carry)
    answer: "0 1"
    explanation: "1 + 0 + 1 = 2, and 2 is binary 10. The sum bit is 0 and the carry is 1."
  - type: choice
    question: Which expression is the same as NOT (A AND B)?
    options:
      - "(NOT A) OR (NOT B)"
      - "(NOT A) AND (NOT B)"
      - "A OR B"
      - "NOT A AND B"
    answer: 0
    explanation: "De Morgan: when NOT moves into the bracket, each input is inverted and AND becomes OR."
  - type: choice
    question: Why are the columns of a Karnaugh map in the order 00, 01, 11, 10?
    options:
      - "Because the binary numbers count upwards in this order"
      - "Because 11 is the most frequent case"
      - "Because the ones then always end up in the first row"
      - "Because neighbouring fields then differ in only one variable"
    answer: 3
    explanation: This is Gray code. If two neighbours are both 1, the variable that changes does not matter and can be removed.
  - type: output
    question: A 4-to-1 multiplexer has the select inputs S1 and S0. What does this print?
    code: |
      inputs = [0, 1, 1, 0]
      s1, s0 = 1, 0
      print(s1 * 2 + s0, inputs[s1 * 2 + s0])
    answer: "2 1"
    explanation: The select bits 10 are the number 2, so input I2 is connected to the output. Its value is 1.
  - type: choice
    question: A 74HC gate runs from 5 V. A 3.3 V microcontroller drives its input. What is the problem?
    options:
      - "None, because everything above 2.5 V counts as 1"
      - "3.3 V is too much for a 5 V input and destroys it"
      - "The input needs about 3.5 V for a safe 1, so 3.3 V is not guaranteed"
      - "The gate then inverts the signal"
    answer: 2
    explanation: 74HC inputs need about 70 percent of the supply. The 74HCT family accepts 2.0 V as 1 and fits here.
  - type: choice
    question: How many outputs of a normal 3-to-8 decoder are active at the same time?
    options: ["Three", "One", "Eight", "It depends on the input number"]
    answer: 1
    explanation: A decoder activates exactly the output whose number is at the input. Memories use this to select one row.
exercise:
  prompt: >
    Three judges vote. The result F should be 1 when at least two of them vote 1. The program tests all eight cases and
    counts how often F is 1. Correct is `4`, but the expression is wrong. Fix it using only `&` and `|`.
  language: python
  starter: |
    count = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                f = (a & b) | c
                count += f
    print(count)
  expectedOutput: "4"
  hint: Write down the pairs of judges that are enough for a majority. There are three pairs.
  solution: |
    count = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                f = (a & b) | (a & c) | (b & c)
                count += f
    print(count)
---

## Why it matters

Every `if`, every `+` and every memory access in your program ends in circuits that know only two voltages. These circuits consist of **logic
gates**. If you can build an adder from gates, the processor is no longer magic. The same skill helps outside the chip as well: it
simplifies long conditions in code, and it is a standard topic in university exams and technical job tests.

## The simple explanation

A gate is a small circuit made of transistors. Its inputs and its output are either **high** (1) or **low** (0).

| A B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|
| 0 0 | 0 | 0 | 0 | 1 | 1 |
| 0 1 | 0 | 1 | 1 | 1 | 0 |
| 1 0 | 0 | 1 | 1 | 1 | 0 |
| 1 1 | 1 | 1 | 0 | 0 | 0 |

**NOT** has one input and inverts it. **NAND** alone is enough to build every other gate, and so is NOR. That is why they are called **universal** gates.

In formulas we write AND as `A·B`, OR as `A + B` and NOT as `A'`. Three rules do most of the work:

* `A·B + A·B' = A`: if B changes nothing, B can go.
* `A + A·B = A`: the part `A·B` is already included.
* De Morgan: `(A·B)' = A' + B'` and `(A + B)' = A'·B'`.

A circuit whose output depends **only on the present inputs** is called **combinational**. The design always follows the same path:

1. Write the **truth table**: every input combination and the wanted output.
2. For each row with a 1, write one AND term. Join all terms with OR. This is the **sum of products**.
3. Simplify it with the rules above or with a **Karnaugh map** (K-map).
4. Draw the circuit and test every row.

In a K-map, neighbouring fields differ in only one variable. You circle groups of 1, 2, 4, 8 or 16 ones, as large as possible. In each group the variables that
change disappear. The map also wraps around: the left edge is next to the right one, and the top next to the bottom.

**Real voltages.** A 74HC gate on 5 V reads an input as 1 from about 3.5 V (70 percent of the supply) and as 0 below about 1.5 V (30 percent). In between,
nothing is guaranteed. An open input is neither 0 nor 1: it picks up noise. Tie every unused input to 0 V or to the supply.

## Real-world analogy

A bank locker opens only with the customer's key AND the bank's key. A classroom with two doors can be entered through one OR the other. The light on a staircase
with two switches is XOR: moving either switch changes the light. A combinational circuit is a set of such rules without memory. It does not matter
who came yesterday, only which keys are in the locks now.

## Visual explanation

Task: a digit display receives a 4-bit number A B C D (A counts 8, D counts 1). An alarm F should light if the number is not a decimal digit, that is, for 10 to 15.

```text
            C D                          number in each field
  A B    00  01  11  10                  00  01  11  10
  00      0   0   0   0                   0   1   3   2
  01      0   0   0   0                   4   5   7   6
  11    [ 1   1   1   1 ]  <- group 1    12  13  15  14
  10      0   0 [ 1   1 ]  <- group 2     8   9  11  10

  group 1: row A B = 11                       C and D change      ->  A·B
  group 2: rows 11 and 10, columns 11 and 10  B and D change      ->  A·C
  (group 2 uses the two ones above it as well: fields 15, 14, 11, 10)

  F = A·B + A·C
```

Six rows with four variables each have become two short terms. With De Morgan the same circuit needs only three NAND gates:

```text
  A ---+-----[        ]
       |     [ NAND 1 ]-----+
  B ---|-----[        ]     |
       |                    +---[        ]
       |                        [ NAND 3 ]---- F
       |                    +---[        ]
       +-----[        ]     |
             [ NAND 2 ]-----+
  C ---------[        ]
```

## Code example

Python can check a simplification completely, because there are only 16 cases:

```python
from itertools import product

def nand(x, y):
    return 1 - (x & y)

errors = 0
print("number  wanted  K-map  NAND")
for a, b, c, d in product((0, 1), repeat=4):
    number = 8 * a + 4 * b + 2 * c + d
    wanted = int(number >= 10)
    kmap = (a & b) | (a & c)
    gates = nand(nand(a, b), nand(a, c))
    errors += (kmap != wanted) + (gates != wanted)
    if number in (0, 7, 9, 10, 12, 15):
        print(f"{number:6} {wanted:7} {kmap:6} {gates:5}")
print("errors in all 16 rows:", errors)
```

Output:

```text
number  wanted  K-map  NAND
     0       0      0     0
     7       0      0     0
     9       0      0     0
    10       1      1     1
    12       1      1     1
    15       1      1     1
errors in all 16 rows: 0
```

## Step-by-step walkthrough

1. `product((0, 1), repeat=4)` produces all 16 input combinations, in the same order as a truth table.
2. `8 * a + 4 * b + 2 * c + d` calculates the number from the bits with their place values.
3. `wanted` comes directly from the task. It is important that it does not use the formula we want to test.
4. `kmap` is the simplified expression. `&` works on bits, unlike `and`, and returns 0 or 1 here.
5. `nand(nand(a, b), nand(a, c))` is the circuit with three NAND gates. Why is it the same? By De Morgan, a NAND of two inverted terms is the OR of the terms.
6. The counter stays at 0, so all three descriptions agree in every row. One 74HC00 chip contains four NAND gates, so it is enough for the alarm.
7. D does not appear in the formula. The last bit never decides whether a number is above 9.

## Another worked example

Now the most famous combinational circuit, the **adder**. A **half adder** adds two bits: sum = A XOR B, carry = A AND B. A **full adder** also takes the carry from the
position to its right. Several full adders in a row form a **ripple-carry adder**:

```text
   A3 B3      A2 B2      A1 B1      A0 B0
    |  |       |  |       |  |       |  |
  [ FA 3 ]<--[ FA 2 ]<--[ FA 1 ]<--[ FA 0 ]<-- mode (0 = add, 1 = subtract)
    |   |        |          |          |
 carry  S3       S2         S1         S0
```

```python
def full_adder(a, b, c):
    half = a ^ b
    return half ^ c, (a & b) | (c & half)

def add_sub(x, y, subtract=0, bits=4):
    carry, result = subtract, 0
    for i in range(bits):                       # from the lowest bit to the highest
        a = (x >> i) & 1
        b = ((y >> i) & 1) ^ subtract           # XOR inverts b when subtract is 1
        s, carry = full_adder(a, b, carry)
        result |= s << i
    return result, carry

for x, y, sub in [(6, 7, 0), (9, 8, 0), (9, 4, 1), (3, 5, 1)]:
    result, carry = add_sub(x, y, sub)
    print(f"{x} {'-' if sub else '+'} {y} = {result:04b} ({result}), carry {carry}")

good = sum(add_sub(x, y)[0] + 16 * add_sub(x, y)[1] == x + y for x in range(16) for y in range(16))
print("correct additions:", good, "of 256")
```

What is new here:

* `9 + 8 = 0001 (1), carry 1`: four bits hold at most 15. The carry is worth 16, and 16 + 1 = 17. If a program ignores it, it has an **overflow**.
* Subtraction needs no new circuit. XOR gates invert B, and the mode bit adds 1 as the first carry. That is the **two's complement**. `9 - 4 = 0101 (5), carry 1`.
* `3 - 5 = 1110 (14), carry 0`. The carry 0 means "borrowed", and 1110 is -2 in two's complement.
* The last line confirms `256 of 256`. For a circuit with few inputs, testing everything is better than testing a sample.
* The carry has to run through all the stages. In a 74HC circuit each gate needs roughly 10 nanoseconds. Fast processors therefore calculate the carries in advance (**carry look-ahead**).

Two more building blocks appear in every computer:

* A **multiplexer** connects one of several inputs to one output. The select bits decide which. In code: `inputs[select]`. A processor uses it to choose the source of a value.
* A **decoder** does the reverse. It turns a number into exactly one active line. With 3 address bits it selects 1 of 8 memory chips or rows.

## Common mistakes

* **Columns in the order 00, 01, 10, 11.** Then neighbours differ in two variables and the groups are wrong.
* **Groups of 3 or 6.** Only powers of two are allowed. Overlapping is allowed and often useful.
* **Missing the wrap-around.** Two ones at the left and right edge form one group, and so do the four corners.
* **Confusing OR and XOR.** They differ only in the row 1 1, so a quick test often misses the error.
* **Leaving inputs open.** The output of a CMOS gate then changes at random, and the chip can draw more current.
* **Connecting two outputs.** If one drives 1 and the other 0, this is a short circuit. Combine signals with a gate.
* **Mixing 3.3 V and 5 V blindly.** 3.3 V may be too low for a 74HC input on 5 V, and 5 V can destroy a 3.3 V pin.

## Try it yourself

1. **De Morgan.** Write a truth table by hand for `(A + B)'` and for `A'·B'`. Then compare both in Python for all four cases. *Expected:* both give `1, 0, 0, 0` for 00, 01, 10, 11.
2. **K-map.** F(A, B, C) is 1 for the numbers 1, 3, 5, 6 and 7 (A counts 4). Draw the map and simplify. *Expected:* `F = C + A·B`.
3. **Adder.** Add 1011 and 0111 on paper with all carries, then check with `add_sub(11, 7)`. *Expected:* `0010` with carry `1`, so 18.

After each simplification, test every row. A single wrong group is easy to overlook on paper and impossible to overlook in a loop.

## Mini assignment

Design a warning lamp for a small workshop. It should light when the machine runs (M) and either the cover is open (C) or the temperature is too high (T).

1. Write the truth table with eight rows and the sum of products.
2. Simplify with a K-map. Then rewrite the expression so that it uses only NAND gates.
3. Check all eight rows in Python.
4. Build it on a breadboard with a 74HC00 on 5 V from USB: three push buttons between +5 V and the inputs, a 10 kilo-ohm resistor from each input to 0 V, and an LED with 1 kilo-ohm at the output. Tie the inputs of the unused gate to 0 V and
   put 100 nF next to the supply pins. Or use a free logic simulator.

Submit the truth table, the K-map, the circuit and a photo or screenshot of two rows. This is an exercise and not a safety device: real machines use certified safety parts.

## Summary

* Gates calculate with two voltage ranges. The families have different limits for 0 and 1.
* The path is always truth table, sum of products, simplification, circuit, complete test.
* In a K-map, large groups remove variables. The edges are neighbours.
* A full adder gives sum and carry. With XOR gates the same circuit also subtracts.
* Multiplexers choose, decoders activate exactly one line.
* So far the circuits forget everything. Next come **flip-flops**, which can remember.
