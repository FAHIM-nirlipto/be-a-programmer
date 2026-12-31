---
id: cf-computer-types
title: "Computers, Generations and Types"
module: cf-computer-types
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: []
objectives:
  - Say what separates a computer from a calculator, a timer and other machines.
  - Name five generations of computers and the technology behind each one.
  - Classify a computer by size, by purpose and by the kind of data it works with.
  - Choose a type of computer for a job and defend the choice with needs and running cost.
challenges: [cf-computer-types-ch-museum-generations, cf-computer-types-ch-vaccine-fridge]
projects: [cf-computer-lab-plan]
quiz:
  - type: choice
    question: What is the most important difference between a general-purpose computer and a simple pocket calculator?
    options:
      - "A computer works with electricity, a calculator does not"
      - "A computer has a larger screen"
      - "A computer can store a new program and then do a different job"
      - "A computer never makes a mistake"
    answer: 2
    explanation: Both are electronic and both calculate. The calculator does the jobs that were built in. A computer keeps its program in memory, so a new program turns the same hardware into a new tool.
  - type: choice
    question: Which technology is matched with the correct generation?
    options:
      - "First generation - vacuum tubes"
      - "Second generation - microprocessors"
      - "Third generation - vacuum tubes"
      - "Fourth generation - separate transistors"
    answer: 0
    explanation: "The usual order is vacuum tubes, transistors, integrated circuits, microprocessors. The fifth generation is described by its goals, such as artificial intelligence and parallel processing."
  - type: output
    question: A small server uses 60 W and runs day and night. What does this program print?
    code: |
      watts = 60
      hours = 24 * 30
      kwh = watts * hours / 1000
      print(kwh)
    answer: "43.2"
    explanation: "30 days have 720 hours. 60 W x 720 h = 43,200 Wh, and dividing by 1000 gives 43.2 kWh."
  - type: choice
    question: A bank must process millions of transactions a day and may not stop. Which type was designed for that kind of work?
    options:
      - "Supercomputer, because it calculates fastest"
      - "Microcontroller, because it never needs an update"
      - "Workstation, because it has a good graphics card"
      - "Mainframe, because it handles very many transactions reliably"
    answer: 3
    explanation: A supercomputer is built for one huge calculation, such as a weather model. A mainframe is built for a huge number of small transactions, with parts that can fail or be replaced while the work goes on.
  - type: output
    question: The machine is the same, the program changes. What does this print?
    code: |
      def machine(program, value):
          for operation, number in program:
              if operation == "ADD":
                  value += number
              elif operation == "MUL":
                  value *= number
          return value

      print(machine([("ADD", 2), ("MUL", 3)], 4))
      print(machine([("MUL", 3), ("ADD", 2)], 4))
    answer: |
      18
      14
    explanation: "First program: 4 + 2 = 6, then 6 x 3 = 18. Second program: 4 x 3 = 12, then 12 + 2 = 14. The order of instructions is part of the program."
  - type: choice
    question: A washing machine contains a small chip that reads buttons and sensors and controls the motor. What do we call this?
    options:
      - "A minicomputer, because it is small"
      - "An embedded system, because the computer is part of another device and does one job"
      - "Not a computer, because it has no keyboard and no screen"
      - "A hybrid computer, because it handles water and electricity"
    answer: 1
    explanation: Buttons and sensors are input, the motor is output, and the chip runs a stored program. "Minicomputer" is the historical name of a class of machines, not a word for any small computer.
  - type: choice
    question: A museum label reads "1965, uses separate transistors". A student says it must be third generation because of the year. What is the better answer?
    options:
      - "Second generation, because the technology decides and the years overlap"
      - "Third generation, because the generations have fixed start and end dates"
      - "Fourth generation, because transistors are also inside microprocessors"
      - "First generation, because every machine before 1970 belongs there"
    answer: 0
    explanation: The years in textbooks are approximate, and old and new technology were sold side by side for years. Look at the switching part first.
exercise:
  prompt: >
    A school server uses 45 W and runs 24 hours a day for 30 days. The program should print the energy in kWh with one
    decimal, `32.4`. It forgets that a kilowatt is 1000 watts, and it counts only one day. Fix it.
  language: python
  starter: |
    watts = 45
    hours_per_day = 24
    days = 30
    kwh = watts * hours_per_day
    print(f"{kwh:.1f}")
  expectedOutput: "32.4"
  hint: Multiply watts, hours per day and days to get watt-hours. Then change watt-hours to kilowatt-hours.
  solution: |
    watts = 45
    hours_per_day = 24
    days = 30
    kwh = watts * hours_per_day * days / 1000
    print(f"{kwh:.1f}")
---

## Why it matters

