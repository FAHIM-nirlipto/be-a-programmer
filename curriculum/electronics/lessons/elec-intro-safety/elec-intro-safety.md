---
id: elec-intro-safety
title: Electricity, Circuits and Safety
module: elec-intro-safety
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: []
objectives:
  - Explain charge, current and voltage in plain words and calculate with their units.
  - Read a simple schematic and recognise a closed, an open and a short circuit.
  - Build a small circuit on a breadboard without connecting the wrong rows.
  - Measure voltage, current and resistance with a multimeter without damaging it.
  - Know which work is safe for a learner and which work belongs to a qualified electrician.
challenges: [elec-intro-safety-ch-battery-life, elec-intro-safety-ch-meter-setup, elec-intro-safety-ch-measure-in-order]
quiz:
  - type: choice
    question: A current of 2 A flows for 5 seconds. How much charge has passed?
    options: ["0.4 C", "2.5 C", "7 C", "10 C"]
    answer: 3
    explanation: "Charge is current times time: Q = I x t = 2 A x 5 s = 10 C. An ampere is one coulomb per second."
  - type: choice
    question: You want to measure the voltage across a resistor in a working circuit. How do you connect the multimeter?
    options:
      - "Open the circuit and put the meter in the gap"
      - "Touch the two probes to the two ends of the resistor, circuit still running"
      - "Take the battery out first, then touch the two ends"
      - "Connect the red probe to the battery plus and leave the black probe free"
    answer: 1
    explanation: Voltage is a difference between two points, so the meter goes in parallel, across the part, with the circuit on. The gap method is for current, and without the battery there is nothing to measure.
  - type: output
    question: What does this print?
    code: |
      current_ma = 50
      minutes = 2
      charge = current_ma / 1000 * minutes * 60
      print(round(charge, 1), "C")
    answer: "6.0 C"
    explanation: "50 mA is 0.05 A and 2 minutes are 120 s, so Q = 0.05 x 120 = 6 C. Both units must be converted before multiplying."
  - type: choice
    question: Why is a wire directly from battery plus to battery minus dangerous?
    options:
      - "The voltage of the battery rises suddenly"
      - "The current flows backwards into the battery"
      - "Almost nothing limits the current, so wire and battery can get very hot"
      - "The battery stops working at once, which is why nothing happens"
    answer: 2
    explanation: This is a short circuit. The resistance is close to zero, so the current is as large as the battery can deliver. A lithium cell can catch fire this way.
  - type: choice
    question: A simple series circuit has a battery, a switch, a resistor and an LED. The switch is open. Which statement is true?
    options:
      - "No current flows anywhere in the loop"
      - "Current flows up to the switch and stops there"
      - "Current flows through the LED but too little to see it"
      - "The battery loses its voltage until the switch is closed"
    answer: 0
    explanation: Current needs a complete loop. When the loop is open at one place, the current is zero everywhere in it. The battery still has its voltage.
  - type: output
    question: A battery holds 1200 mAh. What does this print?
    code: |
      capacity_mah = 1200
      for load_ma in [10, 60, 240]:
          print(load_ma, capacity_mah // load_ma)
    answer: |
      10 120
      60 20
      240 5
    explanation: Milliampere-hours divided by milliamperes gives hours. Four times the current means a quarter of the time.
  - type: choice
    question: The ceiling fan at home makes a noise and you have a multimeter. What is the right decision?
    options:
      - "Open it, because a multimeter shows whether it is safe"
      - "Switch the fan off at the wall switch and then open it"
      - "Leave it closed and call a qualified electrician"
      - "Measure only the resistance, because that needs no current"
    answer: 2
    explanation: The fan is connected to the 220 V mains. A wall switch may leave a live wire connected, and a learner cannot judge that. Mains work belongs to a qualified electrician.
exercise:
  prompt: >
    A small motor takes 250 mA for 4 minutes from a 3 V battery. The program should print the charge in coulomb and the
    energy in joule: `60.0 C` and `180.0 J`. It forgets to convert the units. Fix it.
  language: python
  starter: |
    current_ma = 250
    minutes = 4
    volts = 3

    charge = current_ma * minutes
    energy = volts * charge
    print(f"{charge:.1f} C")
    print(f"{energy:.1f} J")
  expectedOutput: |
    60.0 C
    180.0 J
  hint: An ampere is a coulomb per SECOND. Convert mA to A (divide by 1000) and minutes to seconds (multiply by 60).
  solution: |
    current_ma = 250
    minutes = 4
    volts = 3

    charge = current_ma / 1000 * minutes * 60
    energy = volts * charge
    print(f"{charge:.1f} C")
    print(f"{energy:.1f} J")
---

## Why it matters

In *How Computers Work* a bit was 0 or 1. In a real chip a bit is a voltage: near 0 V for one value, near the supply
voltage for the other. Every phone, router, payment terminal and washing machine controller works this way, and somebody
wrote code for it. If you know what happens on the wires, you can connect a sensor to your program, read a hardware
manual, and tell a software bug from a loose wire. You will also know when to keep your hands away. That comes first in
this track, because electricity gives no second warning.

## The simple explanation

**Charge** is the thing that moves. Its unit is the coulomb (C). In a metal wire the moving charges are electrons.

**Current** is how much charge passes a point per second. Its unit is the ampere (A), and 1 A = 1 C per second. Small
circuits use milliamperes: 1 A = 1000 mA.

```text
I = Q / t        current = charge / time        Q = I x t
```

**Voltage** is how much energy each coulomb gets or gives away between two points. Its unit is the volt (V), and
1 V = 1 joule per coulomb. Voltage is always a difference *between two points*. "This point has 3 V" is short for "3 V
compared with the reference point", which we call **ground** or 0 V. In a battery circuit that is usually the minus pole.

```text
V = E / Q        voltage = energy / charge      E = V x Q
```

**Resistance**, in ohm (Ω), says how strongly a part holds the current back. The next lesson is about it.

A **circuit** is a closed loop: from the plus pole, through the parts, back to the minus pole. We draw current from plus to
minus. This is **conventional current**, and every schematic uses it. Electrons really drift the other way, but all the
calculations come out the same.

Two faults have their own names. In an **open circuit** the loop is broken and no current flows anywhere in it. In a
**short circuit** the current finds a path with almost no resistance, becomes very large, and heats wires and batteries.

### Working safely

What hurts a person is current through the body. A few milliamperes are painful. Somewhere above about 10 mA the muscles
can cramp so that a hand cannot let go, and 50 mA through the chest can kill. Dry skin has a high resistance, so a few
volts normally push through far less than that. The mains can push through more than enough. In Bangladesh the mains is
220 V alternating current at 50 Hz.

So these rules hold for the whole track:

* **Batteries or USB only, 12 V DC at the most.** Never open, wire or measure anything connected to the mains: no sockets,
  fans, IPS or adapters, not even after unplugging. Capacitors inside can stay charged.
* **No short circuits.** Remove the battery before you change the wiring, and look over the circuit before you put it back.
* **Lithium cells with respect.** A shorted, punctured or wrongly charged cell can burn. Use only a proper charger, never a
  swollen cell. For your first circuits take AA cells.
* **Hot part or strange smell: disconnect first, think later.** Do not test the temperature with a wet or bare finger.
* **Polarity.** LEDs and electrolytic capacitors have a plus and a minus side. A reversed electrolytic capacitor can burst.
* **5 V does not belong on a 3.3 V pin.** It can destroy the chip. You will learn the cure two lessons from now.
* **If somebody gets a mains shock,** do not touch the person. Switch off the power, then call 999 in Bangladesh.

## Real-world analogy

Think of a rooftop water tank. The height of the water is the voltage: it gives pressure even while every tap is shut. The
litres per minute are the current. A narrow pipe is a resistor. A burst pipe is a short circuit, and the tank empties at
once.

The picture has a limit. Water runs out of an open pipe, but electric current does not run out of an open wire. It needs
the way back.

## Visual explanation

A schematic shows what is connected, not where the parts lie on the table. This one is a torch:

```text
      A      switch     B     R 220 ohm    C
      +------o  o-------+-----[======]-----+
      |                                    |
    + |                                  -----  anode (long leg)
    battery                               \ /
    3 V (2 x AA)                         -----  LED (red)
    - |                                    |    cathode (short leg)
      |                                    |
      +------------------------------------+
      D  = ground, 0 V

  current path: + -> A -> switch -> B -> resistor -> C -> LED -> D -> -
```

On a breadboard the holes are already connected in groups. Learn this pattern before you push in the first wire:

```text
   +  + + + + + + + + +     long rail: all holes connected
   -  - - - - - - - - -     long rail: all holes connected

      a b c d e   f g h i j
   1  o-o-o-o-o   o-o-o-o-o     5 holes of a half row are connected
   2  o-o-o-o-o   o-o-o-o-o     row 1 and row 2 are NOT connected
   3  o-o-o-o-o   o-o-o-o-o     the middle gap separates left and right
```

Both legs of a resistor in holes 1a and 1c would be a mistake: the row connects them already, so the resistor is bypassed.

The multimeter has three basic jobs, and each needs another connection:

```text
  VOLTAGE     across the part, circuit ON        red lead in the V socket
  CURRENT     in the gap of the opened circuit   red lead in the mA socket, then back to V
  RESISTANCE  across the part, circuit OFF       at least one leg out of the circuit
```

In the current range the meter is nearly a piece of wire. Held across a battery, it is a short circuit and at best blows its
fuse. Start with the highest range if you do not know what to expect.

## Code example

First by hand. A torch with three AA cells (4.5 V) takes 15 mA. It is on for 2 hours. The cells hold about 2000 mAh; this is
a typical value, look at the data of your own cells.

```text
current   I = 15 mA = 0.015 A
time      t = 2 h = 2 x 3600 s = 7200 s
charge    Q = I x t = 0.015 A x 7200 s = 108 C
energy    E = V x Q = 4.5 V x 108 C = 486 J
runtime   2000 mAh / 15 mA = 133.3 h
```

Now the same steps in Python:

```python
volts = 4.5
current_ma = 15
hours = 2
capacity_mah = 2000

current_a = current_ma / 1000
seconds = hours * 3600
charge = current_a * seconds
energy = volts * charge
runtime = capacity_mah / current_ma

print(f"charge : {charge:.0f} C")
print(f"energy : {energy:.0f} J")
print(f"runtime: {runtime:.1f} h")
```

## Step-by-step walkthrough

1. The values stay in the units people use, and the name of each variable carries the unit: `current_ma`, `capacity_mah`.
2. `current_a` and `seconds` are the converted values. The formulas for coulomb and joule only work with amperes and seconds.
3. `charge` is 0.015 × 7200 = 108 C. The program prints `charge : 108 C`.
4. `energy` uses volts as joules per coulomb: 4.5 × 108 = 486 J.
5. The runtime needs no conversion. In mAh divided by mA the milliamperes cancel and hours remain: `runtime: 133.3 h`.
6. Real cells give less, because their voltage falls while they empty. Treat the result as an upper limit.

## Another worked example

The torch does not light, and the battery is fresh. You could swap parts at random. It is faster to measure the voltage
across each part. In a series loop with one break, no current flows, so the healthy parts show 0 V, and the whole battery
voltage appears across the gap.

```python
battery = 4.5
readings = [
    ("switch", 0.00),
    ("resistor", 0.00),
    ("LED", 4.48),
    ("wire back to minus", 0.00),
]

total = sum(volts for _, volts in readings)
print(f"sum of the readings: {total:.2f} V")

suspects = [name for name, volts in readings if volts > 0.9 * battery]
if suspects:
    print("the loop is open at:", suspects[0])
elif total < 0.1 * battery:
    print("no voltage anywhere: check the battery and its holder")
else:
    print("no open part, current is flowing")
```

What is new here:

* The readings add up to the battery voltage, up to a small measuring error. The program prints `sum of the readings: 4.48 V`.
* 0 V across a part has two possible meanings: no current, or a part that is only a good conductor. A single reading proves
  little; the comparison of all of them finds the fault.
* The output is `the loop is open at: LED`. The LED may be broken, sit in the wrong row, or simply be reversed: a reversed LED
  blocks.
* The limit is 90 percent and not "equal to 4.5", because no real measurement hits the exact value.

## Common mistakes

* **Mixing units.** mA with seconds, or minutes with amperes. Write the unit next to every number.
* **Measuring current like voltage.** The meter in the mA socket across a battery is a short circuit.
* **Leaving the red lead in the mA socket.** The next voltage measurement then becomes that same short circuit.
* **"The current is used up."** The current in a series loop is the same before and after a part. Energy is given away, not
  charge.
* **Connecting an LED without a resistor.** It lets through far more current than it can stand. Calculate the resistor first.
* **Trusting a wall switch.** It can leave a live wire behind. That is one reason why mains work is not for learners.
* **Changing wires with the battery in.** One slipped wire end is enough for a short circuit.

## Try it yourself

Three drills. Calculate on paper first, then check with Python.

1. **Charge.** A phone charges with 2 A for 30 minutes. How many coulombs? *Expected:* `3600 C`.
2. **Current.** 90 C pass a point in one minute. How many amperes, and how many milliamperes? *Expected:* `1.5 A`, `1500 mA`.
3. **Fault.** In the torch with 4.5 V you measure: switch 4.49 V, resistor 0 V, LED 0 V. Where is the break?
   *Expected:* at the switch; it is open or has no contact.

If a result is wrong by a factor of 60 or 1000, look at the units before you look at the formula.

## Mini assignment

Draw the schematic of a torch with two AA cells, a switch, a 220 Ω resistor and a red LED, and write the letters A to D at the
connection points as above. Then make a table with six rows, one for each pair: A-B, B-C, C-D, once with the switch closed and
once open. Fill in what you expect: "about 0 V", "some volts" or "all of it". If you have the parts, or a free circuit
simulator, build it and add a column with the measured values. Explain every difference in one sentence. Then walk through your
room and list three devices you would never open, with the reason for each.

## Summary

* Current is charge per second, I = Q / t. Voltage is energy per charge, V = E / Q, and is always measured between two points.
* Current needs a closed loop. An open circuit has no current, a short circuit has far too much.
* A breadboard connects half rows of five holes; the middle gap separates the sides.
* Voltage is measured across a part, current in the gap, resistance with the power off.
* Work with batteries or USB up to 12 V DC. Mains equipment stays closed.
* Next comes the law that ties voltage, current and resistance together.
