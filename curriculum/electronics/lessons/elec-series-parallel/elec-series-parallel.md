---
id: elec-series-parallel
title: Series and Parallel Circuits
module: elec-series-parallel
order: 1
difficulty: beginner
minutes: 50
language: python
prerequisites: [elec-ohms-law]
objectives:
  - Tell series from parallel connections and say which quantity the parts share.
  - Reduce a mixed resistor network to one equivalent resistance and work back to every voltage and current.
  - Design a voltage divider and predict what happens when a load is connected.
  - Bring a 5 V signal down to a level that a 3.3 V pin can stand.
challenges: [elec-series-parallel-ch-network-reducer, elec-series-parallel-ch-loaded-divider]
projects: [elec-night-light]
quiz:
  - type: choice
    question: What is the same for all parts that are connected in parallel?
    options: ["The current", "The power", "The resistance", "The voltage"]
    answer: 3
    explanation: Parallel parts share the same two connection points, so they have the same voltage. The current splits between them.
  - type: choice
    question: Two resistors of 100 Ω and 300 Ω are connected in parallel. What is the equivalent resistance?
    options: ["75 Ω", "200 Ω", "400 Ω", "0.0133 Ω"]
    answer: 0
    explanation: "100 x 300 / (100 + 300) = 75 ohm. The result is always smaller than the smallest resistor. 0.0133 is 1/R, the last step was forgotten."
  - type: output
    question: What does this print?
    code: |
      supply = 10
      r1 = 3000
      r2 = 2000
      print(supply * r2 / (r1 + r2))
    answer: "4.0"
    explanation: "The lower resistor gets its share of the total resistance: 2000 / 5000 of 10 V is 4 V."
  - type: choice
    question: A divider of two 10 kΩ resistors gives 4.5 V from a 9 V battery. A 10 kΩ load is connected to the output. What happens?
    options:
      - "The output stays at 4.5 V, because the divider ratio did not change"
      - "The output falls to 3 V"
      - "The output rises to 6 V"
      - "The output falls to 0 V"
    answer: 1
    explanation: The load is parallel to the lower resistor, so 5 kΩ remain below. 9 V x 5 / 15 = 3 V. The ratio did change.
  - type: output
    question: What does this print?
    code: |
      total = 0
      for ohms in [6, 3, 2]:
          total += 1 / ohms
      print(round(1 / total, 2))
    answer: "1.0"
    explanation: "1/6 + 1/3 + 1/2 = 1, and one divided by that is 1 ohm."
  - type: choice
    question: Three identical resistors are in series. One of them is replaced by a wire. What happens to the current?
    options:
      - "It becomes 1.5 times as large"
      - "It stays the same"
      - "It falls to two thirds"
      - "It becomes zero"
    answer: 0
    explanation: The total resistance falls from 3R to 2R, so the current grows by the factor 3/2.
  - type: choice
    question: Why should an LED or a motor not be supplied from a simple voltage divider?
    options:
      - "A divider works only with alternating current"
      - "The divider would reverse the polarity"
      - "The load current changes the output voltage, and the divider itself wastes power all the time"
      - "A divider can only make a voltage higher"
    answer: 2
    explanation: A divider is good for signals that take almost no current. For a load you use a resistor made for that load, or a voltage regulator.
exercise:
  prompt: >
    Two resistors, 220 Ω and 330 Ω, are connected in parallel to 6 V. The program should print `132.0 ohm` and `45.5 mA`,
    but it treats them as a series connection. Fix it.
  language: python
  starter: |
    volts = 6
    a = 220
    b = 330

    total = a + b
    print(f"{total:.1f} ohm")
    print(f"{volts / total * 1000:.1f} mA")
  expectedOutput: |
    132.0 ohm
    45.5 mA
  hint: In parallel you add 1/R, not R. For two resistors the short form is product divided by sum.
  solution: |
    volts = 6
    a = 220
    b = 330

    total = a * b / (a + b)
    print(f"{total:.1f} ohm")
    print(f"{volts / total * 1000:.1f} mA")
---

## Why it matters

No useful circuit consists of one resistor. Yet however many there are, most small circuits are built from two patterns: one
after the other, and side by side. If you can reduce these two, you can calculate the rest with Ohm's law alone. One
combination appears so often that it has its own name: the **voltage divider**. It turns a light sensor into a voltage that a
microcontroller can read, sets the volume in an amplifier, and protects a 3.3 V pin from a 5 V signal. It also has a trap,
called loading, that has cost many students an evening.

## The simple explanation

