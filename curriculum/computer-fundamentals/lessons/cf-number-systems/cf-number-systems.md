---
id: cf-number-systems
title: "Number Systems"
module: cf-number-systems
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [cf-hardware-parts]
objectives:
  - Explain place value and read a number in any base.
  - Convert decimal numbers to binary, octal and hexadecimal by repeated division, and back again.
  - Switch between binary, octal and hexadecimal by grouping bits, without going through decimal.
  - Convert a decimal fraction to binary and recognise when it never ends.
challenges: [cf-number-systems-ch-any-base, cf-number-systems-ch-card-reader]
quiz:
  - type: choice
    question: What is binary 110101 in decimal?
    options: ["43", "53", "65", "106"]
    answer: 1
    explanation: "32 + 16 + 0 + 4 + 0 + 1 = 53. The answer 43 comes from reading the bits from the wrong side."
  - type: output
    question: What does this print?
    code: |
      n = 26
      digits = ""
      while n > 0:
          digits = str(n % 2) + digits
          n = n // 2
      print(digits)
    answer: "11010"
    explanation: "The remainders are 0, 1, 0, 1, 1. Each new one is put in front, so the last remainder becomes the first digit: 11010 = 16 + 8 + 2 = 26."
  - type: choice
    question: Which hexadecimal number is binary 0010 1111 1010?
    options: ["2FA", "2EA", "21510", "5F2"]
    answer: 0
    explanation: "Take groups of four bits: 0010 = 2, 1111 = F, 1010 = A. The wrong answer 21510 writes 15 and 10 as two decimal digits each."
  - type: choice
    question: Which of these can NOT be an octal number?
    options: ["777", "10", "640", "185"]
    answer: 3
    explanation: Octal has only the digits 0 to 7, so the 8 is not possible. The number 10 is allowed in every base; in octal it means eight.
  - type: output
    question: int(text, base) reads a text in the given base. What does this print?
    code: |
      print(int("10", 2), int("10", 8), int("10", 10), int("10", 16))
    answer: "2 8 10 16"
    explanation: "In every base, 10 means one times the base plus zero. So the same two characters mean 2, 8, 10 or 16."
  - type: choice
    question: How many different values can you write with 8 bits, and what is the largest one if you start at 0?
    options:
      - "255 values, the largest is 256"
      - "128 values, the largest is 127"
      - "256 values, the largest is 255"
      - "16 values, the largest is 15"
    answer: 2
    explanation: "Every bit doubles the number of patterns: 2 to the power of 8 is 256. Zero uses one of them, so the largest value is 255."
  - type: output
    question: This converts a fraction by doubling. What does it print?
    code: |
      f = 0.375
      bits = ""
      while f > 0:
          f = f * 2
          bits += str(int(f))
          f = f - int(f)
      print("0." + bits)
    answer: "0.011"
    explanation: "0.375 x 2 = 0.75 gives 0. 0.75 x 2 = 1.5 gives 1, rest 0.5. 0.5 x 2 = 1.0 gives 1, rest 0. So 0.011, that is 1/4 + 1/8."
exercise:
  prompt: >
    The program should convert the binary text `101101` to decimal, `45`, without `int(text, 2)`. The loop goes from left
    to right, but the step is wrong: it adds the digits instead of using place value. Fix it.
  language: python
  starter: |
    text = "101101"
    value = 0
    for digit in text:
        value = value + int(digit)
    print(value)
  expectedOutput: "45"
  hint: When a new digit comes on the right, all earlier digits move one place to the left. In base 2, what does that do to their value?
  solution: |
    text = "101101"
    value = 0
    for digit in text:
        value = value * 2 + int(digit)
    print(value)
---

## Why it matters

A web designer writes `#0891B2`, a network engineer writes `255.255.255.0`, a Linux administrator writes `chmod 640`, and an error
message shows `0xC0000005`. All of them write numbers, only not in the way you learned at school. If you can move between
the number systems, these texts stop being magic.

In exams this topic brings safe marks, because every answer can be checked. In daily work it saves hours: many bugs with
cards, sensors and files are nothing more than a hexadecimal number that somebody read as decimal.

## The simple explanation

**Place value.** In the decimal number 347, the 3 does not mean three. It means three hundreds: 3 × 100 + 4 × 10 + 7 × 1. Each
place is worth ten times the place to its right, because we have ten digits. A number system with another **base** works
in the same way; only the ten is replaced.

