---
id: elec-capacitors-inductors
title: Capacitors and Inductors
module: elec-capacitors-inductors
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-kirchhoff]
objectives:
  - Explain how a capacitor stores charge and an inductor stores energy in a magnetic field.
  - Calculate the time constant of RC and RL circuits and the voltage or current at any moment.
  - Find the time until an RC circuit reaches a given voltage.
  - Choose a capacitor that keeps a supply voltage steady during a current pulse.
challenges: [elec-capacitors-inductors-ch-reset-delay, elec-capacitors-inductors-ch-capacitor-bank]
quiz:
  - type: choice
    question: A 10 kΩ resistor charges a 47 µF capacitor. What is the time constant?
    options: ["0.47 s", "4.7 s", "0.213 s", "47 s"]
    answer: 0
    explanation: "tau = R x C = 10,000 x 0.000047 = 0.47 s. Kilo-ohm times microfarad gives milliseconds: 10 x 47 = 470 ms."
  - type: choice
    question: What happens to the voltage of a capacitor at the instant a switch closes?
    options:
      - "It jumps to the supply voltage"
      - "It jumps to half of the supply voltage"
      - "It stays what it was and then begins to change"
      - "It falls to zero"
    answer: 2
    explanation: A change of voltage needs charge, and charge needs time to flow. The current can jump, the voltage of the capacitor cannot.
  - type: output
    question: What does this print?
    code: |
      volts = 0
      for step in range(4):
          volts += (8 - volts) / 2
          print(volts)
    answer: |
      4.0
      6.0
      7.0
      7.5
    explanation: In every step half of the remaining distance to 8 V is covered. This is the shape of a charging curve, fast at first and then slower.
  - type: choice
    question: Two 100 µF capacitors are connected in parallel. What is the total?
    options: ["50 µF", "100 µF", "141 µF", "200 µF"]
    answer: 3
    explanation: In parallel the plates add up like one larger capacitor. This is the opposite of resistors. In series it would be 50 µF.
  - type: output
    question: What does this print?
    code: |
      microfarad = 220
      volts = 10
      millijoule = 0.5 * microfarad * volts ** 2 / 1000
      print(millijoule, "mJ")
    answer: "11.0 mJ"
    explanation: "E = C x V x V / 2 = 220 x 100 / 2 = 11,000 microjoule, which is 11 mJ."
  - type: choice
    question: The current through a relay coil is switched off suddenly. What does the coil do?
    options:
      - "Nothing, because it has no voltage of its own"
      - "It produces a high voltage that tries to keep the current flowing"
      - "It keeps its energy until the next switching"
      - "It reverses the direction of the current"
    answer: 1
    explanation: The current in an inductor cannot stop at once. The faster it is forced to change, the higher the voltage. A diode gives this current a safe path.
  - type: choice
    question: An electrolytic capacitor has the marking 100 µF, 16 V and a stripe on one side. What must you respect?
    options:
      - "Only the 100 µF, the rest is information for the factory"
      - "It must be charged to 16 V before use"
      - "Never above 16 V, and the leg at the minus stripe goes to the lower voltage"
      - "The stripe marks plus"
    answer: 2
    explanation: The voltage is a limit, and this type has a polarity. Reversed or overloaded, it can heat up and burst.
exercise:
  prompt: >
    A 100 µF capacitor is charged from 5 V through 10 kΩ, so the time constant is 1 second. The program should print the
    capacitor voltage after 1, 2 and 3 seconds: `3.16`, `4.32` and `4.75`. It prints the curve for discharging instead.
    Fix it.
  language: python
  starter: |
    import math

    supply = 5
    tau = 1.0
    for t in (1, 2, 3):
        v = supply * math.exp(-t / tau)
        print(f"{v:.2f}")
  expectedOutput: |
    3.16
    4.32
    4.75
  hint: The exponential is the part that is still MISSING. The capacitor has the supply voltage minus this part.
  solution: |
    import math

    supply = 5
    tau = 1.0
    for t in (1, 2, 3):
        v = supply * (1 - math.exp(-t / tau))
        print(f"{v:.2f}")
---

## Why it matters

The circuits so far had no memory. Change the supply, and every voltage changes in the same instant. Capacitors and inductors
are different: they store energy, and what they do now depends on what happened before. This gives us delays, timers, filters
and steady supply voltages. Next to almost every chip on a board sits a small capacitor. Without it the chip can restart when
its own current jumps, and in software that looks like a random crash. Whoever knows the reason finds it in ten minutes.

## The simple explanation

