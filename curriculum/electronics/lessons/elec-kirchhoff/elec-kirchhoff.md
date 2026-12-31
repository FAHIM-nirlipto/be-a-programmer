---
id: elec-kirchhoff
title: Kirchhoff's Laws and Circuit Analysis
module: elec-kirchhoff
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-series-parallel]
objectives:
  - Apply the current law at a node and the voltage law around a loop with correct signs.
  - Find an unknown node voltage with one equation and interpret a negative current.
  - Split a circuit with two sources by superposition.
  - Replace a circuit by its Thevenin equivalent and predict the voltage under any load.
challenges: [elec-kirchhoff-ch-node-voltage, elec-kirchhoff-ch-unknown-box]
quiz:
  - type: choice
    question: At a node, 5 mA and 3 mA flow in. One branch carries 6 mA out. What does the fourth branch do?
    options: ["2 mA in", "2 mA out", "8 mA out", "14 mA out"]
    answer: 1
    explanation: In total 8 mA flow in, so 8 mA must flow out. 6 mA are already going out, 2 mA are missing.
  - type: choice
    question: In a loop with a 9 V battery and three resistors you measure 3.5 V and 2.0 V on two of them. What is on the third?
    options: ["5.5 V", "9 V", "14.5 V", "3.5 V"]
    answer: 3
    explanation: The voltages around a loop add up to zero, so the three resistors share 9 V. 9 - 3.5 - 2.0 = 3.5 V.
  - type: output
    question: Two supplies feed a node through resistors, and a third resistor goes to ground. What does this print?
    code: |
      branches = [(10, 1), (0, 1), (5, 1)]   # volts, kilo-ohm
      top = sum(v / r for v, r in branches)
      bottom = sum(1 / r for v, r in branches)
      print(top / bottom)
    answer: "5.0"
    explanation: "The node voltage is the sum of V/R divided by the sum of 1/R: (10 + 0 + 5) / 3 = 5 V."
  - type: choice
    question: You assumed that a current flows from A to B and the calculation gives -2 mA. What does that mean?
    options:
      - "The calculation is wrong and must be repeated"
      - "2 mA flow from B to A"
      - "No current flows"
      - "The resistor has a negative resistance"
    answer: 1
    explanation: The sign only says that your arrow points against the real direction. The size is right, and you do not have to start again.
  - type: choice
    question: For superposition you look at one source at a time. What do you do with the other ideal voltage sources?
    options:
      - "Replace them by a wire (0 V)"
      - "Remove them and leave the gap open"
      - "Replace them by a very large resistor"
      - "Leave them in and halve their voltage"
    answer: 0
    explanation: A voltage source set to 0 V keeps its two ends at the same voltage, exactly like a wire. An open gap is right for a current source.
  - type: output
    question: What does this print?
    code: |
      v_open = 6.0
      r_inside = 200
      for load in [200, 1000]:
          print(round(v_open * load / (r_inside + load), 2))
    answer: |
      3.0
      5.0
    explanation: "A Thevenin source with load is a voltage divider: 6 x 200/400 = 3 V and 6 x 1000/1200 = 5 V."
  - type: choice
    question: What is the Thevenin resistance of a divider with 10 kΩ on top and 10 kΩ below?
    options: ["20 kΩ", "10 kΩ", "0 Ω", "5 kΩ"]
    answer: 3
    explanation: With the supply replaced by a wire, both resistors lead from the output to ground. They are parallel, 5 kΩ.
exercise:
  prompt: >
    A node is fed by 9 V through 1 kΩ and by 6 V through 2 kΩ. A 1 kΩ resistor goes to ground. The program should print the
    node voltage and the sum of all currents flowing into the node: `4.80 V` and `0.00 mA`. The third current has the wrong
    sign. Fix it.
  language: python
  starter: |
    v = (9 / 1 + 6 / 2) / (1 / 1 + 1 / 2 + 1 / 1)

    i1 = (9 - v) / 1
    i2 = (6 - v) / 2
    i3 = v / 1
    print(f"{v:.2f} V")
    print(f"{abs(i1 + i2 + i3):.2f} mA")
  expectedOutput: |
    4.80 V
    0.00 mA
  hint: Count every current as "into the node". Through the third resistor it comes from 0 V, so it is (0 - v) / 1.
  solution: |
    v = (9 / 1 + 6 / 2) / (1 / 1 + 1 / 2 + 1 / 1)

    i1 = (9 - v) / 1
    i2 = (6 - v) / 2
    i3 = (0 - v) / 1
    print(f"{v:.2f} V")
    print(f"{abs(i1 + i2 + i3):.2f} mA")
---

## Why it matters

Put a second supply into a circuit, or a resistor across the middle of two dividers, and "series" and "parallel" are no
longer enough. There is nothing left to reduce. Two simple rules still work: they hold for every circuit, from a torch to a
computer board, and circuit simulators are built on them. They are also the best tool for finding faults. When three measured
currents do not add up, either a measurement is wrong or there is a path you do not know about. And with Thevenin you can
describe a complicated box by two numbers.

