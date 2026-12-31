---
id: elec-opamps
title: Operational Amplifiers
module: elec-opamps
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-transistors]
objectives:
  - Use an op-amp as a comparator and explain why negative feedback turns it into a precise amplifier.
  - Calculate inverting, non-inverting and buffer circuits with the two golden rules.
  - Check a design against supply limits, input offset, bandwidth and slew rate.
  - Add hysteresis to a comparator so that noise does not make it switch back and forth.
challenges: [elec-opamps-ch-clipped-amplifier, elec-opamps-ch-hysteresis]
quiz:
  - type: choice
    question: An op-amp runs from 0 V and 5 V and has no feedback. The + input is at 2.50 V and the - input at 2.45 V. What does the output do?
    options:
      - "It gives 0.05 V, the difference of the inputs"
      - "It gives 4.95 V, the sum of the inputs"
      - "It goes to 0 V, because the - input is connected"
      - "It goes as high as it can, because the + input is higher"
    answer: 3
    explanation: Without feedback the gain is about 100,000. Even 0.05 V would ask for 5000 V, so the output stops at its upper limit. This is a comparator.
  - type: output
    question: A non-inverting amplifier has Rf = 33 kilo-ohm and Rg = 10 kilo-ohm. What does this print for 0.5 V at the input?
    code: |
      gain = 1 + 33 / 10
      print(round(gain, 1), round(0.5 * gain, 2))
    answer: "4.3 2.15"
    explanation: The non-inverting gain is 1 + Rf / Rg = 4.3, and 0.5 V x 4.3 = 2.15 V.
  - type: choice
    question: Which statement is only true when negative feedback works and the output is not at its limit?
    options:
      - "The inputs take almost no current"
      - "Both inputs have almost the same voltage"
      - "The output cannot go above the supply"
      - "The gain without feedback is very large"
    answer: 1
    explanation: The output moves until the difference of the inputs is nearly zero. Without negative feedback, or at the supply limit, the inputs may differ.
  - type: choice
    question: Why do we put a buffer (gain 1) between a voltage divider made of 100 kilo-ohm resistors and an ADC input?
    options:
      - "The buffer takes almost no current from the divider but can deliver current to the ADC"
      - "The buffer doubles the voltage so that the ADC has more range"
      - "The buffer removes all noise from the signal"
      - "The buffer protects the ADC because it always gives 0 V"
    answer: 0
    explanation: The voltage stays the same, but the divider is no longer loaded. This solves the loading problem from the lesson on series and parallel circuits.
  - type: output
    question: An LM358 on 5 V reaches about 3.5 V at its output. What does this print?
    code: |
      for v_in in (0.4, 0.8):
          print(round(min(v_in * 5.7, 3.5), 2))
    answer: |
      2.28
      3.5
    explanation: 0.8 V x 5.7 would be 4.56 V, but the output stops at 3.5 V. The signal is clipped.
  - type: choice
    question: An op-amp has a gain bandwidth product of 1 MHz. You need a gain of 100. Up to which frequency does it work, roughly?
    options:
      - "1 MHz, because the datasheet says so"
      - "100 MHz, because the gain multiplies the bandwidth"
      - "10 kHz, because 1 MHz / 100 = 10 kHz"
      - "100 kHz, because the root of the gain counts"
    answer: 2
    explanation: Gain times bandwidth is constant. At the limit of 10 kHz the amplitude has already fallen to about 71 percent, so leave some reserve.
  - type: choice
    question: A night light flickers at dusk because the sensor voltage has a little noise around the threshold. What helps?
    options:
      - "A higher supply voltage"
      - "Two separate thresholds, one for switching on and one for switching off"
      - "Negative feedback with a gain of 100"
      - "A larger resistor for the LED"
    answer: 1
    explanation: This is hysteresis. After switching, the signal must move back by more than the noise before the output changes again.
