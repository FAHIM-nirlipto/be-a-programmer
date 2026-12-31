---
id: elec-diodes-power
title: Diodes and Power Supplies
module: elec-diodes-power
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [elec-ac-filters]
objectives:
  - Predict whether a diode conducts and calculate the current with its forward voltage.
  - Trace a bridge rectifier and calculate peak voltage, ripple and the lowest voltage after smoothing.
  - Size the series resistor of a Zener reference for changing battery voltage and load.
  - Calculate the heat of a linear regulator and decide when a switching converter is better.
challenges: [elec-diodes-power-ch-smoothing-capacitor, elec-diodes-power-ch-hot-regulator]
quiz:
  - type: choice
    question: A silicon diode, a 1 kilo-ohm resistor and a 5 V USB supply form one loop. The anode of the diode points to +5 V. Roughly how much current flows?
    options:
      - "5.0 mA, because 5 V / 1 kilo-ohm = 5 mA"
      - "0 mA, because the diode blocks"
      - "4.3 mA, because about 0.7 V stays across the diode"
      - "0.7 mA, because the diode sets the current"
    answer: 2
    explanation: The diode is forward biased and keeps about 0.7 V. The resistor gets the other 4.3 V, and 4.3 V / 1000 ohm = 4.3 mA.
  - type: output
    question: A transformer gives 12 V RMS. What does this print for the peak voltage after a bridge rectifier?
    code: |
      v_rms = 12
      peak = v_rms * 2 ** 0.5
      print(round(peak, 2), round(peak - 2 * 0.7, 2))
    answer: "16.97 15.57"
    explanation: The peak of a sine is RMS times the square root of 2. In a bridge the current always passes two diodes, so 1.4 V is lost.
  - type: choice
    question: Mains frequency is 50 Hz. How often per second does a bridge rectifier recharge the smoothing capacitor?
    options:
      - "100 times, because both half waves are used"
      - "50 times, because the mains has 50 cycles"
      - "200 times, because there are four diodes"
      - "25 times, because two diodes share each cycle"
    answer: 0
    explanation: Each cycle has two half waves, and the bridge turns both into positive humps. That gives 100 recharges per second.
  - type: choice
    question: The load of a rectified and smoothed supply rises from 0.1 A to 0.2 A. What happens to the ripple?
    options:
      - "It stays the same, because the capacitor did not change"
      - "It becomes half as large"
      - "It becomes four times as large"
      - "It becomes about twice as large"
    answer: 3
    explanation: Ripple is about I / (f x C). Twice the current empties the capacitor twice as fast between two peaks.
  - type: output
    question: What does this print for a Zener circuit with a load?
    code: |
      v_in, v_z, r, load_ma = 9.0, 5.1, 220, 10
      total_ma = (v_in - v_z) / r * 1000
      print(round(total_ma, 1), round(total_ma - load_ma, 1))
    answer: "17.7 7.7"
    explanation: The resistor passes 3.9 V / 220 ohm = 17.7 mA. The load takes 10 mA and the Zener takes the remaining 7.7 mA.
  - type: choice
    question: A 7805 linear regulator is fed with 9 V from batteries and delivers 5 V at 0.3 A. How much power does the regulator turn into heat?
    options: ["1.5 W", "1.2 W", "2.7 W", "0 W, because it only lowers the voltage"]
    answer: 1
    explanation: The regulator carries 0.3 A and has 9 - 5 = 4 V across it, so it heats with 4 x 0.3 = 1.2 W. 1.5 W is what the load receives.
  - type: choice
    question: In which direction is a Zener diode connected when it should hold 5.1 V?
    options:
      - "Forward, with the anode to the positive side"
      - "In series with the load, in any direction"
      - "Backwards, with the cathode to the positive side"
      - "Directly across the battery without a resistor"
    answer: 2
    explanation: The Zener effect happens in reverse direction. The cathode goes to plus, and a series resistor must limit the current.