A **capacitor** consists of two conducting plates with an insulator between them. Charge collects on the plates, and the
voltage rises with it. The capacitance C says how much charge fits per volt. The unit is the farad (F). Real parts are much
smaller: µF (millionth), nF (billionth), pF.

```text
Q = C x V              charge          E = C x V x V / 2         stored energy
I = C x (change of V per second)       no change, no current
```

From the last line follow two rules. The voltage of a capacitor **cannot jump**. And once it is charged, no direct current flows
any more: for steady DC it behaves like an open gap.

If it is charged through a resistor, the current is large at first. The fuller the capacitor, the less voltage is left for the
resistor and the slower it goes. The speed is set by the **time constant** τ (tau):

```text
tau = R x C            ohm x farad = second        kilo-ohm x microfarad = millisecond

charging     v(t) = V x (1 - e^(-t/tau))
discharging  v(t) = V x e^(-t/tau)
time to reach v      t = -tau x ln(1 - v/V)
```

After one τ it is at 63 %, after 3 τ at 95 %, after 5 τ over 99 %. In practice that counts as full.

An **inductor** is a coil of wire. It stores energy in its magnetic field, and it is the mirror image of the capacitor: its
*current* cannot jump. The unit of the inductance L is the henry (H).

```text
V = L x (change of I per second)       E = L x I x I / 2
tau = L / R                            i(t) = V/R x (1 - e^(-t/tau))
```

For steady DC an inductor is just wire. If you interrupt its current suddenly, it makes a high voltage, enough to destroy a
transistor. Relays and motors contain coils, so they need a protection diode, which comes in a later lesson.

Combining capacitors is the reverse of resistors: **parallel adds**, series uses the 1/C rule.

**Safety.** A capacitor stays charged after the supply is gone. At 5 V with a few hundred µF that is harmless. Camera flashes and
mains adapters hold dangerous voltages, so do not open them. Electrolytic capacitors need the right polarity and a voltage
rating with reserve, for example a 10 V or 16 V type on 5 V.

## Real-world analogy

A capacitor is a water tank on the roof that is filled through a thin pipe. At first the water shoots in, and it gets slower as
the level approaches the level of the supply. If the supply stops for a moment, the tank still delivers. An inductor is a heavy
rickshaw. It starts slowly, and once it rolls, it does not stop at once. Block it suddenly, and there is a hard jolt. That jolt is
the voltage spike.

## Visual explanation

```text
             switch      R 10k
   +5 V -----o  o------[======]----+---- v(t)
                                   |
                                 ----- +
                                 -----    C 100 uF
                                   |
                                  GND

   v
  5 V |- - - - - - - - - - - - - - - - - - - - -
      |                      *  95 %     *  99 %
      |            *  86 %
  3 V |     *  63 %
      |
      |  *
  0 V *------+------+--------+-----------+-----> t
      0    1 tau  2 tau    3 tau       5 tau
```

The bent lines of an electrolytic capacitor symbol differ between books. What counts is the plus sign: it points to the higher
voltage.

## Code example

By hand: 5 V, 10 kΩ, 100 µF.

```text
time constant    10 kilo-ohm x 100 uF = 1000 ms = 1 s
first current    5 V / 10 kilo-ohm = 0.5 mA          (empty capacitor, all voltage on R)
after 1 s        5 V x (1 - 0.3679) = 3.16 V
current then     (5 - 3.16) V / 10 kilo-ohm = 0.184 mA
time to 3.0 V    -1 s x ln(1 - 3/5) = -ln(0.4) = 0.916 s
energy when full 100 uF x 5 V x 5 V / 2 = 1250 uJ = 1.25 mJ
```

```python
import math

supply = 5.0
r = 10_000
c = 100e-6
tau = r * c

print(f"tau = {tau:.2f} s")
for n in range(6):
    t = n * tau
    v = supply * (1 - math.exp(-t / tau))
    i = (supply - v) / r
    print(f"{n} tau: {v:.2f} V {v / supply * 100:5.1f} % {i * 1000:.3f} mA")

t3 = -tau * math.log(1 - 3.0 / supply)
print(f"3.0 V after {t3:.3f} s")
print(f"energy when full: {0.5 * c * supply ** 2 * 1000:.2f} mJ")
```

## Step-by-step walkthrough

1. `100e-6` is 100 millionths, so 100 µF in farad. With ohm and farad the result is in seconds: `tau = 1.00 s`.
2. The loop prints one line per time constant. At 0 τ the capacitor has 0 V and the current is at its maximum of 0.500 mA.
3. `1 tau: 3.16 V  63.2 % 0.184 mA`. Voltage and current are two sides of the same thing: the current is always the remaining
   voltage divided by R.
