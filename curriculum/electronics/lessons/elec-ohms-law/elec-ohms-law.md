---
id: elec-ohms-law
title: Ohm's Law and Power
module: elec-ohms-law
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [elec-intro-safety]
objectives:
  - Calculate voltage, current or resistance when the other two are known.
  - Calculate the power a part turns into heat and choose a resistor that survives it.
  - Choose a real resistor for an LED and check the resulting current.
  - Read the colour code of a four-band resistor with its tolerance.
challenges: [elec-ohms-law-ch-led-resistor, elec-ohms-law-ch-brown-resistor]
quiz:
  - type: choice
    question: A 1 kΩ resistor has 5 V across it. What is the current?
    options: ["5 A", "5 mA", "0.2 mA", "5000 mA"]
    answer: 1
    explanation: "I = V / R = 5 V / 1000 ohm = 0.005 A = 5 mA. Volts divided by kilo-ohms gives milliamperes directly."
  - type: output
    question: What does this print?
    code: |
      volts = 6
      for ohms in [100, 200, 600]:
          print(round(volts / ohms * 1000), "mA")
    answer: |
      60 mA
      30 mA
      10 mA
    explanation: At a fixed voltage the current falls as the resistance rises. Twice the resistance gives half the current.
  - type: choice
    question: The voltage across a resistor is doubled. What happens to its power?
    options: ["It stays the same", "It doubles", "It becomes four times as large", "It is halved"]
    answer: 2
    explanation: "P = V x V / R. Double voltage also means double current, so the power grows by 2 x 2 = 4."
  - type: choice
    question: A red LED (2.0 V) runs from a 5 V supply through a resistor. Which voltage do you use to calculate the resistor current?
    options:
      - "3 V, the part that is left for the resistor"
      - "5 V, the full supply"
      - "2 V, the LED voltage"
      - "7 V, supply plus LED"
    answer: 0
    explanation: Ohm's law needs the voltage across the resistor itself. The LED keeps about 2 V, so 3 V remain.
  - type: output
    question: What does this print?
    code: |
      ma = 20
      ohms = 150
      watts = (ma / 1000) ** 2 * ohms
      print(round(watts * 1000), "mW")
    answer: "60 mW"
    explanation: "0.02 A squared is 0.0004, times 150 ohm is 0.06 W, which is 60 mW."
  - type: choice
    question: The calculation for an LED gives at least 270.5 Ω. Which E12 value do you take to stay below the chosen current?
    options: ["220 Ω", "270 Ω", "330 Ω", "390 Ω"]
    answer: 2
    explanation: 270 Ω is slightly too small, so the next larger E12 value is 330 Ω. 390 Ω would also be safe, but it wastes brightness.
  - type: choice
    question: A resistor has the bands brown, black, red, gold. What is it?
    options: ["102 Ω, 5 %", "100 Ω, 5 %", "10 kΩ, 5 %", "1 kΩ, 5 %"]
    answer: 3
    explanation: "Brown 1, black 0, red means times 100: 10 x 100 = 1000 ohm. Gold is 5 percent tolerance."
exercise:
  prompt: >
    A 470 Ω resistor is connected to 9 V. The program should print the current in milliampere and the power in milliwatt,
    `19.1 mA` and `172.3 mW`. Both formulas contain a mistake. Fix them.
  language: python
  starter: |
    volts = 9
    ohms = 470

    amps = ohms / volts
    watts = volts * ohms
    print(f"{amps * 1000:.1f} mA")
    print(f"{watts * 1000:.1f} mW")
  expectedOutput: |
    19.1 mA
    172.3 mW
  hint: Current is voltage divided by resistance, and power is voltage times CURRENT.
  solution: |
    volts = 9
    ohms = 470

    amps = volts / ohms
    watts = volts * amps
    print(f"{amps * 1000:.1f} mA")
    print(f"{watts * 1000:.1f} mW")
---

## Why it matters

The most frequent beginner question in electronics is "Which resistor do I need for this LED?". The most frequent accident is
a part that became too hot. One short formula answers the first and prevents the second. You use it in every lesson of this
track, and also outside: why a thin charging cable makes a phone charge slowly, why a phone gets warm, how long a battery
lasts. Engineers do this calculation before they switch the power on, not after they smell smoke.

## The simple explanation