## The simple explanation

**Kirchhoff's current law (KCL).** What flows into a node flows out of it. A **node** is a point where parts meet, together with
all wires that belong to it. Charge does not pile up there.

```text
sum of all currents into a node = 0        (a current that flows out counts as negative)
```

**Kirchhoff's voltage law (KVL).** Walk around any closed loop and add up the voltages, up as plus, down as minus. When you are
back at the start, the sum is zero.

```text
sum of all voltages around a loop = 0
```

**Node analysis** turns KCL into a recipe:

1. Choose one node as ground, 0 V.
2. Name the voltage of every other unknown node.
3. Write each current into the node as (voltage at the other end − node voltage) / R.
4. Set the sum to zero and solve.

You do not need to know the real directions. If a result is negative, that current flows the other way.

**Superposition.** In a circuit of resistors and several sources, calculate the effect of each source alone and add the results.
A voltage source that is "switched off" becomes a wire. This works for voltages and currents, but *not* for power.

**Thevenin's theorem.** Any circuit of sources and resistors with two terminals behaves, seen from outside, like one voltage
source in series with one resistor:

```text
Vth = voltage at the open terminals (no load)
Rth = resistance seen from the terminals, voltage sources replaced by wires
      or by measurement:  Rth = (Vth - Vload) / Iload
```

## Real-world analogy

KCL is a road junction where nobody may park: cars in per minute equal cars out per minute. KVL is a walk in the hills. However you
go, uphill and downhill cancel out when you return to your own door. Superposition is two people carrying water to the same
tank: count each one's buckets alone and add. Thevenin is a shopkeeper who does not care how your factory works. He knows
your price without an order, and how much worse things get when he orders more.

## Visual explanation

Two supplies, one shared resistor. There is no pair of resistors here that is purely series or parallel:

```text
              R1 1k        A        R2 2k
        +----[=====]-------+-------[=====]----+
        |      ---> I1     |      I2 <---     |
      + |                 [ ]                 | +
     V1 9 V            R3 [ ] 1k            V2 6 V
      - |                  | I3 (down)        | -
        |                  |                  |
        +------------------+------------------+
                          GND
```

The three loops: left (V1, R1, R3), right (V2, R2, R3) and the outer one (V1, R1, R2, V2). Each of them must give zero.

A Thevenin equivalent is a much smaller drawing for the same behaviour at the terminals:

```text
   +9 V ---[ 10k ]---+--- out            4.5 V ---[ 5k ]--- out
                     |            ==>
                  [ 10k ]
                     |
                    GND
```

## Code example

By hand, in kilo-ohms and milliamperes. All currents are counted towards the resistor R3:

```text
KCL at A         (9 - VA)/1 + (6 - VA)/2 - VA/1 = 0
expand           9 - VA + 3 - 0.5 VA - VA = 0
collect          12 = 2.5 VA
result           VA = 4.8 V
currents         I1 = (9 - 4.8)/1 = 4.2 mA    I2 = (6 - 4.8)/2 = 0.6 mA    I3 = 4.8/1 = 4.8 mA
KCL check        4.2 + 0.6 = 4.8 mA
KVL left loop    9 - 4.2 x 1 - 4.8 = 0
KVL right loop   6 - 0.6 x 2 - 4.8 = 0
```

By superposition the same voltage comes in two parts:

```text
only V1 (V2 a wire)    R2 || R3 = 0.6667 k     9 x 0.6667 / 1.6667 = 3.6 V
only V2 (V1 a wire)    R1 || R3 = 0.5 k        6 x 0.5 / 2.5       = 1.2 V
together               3.6 + 1.2 = 4.8 V
```

```python
def node_voltage(branches):
    """branches: list of (volts at the far end, kilo-ohm)"""
    top = sum(volts / kohm for volts, kohm in branches)
    bottom = sum(1 / kohm for volts, kohm in branches)
    return top / bottom

circuit = [(9, 1), (6, 2), (0, 1)]
va = node_voltage(circuit)
print(f"VA = {va:.2f} V")
for volts, kohm in circuit:
    print(f"  from {volts} V: {(volts - va) / kohm:+.2f} mA")

only_v1 = node_voltage([(9, 1), (0, 2), (0, 1)])
only_v2 = node_voltage([(0, 1), (6, 2), (0, 1)])
print(f"superposition: {only_v1:.2f} + {only_v2:.2f} = {only_v1 + only_v2:.2f} V")

only_v2_low = node_voltage([(9, 1), (3, 2), (0, 1)])
print(f"V2 = 3 V: VA = {only_v2_low:.2f} V, I2 = {(3 - only_v2_low) / 2:+.2f} mA")
```

## Step-by-step walkthrough

1. Solving the node equation for the voltage always gives the same form: sum of V/R divided by sum of 1/R. The function
   `node_voltage` does exactly this. Ground is a branch with 0 V.
