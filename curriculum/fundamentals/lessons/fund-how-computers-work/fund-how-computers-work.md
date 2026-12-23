---
id: fund-how-computers-work
title: How Computers Work
module: fund-how-computers-work
order: 1
difficulty: beginner
minutes: 25
language: python
prerequisites: [fund-what-is-programming]
objectives:
  - Name the main parts of a computer - CPU, memory (RAM), storage and input/output devices.
  - Explain the difference between RAM and storage, and why a program "loads".
  - Describe what the operating system does for every program you run.
  - Understand bits, bytes, kilobytes, megabytes and gigabytes.
challenges: [fund-how-computers-work-ch-binary-hex, fund-how-computers-work-ch-predict-bits-bytes]
quiz:
  - type: choice
    question: Which part of the computer actually carries out the instructions of a program?
    options: ["The hard disk / SSD", "The CPU", "The monitor", "The keyboard"]
    answer: 1
    explanation: The CPU (Central Processing Unit) fetches each instruction and executes it. Storage only keeps files.
  - type: choice
    question: You are writing a document and the power suddenly goes off. You had not saved. Why is the latest text lost?
    options:
      - "Because the CPU deleted it"
      - "Because unsaved work lives in RAM, which forgets everything without power"
      - "Because the SSD was full"
      - "Because the operating system was too old"
    answer: 1
    explanation: RAM is fast but volatile - it needs electricity to remember. Saving copies the data to storage, which keeps it without power.
  - type: output
    question: A photo is 4 MB. What does this program print?
    code: |
      photo_mb = 4
      card_mb = 1000
      print(card_mb // photo_mb)
    answer: "250"
    explanation: "// means whole-number division: 1000 // 4 = 250 photos fit on the card."
  - type: choice
    question: Which list goes from SMALLEST to LARGEST?
    options:
      - "byte, bit, kilobyte, gigabyte"
      - "bit, byte, kilobyte, megabyte, gigabyte"
      - "megabyte, kilobyte, gigabyte, byte"
      - "bit, kilobyte, byte, megabyte"
    answer: 1
    explanation: 8 bits make a byte; then roughly every step is a thousand times larger - KB, MB, GB, TB.
  - type: output
    question: An internet connection is advertised as 80 Mbps (megabits per second). What does this program print?
    code: |
      speed_mbps = 80
      bits_in_a_byte = 8
      print(speed_mbps // bits_in_a_byte)
    answer: "10"
    explanation: "Speeds are measured in bits, file sizes in bytes. 80 megabits // 8 = 10 megabytes, so this connection downloads about 10 MB per second."
  - type: choice
    question: A laptop has 4 GB of RAM and 400 GB of free storage. With a video editor, a game and forty browser tabs open it becomes very slow. What is the most likely reason?
    options:
      - "The storage is almost full"
      - "The programs in use need more RAM than the laptop has"
      - "The screen is too small to show all the programs"
      - "The keyboard cannot send input fast enough"
    answer: 1
    explanation: Everything that is running right now must sit in RAM. 400 GB of free storage does not help - the cupboard is empty but the working desk is overcrowded, so the operating system keeps shuffling data and everything slows down.
exercise:
  prompt: >
    A phone has 64 GB of free storage and each song is 5 MB. The program should print how many whole songs fit,
    using 1 GB = 1000 MB. It currently prints the wrong number because it forgot to convert gigabytes to
    megabytes. Fix it so it prints `12800`.
  language: python
  starter: |
    free_gb = 64
    song_mb = 5
    free_mb = free_gb
    print(free_mb // song_mb)
  expectedOutput: "12800"
  hint: Convert first - how many megabytes are in 64 gigabytes?
  solution: |
    free_gb = 64
    song_mb = 5
    free_mb = free_gb * 1000
    print(free_mb // song_mb)
---

## Why it matters

When you write a program you are giving orders to a machine. If you know roughly how that machine is built, a lot
of later topics suddenly make sense: why your laptop slows down with fifty browser tabs open, why unsaved work
disappears when the power goes off, why a program must be "installed" and then "opened", and why developers talk
about memory, files and processes all the time. You do not need to be an electronics engineer - you only need a
clear mental picture.

## The simple explanation

Every computer - a laptop, a phone, a server in a data centre, even a smart watch - has the same four main parts.

* **CPU (Central Processing Unit)** - the *brain that does the work*. It reads one instruction, does it, reads the
  next, does it, billions of times per second. Modern CPUs have several **cores**, which means several workers
  that can each run instructions at the same time.
* **RAM (Random Access Memory)** - the *working desk*. Programs and the data they are using right now sit in RAM
  because the CPU can reach it very quickly. RAM is **volatile**: switch off the power and it forgets everything.
* **Storage (SSD or hard disk)** - the *cupboard*. Files, photos, installed apps and the operating system live here
  permanently, even with the power off. It is much bigger than RAM but slower.
* **Input and output devices** - keyboard, mouse, touch screen, microphone and camera bring information **in**;
  screen, speakers and printer send it **out**. The network card is both: it sends and receives data.

On top of the hardware runs the **operating system (OS)** - Windows, macOS, Linux, Android, iOS. The OS is the
manager. It starts and stops programs, decides which program gets the CPU next, hands out RAM, and controls who
may read which file. Your program never talks to the hardware directly; it asks the OS politely.

### Bits and bytes

Inside, a computer stores everything - text, photos, music, programs - as numbers made of **bits**. A bit is a
single 0 or 1 (off or on). Eight bits make a **byte**, enough to store one simple character such as `A`.

| Unit | Roughly | Example |
|---|---|---|
| 1 byte (B) | 8 bits | one letter |
| 1 kilobyte (KB) | 1,000 bytes | a short text message |
| 1 megabyte (MB) | 1,000 KB | a phone photo is 2-5 MB |
| 1 gigabyte (GB) | 1,000 MB | a film, or the RAM size of a phone (8 GB) |
| 1 terabyte (TB) | 1,000 GB | a large hard disk |

(Operating systems sometimes count in steps of 1024 instead of 1000, which is why a "1 TB" disk shows about
931 GB in Windows. Both conventions exist; for everyday estimates, 1000 is fine.)

## Real-world analogy

Picture a restaurant kitchen.

* The **chef** is the CPU - the only one who actually cooks (executes instructions).
* The **countertop** is RAM - small, right next to the chef, holding the ingredients for the dishes being cooked
  *right now*. At closing time the counter is wiped clean.
* The **store room** is storage - huge, holds everything, but the chef must walk there to fetch things, so it is
  slower.
* The **waiters** are input/output - they bring orders in and carry plates out.
* The **kitchen manager** is the operating system - deciding which order is cooked next, who gets counter space,
  and keeping staff out of each other's way.

When you "open an app", the manager fetches its recipe from the store room and puts it on the countertop so the
chef can start cooking. That is what **loading** means.

## Visual explanation

```text
   INPUT                                         OUTPUT
 keyboard  ---+                             +---> screen
 mouse     ---+                             +---> speakers
 network   ---+     +-------------------+   +---> network
              +---> |        CPU        | --+
                    | fetch -> execute  |
                    +---------+---------+
                              |  very fast
                    +---------v---------+
                    |   RAM (memory)    |  programs + data in use now
                    |   forgets on      |
                    |   power off       |
                    +---------+---------+
                              |  slower
                    +---------v---------+
                    | Storage (SSD/HDD) |  files, apps, the OS
                    |  keeps data       |
                    +-------------------+

   The operating system manages all of the above for every program.
```

## Code example

Even this tiny Python program uses every part of the computer. Run it.

```python
name = "Laptop"
ram_gb = 8
storage_gb = 512

print("Computer:", name)
print("RAM in MB:", ram_gb * 1000)
print("Storage is", storage_gb // ram_gb, "times bigger than RAM")
```

Output:

```text
Computer: Laptop
RAM in MB: 8000
Storage is 64 times bigger than RAM
```

## Step-by-step walkthrough

1. You press **Run**. The operating system finds the Python interpreter on **storage** and loads it into **RAM**.
2. Your program's text is also loaded into RAM.
3. The **CPU** executes the first line, `name = "Laptop"`. This asks for a small piece of RAM, labels it `name`
   and stores the text `Laptop` there. The next two lines do the same for two numbers.
4. `print("Computer:", name)` reads the value from RAM and asks the OS to send it to the **output** (your screen
   or, here, the result panel).
5. `ram_gb * 1000` makes the CPU multiply 8 by 1000. The result `8000` is printed.
6. `storage_gb // ram_gb` divides 512 by 8 using whole-number division (`//`) and gets `64`.
7. The program ends. The OS frees the RAM it used. Nothing was saved to storage, so the values are gone - just
   like the unsaved document when the power fails.

## Another worked example

Before buying a laptop or starting a big download, developers do quick estimates like these in their head. The
program below answers three everyday questions with the units from this lesson: how many browser tabs fit in RAM,
how long a download takes, and how many bits a short word needs.

```python
# Can this laptop handle the job? Three quick estimates.
ram_gb = 8
os_gb = 3          # RAM the operating system and background apps already use
tab_mb = 150       # RAM one browser tab needs

free_mb = (ram_gb - os_gb) * 1000
print("Free RAM in MB:", free_mb)
print("Browser tabs that fit:", free_mb // tab_mb)

# download: the speed is in megaBITS, the file size is in megaBYTES
speed_mbps = 40
file_mb = 700
mb_per_second = speed_mbps / 8
print("MB per second:", mb_per_second)
print("Seconds to download:", file_mb / mb_per_second)

# text: one simple letter = one byte = 8 bits
letters = 5        # the word "Hello"
print("Bytes:", letters, "bits:", letters * 8)
```

What is new here:

* **RAM is shared.** The operating system takes its part first, so only `(8 - 3) * 1000 = 5000` MB are left for
  your programs. The brackets make Python subtract before it multiplies. The first two lines of output are
  `Free RAM in MB: 5000` and `Browser tabs that fit: 33`.
* `//` throws the remainder away: 5000 // 150 is 33, because the 34th tab would not fit completely. That is the
  moment a real computer starts to feel slow.
* **Convert units before you calculate.** The speed is in megabits, the file in megabytes, so we divide by 8
  first. A single `/` keeps the decimal part, which is why the program prints `MB per second: 5.0` and
  `Seconds to download: 140.0` - a little over two minutes for a 700 MB film.
* The last line connects the table to real data: the five letters of "Hello" take 5 bytes, and it prints
  `Bytes: 5 bits: 40`.
* Text after `#` is a comment - a note for the reader that the computer ignores.

## Common mistakes

* **Confusing memory with storage.** "My phone has 128 GB of memory" usually means *storage*. RAM is the
  separate, smaller, faster working space (for example 8 GB). When people say a program "uses too much memory",
  they mean RAM.
* **Thinking more storage makes a computer faster.** Speed depends mostly on the CPU, the amount of RAM and
  whether storage is a fast SSD. A bigger disk only holds more files.
* **Believing a program runs "on the screen".** The screen only shows output. The program runs in the CPU and RAM.
* **Mixing up bits and bytes.** Internet speeds are measured in *bits* per second (Mbps); file sizes in *bytes*
  (MB). A 100 Mbps connection downloads about 12.5 MB per second, because 100 / 8 = 12.5.
* **Forgetting to save.** Anything that only lives in RAM disappears when the program closes. Programs that must
  remember things must write them to storage (a file or a database).

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Bits in a kilobyte.** A short text message is about 1 KB = 1000 bytes. Print how many bits that is.
   *Expected:* `8000`.
2. **Videos on a phone.** A phone has 256 GB of storage; the operating system and apps use 56 GB. Each video is
   2 GB. Print how many whole videos fit in the rest. *Expected:* `100`.
3. **Download time.** Your connection is 50 Mbps and a game is 1 GB (use 1000 MB). Convert the speed to MB per
   second first, then print the number of seconds the download takes. *Expected:* `160.0`.

If a result differs, write the unit next to every number (GB, MB, bits, bytes) - the mistake is almost always a
missing conversion.

## Mini assignment

1. Find your own computer's specifications. On Windows open *Settings -> System -> About*; on macOS choose
   *Apple menu -> About This Mac*; on Linux run `lscpu` and `free -h` in a terminal. Write down the CPU name,
   number of cores, RAM size and storage size.
2. Open your task manager (Windows: `Ctrl+Shift+Esc`; macOS: *Activity Monitor*; Linux: `top` or *System
   Monitor*). Open a few browser tabs and watch the RAM usage grow. Close them and watch it shrink.
3. Change the code example to describe your real computer, and add a line that prints how many 4 MB photos would
   fit in your storage.

## Summary

* The **CPU** executes instructions, **RAM** holds what is being used right now, **storage** keeps files
  permanently, and **input/output devices** connect the computer to the world.
* RAM is fast but forgets on power off; storage is slower but remembers.
* The **operating system** manages programs, memory, files and devices for you.
* Everything is stored as **bits**; 8 bits = 1 byte; KB, MB, GB, TB grow by about a thousand each step.
* Next you will learn how to break a problem into clear steps - an **algorithm** - before any code is written.