For a resistor, current grows in step with voltage. Double the voltage, and you get double the current. The fixed ratio
between them is the resistance. This is **Ohm's law**:

```text
V = I x R          voltage  = current x resistance
I = V / R          current  = voltage / resistance
R = V / I          resistance = voltage / current

units:  volt = ampere x ohm        volt = milliampere x kilo-ohm
```

The second unit line saves a lot of zeros: 5 V across 2.2 kΩ is 5 / 2.2 = 2.27 mA.

`V` is always the voltage **across that one part**, not the voltage of the battery. Most wrong answers begin there.

**Power** is how much energy per second a part takes. The unit is the watt (W). A resistor turns all of it into heat.

```text
P = V x I          with Ohm's law also:   P = I x I x R      P = V x V / R
```

Every resistor has a power rating. The common small ones are made for 0.25 W. At the full rating they become very hot, so a good
habit is to use only half of it: 125 mW for a 0.25 W type.

Ohm's law does not hold for everything. An LED takes almost no current below its forward voltage, and above it the current
rises steeply. A red LED keeps about 2 V, blue and white ones about 3 V; the exact figure is in the datasheet as **forward
voltage**. The LED therefore cannot limit its own current. A resistor in series has to do it.

## Real-world analogy

Imagine a gate at a stadium. The pressure of the crowd is the voltage, the width of the gate decides the resistance, and
people per minute are the current. More pressure or a wider gate: more people get through. When a big crowd squeezes through a
narrow gate, it gets hot there. That is the power, and it depends on both: how hard they push and how many pass.

## Visual explanation

The LED circuit with the voltages written next to the parts:

```text
        +5 V
          |
         [ ]  R = 330 ohm       3.0 V across R    (5.0 - 2.0)
         [ ]                    I = 3.0 V / 330 ohm = 9.1 mA
          |
          +------ 2.0 V at this point
          |
        -----  anode
         \ /   red LED          2.0 V across the LED
        -----  cathode
          |
        GND (0 V)
```

There is only one path, so the same 9.1 mA flows through both parts.

The four colour bands of a resistor, read from the side where the bands sit closer together:

```text
   ---[ orange | orange | brown |      gold ]---
          3        3       x10         5 %            33 x 10 = 330 ohm

  0 black   1 brown   2 red    3 orange   4 yellow
  5 green   6 blue    7 violet 8 grey     9 white
  third band = number of zeros        tolerance: brown 1 %, red 2 %, gold 5 %
```

You cannot buy every value. The **E12 series** has twelve steps per decade: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, and
then the same digits times 10, 100 and so on. E24 has twice as many steps.

## Code example

First by hand. Supply 5 V from USB, red LED with 2.0 V, wanted current at most 10 mA:

```text
voltage left for R     5.0 V - 2.0 V = 3.0 V
ideal resistance       3.0 V / 10 mA = 0.3 kilo-ohm = 300 ohm
next larger E12 value  330 ohm
real current           3.0 V / 330 ohm = 9.09 mA
heat in the resistor   3.0 V x 9.09 mA = 27.3 mW     (far below 125 mW)
power in the LED       2.0 V x 9.09 mA = 18.2 mW
```

And the program that confirms it:

```python
E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]

def next_e12(ohms):
    factor = 1
    while True:
        for base in E12:
            if base * factor >= ohms:
                return base * factor
        factor *= 10

supply = 5.0
led = 2.0
max_ma = 10

ideal = (supply - led) / (max_ma / 1000)
chosen = next_e12(ideal)
amps = (supply - led) / chosen

print(f"ideal   : {ideal:.0f} ohm")
print(f"chosen  : {chosen} ohm")
print(f"current : {amps * 1000:.2f} mA")
print(f"resistor: {(supply - led) * amps * 1000:.1f} mW")
print(f"LED     : {led * amps * 1000:.1f} mW")
```

## Step-by-step walkthrough

1. `next_e12` goes through the twelve digits, first times 1, then times 10, times 100. It returns the first value that is large
   enough. Values below 10 Ω are left out, which is fine for LEDs.
2. `supply - led` is the voltage across the resistor. This subtraction is the step beginners forget.
3. `max_ma / 1000` converts to ampere, because volt divided by ampere gives ohm. The output is `ideal   : 300 ohm`.
4. We round **up** to `chosen  : 330 ohm`. A larger resistor means less current, so the limit is kept.
5. The current is calculated again with the real part: `current : 9.09 mA`.
6. The two powers are 27.3 mW and 18.2 mW. Together 45.5 mW, exactly what the supply gives: 5 V × 9.09 mA. This sum is a
   good check for every circuit.

