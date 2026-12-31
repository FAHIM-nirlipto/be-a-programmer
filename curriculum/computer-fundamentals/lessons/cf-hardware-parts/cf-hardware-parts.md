---
id: cf-hardware-parts
title: "Inside the Case"
module: cf-hardware-parts
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [cf-computer-types]
objectives:
  - Name the main parts inside a computer and say what each one does.
  - Read a specification sheet line by line and spot what the seller did not mention.
  - Check whether parts fit together - socket, memory type, connectors and power.
  - Find the slowest part in a chain and decide which upgrade is worth the money.
challenges: [cf-hardware-parts-ch-build-checker, cf-hardware-parts-ch-ranking-script]
projects: [cf-computer-lab-plan]
quiz:
  - type: choice
    question: What is the job of the motherboard?
    options:
      - "It calculates, and the CPU only controls it"
      - "It connects all parts, carries their signals and distributes power"
      - "It keeps files when the power is off"
      - "It turns mains electricity into low DC voltages"
    answer: 1
    explanation: The board is the meeting place - sockets, slots, ports and the paths between them. Files are kept by the storage drive, and the low voltages come from the power supply.
  - type: choice
    question: A laptop has "RAM 8 GB, SSD 512 GB". What does the seller's sentence "520 GB memory in total" get wrong?
    options:
      - "Nothing, both numbers measure memory"
      - "The sum must be 504 GB, because RAM is part of the SSD"
      - "It adds two different things: working memory for running programs and permanent space for files"
      - "It must be written in megabytes"
    answer: 2
    explanation: You cannot use free SSD space as a real replacement for RAM. The two values answer two questions - how much can be open at once, and how much can be kept.
  - type: output
    question: Data goes through three parts, each with its own speed in MB/s. What does this print?
    code: |
      chain = {"hard disk": 150, "USB port": 60, "external SSD": 500}
      slowest = min(chain, key=chain.get)
      seconds = 6000 / chain[slowest]
      print(slowest, seconds)
    answer: "USB port 100.0"
    explanation: "min with key=chain.get finds the name with the smallest speed, the USB port with 60 MB/s. 6000 MB / 60 MB/s = 100 seconds."
  - type: choice
    question: You have a motherboard for DDR4 and a friend offers a DDR5 module. What happens?
    options:
      - "It works, but at DDR4 speed"
      - "It works after an update of the operating system"
      - "It works if you install only one module"
      - "It does not fit, because the notch is in another place and the connections differ"
    answer: 3
    explanation: The notch prevents the wrong type from going in. Never use force - it can break the slot or the module.
  - type: choice
    question: A laptop has a USB-C port. What do you know for certain?
    options:
      - "Only the shape of the connector; speed, video and charging depend on the model"
      - "It transfers 40 Gbps"
      - "It can always connect a monitor"
      - "It always charges the laptop"
    answer: 0
    explanation: USB-C is a shape. Two ports that look the same can be very different inside, so read the manual or the full specification.
  - type: output
    question: What does this power estimate print?
    code: |
      parts = {"CPU": 65, "graphics card": 130, "board, drives, fans": 55}
      load = sum(parts.values())
      with_reserve = load * 1.4
      for size in [300, 400, 500, 650]:
          if size >= with_reserve:
              print(load, size)
              break
    answer: "250 400"
    explanation: "65 + 130 + 55 = 250 W. With 40% reserve that is 350 W. 300 is too small, and 400 is the first size that is large enough."
  - type: choice
    question: An office PC has a fast CPU, 16 GB RAM (6 GB in use) and an old hard disk. Starting programs takes minutes, and the disk light is always on. Which upgrade helps most?
    options:
      - "A faster CPU"
      - "32 GB of RAM"
      - "An SSD instead of the hard disk"
      - "A stronger power supply"
    answer: 2
    explanation: The disk is the busy part, while CPU and RAM have room left. An upgrade helps only where the system is waiting.