exercise:
  prompt: >
    The program calculates the ripple voltage after a bridge rectifier on 50 Hz. The load takes 0.5 A and the capacitor
    has 4700 microfarad. The result should be `1.06 V`, but the program prints twice that value. Find the wrong line and
    fix it.
  language: python
  starter: |
    load_a = 0.5
    cap_f = 4700 / 1_000_000
    recharges_per_second = 50
    ripple = load_a / (recharges_per_second * cap_f)
    print(f"{ripple:.2f} V")
  expectedOutput: "1.06 V"
  hint: A bridge uses both half waves of each cycle. How many humps per second does that give?
  solution: |
    load_a = 0.5
    cap_f = 4700 / 1_000_000
    recharges_per_second = 2 * 50
    ripple = load_a / (recharges_per_second * cap_f)
    print(f"{ripple:.2f} V")
---

## Why it matters

The wall socket delivers AC at 220 V. A microcontroller wants a steady 3.3 V or 5 V DC. Every phone charger, router and
television solves this problem, and diodes are at the centre of the solution. The same small part also protects a
battery toy when someone puts the cells in backwards. A device that restarts at random often has a power problem and not
a software bug, so programmers who work with hardware need to be able to calculate a supply.

**Safety first.** We explain the mains part only in theory. Never open an adapter, and never build or measure anything that is
connected to the wall socket. Its capacitors can hold a dangerous charge even after unplugging. Everything you
build yourself here runs from batteries or USB.

## The simple explanation

A **diode** lets current flow in one direction only. Its two ends are the **anode** (A) and the **cathode** (K), and the
printed ring marks the cathode.

* **Forward biased** (anode more positive): it conducts, but a **forward voltage** remains across it. Typical values are
  0.7 V for silicon, 0.2 to 0.5 V for Schottky diodes, about 2 V for a red LED and about 3 V for a blue or white one.
* **Reverse biased**: it blocks, except for a tiny leakage current. Above its maximum reverse voltage it breaks down,
  and an ordinary diode can be destroyed.

A diode does not limit the current. That is why an LED always needs a resistor: R = (supply - forward voltage) / I.

A classic power supply has four steps, and each step repairs a weakness of the one before:

1. A **transformer** lowers the AC voltage, for example to 9 V RMS. It also isolates the output from the mains.
2. A **rectifier** makes all half waves positive. One diode uses only every second half wave. A **bridge** of four
   diodes uses both, so on 50 Hz mains it delivers 100 humps per second.
3. A **smoothing capacitor** fills the valleys between the humps. What remains is the **ripple**.
4. A **regulator** cuts off the ripple and holds the output constant.

The ripple follows from the capacitor rule Q = C x V. Between two humps the load removes the charge I / f, therefore:

```text
ripple voltage  =  I / (f x C)       f = 100 recharges per second for a bridge on 50 Hz
```

This is slightly pessimistic, because the capacitor is already being recharged before the full time is over.

A **Zener diode** is made to break down in reverse at a chosen voltage without damage. With a series resistor it is a
simple voltage reference for small currents. A **linear regulator** such as the 7805 does the job for larger currents. It
burns the extra voltage as heat. A **switching converter** (buck) switches quickly and uses a coil, so it wastes much less.
Modern chargers rectify the mains first and then switch at a high frequency, which allows a tiny transformer. The ideas of
rectifying, smoothing and regulating are the same.

## Real-world analogy

A diode is a one-way door that needs a small push. The capacitor is the water tank on a roof in Dhaka. The pump brings water
in bursts, the family uses it all the time, and the level sinks a little between two bursts. That sinking is the
ripple. A bigger tank sinks less, and a bigger family makes it sink faster. The regulator is a valve that always gives the same
pressure at the tap, as long as the level never falls below the outlet.

## Visual explanation

The bridge. `>|` conducts from left to right, `|<` from right to left. The ends with the bar are the cathodes. Lines that
cross without a `+` are not connected.

```text
                 D1
 X ---+---------->|---------+-------------- + out
      |                     |
      |          D2         |
 Y ---|---+------>|---------+
      |   |
      |   |      D3
      +---|------|<---------+
          |      D4         |
          +------|<---------+-------------- 0 V out

 X positive:  X -> D1 -> + out -> load -> 0 V out -> D4 -> Y
 Y positive:  Y -> D2 -> + out -> load -> 0 V out -> D3 -> X
```

