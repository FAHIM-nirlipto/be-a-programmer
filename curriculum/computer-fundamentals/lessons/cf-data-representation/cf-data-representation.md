---
id: cf-data-representation
title: "How Data Becomes Bits"
module: cf-data-representation
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [cf-number-systems]
objectives:
  - Write negative whole numbers in two's complement and predict when a result overflows.
  - Explain sign, exponent and fraction of a floating-point number, and why 0.1 + 0.2 is not exactly 0.3.
  - Explain the difference between a character, its Unicode code point and its UTF-8 bytes.
  - Calculate the size of an uncompressed image or sound and convert between GB and GiB.
challenges: [cf-data-representation-ch-twos-complement, cf-data-representation-ch-predict-stored]
quiz:
  - type: choice
    question: What is -6 as an 8-bit number in two's complement?
    options: ["10000110", "11111001", "11111010", "00000110"]
    answer: 2
    explanation: "6 is 00000110. Turn every bit around to get 11111001, then add 1 to get 11111010. The first option only sets the sign bit, and the second one forgets the 1."
  - type: output
    question: What does this print?
    code: |
      bits = "11110000"
      value = int(bits, 2)
      if bits[0] == "1":
          value -= 2 ** len(bits)
      print(value)
    answer: "-16"
    explanation: "Without a sign the bits are 240. The first bit is 1, so we subtract 256: 240 - 256 = -16."
  - type: choice
    question: What range does a signed 8-bit number have?
    options:
      - "-128 to 127"
      - "-127 to 128"
      - "-255 to 255"
      - "0 to 255"
    answer: 0
    explanation: "256 patterns are divided into 128 negative ones, and 128 for zero and the positive ones. Zero takes one, so the largest is 127."
  - type: output
    question: What does this print?
    code: |
      print(0.5 + 0.25 == 0.75)
      print(0.1 + 0.2 == 0.3)
      print(round(0.1 + 0.2, 2) == 0.3)
    answer: |
      True
      False
      True
    explanation: "0.5, 0.25 and 0.75 are sums of powers of two and are stored exactly. 0.1, 0.2 and 0.3 are not, and their small errors do not fit together. Rounding to two places gives the number closest to 0.3 again."
  - type: choice
    question: A text field in a database allows 30 bytes and stores UTF-8. How many Bangla letters such as ক fit at most?
    options: ["30", "15", "7", "10"]
    answer: 3
    explanation: "The Bangla letters need three bytes each in UTF-8, so 30 / 3 = 10. A vowel sign such as া is a code point of its own and also needs three bytes."
  - type: output
    question: An image has 200 x 100 pixels and 3 bytes for each pixel. What does this print?
    code: |
      width, height, bytes_per_pixel = 200, 100, 3
      print(width * height * bytes_per_pixel / 1000, "KB")
    answer: "60.0 KB"
    explanation: "20,000 pixels x 3 bytes = 60,000 bytes. Divided by 1000 that is 60 KB. A JPEG file of the same picture is smaller because it is compressed."
  - type: choice
    question: You buy a drive with 1 TB. An operating system that counts in powers of 1024 shows about 931 GB. What happened?
    options:
      - "The seller lied about 69 GB"
      - "The same number of bytes is divided by another unit; 931 GiB is 1 TB"
      - "The operating system occupies 69 GB on every new drive"
      - "The drive has bad areas, which were removed"
    answer: 1
    explanation: "1 TB = 10 to the power of 12 bytes. Divided by 2 to the power of 30 this gives about 931. The unit is GiB, but it is often labelled GB."
exercise:
  prompt: >
    A thermometer sends its value as one byte in two's complement. The byte `11110110` means `-10`, but the program prints
    246. Add the missing step for bytes with the sign bit, so that the program prints `-10`.
  language: python
  starter: |
    byte = "11110110"
    value = int(byte, 2)
    print(value)
  expectedOutput: "-10"
  hint: The first bit is worth -128 and not +128. The difference between the two is 256.
  solution: |
    byte = "11110110"
    value = int(byte, 2)
    if value >= 128:
        value -= 256
    print(value)
---

## Why it matters

A freezer reports 246 degrees. A bill is one paisa wrong. A name in Bangla arrives as `à¦•à¦²à¦®`. Three different bugs with one
cause: bits have no meaning of their own. The program that reads them decides whether they are a number, a letter or a
colour, and here it decided wrongly.

The consequences can be large. In 1996 the first flight of the European rocket Ariane 5 failed after a 64-bit
floating-point value was converted to a 16-bit signed integer and did not fit. After this lesson you will see such a
conversion and ask at once: "What is the largest value that can arrive here?"

## The simple explanation

**Negative whole numbers: two's complement.** With 8 bits there are 256 patterns. To include negative numbers, we give the
first bit a **negative** place value: -128 instead of +128. All other places stay the same. So `11111011` is
-128 + 64 + 32 + 16 + 8 + 2 + 1 = -5.