exercise:
  prompt: >
    A copy job reads from an SSD (500 MB/s), goes through a USB 2.0 port (480 megabits per second) and writes to another
    SSD (450 MB/s). The program should print the seconds for 9000 MB, `150.0`. It compares megabits with megabytes, so it
    chooses the wrong part. Fix it.
  language: python
  starter: |
    read_mb_s = 500
    port_mbit_s = 480
    write_mb_s = 450
    slowest = min(read_mb_s, port_mbit_s, write_mb_s)
    print(9000 / slowest)
  expectedOutput: "150.0"
  hint: 8 bits are one byte. Bring the port to MB/s before you compare.
  solution: |
    read_mb_s = 500
    port_mbit_s = 480
    write_mb_s = 450
    slowest = min(read_mb_s, port_mbit_s / 8, write_mb_s)
    print(9000 / slowest)
---

## Why it matters

A shop assistant says "i7, very fast", a cousin says "buy more GB", and the price list has forty abbreviations. If you can read a
specification, you do not depend on any of them. You can also answer the most common question that a computer person
hears: "My computer is slow, what should I buy?" The honest answer is almost never "everything new". One part is
usually the slowest, and only that one is worth the money.

Programmers need this too. When a report takes nine minutes, you must know whether the program is waiting for the
processor, the memory, the disk or the network.

## The simple explanation

These are the parts that you find in a desktop PC. A laptop has the same ones, but smaller and often soldered in place.

| Part | Job | What to read in the specification |
|---|---|---|
| **Motherboard** | connects everything, carries signals and power | socket, memory type, number of slots, ports |
| **CPU** | executes instructions | exact model, cores and threads, power in watts |
| **RAM** | holds running programs and their data | capacity, type (DDR4, DDR5), number of modules |
| **Storage** | keeps files without power | SSD or hard disk, connection (NVMe, SATA), capacity |
| **GPU** | calculates images, often also AI work | integrated in the CPU, or a separate card with its own memory |
| **Power supply (PSU)** | turns mains voltage into low DC voltages | watts, quality, connectors |
| **Cooling** | carries the heat away | fits the socket, enough for the CPU's watts |

**Fitting together.** The CPU must match the **socket**, and the board must also support that model. RAM must have the right
type: DDR4 and DDR5 modules have their notch in different places. Laptops use shorter modules called SO-DIMM. A power supply
needs enough watts plus a reserve.

**Ports** connect the outside world. USB-A and USB-C carry data and power, HDMI and DisplayPort carry pictures, RJ45 is the
network socket. Remember that **USB-C is a shape, not a speed**. The speed is written separately, for example 5 Gbps
or 10 Gbps.

**Input and output devices.** Keyboard, mouse, scanner, microphone and camera bring data in. Monitor, printer, speaker and
projector bring it out. Some do both: a touch screen, a headset, a network card. Storage drives are both read and
written, and exams usually call them *secondary storage* rather than input or output devices.

**Storage speeds** differ greatly. As a typical guide, a hard disk reads about 100 to 250 MB/s in one long
stream, a SATA SSD about 550 MB/s, and an NVMe SSD with four PCIe 4.0 lanes up to about 7,000 MB/s. With many small files the hard
disk becomes much slower still, because its arm has to move for every one.

**Safety.** Only open a desktop case when it is switched off *and* unplugged, and touch bare metal of the case first to remove
static charge. **Never open a power supply**: it is connected to the 220 V mains, and its capacitors can stay charged
after it is unplugged. A swollen laptop battery is a fire risk; stop using the device and give it to a service centre.

## Real-world analogy

Think of a tailoring workshop. The **CPU** is the tailor. The **RAM** is the cutting table: what lies on it can be used at
once. The **storage** is the cloth room at the end of the corridor. The **GPU** is a team of twenty helpers who all sew the same simple
seam at the same time. The **motherboard** is the building with its corridors and doors, and the **power supply** is
the electricity connection.