| System | Base | Digits | Place values from the right |
|---|---|---|---|
| Binary | 2 | 0, 1 | 1, 2, 4, 8, 16, 32, 64, 128 |
| Octal | 8 | 0 to 7 | 1, 8, 64, 512 |
| Decimal | 10 | 0 to 9 | 1, 10, 100, 1000 |
| Hexadecimal | 16 | 0 to 9, then A = 10, B = 11, C = 12, D = 13, E = 14, F = 15 | 1, 16, 256, 4096 |

When there is a risk of confusion, we write the base as a small number, 101₂ or 2F₁₆. Programs use prefixes:
`0b101`, `0o17`, `0x2F`.

**Why binary?** A switch with two states is easy to build and hard to misread. **Why hexadecimal?** Long rows of bits are hard for
people. Four bits have 16 patterns, exactly as many as there are hexadecimal digits, so one hex digit replaces four bits. One
octal digit replaces three.

**Any base to decimal:** multiply each digit by its place value and add. 2F₁₆ = 2 × 16 + 15 × 1 = 47.

**Decimal to any base:** divide by the base again and again, and write down the remainders. Read them **from the last to the
first**.

```text
 181 to binary                 181 to hexadecimal
 181 / 2 = 90  remainder 1     181 / 16 = 11  remainder 5
  90 / 2 = 45  remainder 0      11 / 16 =  0  remainder 11 = B
  45 / 2 = 22  remainder 1     read upwards: B5
  22 / 2 = 11  remainder 0
  11 / 2 =  5  remainder 1     181 to octal
   5 / 2 =  2  remainder 1     181 / 8 = 22  remainder 5
   2 / 2 =  1  remainder 0      22 / 8 =  2  remainder 6
   1 / 2 =  0  remainder 1       2 / 8 =  0  remainder 2
 read upwards: 10110101        read upwards: 265
```

Check: 128 + 32 + 16 + 4 + 1 = 181. Always check, it takes ten seconds.

**Fractions.** To the right of the point the places are worth 1/2, 1/4, 1/8 and so on. To convert, **multiply** by 2 and take the
whole part, from the first to the last. For 0.625: 0.625 × 2 = 1.25 gives 1, 0.25 × 2 = 0.5 gives 0, 0.5 × 2 = 1.0 gives 1. So
0.625 = 0.101₂. Some fractions never end. 0.1 becomes 0.000110011001100..., and this will be important in the next lesson.

## Real-world analogy

Think of packing eggs. In decimal you pack in tens: ten eggs in a box, ten boxes in a crate. In binary each next container
holds only two of the smaller ones. The number of eggs on the table never changes; only the way of packing and the label on
it change. 181 eggs are 181 eggs, whether the label says 181, 265 or B5.

Repeated division is the packing itself. "How many full boxes, and how many are left over?" The eggs that are left over are the
last digit. That is why the remainders come in reverse order.

## Visual explanation

Moving between binary, hexadecimal and octal needs no arithmetic, only groups. Start **from the right**, and fill
up with zeros on the left.

```text
 place value   128  64  32  16   8   4   2   1
 bits            1   0   1   1   0   1   0   1      = 181

 groups of 4   [ 1   0   1   1 ][ 0   1   0   1 ]
 hexadecimal          B                5            = B5

 groups of 3 [ 0   1   0 ][ 1   1   0 ][ 1   0   1 ]
 octal             2            6            5      = 265
```

## Code example

The function below is the hand method. It also prints each step, so you can compare it with your paper.

```python
DIGITS = "0123456789ABCDEF"

def to_base(n, base):
    if n == 0:
        return "0"
    text = ""
    while n > 0:
        quotient, remainder = divmod(n, base)
        print(f"  {n} / {base} = {quotient} remainder {DIGITS[remainder]}")
        text = DIGITS[remainder] + text
        n = quotient
    return text

def to_decimal(text, base):
    value = 0
    for digit in text:
        value = value * base + DIGITS.index(digit)
    return value

result = to_base(181, 16)
print("181 in base 16:", result)
print("and back:", to_decimal(result, 16))
print("binary 10110101:", to_decimal("10110101", 2))
print("Python agrees:", bin(181), oct(181), hex(181))
```

Output:

```text
  181 / 16 = 11 remainder 5
  11 / 16 = 0 remainder B
181 in base 16: B5
and back: 181
binary 10110101: 181
Python agrees: 0b10110101 0o265 0xb5
```

## Step-by-step walkthrough