To write a negative number by hand: write the positive number, turn all bits around, add 1.

```text
   5  =  0000 0101
 turn    1111 1010
 add 1   1111 1011  =  -5
```

The advantage is that the same adding circuit works for all numbers: `0000 0101` + `1111 1011` = `1 0000 0000`. The ninth
bit is lost, and zero remains. With n bits the range is -2ⁿ⁻¹ to 2ⁿ⁻¹ - 1, which is -128 to 127 for a byte. If a result is outside,
it wraps around: this is **overflow**. In a signed byte 127 + 1 becomes -128. Python's own integers grow as needed, but Java's
`int`, database columns and sensor bytes do not.

**Numbers with a point: floating point.** The idea is the scientific notation, 6.02 × 10²³, but with base 2. The common format IEEE 754
stores a **sign**, an **exponent** and a **fraction**. Take 5.75 in 32 bits: 5.75 = 101.11₂ = 1.0111₂ × 2². The sign is 0. The
exponent is stored as 2 + 127 = 129 = `10000001`. The fraction is `0111`, filled up with zeros. The 1 before the point is
always there, so it is not stored.

Python uses 64 bits, which gives about 15 to 17 significant decimal digits. In the last lesson you saw that 0.1 never ends in
binary. So it must be cut and rounded. The stored number is only very close to 0.1, and small errors appear in sums.

**Text: Unicode.** Every character has a number, the **code point**. `A` is U+0041, which is 65, and `ক` is U+0995. An
**encoding** says how the number becomes bytes. **UTF-8** uses one byte for the old ASCII characters, three for Bangla letters, and four for
most emoji. Seen as numbers, `A` (65) and `a` (97) differ by exactly one bit, 32.

**Pictures** are a grid of pixels. Usually each pixel has one byte each for red, green and blue. **Sound** is measured thousands of times per
second, and each measurement, a **sample**, is stored as a number. Files such as JPEG and MP3 are smaller because
they are compressed and leave out what we hardly notice.

**Units.** KB, MB, GB mean 1000, 1000², 1000³ bytes. KiB, MiB, GiB mean 1024, 1024², 1024³.

## Real-world analogy

Bits are like an unlabelled jar with white powder in the kitchen. Salt, sugar or washing powder? The powder does not tell you. You
need the label. In a computer the label is the data type, the file format or the encoding. A byte `11110110` is 246 with the
label "unsigned", -10 with the label "signed", and a part of a letter with the label "UTF-8".

Two's complement resembles an old mileage counter with three digits. From 000 one step backwards shows 999. So 999 can play the
role of -1, and adding 1 brings you back to 000.

## Visual explanation

```text
 one byte, two readings
 place value (signed)  -128  64  32  16   8   4   2   1
                          1   1   1   1   0   1   1   0
 signed:    -128 + 64 + 32 + 16 + 4 + 2 = -10
 unsigned:   128 + 64 + 32 + 16 + 4 + 2 = 246

 5.75 as a 32-bit floating-point number
 +---+----------+-------------------------+
 | 0 | 10000001 | 01110000000000000000000 |
 +---+----------+-------------------------+
 sign  exponent   fraction (23 bits)
       129 - 127 = 2     1.0111 x 2^2 = 101.11 = 5.75

 the letter ক    code point U+0995 = 0000 1001 1001 0101
 UTF-8 frame     1110xxxx   10xxxxxx   10xxxxxx
 filled          11100000   10100110   10010101   = E0 A6 95
```

## Code example

```python
import struct

def to_bits(n, size):
    """Two's complement: negative numbers use the upper half of the patterns."""
    low, high = -2 ** (size - 1), 2 ** (size - 1) - 1
    if not low <= n <= high:
        return "overflow"
    return f"{n % 2 ** size:0{size}b}"

for n in (5, -5, 127, 128, -128):
    print(n, "->", to_bits(n, 8))

raw = struct.unpack(">I", struct.pack(">f", 5.75))[0]
bits = f"{raw:032b}"
print("5.75:", bits[0], bits[1:9], bits[9:])
print("0.1 + 0.2 =", 0.1 + 0.2)

word = "কলম"
print("characters:", len(word), "bytes:", len(word.encode("utf-8")))
print("first letter:", hex(ord(word[0])), word[0].encode("utf-8").hex(" "))
```

Output:

```text
5 -> 00000101
-5 -> 11111011
127 -> 01111111
128 -> overflow
-128 -> 10000000
5.75: 0 10000001 01110000000000000000000
0.1 + 0.2 = 0.30000000000000004
characters: 3 bytes: 9
first letter: 0x995 e0 a6 95
```

## Step-by-step walkthrough

1. `to_bits` checks the range first. For 8 bits it is -128 to 127. That is why 128 gives `overflow`, although -128 is fine.
2. `n % 2 ** size` moves a negative number to the upper half: -5 % 256 = 251, and 251 is `11111011`. It is the same
   pattern as in our hand calculation.
