---
id: cf-cpu
title: "How the CPU Runs a Program"
module: cf-cpu
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [cf-boolean-bitwise]
objectives:
  - Name the parts of a CPU - control unit, ALU, registers and buses - and say what each one does.
  - Trace a small program through the fetch-decode-execute cycle, register by register.
  - Calculate running time from instruction count, cycles per instruction and clock speed.
  - Explain what pipelines and several cores can speed up, and what they cannot.
challenges: [cf-cpu-ch-add-jumps, cf-cpu-ch-read-the-program]
projects: [cf-cpu-simulator]
quiz:
  - type: choice
    question: What does the program counter (PC) contain?
    options:
      - "The number of programs that are open"
      - "The result of the last addition"
      - "The number of instructions executed since the start"
      - "The address of the next instruction"
    answer: 3
    explanation: The CPU fetches from the address in the PC and then moves the PC on. A jump is nothing more than writing a new address into it. The last addition is in a data register.
  - type: output
    question: A machine starts with an accumulator of 0. What does this print?
    code: |
      memory = {20: 7, 21: 5}
      acc = 0
      for op, address in [("LOAD", 20), ("ADD", 21), ("ADD", 21), ("STORE", 20)]:
          if op == "LOAD":
              acc = memory[address]
          elif op == "ADD":
              acc += memory[address]
          elif op == "STORE":
              memory[address] = acc
      print(acc, memory[20], memory[21])
    answer: "17 17 5"
    explanation: "LOAD gives 7, two ADDs give 12 and 17, and STORE copies 17 to address 20. The accumulator keeps its value, and address 21 was only read."
  - type: choice
    question: Which part decides, after an instruction was fetched, which circuits have to work?
    options: ["The ALU", "The control unit", "The data bus", "The clock"]
    answer: 1
    explanation: The control unit decodes the instruction and sends the control signals. The ALU only calculates what it is told to. The clock gives the beat, but it decides nothing.
  - type: output
    question: Time = instructions x cycles per instruction / clock speed. What does this print?
    code: |
      instructions = 6_000_000_000
      cpi = 0.5
      clock_hz = 3_000_000_000
      print(instructions * cpi / clock_hz, "s")
    answer: "1.0 s"
    explanation: "6 billion x 0.5 = 3 billion cycles. At 3 GHz, that is 3 billion cycles per second, this takes 1 second. A CPI below 1 means that several instructions finish in one cycle."
  - type: choice
    question: CPU X runs at 4.2 GHz and CPU Y at 3.6 GHz. Your program is faster on Y. What is the best explanation?
    options:
      - "Y needs fewer cycles for each instruction of this program"
      - "The clock speed of X must be measured wrongly"
      - "A lower clock speed always makes a program faster"
      - "Y has a larger hard disk"
    answer: 0
    explanation: Time depends on instruction count, cycles per instruction and clock speed together. Newer designs do more work in one cycle, so gigahertz alone cannot compare two models.
  - type: output
    question: A pipeline with 5 stages finishes one instruction per cycle after it is full. What does this print?
    code: |
      stages, n = 5, 20
      print(stages * n, stages + n - 1)
    answer: "100 24"
    explanation: "Without a pipeline 20 instructions need 20 x 5 = 100 cycles. With an ideal pipeline the first one needs 5 cycles, and the other 19 need one more each: 24."
  - type: choice
    question: A report program uses one core at 100%, and the other seven are idle. The company buys a CPU of the same speed with 16 cores. What happens?
    options:
      - "The report is ready in half the time"
      - "The report is ready in a sixteenth of the time"
      - "The report takes about the same time, because its work is not divided among cores"
      - "The report does not start, because it was written for 8 cores"
    answer: 2
    explanation: More cores help only if the program divides its work, or if several programs run at the same time. A single sequence of steps still runs on one core.
exercise:
  prompt: >
    A program executes 8 billion instructions. The CPU needs 1.5 cycles per instruction and runs at 4 GHz. The program should print
    the time with two decimals, `3.00`. It treats the gigahertz as if they were hertz and forgets the cycles per
    instruction. Fix it.
  language: python
  starter: |
    instructions = 8_000_000_000
    cpi = 1.5
    clock_ghz = 4
    seconds = instructions / clock_ghz
    print(f"{seconds:.2f}")
  expectedOutput: "3.00"
  hint: First calculate the number of cycles. One gigahertz is a billion cycles per second.
  solution: |
    instructions = 8_000_000_000
    cpi = 1.5
    clock_ghz = 4
    seconds = instructions * cpi / (clock_ghz * 1_000_000_000)
    print(f"{seconds:.2f}")
---

## Why it matters

Your Python program, a game and the operating system have one thing in common: in the end, a CPU executes tiny steps such as
"load this number", "add that one", "continue at address 7". There is nothing else inside. Whoever has understood this small
cycle understands why loops cost time, what a debugger shows when it "steps", and why "more gigahertz" is not always faster.

The fetch-decode-execute cycle is also one of the most frequently asked topics in computer science exams.

## The simple explanation

A CPU has three kinds of parts.

