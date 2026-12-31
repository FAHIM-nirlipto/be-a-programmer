---
id: elec-sequential
title: Flip-Flops, Counters and State Machines
module: elec-sequential
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [elec-logic-gates]
objectives:
  - Explain how feedback creates memory and what separates a latch from an edge-triggered flip-flop.
  - Build registers, shift registers, counters and frequency dividers from flip-flops.
  - Calculate the highest clock frequency from delays and setup time.
  - Debounce a button and design a finite state machine from a state table.
challenges: [elec-sequential-ch-debounce, elec-sequential-ch-shift-order]
quiz:
  - type: choice
    question: When does a rising-edge D flip-flop take over the value of its D input?
    options:
      - "As long as the clock is 1"
      - "Whenever D changes"
      - "At the moment the clock goes from 0 to 1"
      - "When D has been 1 for a whole clock period"
    answer: 2
    explanation: Only the edge counts. A latch is transparent as long as its enable input is 1, and that is the difference.
  - type: output
    question: Three flip-flops in a row each divide the clock by two. What does this print?
    code: |
      f = 8000
      for _ in range(3):
          f = f / 2
      print(f)
    answer: "1000.0"
    explanation: Three divisions by two divide by 2 x 2 x 2 = 8, so 8000 Hz becomes 1000 Hz.
  - type: choice
    question: How many flip-flops does a counter need for the 12 states 0 to 11?
    options: ["4", "12", "3", "6"]
    answer: 0
    explanation: Three flip-flops have only 8 states, four have 16. Four of the 16 states remain unused.
  - type: output
    question: A 4-bit shift register moves its content one step to the right at each edge. What does this print?
    code: |
      q = [1, 0, 1, 1]
      for d in (0, 1):
          q = [d] + q[:3]
      print(q)
    answer: "[1, 0, 1, 0]"
    explanation: After the first edge the register holds [0, 1, 0, 1], after the second [1, 0, 1, 0]. The last bit leaves the register each time.
  - type: choice
    question: A user presses a button once and the counter goes up by 4. What is the most likely reason?
    options:
      - "The counter has too few flip-flops"
      - "The contacts bounce and produce several edges"
      - "The clock is too slow to see the button"
      - "The LED takes too much current"
    answer: 1
    explanation: Mechanical contacts open and close several times within a few milliseconds. Each edge counts, until you debounce the button.
  - type: choice
    question: The logic between two flip-flops became slower and the circuit now fails at times. Which condition is violated?
    options:
      - "The data is not stable early enough before the next clock edge"
      - "The clock has too many edges per flip-flop"
      - "The number of states is not a power of two"
      - "The output Q is connected to more than one input"
    answer: 0
    explanation: Delay of the flip-flop plus logic plus setup time must fit into one clock period. A slower clock or shorter logic repairs it.
  - type: choice
    question: What belongs in every row of a state table?
    options:
      - "The supply voltage and the current"
      - "Only the output, because the state is hidden"
      - "All earlier inputs in the right order"
      - "The present state, the input and the next state"
    answer: 3
    explanation: The state already summarises everything important about the past. Together with the input it decides the next state.
exercise:
  prompt: >
    A digital clock needs a counter that runs from 0 to 5 and then starts again (tens of the minutes). The program prints eight clock
    edges and should give `0 1 2 3 4 5 0 1`, but the counter has one state too many. Fix it.
  language: python
  starter: |
    q = 0
    seen = []
    for edge in range(8):
        seen.append(q)
        if q == 6:
            q = 0
        else:
            q = q + 1
    print(*seen)
  expectedOutput: "0 1 2 3 4 5 0 1"
  hint: At which value must the next edge lead back to 0? Remember that this value itself is still shown.
  solution: |
    q = 0
    seen = []
    for edge in range(8):
        seen.append(q)
        if q == 5:
            q = 0
        else:
            q = q + 1
    print(*seen)
---

## Why it matters

The circuits of the last lesson forget their input at once. But a computer has to remember: the value of a variable, the current instruction, how many people passed
through a gate. **Sequential** circuits can do this. They contain memory, and a clock tells all parts when to move on. Registers, RAM, USB and
every processor are built this way. The model behind them, the **state machine**, is also one of the most useful patterns in software.

## The simple explanation

**Feedback creates memory.** If the output of a gate goes back to an input, the circuit can hold a value by itself. The simplest example is the **SR latch** of two NOR gates.
S (set) = 1 makes Q = 1, R (reset) = 1 makes Q = 0, and with both at 0 the old value stays. Both at 1 is forbidden, because then Q and Q' are no longer opposites.