If the tailor waits for cloth all day, a faster tailor changes nothing. You need a shorter way to the cloth
room, or a bigger table. The part that everybody waits for is called the **bottleneck**.

## Visual explanation

```text
 +----------------------- motherboard ------------------------+
 |                                                            |
 |   +-------+   very short, fast path    +-----------+       |
 |   |  CPU  | <------------------------> | RAM slots |       |
 |   +---+---+                            +-----------+       |
 |       |                                                    |
 |       +---- PCIe lanes ----> graphics card  ---> monitor   |
 |       +---- PCIe lanes ----> NVMe SSD (M.2 slot)           |
 |       |                                                    |
 |   +---+-----+                                              |
 |   | chipset | ---> SATA (hard disk, SATA SSD)              |
 |   +---------+ ---> USB, network, sound                     |
 +-----------------------------^------------------------------+
                               | low DC voltages (12 V, 5 V, 3.3 V)
                        +------+-------+
                        | power supply | <--- mains (never open it)
                        +--------------+
```

Now a specification as you might see it in a shop, with the question that each line leaves open:

```text
 Laptop X15 (example)
 CPU      "Core processor, up to 4.8 GHz"   Which model? How many cores?
 RAM      8 GB DDR5                         One module? Is a slot free, or is it soldered?
 Storage  512 GB SSD                        NVMe or SATA? Is there a second slot?
 Screen   15.6 inch FHD                     1920 x 1080. Which brightness?
 Ports    2 x USB-A, 1 x USB-C, HDMI        How fast? Does USB-C charge?
 Battery  50 Wh                             At 10 W of use, about 5 hours
```

## Code example

Which power supply does a new PC need? By hand first: CPU 65 W, graphics card 130 W, everything else about 55 W. The sum is
250 W. We want 40% reserve, because power use has short peaks and a supply should not run at its limit. 250 × 1.4 = 350 W, and
the next size in the shop is 400 W. The program does this and also checks the fit.

```python
pc = {
    "cpu": {"socket": "AM5", "watts": 65},
    "board": {"socket": "AM5", "ram_type": "DDR5", "ram_slots": 2},
    "ram": {"type": "DDR4", "modules": 2},
    "other_watts": 130 + 55,
}
SIZES = [300, 400, 500, 650, 750]

problems = []
if pc["cpu"]["socket"] != pc["board"]["socket"]:
    problems.append("CPU does not fit the socket")
if pc["ram"]["type"] != pc["board"]["ram_type"]:
    problems.append(f"RAM is {pc['ram']['type']}, board needs {pc['board']['ram_type']}")
if pc["ram"]["modules"] > pc["board"]["ram_slots"]:
    problems.append("not enough RAM slots")

load = pc["cpu"]["watts"] + pc["other_watts"]
needed = load * 1.4
psu = next(size for size in SIZES if size >= needed)

print("Problems:", problems or "none")
print(f"Load {load} W, with reserve {needed:.0f} W -> buy {psu} W")
```

Output:

```text
Problems: ['RAM is DDR4, board needs DDR5']
Load 250 W, with reserve 350 W -> buy 400 W
```

## Step-by-step walkthrough

1. The dictionary `pc` is a small specification. Each part has only the values that decide whether it fits.
2. The three `if` statements are the checks that a careful builder does before paying: socket, memory type, number of slots.
3. The program collects all problems in a list. It does not stop at the first one, so you can solve them in one trip to the
   shop.
4. The memory check finds the mistake: the shop put DDR4 modules in the basket, but the board needs DDR5.
5. `load` is 65 + 185 = 250. The factor 1.4 adds the reserve of 40%. This factor is a rule of thumb. The maker of a graphics
   card states a recommended power supply, and that statement comes first.
6. `next(...)` takes the first size that is large enough, because `SIZES` is sorted.

## Another worked example

A teacher copies 12 GB of lab videos from a PC to an external SSD and waits. Which part should she improve? The data passes
three stations, and the slowest one sets the pace. We assume long streams and the best case for each part.

