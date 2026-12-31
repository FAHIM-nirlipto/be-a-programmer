---
id: elec-transistors
title: Transistors
module: elec-transistors
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-diodes-power]
objectives:
  - Explain how a BJT and a MOSFET control a large current with a small signal.
  - Calculate a base resistor for saturation and check it against the limit of the pin.
  - Choose a MOSFET that is fully on at the gate voltage you really have, and calculate its heat.
  - Protect a switch with a flyback diode and calculate the bias of a simple amplifier.
challenges: [elec-transistors-ch-base-resistor, elec-transistors-ch-motor-stands-still]
quiz:
  - type: choice
    question: A microcontroller pin may deliver 20 mA, and a small motor needs 150 mA. What is the right way to connect the motor?
    options:
      - "Directly to the pin, because the motor takes only what it gets"
      - "To the supply, with a transistor in its path that the pin controls"
      - "To two pins in parallel, because 2 x 20 mA is enough for a small motor"
      - "To the pin through a 10 ohm resistor that protects it"
    answer: 1
    explanation: The supply delivers the 150 mA and the pin only controls the transistor. Two pins still reach only 40 mA.
  - type: output
    question: What does this print for a transistor switch on a 5 V pin?
    code: |
      load_ma = 80
      base_ma = load_ma / 10
      print(round((5 - 0.7) / (base_ma / 1000), 1))
    answer: "537.5"
    explanation: With a forced gain of 10 the base gets 8 mA. The resistor has 4.3 V across it, so 4.3 V / 0.008 A = 537.5 ohm.
  - type: choice
    question: The datasheet gives a current gain (hFE) of at least 100. Why do we still calculate a switch with a gain of 10?
    options:
      - "Because the gain falls to exactly 10 when the transistor gets warm"
      - "Because a smaller base current saves the battery"
      - "Because the base resistor would otherwise be too small"
      - "Because extra base current drives the transistor into saturation, with little voltage and heat"
    answer: 3
    explanation: hFE describes the active region. For a switch we want VCE as small as possible, so we give the base much more current than the active region needs.
  - type: choice
    question: Where does the flyback diode of a relay coil go in a low-side switch?
    options:
      - "Across the coil, with the cathode at the positive supply"
      - "Across the coil, with the anode at the positive supply"
      - "In series with the coil, so the current flows in one direction"
      - "Between the pin and the base"
    answer: 0
    explanation: In normal operation this diode blocks. When the transistor switches off, the coil current continues through the diode instead of making a voltage spike.
  - type: output
    question: How much heat does this MOSFET produce, in watts?
    code: |
      current = 3
      rds_on = 0.04
      print(round(current ** 2 * rds_on, 2))
    answer: "0.36"
    explanation: A MOSFET that is fully on behaves like a small resistor, so P = I x I x R = 9 x 0.04 = 0.36 W.
  - type: choice
    question: A MOSFET datasheet says "VGS(th) = 2 to 4 V" and "RDS(on) = 0.03 ohm at VGS = 10 V". Can a 3.3 V pin switch a 2 A load with it?
    options:
      - "Yes, because 3.3 V is above the smallest threshold of 2 V"
      - "Yes, because the gate takes no current"
      - "No, because at 3.3 V the resistance is not guaranteed and the part may only be half on"
      - "No, because MOSFETs need a base resistor for saturation"
    answer: 2
    explanation: At the threshold only a tiny current flows, often 0.25 mA. You need a type whose RDS(on) is specified at or below your real gate voltage.
  - type: output
    question: An amplifier has a collector resistor of 4700 ohm and an emitter resistor of 1000 ohm. The input rises by 0.1 V. What does this print for the change of the output?
    code: |
      gain = -4700 / 1000
      print(gain, round(gain * 0.1, 2), "V")
    answer: "-4.7 -0.47 V"
    explanation: The gain of this stage is about -RC / RE. The minus sign means that the output falls when the input rises.