In both cases the current passes the load in the same direction, and it always passes **two** diodes.

A Zener reference for a battery project:

```text
 +9 V ----[ 220 ohm ]----+------------+----- 5.1 V
                         |            |
                      K (ring)        |
                       Zener      [ 510 ohm ]  load
                         A            |
                         |            |
  0 V -------------------+------------+----- 0 V
```

## Code example

By hand first: a transformer gives 9 V RMS, the load takes 0.2 A, C = 2200 microfarad.

```text
peak of the sine     9 V x 1.414            = 12.73 V
after the bridge     12.73 V - 2 x 0.7 V    = 11.33 V
ripple               0.2 A / (100 x 0.0022) =  0.91 V
lowest point         11.33 V - 0.91 V       = 10.42 V
average              11.33 V - 0.91 V / 2   = 10.87 V
regulator heat       (10.87 V - 5 V) x 0.2  =  1.17 W
```

The 7805 needs its input to be about 2 V above the output, and up to 2.5 V in the worst case. That is the **dropout voltage**. So
the lowest point must stay above 7.5 V. Python compares several capacitors:

```python
import math

def adapter(v_rms, load_a, cap_uf, v_out=5.0, dropout=2.5, mains_hz=50):
    peak = v_rms * math.sqrt(2) - 2 * 0.7
    ripple = load_a / (2 * mains_hz * cap_uf / 1_000_000)
    lowest = peak - ripple
    heat = (peak - ripple / 2 - v_out) * load_a
    return peak, ripple, lowest, heat, lowest >= v_out + dropout

print("  uF   peak  ripple  lowest  heat")
for cap in (470, 1000, 2200, 4700):
    peak, ripple, lowest, heat, ok = adapter(9, 0.2, cap)
    print(f"{cap:4} {peak:6.2f} {ripple:7.2f} {lowest:7.2f} {heat:5.2f}", "ok" if ok else "TOO LOW")
```

Output:

```text
  uF   peak  ripple  lowest  heat
 470  11.33    4.26    7.07  0.84 TOO LOW
1000  11.33    2.00    9.33  1.07 ok
2200  11.33    0.91   10.42  1.17 ok
4700  11.33    0.43   10.90  1.22 ok
```

## Step-by-step walkthrough

1. `v_rms * math.sqrt(2)` turns the RMS value into the peak. The capacitor charges up to the peak, not to the RMS value.
2. `- 2 * 0.7` subtracts the two diodes that carry the current in each half wave.
3. `2 * mains_hz` gives 100 recharges per second. Dividing by 1,000,000 converts microfarad into farad.
4. `lowest` is the decisive number. If it falls below output plus dropout, the 5 V output shows dips 100 times per second,
   heard as a hum in audio devices.
5. With 470 microfarad the lowest point is 7.07 V, below the required 7.5 V. A multimeter shows an average of about 9.2 V, and
   that looks fine. Only an oscilloscope would show the dips.
6. A larger capacitor helps less and less, and the heat even rises slightly, because the average voltage is higher.
7. The heat matters. A TO-220 regulator without a heat sink has a typical thermal resistance of 50 to 65 degrees per watt
   (see the datasheet). With 1.17 W it gets about 60 to 75 degrees hotter than the air. It works, but it burns your finger.

An electrolytic capacitor has a polarity and a maximum voltage. Connected backwards, it can heat up, burst and spray hot liquid.
For a peak of 11 to 13 V one chooses a 25 V type, because the transformer voltage rises when the load is small.

## Another worked example

The Zener circuit from the diagram runs from a 9 V battery that slowly gets empty. By hand for a fresh battery: the resistor
passes (9 - 5.1) / 220 = 17.7 mA, the load takes 5.1 / 510 = 10 mA, and the Zener takes the remaining 7.7 mA. What
happens later?