By hand: the hard disk gives 150 MB/s. The USB 2.0 port has 480 Mbit/s, and 480 / 8 = 60 MB/s. The external SSD takes 500 MB/s.
The smallest is 60, so 12,000 MB / 60 MB/s = 200 seconds.

```python
FILE_MB = 12000

def copy_time(chain):
    slowest = min(chain, key=chain.get)
    return slowest, FILE_MB / chain[slowest]

setups = {
    "today": {"hard disk": 150, "USB port": 480 / 8, "external SSD": 500},
    "faster port": {"hard disk": 150, "USB port": 5000 / 10, "external SSD": 500},
    "port and NVMe": {"NVMe SSD": 3000, "USB port": 10000 / 10, "external SSD": 500},
}

for name, chain in setups.items():
    part, seconds = copy_time(chain)
    print(f"{name}: {seconds:.0f} s, waiting for the {part}")
```

Output:

```text
today: 200 s, waiting for the USB port
faster port: 80 s, waiting for the hard disk
port and NVMe: 24 s, waiting for the external SSD
```

What is new here:

* **The bottleneck moves.** After the port is fast, the hard disk is the slowest. After that it is the external SSD.
  Improve one part, measure again, and then decide.
* **Units.** Ports are sold in bits per second, drives in bytes per second. For the faster ports we divide by 10 and not by 8, as a
  careful estimate, because a part of the signal is needed for control. Real copies are slower still.
* `min(chain, key=chain.get)` returns the *name* of the slowest part, not only its speed. The name is what you need for
  the shopping list.
* The first step costs nothing if the PC already has a faster port on the back. Look there before you buy.

## Common mistakes

* **Buying by the brand level.** "i7" or "Ryzen 7" alone says little. An old high-level model can be slower than a new
  middle-level one. Search for the exact model number.
* **Ignoring that RAM is soldered.** In many thin laptops you cannot add memory later. Ask before buying, not after.
* **Mixing up bits and bytes.** 480 Mbps is 60 MB/s. The small b and the big B change the result by eight.
* **Adding power without checking connectors or quality.** Watts on the label are not everything. A very cheap supply can damage
  the parts that it feeds.
* **Upgrading the part that is not waiting.** Open the task manager while the work is slow and see which value is
  near 100%.
* **Touching parts while the plug is in.** Switched off is not unplugged. Pull the cable first.

## Try it yourself

Three short drills. Do the arithmetic on paper, then check it with Python.

1. **Battery.** A laptop battery holds 60 Wh and the laptop uses 12 W on average. How many hours does it last? *Expected:*
   `5.0`.
2. **Power supply.** CPU 105 W, graphics card 220 W, the rest 60 W, 40% reserve, sizes 450, 550, 650, 750. Which size?
   *Expected:* load `385`, with reserve 539 W, so `550`.
3. **Bottleneck.** 7000 MB go from a SATA SSD (550 MB/s) over a gigabit network cable (1000 Mbit/s) to a server that writes
   300 MB/s. Which part is the slowest, and how many seconds does it take in the best case? *Expected:* the network with
   125 MB/s, `56.0` seconds.

If your answer is wrong by a factor of eight, you already know which mistake to look for.

## Mini assignment

Find an advertisement for a laptop or PC from a real shop. Copy its specification into a table with three columns: the line, what
it means in your own words, and what is missing. Then write the need of one real person, for example "a student who
writes reports, has online classes and learns Python, budget fixed". Decide whether this machine fits. Finish with the two
questions that you would ask the seller before paying, and one part that could be cheaper without harm.

## Summary

* The motherboard connects, the CPU executes, RAM holds what is running, storage keeps files, the GPU draws, and the power supply
  feeds them all.
* Before buying, check socket, memory type, slots, connectors and power with a reserve.
* A specification also tells you something by what it leaves out. Ask for the exact model.
* The slowest part in the chain sets the pace, and after an upgrade another part becomes the slowest.
* Next you will learn the language that all these parts share: numbers in binary and hexadecimal.