exercise:
  prompt: >
    The program calculates the base resistor for a 100 mA load on a 5 V pin, but it uses the gain of the active region.
    The transistor does not saturate and gets warm. Use a forced gain of 10, so that the program prints `430 ohm`.
  language: python
  starter: |
    v_pin = 5.0
    load_a = 0.100
    gain = 100
    base_a = load_a / gain
    print(round((v_pin - 0.7) / base_a), "ohm")
  expectedOutput: "430 ohm"
  hint: Only one number is wrong. For a switch the base gets one tenth of the load current.
  solution: |
    v_pin = 5.0
    load_a = 0.100
    gain = 10
    base_a = load_a / gain
    print(round((v_pin - 0.7) / base_a), "ohm")
---

## Why it matters

A microcontroller pin can deliver about 20 mA. That is enough for an LED, but a fan, a relay, a pump or an LED strip needs far
more. A **transistor** closes this gap: a small signal controls a large current. The same part, made very small and used
billions of times, forms the logic gates inside every processor. If you can calculate one transistor as a switch, you can
connect your code to the real world without destroying the board.

## The simple explanation

There are two families you will meet all the time.

**BJT (bipolar junction transistor), type NPN.** It has a **base** (B), a **collector** (C) and an **emitter** (E). A small
current into the base allows a larger current from collector to emitter. Between base and emitter there is a diode junction, so about
0.7 V remains there and the base needs a resistor.

* **Off**: no base current, no collector current.
* **Active**: IC = hFE x IB. The transistor works as an amplifier, and the voltage between collector and emitter can be high.
* **Saturated**: the base gets more current than needed. VCE falls to about 0.1 to 0.3 V. This is the **on** state of a switch.

hFE differs from part to part, for example from 100 to 300. For a switch we do not rely on it. We use a **forced gain** of about 10, that is,
IB = IC / 10.

**MOSFET, type N-channel, enhancement mode.** It has a **gate** (G), a **drain** (D) and a **source** (S). The *voltage* between gate and source
opens the path from drain to source. In a steady state the gate takes almost no current. A MOSFET that is fully on behaves like a small resistor,
**RDS(on)**, and its heat is I x I x RDS(on).

The **threshold voltage** VGS(th) is a trap. It is the voltage at which the part only *begins* to conduct. What
counts is the gate voltage at which the datasheet guarantees RDS(on). For a 3.3 V pin choose a type that is specified at 2.5 V.

| Question | BJT (NPN) | MOSFET (N-channel) |
|---|---|---|
| Controlled by | base current | gate voltage |
| Drop when on | 0.1 to 0.3 V | I x RDS(on) |
| Good for | loads up to a few 100 mA, simple amplifiers | large currents, fast PWM |
| Typical mistake | missing or too large base resistor | gate voltage too low, floating gate |

NPN and N-channel parts usually switch the **ground side** of the load (low-side switch). To switch the positive side, one uses PNP or
P-channel parts, which need a slightly different control.

## Real-world analogy

Think of the big gate valve of an irrigation canal. A farmer turns a small wheel with one hand, and thousands of litres
move. The strength does not come from the hand, it comes from the water in the canal, which is the power supply. A half-open
valve hisses, vibrates and wears out. A transistor that is half on gets hot in the same way. As a switch you want it
either fully closed or fully open.

## Visual explanation

```text
 +5 V supply ---+-----------+
                |           |
              motor      K (ring)
                |         diode
                |           A
                +-----------+
                |
                C
 pin --[ R ]--- B   NPN
                E
                |
  0 V ----------+------------- 0 V of the microcontroller (common ground)

 pin HIGH:  pin -> R -> B -> E -> 0 V            small control current
            +5 V -> motor -> C -> E -> 0 V       large load current
 pin LOW:   motor current circles through the diode for a moment, then stops
```