2. The first output is `VA = 4.80 V`.
3. `(volts - va) / kohm` is the current *into* the node. The program prints +4.20, +0.60 and −4.80 mA. The minus sign says that
   the current through R3 leaves the node. The three add up to zero.
4. For superposition the switched-off source becomes 0 V in its branch. The resistor in the branch stays. Output:
   `superposition: 3.60 + 1.20 = 4.80 V`.
5. The last line lowers V2 to 3 V. Now VA is 4.20 V, higher than V2, and `I2 = -0.60 mA`: current flows *into* the second supply.
   With a battery there, you would be charging it, and ordinary AA cells must not be charged. Try this circuit in a simulator.

## Another worked example

A **bridge** consists of two dividers side by side. The difference between their middle points shows tiny changes, and that is how
scales and pressure sensors work. If a meter or an amplifier input connects the two points, we have two unknown nodes and two
equations.

```python
# 5 V bridge, values in kilo-ohm
r1, r2 = 1.0, 1.0      # left:  top, bottom, node A between them
r3, r4 = 1.0, 1.2      # right: top, sensor, node B between them
rm = 10.0              # meter between A and B
supply = 5.0

# KCL at A:  a11*VA + a12*VB = b1        KCL at B:  a21*VA + a22*VB = b2
a11 = 1 / r1 + 1 / r2 + 1 / rm
a12 = a21 = -1 / rm
a22 = 1 / r3 + 1 / r4 + 1 / rm
b1 = supply / r1
b2 = supply / r3

det = a11 * a22 - a12 * a21
va = (b1 * a22 - a12 * b2) / det
vb = (a11 * b2 - b1 * a21) / det

print(f"VA = {va:.3f} V, VB = {vb:.3f} V")
print(f"meter: {vb - va:.3f} V, {(vb - va) / rm * 1000:.1f} uA from B to A")

open_a = supply * r2 / (r1 + r2)
open_b = supply * r4 / (r3 + r4)
print(f"without meter: {open_b - open_a:.3f} V")
```

What is new here:

* Each node gives one equation. On the diagonal stands the sum of all 1/R at that node, beside it minus the 1/R of the
  connection between both nodes. Simulators build this table for thousands of nodes.
* The two equations are solved with Cramer's rule. The output is `VA = 2.510 V, VB = 2.716 V` and
  `meter: 0.206 V, 20.6 uA from B to A`.
* Without the meter the difference is `0.227 V`. The 10 kΩ meter loads the bridge. A bridge therefore needs an amplifier with
  a high input resistance.
* If all four resistors are equal, both nodes have the same voltage and the meter shows zero, whatever the supply does.

## Common mistakes

* **Mixing directions.** Decide once: all currents count into the node. Then write every term the same way.
* **Changing the arrow in the middle.** If a current comes out negative, keep it negative until the end.
* **Leaving a switched-off voltage source open.** It becomes a wire, and its series resistor stays in the circuit.
* **Superposition for power.** 3.6 V and 1.2 V on 1 kΩ give 12.96 mW and 1.44 mW, but the real value is 4.8 V squared over 1 kΩ,
  23.04 mW. Add the voltages first.
* **Two nodes that are one.** Points connected by a plain wire are the same node. Colour each node in the drawing.
* **Finding Rth by shorting a real source.** On paper the short-circuit current is fine. A battery or USB port must not be
  shorted; measure with a suitable load.

## Try it yourself

1. **Node.** 12 V through 2 kΩ and 0 V through 3 kΩ and through 6 kΩ meet at A. Node voltage? *Expected:* `6 V`.
2. **Direction.** 5 V through 1 kΩ and 3 V through 1 kΩ meet at A, and nothing else. Voltage at A and the current?
   *Expected:* `4 V`, `1 mA` from the 5 V source to the 3 V source.
3. **Thevenin.** A 12 V divider has 3 kΩ on top and 1 kΩ below. Find Vth and Rth, then the voltage with a 750 Ω load.
   *Expected:* `3 V`, `750 ohm`, `1.5 V`.

Always finish with a KCL check at one node and a KVL check around one loop. It takes a minute and needs no solution sheet.

## Mini assignment

Take the circuit with two supplies and change R3 to 3 kΩ and V2 to 5 V. Solve it three times on paper: with one node equation, by
superposition, and with Thevenin seen from R3 (take R3 out, find Vth and Rth, put it back). All three must give the same
voltage at A. Write down which way was the shortest. Then extend the Python function so that it also prints the power of each
source and each resistor, and show that the sum over all sources equals the sum over all resistors. In a simulator, build the
circuit and compare three values.

## Summary

* KCL: the currents into a node add up to zero. KVL: the voltages around a loop add up to zero.
* Node analysis: one ground, one equation per unknown node; a negative current flows against your arrow.
* Superposition adds voltages and currents of single sources, never powers.
* Thevenin: open-circuit voltage plus one series resistance describe any linear two-terminal circuit.
* Check every result with one node and one loop.
* So far nothing changed with time. Next come capacitors and inductors, which store energy and make circuits remember.