4. The next lines are 86.5 %, 95.0 %, 98.2 % and 99.3 %. In each τ the remaining part shrinks to 37 %.
5. `math.log` is the natural logarithm ln. It turns the formula around: `3.0 V after 0.916 s`. This is how a simple power-on
   delay for a chip is designed.
6. The energy is 1.25 mJ. Compare it with the 486 J that a torch took from its battery in the first lesson: a capacitor is quick
   but small.

## Another worked example

A radio module takes 500 mA for 1 ms when it sends. The supply has 5 V, but wires and battery together have 2 Ω inside. Without a
capacitor the voltage falls by 0.5 A × 2 Ω = 1 V, and the controller restarts. How much does a capacitor beside the module help?
This time no formula: the program moves on in tiny steps and applies KCL in each of them.

```python
def lowest_voltage(c, supply=5.0, r=2.0):
    dt = 1e-6                    # step: one microsecond
    v = supply
    lowest = v
    for step in range(10_000):   # 10 ms in total
        load = 0.5 if step < 1000 else 0.0
        into_cap = (supply - v) / r - load
        v += into_cap / c * dt
        lowest = min(lowest, v)
    return lowest

for microfarad in (100, 1000, 4700):
    v = lowest_voltage(microfarad * 1e-6)
    print(f"{microfarad} uF: lowest {v:.2f} V, dip {5 - v:.2f} V")
```

What is new here:

* `into_cap` is KCL: what comes from the supply minus what the load takes flows into the capacitor. If it is negative, the
  capacitor delivers.
* `v += into_cap / c * dt` is the formula I = C × change per second, solved for the change. With a small `dt` this simple method is
  accurate enough.
* The output is `100 uF: lowest 4.01 V, dip 0.99 V`, then a dip of 0.39 V with 1000 µF and 0.10 V with 4700 µF.
* A quick estimate by hand is I × t / C = 0.5 A × 1 ms / 4700 µF = 0.106 V. It ignores the help from the supply and is therefore
  slightly too high, which is on the safe side.
* The same idea smooths the output of a rectifier in the lesson on power supplies.

## Common mistakes

* **Losing the prefix.** 100 µF is 0.0001 F. An error of 1000 in C is an error of 1000 in time.
* **Adding capacitors like resistors.** Parallel adds; in series the total becomes smaller.
* **"After one τ it is full."** It has 63 %. Take 5 τ for full.
* **Charging and discharging mixed up.** Test the formula with t = 0: charging must give 0 V.
* **An electrolytic capacitor the wrong way round.** It heats up and may burst. Check the stripe (minus) before you connect the
  battery.
* **A threshold above the supply.** An RC circuit on 5 V never reaches 6 V, and the logarithm fails.
* **Switching a coil without a diode.** The spike kills the transistor, sometimes only after the hundredth time.

## Try it yourself

1. **Time constant.** R = 4.7 kΩ, C = 10 µF. τ, and the time until it is practically full? *Expected:* `47 ms`, `235 ms`.
2. **Discharge.** A 470 µF capacitor has 5 V and is discharged through 2.2 kΩ. Voltage after 1 second? *Expected:* `1.90 V`.
3. **Coil.** A relay coil has 100 mH and 50 Ω and is connected to 5 V. Final current, τ, and the current after one τ?
   *Expected:* `100 mA`, `2 ms`, `63.2 mA`.

If you are not sure about an answer, test the formula at t = 0 and at a very long time. Both ends must make sense.

## Mini assignment

Design a night lamp delay: when a push button is released, a 1000 µF capacitor charged to 4.5 V discharges through a resistor, and
the lamp electronics switch off below 1.5 V. The delay should be about 30 seconds. Calculate the resistor, choose the nearest E12
value and calculate the real delay. Then assume that the capacitor has a tolerance of ±20 % and give the shortest and the longest
delay. Write a program that prints a table for five E12 resistors. Build it with a battery, or in a simulator, and time it with
your phone. Do not forget that your voltmeter is a load too.

## Summary

* Capacitor: Q = C × V, its voltage cannot jump, for steady DC it is an open gap.
* Inductor: its current cannot jump, for steady DC it is a wire, and sudden switching makes a voltage spike.
* τ = R × C or L / R. 63 % after one τ, over 99 % after five.
* Parallel capacitors add, the opposite of resistors.
* A capacitor near the load supplies short pulses: dip ≈ I × t / C.
* Watch polarity and voltage rating, and leave flashes and mains adapters closed.
* Next the supply itself changes all the time: alternating current and filters.