## Another worked example

You find a drawer of resistors without labels. The colour bands give the nominal value, and the tolerance gives the range in
which a measured value is still normal.

```python
DIGITS = ["black", "brown", "red", "orange", "yellow",
          "green", "blue", "violet", "grey", "white"]
TOLERANCE = {"brown": 1, "red": 2, "gold": 5}

def decode(bands):
    first, second, zeros, tol = bands.split()
    ohms = (DIGITS.index(first) * 10 + DIGITS.index(second)) * 10 ** DIGITS.index(zeros)
    return ohms, TOLERANCE[tol]

drawer = [
    ("red red brown gold", 214),
    ("yellow violet red gold", 4650),
    ("brown black orange gold", 11200),
]

for bands, measured in drawer:
    ohms, percent = decode(bands)
    low = ohms * (100 - percent) / 100
    high = ohms * (100 + percent) / 100
    verdict = "ok" if low <= measured <= high else "outside, check it"
    print(f"{ohms} ohm, {low:.0f} to {high:.0f}, measured {measured}: {verdict}")
```

What is new here:

* The position in the list `DIGITS` is the digit itself, so `index` does the whole decoding.
* The third band counts zeros: `10 ** 2` for red.
* A 220 Ω resistor may measure 209 to 231 Ω, so the 214 Ω here is normal: `220 ohm, 209 to 231, measured 214: ok`.
* The second line is `4700 ohm, 4465 to 4935, measured 4650: ok`, the third
  `10000 ohm, 9500 to 10500, measured 11200: outside, check it`. Before you throw that one away, measure it with both legs out of
  the circuit and without your fingers on the metal.

## Common mistakes

* **Using the supply voltage for the resistor.** 5 V / 330 Ω is not the LED current. Subtract the forward voltage first.
* **Mixing milliampere and ampere.** 9 V / 470 Ω = 0.019. That is ampere, so 19 mA.
* **Forgetting the square.** P = I × I × R. Twice the current heats four times as much.
* **Rounding the LED resistor down.** Then the current is above the limit you chose.
* **Ignoring the power rating.** 47 Ω at 9 V gives 1.7 W. A small 0.25 W resistor burns; it can also burn your finger.
* **Reading the bands from the wrong end.** The gold band is the last one.
* **Measuring resistance in a live circuit.** The reading is wrong, and the meter may suffer. Power off, one leg out.

## Try it yourself

Calculate by hand first, then check with Python.

1. **Unknown resistor.** 6 V across a part give 12 mA. What is the resistance? *Expected:* `500 ohm`.
2. **Blue LED.** Supply 5 V, forward voltage 3.0 V, at most 8 mA. Find the ideal and the E12 value. *Expected:* `250 ohm`, then
   `270 ohm`, real current `7.41 mA`.
3. **Too hot?** A 100 Ω resistor sits on 5 V. How much power, and is a 0.25 W type a good choice? *Expected:* `250 mW`; no, that
   is its full rating, take a 0.5 W type or a larger resistance.

If your answer has the wrong size, write volts, milliamperes and kilo-ohms in one line and see which unit does not fit.

## Mini assignment

Design a small indicator board for a 5 V USB supply with three LEDs, each with its own resistor: red (2.0 V), green (2.2 V) and
white (3.0 V). At most 8 mA per LED. Make a table with the voltage across the resistor, the ideal value, the E12 value, the real
current, the heat in the resistor and its colour bands. Then calculate the total current the board takes from USB. Write a
program that prints the same table and compare. If you build it, measure the voltage across each resistor and calculate the
current from it. That is safer than moving the meter into the circuit.

## Summary

* V = I × R, always with the voltage across that one part. Volts, milliamperes and kilo-ohms fit together.
* P = V × I. In a resistor all of it becomes heat, and it grows with the square of the current.
* LED resistor: subtract the forward voltage, divide by the current, take the next larger E12 value.
* Colour bands: digit, digit, number of zeros, tolerance.
* Use at most about half of the power rating of a resistor.
* Next you connect several resistors, and with two of them you can make any smaller voltage you need.