Motors, relays and valves are **coils**, and the current in a coil cannot stop at once. The voltage is V = L x (change of I) / (time).
A coil with 10 mH and 0.1 A that is switched off within 10 microseconds would produce 0.01 x 0.1 / 0.00001 = 100 V. That destroys a
small transistor. The **flyback diode** gives the current a harmless path.

## Code example

By hand: a fan takes 100 mA from 5 V, and the pin also delivers 5 V.

```text
base current     100 mA / 10             = 10 mA
base resistor    (5 V - 0.7 V) / 10 mA   = 430 ohm
E12 value below  390 ohm      real base current  4.3 V / 390 = 11.0 mA   (below 20 mA)
heat             0.2 V x 0.1 A           = 20 mW
```

We take the next **smaller** standard value, because more base current only makes the saturation safer. The program does the same for several loads:

```python
E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]
VALUES = [n * 10 ** d for d in range(5) for n in E12]     # 10 ohm to 820 kilo-ohm

def switch(v_pin, load_ma, pin_limit_ma=20):
    base_ma = load_ma / 10
    ideal = (v_pin - 0.7) / base_ma * 1000
    chosen = max(v for v in VALUES if v <= ideal)
    real_ma = (v_pin - 0.7) / chosen * 1000
    return ideal, chosen, real_ma, real_ma <= pin_limit_ma

for v_pin, load_ma in [(5, 100), (5, 30), (3.3, 100), (5, 300)]:
    ideal, chosen, real_ma, ok = switch(v_pin, load_ma)
    note = "ok" if ok else "too much for the pin, use a MOSFET"
    print(f"{v_pin} V, {load_ma} mA: {ideal:.0f} -> {chosen} ohm, base {real_ma:.1f} mA, {note}")
```

Output:

```text
5 V, 100 mA: 430 -> 390 ohm, base 11.0 mA, ok
5 V, 30 mA: 1433 -> 1200 ohm, base 3.6 mA, ok
3.3 V, 100 mA: 260 -> 220 ohm, base 11.8 mA, ok
5 V, 300 mA: 143 -> 120 ohm, base 35.8 mA, too much for the pin, use a MOSFET
```

## Step-by-step walkthrough

1. `load_ma / 10` is the forced gain. The PN2222A, for example, is specified in saturation at 150 mA collector and 15 mA base current,
   which is the same ratio, with at most 0.3 V between collector and emitter.
2. `(v_pin - 0.7)` is the voltage that remains for the resistor. The base-emitter junction keeps the rest.
3. `max(v for v in VALUES if v <= ideal)` finds the largest E12 value that is not above the calculated one.
4. `real_ma` checks the **chosen** resistor and not the ideal one. The pin has to deliver this current.
5. At 300 mA the pin would have to deliver more than 20 mA. Use a MOSFET, or a driver chip with ready-made transistor stages.
6. The motor current never flows through the pin. It comes from the supply, and only the **ground** is common. Without the common ground
   the base current has no way back, and nothing switches.

For a MOSFET you usually add a resistor of 100 to 220 ohm in front of the gate, and about 10 kilo-ohm from gate to source. The second one keeps the
MOSFET off while the microcontroller starts and its pins are not yet outputs.

## Another worked example

Now the transistor as an **amplifier**. A microphone signal of 0.1 V should become larger. The transistor must sit in the middle of its active region, so that
the output can move up and down. Setting this resting point is called **biasing**.

```text
 +9 V ---+---------------+
         |               |
       [ 47k ]        [ 4.7k ]  RC
         |               |
         |               +-----||----- out
         |               C
 in --||-+-------------- B   NPN
         |               E
       [ 10k ]           |
         |            [ 1k ]  RE
         |               |
  0 V ---+---------------+------------ 0 V
```