Ask ten people to point at a computer and most will point at a laptop. Yet the lift, the fridge in a pharmacy, the
point-of-sale machine and the traffic signal contain computers too, and there are far more of those. When you know what
makes a machine a computer, you recognise all of them, and you can choose the right one for a job. A wrong choice is
expensive: a desktop PC that only switches a water pump wastes electricity for years, and a tiny board that must serve
a whole school will fail on the first busy day.

This topic also appears in nearly every basic computer exam. We will learn the usual classification, and also where it is
only a rough guide.

## The simple explanation

A **computer** is an electronic machine that takes **input**, **processes** it according to a **stored program**, keeps
data in **storage**, and gives **output**. The lesson *How Computers Work* introduced the parts. The key words here are
*stored program*. The instructions sit in memory just like the data, so you can replace them. That idea is what turns one
machine into a typewriter in the morning and a cinema in the evening.

**The generations.** Textbooks divide history by the part that does the switching.

| Generation | Approximate years | Technology | An example |
|---|---|---|---|
| First | 1940s to late 1950s | vacuum tubes | ENIAC, completed in 1945 |
| Second | late 1950s to mid 1960s | transistors | IBM 1401, announced in 1959 |
| Third | mid 1960s to early 1970s | integrated circuits (ICs) | IBM System/360, announced in 1964 |
| Fourth | from the 1970s | microprocessor: a whole CPU on one chip | machines after the Intel 4004 of 1971 |
| Fifth | from the 1980s, still going on | parallel processing, artificial intelligence | defined by goals, not by a new switch |

Every step made the switch smaller, cooler, cheaper and more reliable. The years differ from book to book, so remember the
technology first. The fifth generation is the least clear: today's AI machines still use microprocessors.

**Types by size and power**, from small to large:

* **Microcontroller**: processor, memory and input/output pins on one chip. It controls one device. The chip on an Arduino
  Uno has only 2 KB of RAM, and that is enough to read a sensor.
* **Personal computer (microcomputer)**: phone, tablet, laptop, desktop. One user at a time, many jobs. A **workstation** is
  a stronger one for engineering, video or 3D work.
* **Server**: gives a service to many other computers and usually runs day and night. "Server" is a role as well as a type
  of hardware; an old laptop can play the role.
* **Mainframe**: handles enormous numbers of small transactions reliably, for example in large banks and airlines.
* **Supercomputer**: thousands of processors work on one huge calculation, such as a weather forecast.

Exams also mention the **minicomputer**, a historical class between microcomputer and mainframe.

**Types by purpose:** *general-purpose* (a laptop) or *special-purpose* (the computer in a washing machine, called an
**embedded system** because it is built into something else).

**Types by data:** an **analog** computer works with quantities that change smoothly, such as a voltage. A **digital**
computer works with separate values, 0 and 1. A **hybrid** joins both. Almost everything you will use is digital, with
converters at the edges for sound, temperature and other analog signals.

Bangladesh has its own place in this story: the first computer in the country was an IBM 1620, installed in 1964 at the
Atomic Energy Centre in Dhaka.

## Real-world analogy

Think of vehicles. A rickshaw, a bus, a freight train and a racing car all move things, but nobody asks which one is
"best". A microcontroller is the rickshaw: cheap, small, perfect for one short trip. A server is the bus with a fixed
timetable for many passengers. A mainframe is the railway: heavy traffic every day, and it must not stop. A supercomputer
is the racing team: enormous effort for one goal. You choose by the trip, not by the top speed.

The stored program is the driver's route sheet. Hand over a new sheet, and the same vehicle goes somewhere else.

## Visual explanation

```text
                      +--------------------------------+
   INPUT              |          THE COMPUTER          |            OUTPUT
 button, sensor  ---> |  processor <----> memory       | --->  screen, motor,
 keyboard, touch      |                   - program    |       speaker, network
                      |                   - data       |
                      +--------------------------------+
                         change the program = change the job

 one small job                                              one giant job
 microcontroller -> PC -> server -> mainframe -> supercomputer
 (one device)    (person) (many clients) (many transactions) (one calculation)
```

## Code example

This model shows what "stored program" means. The function `machine` is the hardware and never changes. Each list is a
program that we put into its memory.

```python
def machine(program, value):
    """Fixed hardware: it knows three operations and follows the list."""
    for operation, number in program:
        if operation == "ADD":
            value = value + number
        elif operation == "SUB":
            value = value - number
        elif operation == "MUL":
            value = value * number
    return value


delivery_bill = [("MUL", 3), ("ADD", 60)]      # 3 items, then the delivery charge
celsius_to_f = [("MUL", 1.8), ("ADD", 32)]     # temperature conversion

print("Bill for 3 items of 250 taka:", machine(delivery_bill, 250))
print("30 C in Fahrenheit:", machine(celsius_to_f, 30))
print("Instructions in memory:", len(delivery_bill))
```

Output:

```text
Bill for 3 items of 250 taka: 810
30 C in Fahrenheit: 86.0
Instructions in memory: 2
```

## Step-by-step walkthrough