**Series** means one path: everything that flows through the first part flows through the second. The *current* is shared, the
voltages add up.

```text
R = R1 + R2 + R3 ...
```

**Parallel** means that both ends of the parts are connected together. The *voltage* is shared, the currents add up. Every
further path makes it easier for the current, so the total resistance goes **down**.

```text
1/R = 1/R1 + 1/R2 + 1/R3 ...       two resistors:  R = R1 x R2 / (R1 + R2)
```

Two checks that take one second: a series result is larger than the largest resistor, a parallel result is smaller than the
smallest. Two equal resistors in parallel give half.

The **voltage divider** is two resistors in series with the output between them. Both carry the same current, therefore each
takes its share of the voltage:

```text
Vout = Vin x R2 / (R1 + R2)        R2 is the one between the output and ground
```

The **current divider** is the counterpart for two parallel resistors. The smaller resistor gets the larger share:

```text
I1 = I x R2 / (R1 + R2)            note: the OTHER resistor is on top
```

## Real-world analogy

Series is one long queue with two counters: each person must pass both, so the waiting times add up. Parallel is a supermarket
with several cash desks. Open another desk, and more people get through per minute, even if the new desk is slow. This is why
adding a resistor in parallel can only lower the total resistance.

A voltage divider is a landing halfway up a staircase. It has a fixed height as long as nobody stands on it. If the landing is
weakly built and a heavy load steps on, it sinks. That is loading.

## Visual explanation

A mixed circuit. R2 and R3 are parallel, and R1 is in series with that pair:

```text
   +9 V ----[ R1 1k ]----+---- M
                         |
                   +-----+-----+
                   |           |
                 [R2]        [R3]
                 2.2k        3.3k
                   |           |
                   +-----+-----+
                         |
                        GND
```

The divider without and with a load:

```text
   +9 V                           +9 V
     |                              |
    [ ] R1 10k                     [ ] R1 10k
     |                              |
     +---- Vout = 4.5 V             +-------+---- Vout = 3.0 V
     |                              |       |
    [ ] R2 10k                R2   [ ]     [ ] load 10k
     |                        10k   |       |
    GND                            GND     GND
```

## Code example

First by hand, for the mixed circuit. Go inwards to one resistance, then back outwards:

```text
1. pair R2 || R3    2.2 x 3.3 / (2.2 + 3.3) = 7.26 / 5.5 = 1.32 kilo-ohm
2. total            1.00 + 1.32 = 2.32 kilo-ohm
3. total current    9 V / 2.32 kilo-ohm = 3.879 mA
4. voltage on R1    3.879 mA x 1 kilo-ohm = 3.879 V
5. voltage at M     9 V - 3.879 V = 5.121 V
6. current in R2    5.121 V / 2.2 kilo-ohm = 2.328 mA
7. current in R3    5.121 V / 3.3 kilo-ohm = 1.552 mA
check               2.328 + 1.552 = 3.880 mA, equal to step 3 apart from rounding
```

```python
def series(*parts):
    return sum(parts)

def parallel(*parts):
    return 1 / sum(1 / r for r in parts)

supply = 9
r1, r2, r3 = 1000, 2200, 3300

pair = parallel(r2, r3)
total = series(r1, pair)
current = supply / total
v_m = current * pair

print(f"pair {pair:.0f} ohm, total {total:.0f} ohm")
print(f"total current {current * 1000:.3f} mA")
print(f"voltage at M  {v_m:.3f} V")
print(f"R2 {v_m / r2 * 1000:.3f} mA, R3 {v_m / r3 * 1000:.3f} mA")

def divider(vin, top, bottom, load=None):
    if load is not None:
        bottom = parallel(bottom, load)
    return vin * bottom / (top + bottom)

for load in (None, 1_000_000, 100_000, 10_000, 1_000):
    print("load", load, "->", round(divider(9, 10_000, 10_000, load), 2), "V")
```

## Step-by-step walkthrough

1. `series` and `parallel` accept any number of resistors. `*parts` collects them in a tuple.
2. The nesting of the calls mirrors the circuit: first the pair, then R1 in series with it. The output is
   `pair 1320 ohm, total 2320 ohm`.
3. `current * pair` is Ohm's law for the pair as a whole. It gives `voltage at M  5.121 V`, the same as step 5 above.
4. The last line shows `R2 2.328 mA, R3 1.552 mA`. The smaller resistor carries more.
5. `divider` puts a load in parallel with the lower resistor *before* it uses the formula.
6. The loop prints 4.5 V without a load, then 4.48 V, 4.29 V, 3.0 V and 0.75 V. A load of 100 times R2 hardly matters, an equal
   one ruins the voltage. **Rule of thumb: the load should have at least ten times the resistance of the lower resistor.**