```python
def zener(v_in, r_series=220, r_load=510, v_z=5.1):
    unloaded_zener = v_in * r_load / (r_series + r_load)   # plain voltage divider
    if unloaded_zener < v_z:
        return unloaded_zener, 0.0                         # the Zener does not conduct
    total = (v_in - v_z) / r_series
    return v_z, (total - v_z / r_load) * 1000

for v_in in (9.0, 8.0, 7.5, 6.5):
    v_out, zener_ma = zener(v_in)
    print(f"battery {v_in} V: out {v_out:.2f} V, Zener {zener_ma:.1f} mA")

worst = (9.0 - 5.1) / 220 * 5.1 * 1000
print(f"Zener power without load: {worst:.0f} mW")
```

What is new here:

* Without the Zener, the two resistors are just a voltage divider. The Zener only conducts if the divider would give more than 5.1 V.
* The output is `5.10 V` down to a battery voltage of 7.5 V, but there the Zener has only `0.9 mA` left. At 6.5 V the output drops
  to `4.54 V` with `0.0 mA` in the Zener. Regulation has ended.
* The worst case for the **Zener** is no load at all, because it then takes the full 17.7 mA: `90 mW`. A common 500 mW type handles that.
* A real Zener is less exact than the model. Its voltage has a tolerance and changes with the current, and small types are
  often specified at 5 mA. Check the datasheet.

## Common mistakes

* **Calculating with RMS instead of peak.** The capacitor sees 12.7 V and not 9 V. A 10 V capacitor can be destroyed.
* **Subtracting only one diode in a bridge.** The current passes two, one on the way out and one on the way back.
* **Trusting the average on the multimeter.** The regulator fails at the lowest point of the ripple.
* **Connecting an LED or a Zener without a resistor.** Both have an almost fixed voltage, so nothing limits the current.
* **Forgetting the heat of a linear regulator.** From 12 V to 5 V, more than half of the energy is wasted. A buck module is better there.
* **Reversing an electrolytic capacitor.** Check the minus stripe before you connect the battery.
* **Shorting lithium cells.** They can deliver very large currents and catch fire. Use a holder with a protection circuit
  and a fuse, and use a proper charger module.

## Try it yourself

Calculate by hand, then change the programs above to check yourself.

1. **Too little headroom.** A 6 V RMS transformer, a bridge, 1000 microfarad and a load of 0.1 A. Find the peak, the ripple and the lowest
   point. Is a 7805 possible? *Expected:* `7.09 V`, `1.00 V`, `6.09 V`. No, it needs up to 7.5 V.
2. **Heat.** A 7805 makes 5 V at 0.3 A from a 12 V battery pack. Find its heat and the efficiency of the circuit.
   *Expected:* `2.10 W` and `41.7 %`.
3. **Zener resistor.** Make 3.3 V from 5 V USB. The load takes 5 mA and the Zener should get at least 5 mA. Choose the next smaller
   E12 value and calculate the real current. *Expected:* 170 ohm calculated, 150 ohm chosen, `11.3 mA` in total.

Write the voltage of every node into your sketch before you calculate a current. Most errors disappear that way.

## Mini assignment

Build this with a 5 V USB supply or a free circuit simulator: a 1N4148 or 1N4007 diode in series with a 1 kilo-ohm resistor.

1. Predict the voltage across the diode and the resistor, then measure both. The sum must be the supply voltage.
2. Turn the diode around, predict again and measure again.
3. Add a red LED in series with the diode, in forward direction. Predict the new current.
4. Read the label on a phone charger **without opening it**. Write down the input range, the output voltage and the output current,
   and explain which of the four steps must be hidden inside.

Submit a table with prediction, measurement and an explanation for each difference above 0.1 V.

## Summary

* A diode conducts from anode to cathode and keeps about 0.7 V (silicon). It does not limit the current.
* A bridge uses both half waves: peak = RMS x 1.414 - 1.4 V, with 100 humps per second on 50 Hz.
* Ripple is about I / (f x C). The lowest point must stay above the output plus the dropout voltage.
* A Zener works backwards with a series resistor. Check it at the lowest battery voltage and without a load.
* A linear regulator heats with (input - output) x current. Large differences call for a switching converter.
* Next you will use **transistors** to let a small signal control a large current.