A **D latch** has a data input D and an enable input. While enable is 1 it is **transparent** and Q follows D. While enable is 0 it holds the value.

A **D flip-flop** takes over D only at the **edge** of the clock, for example from 0 to 1. For the rest of the time D may change without any effect. That is why thousands of
flip-flops can work together: they all take a snapshot at the same moment.

From flip-flops we build:

* **Register**: several flip-flops with one clock store a number, for example 8 bits.
* **Shift register**: Q of one stage goes to D of the next. It turns bits that arrive one after another into a byte.
* **Counter**: logic calculates "present value + 1" and the edge stores it.
* **Frequency divider**: a flip-flop that inverts itself at every edge has half the clock frequency at its output.

A **finite state machine** (FSM) generalises all of this. It has a list of states, and a table says which state comes next for each input.

**Timing.** The data must be stable shortly before the edge (**setup time**) and shortly after it (**hold time**). The clock period must therefore be long enough:

```text
clock period  >=  delay of the flip-flop + delay of the logic + setup time
```

## Real-world analogy

A photographer takes a group picture. Before the shutter clicks, everybody may move. At the click, the picture is fixed, and what happens afterwards does not change it. That is a
flip-flop. Someone who moves exactly at the click is blurred: a violated setup or hold time. A latch, in contrast, is a window. As long as the curtain is open you see every movement,
and only when the curtain closes does the last picture remain.

## Visual explanation

```text
 SR LATCH (two NOR gates, each output goes back to the other gate)

  R ------------[     ]
                [ NOR ]----+---- Q
        +-------[     ]    |
        |                  |
        |    +-------------+
        |    |
        |    +--[     ]
        |       [ NOR ]----+---- Q'
  S ----|-------[     ]    |
        |                  |
        +------------------+
```

```text
 D FLIP-FLOP (rising edge)

 time     1   2   3   4   5   6   7   8
 CLK      0   1   0   1   0   1   0   1
 D        1   1   0   0   0   1   1   1
 Q        0   1   1   0   0   1   1   1
              ^       ^       ^       ^     only here Q takes over D
```

At time 3, D has already changed to 0, but Q keeps the 1 until the next edge at time 4.

## Code example

A decade counter counts 0 to 9 and then starts again. By hand, a bit has to flip exactly when **all lower bits are 1**:

```text
D0 = Q0 XOR 1            flips at every edge
D1 = Q1 XOR Q0
D2 = Q2 XOR (Q1 AND Q0)
D3 = Q3 XOR (Q2 AND Q1 AND Q0)
clear = Q3 AND Q0        true at 9 (1001): the next edge loads 0000
```

```python
def next_state(q3, q2, q1, q0):
    if q3 & q0:                       # state 9 -> back to 0 at the next edge
        return 0, 0, 0, 0
    d0 = q0 ^ 1
    d1 = q1 ^ q0
    d2 = q2 ^ (q1 & q0)
    d3 = q3 ^ (q2 & q1 & q0)
    return d3, d2, d1, d0             # all four are stored at the same moment

q = (0, 0, 0, 0)
for edge in range(12):
    number = int("".join(map(str, q)), 2)
    print(f"edge {edge:2}: {''.join(map(str, q))} = {number}")
    q = next_state(*q)

f, stages = 32_768, 0                 # watch crystal, divided by two again and again
while f > 1:
    f //= 2
    stages += 1
print("flip-flops from 32768 Hz to 1 Hz:", stages)

period_ns = 15 + 20 + 5               # flip-flop + logic + setup
print(f"highest clock: {1000 / period_ns:.1f} MHz")
```

The output ends like this:

```text
edge  8: 1000 = 8
edge  9: 1001 = 9
edge 10: 0000 = 0
edge 11: 0001 = 1
flip-flops from 32768 Hz to 1 Hz: 15
highest clock: 25.0 MHz
```

## Step-by-step walkthrough

1. `next_state` is pure combinational logic: it depends only on the present bits. It is the "next state" part of a state machine.
2. `return d3, d2, d1, d0` returns all new bits together, and `q = next_state(*q)` is the clock edge. Nobody sees a half-updated state.
3. If you changed the bits one after the other, a later line would already use the new value of an earlier one. That would be a different circuit. The second challenge shows this error.
4. In state 9 the clear logic wins. The state 9 is still shown for one full clock period, and only the **next** edge leads to 0.
5. A quartz watch uses 32,768 Hz because this is 2 to the power of 15. Fifteen flip-flops divide it to exactly one tick per second.
6. The three delays are example values. In a real design they come from the datasheet, taken at the worst case. 40 ns per period gives 25 MHz.