The meter is a load, too. A typical digital multimeter has about 10 MΩ. In a divider of two 1 MΩ resistors on 5 V it shows
2.38 V instead of 2.5 V. The circuit is not broken; you changed it by measuring.

## Another worked example

A sensor module sends 5 V pulses, but the input of your board stands only 3.3 V. A divider helps, because an input pin takes
almost no current. Real parts differ from their label, though. We check the worst case: 5 % resistors and a USB supply between
4.75 V and 5.25 V. The board shall see at most 3.3 V and at least 2.5 V.

```python
pairs = [(1800, 3300), (2200, 3300), (10_000, 10_000)]

for top, bottom in pairs:
    nominal = 5.0 * bottom / (top + bottom)

    small_top, big_bottom = top * 0.95, bottom * 1.05
    highest = 5.25 * big_bottom / (small_top + big_bottom)

    big_top, small_bottom = top * 1.05, bottom * 0.95
    lowest = 4.75 * small_bottom / (big_top + small_bottom)

    if highest > 3.3:
        verdict = "can damage the pin"
    elif lowest < 2.5:
        verdict = "signal may be too low"
    else:
        verdict = "good"
    print(f"{top}/{bottom}: {nominal:.2f} V, {lowest:.2f} to {highest:.2f} V, {verdict}")
```

What is new here:

* 1.8 kΩ and 3.3 kΩ give 3.24 V, which looks perfect. In the worst case it is 3.52 V: `can damage the pin`.
* 2.2 kΩ and 3.3 kΩ give `3.00 V, 2.73 to 3.27 V, good`.
* 10 kΩ and 10 kΩ are safe, but the high level can fall to 2.26 V: `signal may be too low`. The 2.5 V is our own limit; the
  real one is in the datasheet of the board as the minimum input high voltage.
* For the highest output you take the *smallest* top and the *largest* bottom resistor. Looking for the bad combination is what
  engineers call worst-case design.
* This works for slow signals in one direction. Fast buses need a level shifter.

## Common mistakes

* **Stopping at 1/R.** After adding 1/220 + 1/330 you have 0.00758. You still have to divide one by it: 132 Ω.
* **Calling parts "series" because they are drawn in one line.** If something branches off between them, the currents differ and
  the series formula is wrong.
* **Swapping R1 and R2 in the divider.** The resistor on top of the fraction is the one between output and ground.
* **Forgetting the load.** A divider is calculated for no load. Connect 10 kΩ to a 10 kΩ divider and a third of the voltage is
  gone.
* **Feeding a motor or LED strip from a divider.** The voltage collapses and the resistors heat up.
* **Product over sum for three resistors.** R1 × R2 × R3 / (R1 + R2 + R3) is nonsense. Reduce two, then add the third.

## Try it yourself

1. **Four resistors.** 100 Ω, 100 Ω, 220 Ω and 220 Ω: the first two in series, the last two in series, and the two groups in
   parallel. *Expected:* `137.5 ohm`.
2. **Divider.** Vin = 12 V, R1 = 8.2 kΩ, R2 = 3.9 kΩ. Output without load? *Expected:* `3.87 V`.
3. **Sensor.** A light sensor has 2 kΩ in light and 50 kΩ in the dark. It is the lower part of a divider on 5 V with 10 kΩ on
   top. Output in both cases? *Expected:* `0.83 V` in light, `4.17 V` in the dark.

Before you calculate, say whether the result must be larger or smaller than a value you know. That finds most slips.

## Mini assignment

You have five 1 kΩ resistors. Draw the circuits that give 200 Ω, 500 Ω, 1.5 kΩ, 2.5 kΩ and 1667 Ω (rounded), and prove each value
by hand. Then write a Python function that tests your five designs with `series` and `parallel` from above. Choose one of them,
connect it to 3 V, and calculate the voltage and current of every single resistor. Check at each branching point that the
currents in and out agree. If you build it, measure two voltages and explain the difference with the 5 % tolerance.

## Summary

* Series: same current, resistances add. Parallel: same voltage, 1/R values add, the total becomes smaller.
* Mixed circuits: reduce from the inside out, then work back to every single voltage and current.
* Divider: Vout = Vin × R2 / (R1 + R2), valid as long as the load is at least ten times R2.
* A multimeter is a load as well.
* Calculate with the worst case when a voltage limit protects a chip.
* Not every circuit can be reduced this way. Next come Kirchhoff's laws, which work for all of them.