```python
vcc, r1, r2, rc, re = 9.0, 47_000, 10_000, 4_700, 1_000

vb = vcc * r2 / (r1 + r2)          # voltage divider
ve = vb - 0.7                      # base-emitter junction
ic = ve / re                       # emitter current, nearly equal to the collector current
vc = vcc - ic * rc                 # what the collector resistor leaves over
gain = -rc / re

print(f"VB {vb:.2f} V  VE {ve:.2f} V  IC {ic * 1000:.2f} mA  VC {vc:.2f} V")
print(f"gain {gain:.1f}: 0.1 V in gives {abs(gain) * 0.1:.2f} V out")
print(f"room: up {vcc - vc:.2f} V, down {vc - ve:.2f} V")
```

What is new here:

* The output is `VB 1.58 V  VE 0.88 V  IC 0.88 mA  VC 4.87 V`. The resting point is close to the middle of 9 V.
* The gain depends on two **resistors** (`-4.7`) and not on hFE. That makes the circuit repeatable with any transistor of the type.
* The output has room for about 4 V upwards and about 3 V downwards (less than printed, because the emitter rises meanwhile). A 1 V input would need 4.7 V and would be cut off at the top and the bottom (**clipping**).
* The capacitors `||` let the signal pass and block the DC, so the resting point does not shift. Together with the resistors they form the high-pass filter
  from the lesson on AC signals.
* We ignored the small base current. With hFE = 100 it is about 9 microampere, while 158 microampere flow through the divider.

## Common mistakes

* **No base resistor.** Base and emitter are a diode. Without a resistor, the pin, the transistor or both can be destroyed.
* **Calculating a switch with hFE.** The transistor stays in the active region, the motor is weak and the transistor gets hot.
* **Believing that VGS(th) means "on".** Look for RDS(on) at your gate voltage.
* **Flyback diode backwards.** It then conducts all the time the transistor is on and short-circuits the load.
* **Leaving a gate open.** It picks up charge, and the load switches at random when a hand comes near.
* **Mixing up the pins.** The same package can have different pin orders. Check the drawing in the datasheet for your exact part.
* **Driving a motor from the 5 V pin of the board.** Use a separate battery supply and connect the grounds.

## Try it yourself

Calculate by hand first, then check with Python.

1. **Relay.** A relay coil takes 72 mA from 5 V, and the pin delivers 5 V. Find the ideal resistor, the E12 value and the real base current.
   *Expected:* 597 ohm, `560 ohm`, `7.7 mA`.
2. **Half on.** A load of 2 A flows through a MOSFET. Calculate the heat with RDS(on) = 0.05 ohm, and with 0.5 ohm because the gate voltage is too low.
   *Expected:* `0.20 W` and `2.00 W`.
3. **Voltage spike.** A coil of 20 mH carries 0.1 A and is switched off within 20 microseconds without a diode. *Expected:* `100 V`.

If your resistor is ten times too large, you used hFE or lost a factor of 1000 between mA and A.

## Mini assignment

Build an LED night light that a transistor switches, with a 5 V USB supply or in a simulator:

1. Two LEDs in parallel, each with its own 220 ohm resistor, go from +5 V to the collector of an NPN transistor. The emitter goes to 0 V.
2. Calculate the total current (assume 2 V per LED and 0.2 V for the transistor) and the base resistor.
3. Connect the base resistor to +5 V through a push button. Measure VBE and VCE while the button is pressed.
4. Replace the base resistor with 100 kilo-ohm and measure VCE again. Explain why the LEDs are darker and in which region the transistor works now.

Submit the schematic, the calculation and a table of predicted and measured values.

## Summary

* A transistor lets a small signal control a large current. The energy comes from the supply, not from the pin.
* BJT as a switch: IB = IC / 10, R = (V pin - 0.7 V) / IB, next smaller standard value, then check the pin limit.
* MOSFET as a switch: RDS(on) must be specified at your gate voltage. Heat is I x I x RDS(on).
* Every coil needs a flyback diode with its cathode at the positive supply. Grounds must be connected.
* As an amplifier the transistor rests in the middle of its range, and two resistors set the gain.
* Next you will meet the **operational amplifier**, which packs many transistors into one easy-to-use part.