**A signal from outside does not know our clock.** If it changes exactly at the edge, the flip-flop can hang between 0 and 1 for a short time (**metastability**). That is why such signals first pass
through two flip-flops in a row, a **synchroniser**.

## Another worked example

A push button does not close cleanly. The metal bounces, usually for some milliseconds, and produces several edges. We read the button every 5 ms and accept a new value only when it has been
the same **four times in a row** (20 ms). A state machine then changes a lamp: off, dim, bright, off.

```python
NEXT = {"OFF": "DIM", "DIM": "BRIGHT", "BRIGHT": "OFF"}      # state table for "button pressed"

def debounce(samples, needed=4):
    stable, count, result = 0, 0, []
    for s in samples:
        count = count + 1 if s != stable else 0
        if count == needed:
            stable, count = s, 0
        result.append(stable)
    return result

raw = [int(c) for c in "000101101111111100101000000001011111111010000000"]
clean = debounce(raw)

def rising(bits):
    return sum(a == 0 and b == 1 for a, b in zip(bits, bits[1:]))

print("raw  ", "".join(map(str, raw)), rising(raw), "edges")
print("clean", "".join(map(str, clean)), rising(clean), "edges")

state = "OFF"
for before, now in zip(clean, clean[1:]):
    if before == 0 and now == 1:
        state = NEXT[state]
        print("pressed ->", state)
```

What is new here:

* The raw signal has 8 rising edges, the clean one only 2. The user pressed exactly twice: `pressed -> DIM`, then `pressed -> BRIGHT`.
* `count` counts how long the input has differed from the accepted value. A single sample in the other direction sets it back to 0.
* The price is a delay: the press is only accepted at the fourth equal sample. 20 ms is not noticeable for a human.
* The lamp reacts to the **edge** (0 and then 1), not to the level. Otherwise it would change the state at every sample while the button is held.
* The table `NEXT` is the state machine. A new mode is one more entry, not one more nested `if`.
* In hardware, a resistor and a capacitor (10 kilo-ohm and 1 microfarad give 10 ms) followed by a Schmitt trigger input do the same job.

## Common mistakes

* **Using a latch where an edge is needed.** While the latch is transparent, the signal can race through several stages.
* **Resetting one step too late.** A counter for 0 to 9 returns at 9 and not at 10.
* **Forgetting unused states.** Four flip-flops have 16 states. After a disturbance a decade counter may start in 12. Plan a way back to a valid state.
* **Connecting a button directly to a clock input.** Every bounce counts. Debounce first.
* **Putting logic gates into the clock line.** Short false pulses (glitches) become extra edges. Use an enable input instead.
* **Expecting a defined value after power-on.** Without a reset, a flip-flop can start as 0 or 1.
* **Leaving set and reset inputs open.** On the 74HC74 they are active when low. Tie them to the supply if you do not use them.

## Try it yourself

1. **Design a counter.** How many flip-flops do you need for the hours 0 to 23, and how many states remain unused? *Expected:* `5` flip-flops, `8` unused states.
2. **Divider.** A 1 MHz clock passes through 10 flip-flops that each divide by two. Which frequency remains? *Expected:* `976.5625 Hz`.
3. **Highest clock.** Flip-flop delay 12 ns, logic 18 ns, setup time 5 ns. *Expected:* 35 ns, so about `28.6 MHz`.

For the second drill, change `f` and the loop in the code above and use `/` instead of `//`.

## Mini assignment

Design the state machine of a traffic light for a small model, with the states `RED`, `RED_YELLOW`, `GREEN` and `YELLOW`. One input `T` is 1 when the time of the present state is over.

1. Draw the state diagram with arrows and write the state table (state, T, next state).
2. Encode the states with two flip-flops and find the formulas for D1 and D0. Hint: with the order 00, 01, 11, 10 only one bit changes in each step.
3. Simulate 10 clock edges in Python with a sequence for T of your choice.
4. Optional, with a 5 V USB supply: build one stage with a 74HC74 as a frequency divider (Q' back to D). Tie set and reset to 5 V, put 100 nF at the supply pins, and use a slow clock.

Submit diagram, table, formulas and the output of the simulation.

## Summary

* Feedback turns gates into memory. A latch follows while it is enabled, a flip-flop takes a snapshot at the edge.
* Registers store, shift registers move bits, counters add one, toggling flip-flops divide by two.
* Delay + logic + setup time must fit into the clock period.
* Buttons bounce. Accept a new value only when it has been stable for some milliseconds.
* A state machine is a table: present state + input -> next state. All bits change at the same moment.
* A processor is a big state machine with memory. Next you will program a small one, a **microcontroller**.