1. `machine` receives two things, a program and a value. In a real computer both lie in the same memory as bits.
2. The loop takes the instructions one after another. That is the basic rhythm of every CPU, which you will study in the
   lesson *How the CPU Runs a Program*.
3. `delivery_bill` starts with 250. `MUL 3` gives 750, and `ADD 60` gives 810.
4. `celsius_to_f` starts with 30. `MUL 1.8` gives 54.0, and `ADD 32` gives 86.0.
5. Between the two calls nobody touched the function. Only the list changed. A pocket calculator with fixed keys cannot do
   that, and a computer can.
6. `len(delivery_bill)` treats the program as data and counts it. Compilers, installers and virus scanners do the same
   thing: they read programs as data.

## Another worked example

A school wants to ring its bell automatically, all year. Three devices could do it. First we calculate one by hand, then the
program compares all three. The electricity price is an example; take the real one from your bill.

By hand for the desktop PC: 80 W × 24 h = 1920 Wh a day. That is 1.92 kWh. In 365 days it is 700.8 kWh. At 10 taka per kWh
the PC costs 7,008 taka a year, only to ring a bell.

```python
TAKA_PER_KWH = 10
candidates = [
    # name, watts, purchase price in taka (example values)
    ("desktop PC", 80, 35000),
    ("mini PC", 12, 22000),
    ("microcontroller board", 1, 1500),
]

for name, watts, price in candidates:
    kwh_per_year = watts * 24 * 365 / 1000
    running = kwh_per_year * TAKA_PER_KWH
    three_years = price + 3 * running
    print(f"{name}: {kwh_per_year:.1f} kWh/year, 3 years cost {three_years:.0f} taka")
```

Output:

```text
desktop PC: 700.8 kWh/year, 3 years cost 56024 taka
mini PC: 105.1 kWh/year, 3 years cost 25154 taka
microcontroller board: 8.8 kWh/year, 3 years cost 1763 taka
```

What is new here:

* **The price tag is not the cost.** For a machine that always runs, add the electricity of its whole life. The PC costs
  56,024 taka in three years, not 35,000.
* **The need comes first.** Ringing a bell needs a clock and one output. The microcontroller board fits. If the headmaster
  also wants to edit the timetable in a browser and keep attendance records, the need has changed, and the mini PC becomes
  sensible.
* `watts * 24 * 365 / 1000` is the same calculation as by hand. The division by 1000 turns watt-hours into kilowatt-hours.
* A number does not replace judgement. Somebody must also be able to repair and program the device.

## Common mistakes

* **"No screen, so no computer."** Input can be a sensor and output can be a motor. Look for a processor that runs a stored
  program.
* **Learning the years and forgetting the technology.** Years overlap and differ between books. Tubes, transistors, ICs,
  microprocessor is the part that stays correct.
* **Mixing up mainframe and supercomputer.** Many small transactions, or one giant calculation: that is the difference.
* **Thinking a server is always a big machine.** It is first of all a role. What matters is that others depend on it, so it
  needs a stable power supply, backups and an owner.
* **Buying the strongest machine "to be safe".** Unused power costs money, heat and electricity. Write down the need first.
* **Confusing watts with kilowatt-hours.** Watts say how fast a device uses energy. Kilowatt-hours say how much it has used,
  and that is what the bill counts.

## Try it yourself

Three short drills. Use paper first, then check the numbers in the Playground.

1. **Name the type.** Give a type for each: the computer inside a digital weighing scale; the machine that calculates a
   national weather forecast; a computer that delivers a school's website. *Expected:* embedded system
   (microcontroller), supercomputer, server.
2. **Write a program for the machine.** For `machine`, write a list that turns 500 taka into the price after a discount of 50 taka
   and then doubles it for two pieces. *Expected:* `[("SUB", 50), ("MUL", 2)]` gives `900`.
3. **Energy.** A router uses 9 W all day. How many kWh are that in 30 days? *Expected:* `6.48`.

If a type is hard to decide, ask two questions: how many people or devices depend on it, and is it one job or many?

## Mini assignment

Walk through your home, school or office and find eight computers, at least four of them without a keyboard. Make a table
with these columns: device, input, output, type, general or special purpose, and what happens if it stops for one hour.
Then choose one that runs all day, read the watts on its label (only read, do not open anything) and calculate its energy
for a month. Finish with two sentences: which device has the worst match between job and machine, and what would you use
instead?

## Summary

* A computer takes input, follows a stored program, keeps data and gives output. A new program means a new job.
* The generations follow the technology: vacuum tubes, transistors, integrated circuits, microprocessors. The fifth is about
  goals such as AI and parallel work.
* By size: microcontroller, personal computer, server, mainframe, supercomputer. By purpose: general or special. By
  data: analog, digital, hybrid.
* Choose by need, number of users, reliability and cost over the whole life.
* Next we open the case and look at the parts one by one.