exercise:
  prompt: >
    A non-inverting amplifier has Rf = 22 kilo-ohm and Rg = 10 kilo-ohm. With 0.4 V at the input the output should be
    `1.28 V`. The program prints a smaller value, because it uses the formula of the other amplifier type. Fix it.
  language: python
  starter: |
    rf = 22_000
    rg = 10_000
    v_in = 0.4
    gain = rf / rg
    print(f"{v_in * gain:.2f} V")
  expectedOutput: "1.28 V"
  hint: The non-inverting gain can never be smaller than 1. What is missing in the formula?
  solution: |
    rf = 22_000
    rg = 10_000
    v_in = 0.4
    gain = 1 + rf / rg
    print(f"{v_in * gain:.2f} V")
---

## Why it matters

Sensors often speak very quietly. A temperature sensor changes by 10 millivolts per degree, a load cell in a scale by a few
millivolts over its whole range. A microcontroller measures between 0 and 3.3 V, so most of its range is wasted. An
**operational amplifier**, or op-amp, makes such signals larger, compares them, or passes them on without loading the sensor. It
costs little, and with two resistors you decide exactly what it does.

## The simple explanation

An op-amp has two inputs, **+** (non-inverting) and **-** (inverting), one output, and two supply pins. Its rule is short:

```text
output = A x (V+  -  V-)        A = open-loop gain, typically about 100,000
```

The output cannot leave the supply range. There are two completely different ways to use it.

**Without feedback: a comparator.** The smallest difference sends the output to one of its limits. If + is higher, the output goes high. If - is higher, it goes
low. This answers yes-or-no questions such as "is it dark?".

**With negative feedback: an amplifier.** A part of the output goes back to the **-** input. If the output is too high, the - input rises
and pushes it down again. The output settles where both inputs are almost equal. This gives the **two golden rules**:

1. The inputs take (almost) no current.
2. With negative feedback, the output does whatever is needed to make both inputs equal, as long as it stays inside its limits.

| Circuit | Formula | Typical use |
|---|---|---|
| Buffer (output directly to -) | Vout = Vin | sensor with high resistance |
| Non-inverting | Vout = Vin x (1 + Rf / Rg) | make a positive sensor voltage larger |
| Inverting | Vout = -Vin x Rf / Rin | audio, adding signals |

The inverting circuit gives a negative output for a positive input. With a single battery there is no negative voltage, so one connects + to a
reference in the middle, such as 2.5 V, and everything moves around this point.

## Real-world analogy

Imagine a driver on a road who watches the white line. As soon as the car drifts to the right, she steers a little to the left. She does not have to know
the exact steering angle in advance, because she corrects the *difference* all the time. That is negative feedback. The strength of
the engine does not matter much, just as the exact value of A does not matter. Without looking at the line, the same strong steering would send
the car straight into one of the two ditches. That is the comparator.

## Visual explanation

```text
 NON-INVERTING                                INVERTING (around a reference)

 in ------------|+\                           in --[ Rin ]--+-----[ Rf ]-----+
                |  >-----+---- out                          |                |
          +-----|-/      |                                  +----|-\         |
          |              |                                       |  >--------+--- out
          +---[ Rf ]-----+                    2.5 V -------------|+/
          |
        [ Rg ]
          |
  0 V ----+
```

Why is the non-inverting gain 1 + Rf / Rg? Rule 2 says that the - input has the voltage Vin. So Vin / Rg flows through Rg. By rule 1 this current
cannot come from the input, so it comes through Rf from the output. Therefore Vout = Vin + (Vin / Rg) x Rf = Vin x (1 + Rf / Rg).

## Code example

By hand: an LM35 temperature sensor gives 10 mV per degree Celsius, so 0.50 V at 50 degrees. We use an LM358 op-amp on 5 V. Its output
reaches only about 1.5 V below the supply, so 3.5 V. The ADC accepts at most 3.3 V.

```text
largest useful gain      3.3 V / 0.50 V      = 6.6
standard values          Rf = 47k, Rg = 10k
real gain                1 + 47 / 10         = 5.7
output at 50 degrees     0.50 V x 5.7        = 2.85 V    (below 3.3 V, below 3.5 V)
output at 25 degrees     0.25 V x 5.7        = 1.425 V
```