3. `struct.pack(">f", 5.75)` stores the number in 4 bytes, and `unpack(">I", ...)` reads the same bytes as a whole number. The bits do not
   change, only the label does. The three parts match the calculation by hand.
4. `0.1 + 0.2` shows the rounding. This is not a mistake of Python; other languages that use the same 64-bit format get the same value.
5. `len(word)` counts code points, and `len(word.encode("utf-8"))` counts bytes. A database column or a network message may be
   limited in bytes.
6. `ord` gives the code point as a number, here 0x995. The bytes `e0 a6 95` are the ones from the drawing.

## Another worked example

How much space does a school need for photos and recordings before compression? By hand: a Full HD photo has
1920 × 1080 = 2,073,600 pixels. With 3 bytes each this is 6,220,800 bytes, about 6.2 MB. One second of CD-quality sound has
44,100 samples × 2 bytes × 2 channels = 176,400 bytes.

```python
photo = 1920 * 1080 * 3
print(f"photo: {photo} bytes = {photo / 1000**2:.1f} MB = {photo / 1024**2:.1f} MiB")

second = 44100 * 2 * 2
lesson = second * 60 * 40
print(f"40 minutes of sound: {lesson / 1000**2:.0f} MB")

drive = 500 * 1000**3
print(f"500 GB drive: {drive / 1024**3:.1f} GiB, room for {drive // photo} photos")

prices = [0.10] * 3
print("sum in taka:", sum(prices), sum(prices) == 0.30)
paisa = [10] * 3
print("sum in paisa:", sum(paisa), sum(paisa) == 30)
```

Output:

```text
photo: 6220800 bytes = 6.2 MB = 5.9 MiB
40 minutes of sound: 423 MB
500 GB drive: 465.7 GiB, room for 80375 photos
sum in taka: 0.30000000000000004 False
sum in paisa: 30 True
```

What is new here:

* **Size = number of values × bytes per value.** This one formula works for pictures, sound and tables. Only the
  names of the factors change.
* The same photo is 6.2 MB or 5.9 MiB. Neither is wrong, but a report must say which unit it uses.
* **Money belongs in whole numbers** of the smallest unit, here paisa, or in a decimal type. Then `==` is safe.
* Real files are smaller. A JPEG of this photo may need a tenth of the space, depending on the picture and the quality.

## Common mistakes

* **"The first bit is only a minus sign."** `10000101` is not -5. It is -128 + 5 = -123. Use the place value -128, or turn the bits and add
  1.
* **Forgetting to fill up to the full width before you turn the bits.** 5 as `101` turned is `010`, and that is useless. Write
  `00000101` first.
* **Comparing floats with `==`.** Compare with a tolerance, `abs(a - b) < 0.000001` or `math.isclose(a, b)`, or use whole
  numbers.
* **"One character is one byte."** That is true only for ASCII. Cutting a UTF-8 text after a fixed number of bytes can cut a letter into
  pieces.
* **Reading UTF-8 bytes with another encoding.** Then `কলম` looks like `à¦•à¦²à¦®`. The data is usually still fine; the
  reader uses the wrong label.
* **Mixing GB and GiB in one calculation.** For large drives the difference is about 7%.

## Try it yourself

Three drills, first on paper and then in Python.

1. **Two's complement.** Write -20 with 8 bits, and read `10011100` as a signed byte. *Expected:* `11101100` and `-100`.
2. **Characters and bytes.** How many code points and how many UTF-8 bytes has the text `ঢাকা 1000`? Remember that া is a code
   point of its own and that space and digits are ASCII. *Expected:* `9` and `17`.
3. **Sound.** One minute of a telephone recording: 8000 samples per second, 1 byte for each, 1 channel. *Expected:* `480000`
   bytes, which is 480 KB.

If you count a different number of bytes in drill 2, write the code points in a row and put 3 or 1 below each.

## Mini assignment

Write a program `label.py` that receives one byte as eight characters, for example `11000011`, and prints four readings of it:
unsigned number, signed number, hexadecimal, and the brightness of a grey pixel in percent (0 is black, 255 is white). Test it with
`00000000`, `01111111`, `10000000` and `11111111`, and calculate all expected values on paper first. Then write three
sentences for a friend who does not program: why can the same eight bits mean four things, and who decides?

## Summary

* Bits have no meaning without a type, a format or an encoding.
* In two's complement the first place is negative: -128 for a byte. The range is -128 to 127, and beyond it there is overflow.
* Floating point stores sign, exponent and fraction. Many decimal fractions are only approximately right, so use
  tolerance or whole numbers.
* Unicode gives each character a number, and UTF-8 writes it with 1 to 4 bytes. A Bangla letter needs 3.
* Size is the number of values times the bytes for each. GB counts in thousands, GiB in steps of 1024.
* Next you will calculate with single bits: Boolean algebra and masks.