* **Control unit (CU)**: reads each instruction and tells the other parts what to do.
* **Arithmetic logic unit (ALU)**: adds, subtracts, compares, and does the AND, OR and shifts of the last lesson.
* **Registers**: a few very fast storage places inside the CPU. They hold what is needed at this moment.

Some registers have a fixed job:

| Register | Job |
|---|---|
| Program counter (PC) | address of the next instruction |
| Instruction register (IR) | the instruction that is being executed |
| Accumulator (ACC) or general registers | numbers for calculating |
| Flags (status register) | single bits about the last result: zero, negative, carry, overflow |
| Stack pointer (SP) | address of the top of the stack, used for function calls |

The CPU is connected with the memory by **buses**: the *address bus* says where, the *data bus* carries the value, and the *control bus*
says whether to read or to write.

The cycle repeats without end:

1. **Fetch**: get the instruction from the address in the PC, put it into the IR, and move the PC to the next one.
2. **Decode**: the control unit finds out what the instruction means and which data it needs.
3. **Execute**: the ALU calculates, or memory is read or written, or the PC gets a new value. Results are written back.

A **jump** is an instruction that changes the PC. A *conditional* jump does so only if a flag or a register has a certain value. All
`if` statements and loops are made from it.

**Clock.** A clock signal gives the beat. At 4 GHz there are 4 billion **cycles** per second, so one takes 0.25 nanoseconds. How
many cycles an instruction needs on average is called **CPI** (cycles per instruction).

> time = number of instructions × CPI ÷ clock speed

**Pipeline.** While one instruction is executed, the next is already being decoded, and the one after it is being fetched. **Cores** are
complete CPUs side by side on one chip. With hardware **threads**, one core keeps the registers of two programs ready and uses
gaps better, but it does not become two full cores.

## Real-world analogy

Imagine a cook who follows a recipe exactly, but knows only one line at a time. A finger on the page shows the next line: this is the
**PC**. The cook reads the line (fetch), understands it (decode) and does it (execute). The finger moves on. "If the sauce is
too thin, go back to line 4" is a conditional jump. The bowls on the table are the registers, and there are only a few of
them. The store room is the memory.

A **pipeline** is a laundry with washing, drying and ironing. You do not wait until the first load is ironed before you
wash the second. One load does not become faster, but the evening is over earlier. Several **cores** are several laundries. They do
not help if you own only one shirt.

## Visual explanation

```text
 +------------------------- CPU --------------------------+         +--- memory ----+
 |                                                        | address | 0: LOAD  5    |
 |  control unit          registers            ALU        |-------->| 1: ADD   6    |
 |  +-----------+     +----------------+    +--------+    |         | 2: STORE 7    |
 |  | decode    |     | PC     1       |    |  + -   |    |  data   | 3: HALT       |
 |  | signals   |---->| IR     LOAD 5  |<-->| AND OR |    |<------->| 4: -          |
 |  +-----------+     | ACC    250     |    | shift  |    |         | 5: 250        |
 |                    | flags  Z=0     |    +--------+    | control | 6: 60         |
 |                    +----------------+                  |-------->| 7: 0          |
 +--------------------------------------------------------+         +---------------+

 pipeline (3 stages)     cycle  1  2  3  4  5
 instruction 1                  F  D  E
 instruction 2                     F  D  E
 instruction 3                        F  D  E      3 instructions in 5 cycles, not 9
```

## Code example

This is a complete small machine. Program and data are in the same `memory`, as in a real computer. It adds a price and a delivery
charge.

```python
memory = [
    ("LOAD", 5),     # 0
    ("ADD", 6),      # 1
    ("STORE", 7),    # 2
    ("HALT", 0),     # 3
    0,               # 4  not used
    250,             # 5  price
    60,              # 6  delivery charge
    0,               # 7  place for the total
]

pc, acc, steps = 0, 0, 0
running = True
while running:
    ir = memory[pc]                 # fetch
    pc += 1
    operation, address = ir         # decode
    if operation == "LOAD":         # execute
        acc = memory[address]
    elif operation == "ADD":
        acc += memory[address]
    elif operation == "STORE":
        memory[address] = acc
    elif operation == "HALT":
        running = False
    steps += 1
    print(f"step {steps}: {operation:5} PC={pc} ACC={acc}")

print("total at address 7:", memory[7])
```

Output:

```text
step 1: LOAD  PC=1 ACC=250
step 2: ADD   PC=2 ACC=310
step 3: STORE PC=3 ACC=310
step 4: HALT  PC=4 ACC=310
total at address 7: 310
```

## Step-by-step walkthrough

1. At the start PC is 0. The machine fetches `("LOAD", 5)` and immediately moves the PC to 1. That is why the trace shows `PC=1`
   during the first instruction: the PC always points to the **next** one.
2. `operation, address = ir` is the decoding. In a real CPU the instruction is a bit pattern; some bits name the operation, and
   others name the register or the address.
3. LOAD copies the value from address 5 to the accumulator. The 5 is an address, not the number that is loaded.
4. ADD uses the ALU: 250 + 60 = 310. STORE writes the accumulator to address 7, and ACC keeps its value.
5. HALT ends the loop. Without it, the machine would fetch the next cell, address 4, and try to execute **data**. Real programs crash
   in the same way when a jump goes to a wrong address.