1. `DIGITS` is the list of symbols. The position is the value, so `DIGITS[11]` is `B`, and `DIGITS.index("B")` is 11.
2. `divmod(n, base)` gives quotient and remainder in one step: 181 / 16 is 11, remainder 5.
3. `text = DIGITS[remainder] + text` puts the new digit **in front**. That is the same as reading the remainders upwards.
4. The loop ends when the quotient is 0. The special case at the top is necessary: for `n = 0` the loop would never run, and
   the result would be an empty text.
5. `to_decimal` goes from left to right. For `B5`: first 0 × 16 + 11 = 11, then 11 × 16 + 5 = 181. Each new digit moves the
   earlier ones one place to the left.
6. The last line compares with Python's own functions. The prefixes `0b`, `0o` and `0x` say which base is used; they are not
   part of the number.

## Another worked example

A colour on a web page is three numbers from 0 to 255 for red, green and blue, each written with two hexadecimal digits. The
colour of this track is `#0891B2`. By hand, for the middle pair: 9 × 16 + 1 = 145. The program reads all three parts and shows
their bits. Then it converts two fractions.

```python
colour = "0891B2"
for name, start in (("red", 0), ("green", 2), ("blue", 4)):
    pair = colour[start:start + 2]
    value = int(pair, 16)
    print(f"{name:5} {pair} = {value:3} = {value:08b}")

def fraction_bits(f, limit):
    bits = ""
    while f > 0 and len(bits) < limit:
        f *= 2
        bits += str(int(f))
        f -= int(f)
    return "0." + bits + ("..." if f > 0 else "")

print(fraction_bits(0.625, 12))
print(fraction_bits(0.1, 12))
```

Output:

```text
red   08 =   8 = 00001000
green 91 = 145 = 10010001
blue  B2 = 178 = 10110010
0.101
0.000110011001...
```

What is new here:

* `int(pair, 16)` reads a text in base 16. The second argument is the base of the *text*. The result is an ordinary
  number, and a number has no base; only its written form has one.
* `{value:08b}` prints binary with eight places and zeros in front. Look at green: `1001 0001` are the two hex digits 9 and
  1.
* The fraction 0.625 ends after three places, because it is 5/8 and 8 is a power of two. The fraction 0.1 is 1/10. Its
  bits repeat forever, so the function needs a `limit`.

## Common mistakes

* **Reading the remainders in the wrong direction.** For whole numbers from bottom to top, for fractions from top to bottom.
  A quick check: the first digit has the largest value.
* **Grouping from the left.** 110101 is `11 0101` = 35₁₆, and not `1101 01`. Begin at the right and fill up with zeros on the
  left. For places after the point, begin at the point and fill up on the right.
* **Writing 10 to 15 as two characters.** The remainder 11 is one digit, `B`.
* **Reading the text in the wrong base.** `int("10")` and `int("10", 16)` both work without an error, and give 10 and 16.
  An error would be nicer, because then you would notice.
* **"2 to the power of 8 is 256, so the largest byte is 256."** Zero is also a value. The largest is 255.
* **Forgetting the zero in the middle.** 205₁₆ is 2 × 256 + 0 × 16 + 5 = 517. The empty place still counts.

## Try it yourself

Three drills. Work on paper first, then check with `bin()`, `oct()`, `hex()` or `int(text, base)`.

1. **There and back.** Convert decimal 156 to binary, octal and hexadecimal. *Expected:* `10011100`, `234`, `9C`.
2. **Only by grouping.** Convert `3E7` from hexadecimal to binary and then to octal, without decimal. *Expected:*
   `1111100111` and `1747`.
3. **With a point.** Convert decimal 13.375 to binary. *Expected:* `1101.011`.

If the second drill does not work, write every hex digit with exactly four bits, also the zeros in front.

## Mini assignment

Make a one-page learning sheet for yourself. Draw a table with the numbers 0 to 15 in decimal, binary with four places, octal and
hexadecimal, and look for the patterns: which column of bits changes at every step, which one every two steps? Then collect
three numbers in another base from real life, such as a colour in a web page, the MAC address of your phone (keep it private),
or an error code. Convert one byte of each by hand. Finally write a function `check(n)` that converts `n` to base 2, 8 and 16 and back
again and prints `ok` only if all three give `n`.

## Summary

* The place decides the value of a digit; the base says how much one place is worth compared with the next.
* To decimal: multiply and add. From decimal: divide and read the remainders upwards. For fractions: multiply and read
  downwards.
* One hex digit is four bits, one octal digit is three. Group from the right.
* The same characters mean different numbers in different bases, so always say the base.
* Next you will see how computers use these bits for negative numbers, fractions, text, pictures and sound.