The model uses the real rule with A = 100,000, so that you can see that the golden rules are a good approximation:

```python
def amplifier(v_in, rf, rg, v_max, a=100_000):
    part = rg / (rg + rf)                  # this part of the output returns to the - input
    v_out = a * v_in / (1 + a * part)      # solution of v_out = a * (v_in - part * v_out)
    return min(max(v_out, 0.0), v_max)     # the output cannot leave its limits

print("temp    in    out")
for temp in (0, 25, 50, 60, 70):
    v_in = temp * 0.010
    v_out = amplifier(v_in, 47_000, 10_000, v_max=3.5)
    note = "  above 3.3 V, dangerous for the ADC" if v_out > 3.3 else ""
    print(f"{temp:3} {v_in:6.2f} {v_out:6.2f}{note}")

for a in (1_000, 100_000, 1_000_000):
    print("A =", a, "-> gain", round(amplifier(0.5, 47_000, 10_000, 3.5, a) / 0.5, 3))
```

Output:

```text
temp    in    out
  0   0.00   0.00
 25   0.25   1.42
 50   0.50   2.85
 60   0.60   3.42  above 3.3 V, dangerous for the ADC
 70   0.70   3.50  above 3.3 V, dangerous for the ADC
A = 1000 -> gain 5.668
A = 100000 -> gain 5.7
A = 1000000 -> gain 5.7
```

## Step-by-step walkthrough

1. `part` is a voltage divider: 10k / 57k of the output returns to the - input.
2. The output appears on both sides of the equation, because the input of the op-amp depends on its own output. Solved for `v_out`, this gives the formula in the code.
3. If `a` is very large, the 1 in the denominator does not matter, and `a` cancels out. What remains is 1 / `part` = 5.7. That is the golden rule.
4. The last three lines show the strength of feedback. A differs by a factor of 1000, and the gain changes by less than 1 percent.
5. `min` and `max` are the supply limits. From about 61 degrees the output stays at 3.5 V, and the temperature can no longer be read. That is **clipping**.
6. Above 58 degrees the output exceeds 3.3 V. If the sensor can get that hot, choose a smaller gain or protect the pin.

Four real limits belong in every design. The figures for the LM358 are typical ones, so confirm them in the datasheet of your part.

* **Output swing.** The LM358 reaches nearly 0 V but only about supply - 1.5 V. A rail-to-rail type such as the MCP6002 comes close to both rails.
* **Input offset.** The inputs differ by up to several millivolts (standard LM358: at most 7 mV at 25 degrees). With 10 mV per degree this is an error of up to 0.7 degrees.
* **Gain bandwidth product.** About 0.7 MHz. With a gain of 5.7 that leaves about 123 kHz, far more than a temperature needs.
* **Slew rate.** About 0.3 V per microsecond. The output cannot change faster, so large and fast signals are distorted.

## Another worked example

A night light should switch on when it gets dark. The light-dependent resistor (LDR) and 10 kilo-ohm form a divider, and its voltage falls in the dark. A simple comparator with a threshold of
2.5 V would flicker at dusk. We add **positive feedback** with 100 kilo-ohm from the output to the **+** input. The op-amp is a rail-to-rail type, so the output is 0 V or 5 V.

```text
 +5 V ---+------------+
         |            |
       [LDR]        [10k]
         |            |
         +------------|---------|-\
         |            |         |  >-----+---- out --[1k]-- LED -- 0 V
         |            +---------|+/      |
         |            |                  |
         |            +-----[100k]-------+
         |            |
       [10k]        [10k]
         |            |
  0 V ---+------------+
```