6. One line in Python, `total = price + charge`, needed three instructions. Millions of lines become billions of steps, and
   that is why speed per step matters.

## Another worked example

Which CPU is faster, and what do more cores bring? By hand for CPU A: 12 billion instructions × 2 cycles = 24 billion cycles. At 4 GHz
this takes 24 / 4 = 6 seconds. CPU B needs only 1 cycle per instruction, but it has 3 GHz: 12 / 3 = 4 seconds. The "slower" one wins.

For the cores: suppose 25% of the work must run one step after the other, and 75% can be divided. With 4 cores the time is
0.25 + 0.75 / 4 = 0.4375 of the original time.

```python
def seconds(instructions, cpi, ghz):
    return instructions * cpi / (ghz * 10**9)

work = 12 * 10**9
print(f"CPU A, 4 GHz, CPI 2: {seconds(work, 2, 4):.1f} s")
print(f"CPU B, 3 GHz, CPI 1: {seconds(work, 1, 3):.1f} s")

def speedup(serial_part, cores):
    return 1 / (serial_part + (1 - serial_part) / cores)

for cores in (1, 2, 4, 16, 1000):
    print(f"{cores:4} cores: {speedup(0.25, cores):.2f} times as fast")

def pipeline_cycles(n, stages, bubbles=0):
    return stages + n - 1 + bubbles

print("1000 instructions, 5 stages:", 1000 * 5, "->", pipeline_cycles(1000, 5), "cycles")
print("with 200 lost cycles:", pipeline_cycles(1000, 5, 200))
```

Output:

```text
CPU A, 4 GHz, CPI 2: 6.0 s
CPU B, 3 GHz, CPI 1: 4.0 s
   1 cores: 1.00 times as fast
   2 cores: 1.60 times as fast
   4 cores: 2.29 times as fast
  16 cores: 3.37 times as fast
1000 cores: 3.99 times as fast
1000 instructions, 5 stages: 5000 -> 1004 cycles
with 200 lost cycles: 1204
```

What is new here:

* **Three factors, not one.** The clock speed is printed on the box, but instruction count and CPI are just as important.
* **Amdahl's law.** The part that cannot be divided sets a limit. With 25% of such work, even 1000 cores stay below 4 times.
* **Bubbles.** A pipeline sometimes has to wait, for example when an instruction needs the result of the one before it, or when a
  jump makes the instructions already fetched useless. Modern CPUs guess the direction of jumps (*branch prediction*)
  to avoid this.
* These formulas are models. Waiting for memory, which is the topic of the next lesson, often costs more than all the calculating.

## Common mistakes

* **Confusing address and value.** `LOAD 5` loads what is *at* address 5. Many instruction sets have a separate form for loading
  the number 5 itself.
* **"The PC points to the current instruction."** After the fetch it already points to the next one. This matters
  when you trace jumps by hand.
* **Comparing CPUs by gigahertz only.** It works within the same model family, but not between different designs. Look at
  measurements with programs like yours.
* **"8 cores are 8 times as fast."** Only for work that can be divided completely. Otherwise the other cores wait.
* **"A pipeline makes one instruction faster."** No, it finishes more of them per second. A single one needs the same number of
  stages.
* **Believing that the ALU decides.** It only calculates. Decisions are made by conditional jumps, using the flags.

## Try it yourself

Three drills. Use a table with the columns PC, IR and ACC for the first one.

1. **Trace.** Memory: 0 `LOAD 4`, 1 `ADD 4`, 2 `STORE 5`, 3 `HALT`, 4 holds 21, 5 holds 0. What is at address 5 at the end, and
   which PC does the machine show after the HALT was fetched? *Expected:* `42` and `4`.
2. **Time.** 9 billion instructions, CPI 1.2, 3.6 GHz, rounded to one decimal. *Expected:* `3.0` seconds.
3. **Limit.** 10% of a program cannot be divided. How much faster is it with 8 cores, to two decimals? *Expected:*
   `4.71`.

Check the first drill by changing the `memory` list in the code example.

## Mini assignment

Extend the machine from the code example with the instruction `SUB`, and with `JNZ address`, which jumps if the accumulator is not
0. Then write a program for it that adds the numbers 5 + 4 + 3 + 2 + 1. You need cells for the counter, the sum and the constant 1. Before you
run it, trace the first round on paper. Let the machine count its steps, and compare with a direct solution in Python. How many
machine steps does one round of your loop need? Finish with two sentences about what a compiler has to do.

## Summary

* The control unit directs, the ALU calculates, registers hold the current values, and buses connect the CPU with memory.
* Fetch, decode, execute - and the PC already points to the next instruction. A jump changes the PC.
* Time = instructions × CPI ÷ clock speed. Gigahertz are only one of three factors.
* Pipelines let instructions overlap, and cores work side by side. Work that cannot be divided limits the gain.
* Next: why the CPU spends so much time waiting for memory, and how the cache helps.