```python
def threshold(v_out, vcc=5.0, r1=10_000, r2=10_000, rf=100_000):
    return (vcc / r1 + v_out / rf) / (1 / r1 + 1 / r2 + 1 / rf)

print(f"threshold {threshold(0):.2f} V while off, {threshold(5):.2f} V while on")

readings = [3.20, 2.70, 2.52, 2.48, 2.51, 2.45, 2.35, 2.44, 2.52, 2.49, 2.58, 2.70]

simple = [v < 2.5 for v in readings]
state, stable = False, []
for v in readings:
    state = v < threshold(5 if state else 0)
    stable.append(state)

for name, states in (("simple", simple), ("hysteresis", stable)):
    changes = sum(a != b for a, b in zip(states, states[1:]))
    print(f"{name:10}", "".join("#" if s else "." for s in states), changes, "changes")
```

What is new here:

* The first line is `threshold 2.38 V while off, 2.62 V while on`. The output moves its own threshold. That is node analysis from the Kirchhoff lesson: three resistors meet at the + input.
* The simple comparator changes 6 times and the one with hysteresis only 2 times, once on and once off.
* Between 2.38 V and 2.62 V the circuit keeps its old state, so it has a memory of one bit. Noise must be larger than 0.24 V to disturb it.
* Feedback to **-** calms the output, and feedback to **+** makes it snap to a limit. Mixing up the inputs is the most common op-amp error.
* For fast or precise switching there are special comparators. Many of them can only pull their output low and need a pull-up resistor.

## Common mistakes

* **Swapping + and -.** The amplifier then sticks at one limit. Check first: does the feedback go to the - input?
* **Forgetting the 1 in 1 + Rf / Rg.** With equal resistors the gain is 2 and not 1.
* **Expecting the full supply voltage at the output.** Read "output swing" in the datasheet and calculate with the real limit.
* **Asking for negative voltage from a single battery.** An inverting amplifier needs a reference in the middle.
* **Letting a 5 V op-amp drive a 3.3 V pin.** One unusual sensor value can damage the pin. Supply the op-amp with 3.3 V if the type allows it.
* **Leaving out the 100 nF capacitor** near the supply pins. The circuit may oscillate.
* **Using very small resistors.** With Rf = 47 ohm the op-amp would have to deliver far too much current. Values from 1 kilo-ohm to 100 kilo-ohm are a good start.

## Try it yourself

Calculate by hand, then change the code to check.

1. **Gain.** Rf = 18 kilo-ohm, Rg = 2 kilo-ohm, input 0.30 V, rail-to-rail op-amp on 5 V. Find the gain and the output. *Expected:* `10.0` and `3.00 V`.
2. **Around a reference.** Inverting amplifier, Rin = 10 kilo-ohm, Rf = 22 kilo-ohm, reference 2.5 V, input 2.9 V. Use Vout = 2.5 - 2.2 x (Vin - 2.5).
   *Expected:* `1.62 V`.
3. **Slew rate.** A sine with peak voltage Vp needs a slew rate of 2 x pi x f x Vp. Which frequency can an LM358 (0.3 V per microsecond) deliver at 1 V peak?
   *Expected:* about `47.7 kHz`.

If the output makes no sense, first check the limits, then the sign, then the 1 in the formula.

## Mini assignment

Design an amplifier on paper and test it in a simulator or on a breadboard with a 5 V USB supply:

1. A sensor delivers 0 to 0.4 V, and the ADC measures 0 to 3.3 V. Choose E12 resistors for a gain that uses at least 75 percent of the ADC range without exceeding it.
2. Calculate the output for 0, 0.1, 0.2, 0.3 and 0.4 V.
3. Build it with an MCP6002 and use a 10 kilo-ohm potentiometer with a 100 kilo-ohm resistor in front of it as an adjustable sensor.
4. Measure the five points. Explain the differences with resistor tolerance and input offset.

Submit the schematic, the table and one sentence about what happens if the sensor delivers 1 V.

## Summary

* An op-amp amplifies the difference of its inputs enormously. Without feedback it is a comparator.
* Negative feedback makes both inputs equal, and two resistors set the gain: 1 + Rf / Rg, or -Rf / Rin.
* A buffer copies a voltage without loading the source.
* Check the output swing, offset, bandwidth and slew rate before you trust a formula.
* Positive feedback gives hysteresis: two thresholds and no flicker.
* From now on we use only two voltages, high and low. Next come **logic gates**.
