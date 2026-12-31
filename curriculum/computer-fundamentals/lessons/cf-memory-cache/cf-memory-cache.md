---
id: cf-memory-cache
title: Memory and Cache
module: cf-memory-cache
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [cf-cpu]
objectives:
  - Tell RAM from ROM and SRAM from DRAM, and say what a memory address is.
  - Explain the memory hierarchy and why no single memory is fast, large and cheap.
  - Split an address into block, line, tag and offset and decide by hand whether it is a hit or a miss.
  - Calculate hit rate and average memory access time.
  - Write loops that use locality instead of fighting the cache.
challenges: [cf-memory-cache-ch-direct-mapped, cf-memory-cache-ch-which-upgrade]
quiz:
  - type: choice
    question: Why does the cache copy a whole block of 64 bytes when the CPU asked for only 4?
    options:
      - "Because an address can only point at a group of 64 bytes"
      - "Because RAM loses the other 60 bytes after a read"
      - "Because the neighbours of a used byte are likely to be used soon"
      - "Because the operating system reads memory in files"
    answer: 2
    explanation: This is spatial locality. Every byte has its own address, but programs usually walk through neighbouring data, so fetching the block once turns the next accesses into hits.
  - type: output
    question: A cache has 16-byte blocks and 4 lines. What does this print for address 200?
    code: |
      address = 200
      block = address // 16
      print(block, block % 4, block // 4, address % 16)
    answer: "12 0 3 8"
    explanation: 200 = 12 x 16 + 8, so it is block 12 with offset 8. Block 12 belongs to line 12 mod 4 = 0 with tag 12 // 4 = 3.
  - type: choice
    question: A cache hit takes 2 ns, the miss penalty is 60 ns and 90% of the accesses are hits. What is the average access time?
    options: ["8 ns", "6 ns", "31 ns", "56 ns"]
    answer: 0
    explanation: "Average = hit time + miss rate x penalty = 2 + 0.10 x 60 = 8 ns. 6 ns forgets the hit time, 31 ns is the plain average of 2 and 60, and 56 ns uses the hit rate where the miss rate belongs."
  - type: choice
    question: The power goes off. Which memory still holds its content?
    options:
      - "DRAM, because its capacitors stay charged"
      - "The flash chip with the firmware"
      - "SRAM, because it needs no refresh"
      - "The L3 cache, because it is the largest cache"
    answer: 1
    explanation: Flash is non-volatile. SRAM needs no refresh, but it does need power, and every level of cache is SRAM. DRAM needs power all the time to refresh its charge.
  - type: output
    question: What does this print?
    code: |
      hits = 0
      cached = None
      for address in [0, 4, 8, 12, 16, 20]:
          block = address // 16
          if block == cached:
              hits += 1
          cached = block
      print(hits)
    answer: "4"
    explanation: Addresses 0-15 are block 0 and 16-31 are block 1. Address 0 and address 16 are misses, the other four are hits.
  - type: choice
    question: Two blocks that a loop needs in turn always land on the same line of a direct-mapped cache. The rest of the cache is empty. What are these misses called?
    options: ["Compulsory misses", "Capacity misses", "Page faults", "Conflict misses"]
    answer: 3
    explanation: There is enough room, but the placement rule forces both blocks onto one line. A set-associative cache, which offers several places per block, reduces conflict misses.
  - type: choice
    question: How many bytes can a processor address with 32-bit addresses, one address per byte?
    options: ["32 GiB", "4 GiB", "2 GiB", "4 GB for every core"]
    answer: 1
    explanation: 2 to the power 32 is 4,294,967,296 addresses, so 4 GiB. That is why a purely 32-bit system cannot directly use a 16 GB memory module.
exercise:
  prompt: >
    A memory system has a hit time of 1 ns and a miss penalty of 80 ns. Out of 200 accesses, 190 were hits. The program
    should print the average memory access time with one decimal place, `5.0`. It uses the hit rate where the miss rate
    belongs. Fix it.
  language: python
  starter: |
    hit_time = 1
    penalty = 80
    accesses = 200
    hits = 190
    rate = hits / accesses
    average = hit_time + rate * penalty
    print(f"{average:.1f}")
  expectedOutput: "5.0"
  hint: Only the misses pay the penalty. How many of the 200 accesses were misses?
  solution: |
    hit_time = 1
    penalty = 80
    accesses = 200
    hits = 190
    miss_rate = (accesses - hits) / accesses
    average = hit_time + miss_rate * penalty
    print(f"{average:.1f}")
---

## Why it matters

Two programs do the same number of additions on the same data, and one of them needs several times as long. The CPU is
the same, the algorithm is the same. The difference is the order in which they touch memory. A modern CPU can finish an
instruction in less than a nanosecond, but fetching a value from RAM takes around a hundred of them. Most of the time a
slow program is not calculating, it is **waiting**. Cache is the hardware's answer, and it only helps programs that
behave in a certain way. Questions on hit rate and average access time are also regular guests in technical job tests.

## The simple explanation

**RAM and addresses.** Memory is a long row of numbered boxes. Each box holds one byte, and its number is the
**address**. With *n* address bits there are 2ⁿ different addresses, so 32 bits reach 4 GiB. "Random access" means that
any box is reached in about the same way, without passing the ones before it.

**The main kinds of memory:**

| Kind | How it stores a bit | Needs power? | Where you find it |
|---|---|---|---|
| **DRAM** | charge in a tiny capacitor, refreshed many times a second | yes | main memory, the RAM modules |
| **SRAM** | a small circuit of transistors, no refresh | yes | registers and cache in the CPU |
| **ROM / flash** | trapped charge or fixed wiring | no | firmware chip, SSD (flash) |

SRAM is fast but takes much more chip area per bit than DRAM, so it is expensive. True ROM can never be changed; the
firmware chip on today's motherboards is flash, which can be updated.

**The hierarchy.** Nobody can build memory that is fast, large and cheap at once. So a computer stacks several: a little
of the fast kind near the CPU, a lot of the slow kind further away. The numbers below are rough, typical orders of magnitude,
not the data of one particular machine:

| Level | Typical size | Typical time | If 1 ns were 1 second |
|---|---|---|---|
| Register | a few hundred bytes | under 1 ns | under a second |
| L1 cache | tens of KB per core | about 1 ns | 1 second |
| L2 cache | hundreds of KB to a few MB | about 4 ns | 4 seconds |
| L3 cache | several to tens of MB | about 15 ns | 15 seconds |
| RAM | 8 to 64 GB | about 100 ns | under 2 minutes |
| SSD | 256 GB to 4 TB | about 100 µs | more than a day |
| Hard disk | 1 to 20 TB | about 10 ms | almost four months |

**Cache** is SRAM that keeps copies of recently used RAM. If the wanted data is there, it is a **hit**. If not, it is a
**miss**: the CPU waits while a whole **block** (64 bytes on most PCs) is copied from below.

**Why does such a small copy help?** Because programs have **locality**:

* **Temporal locality**: what was used just now will probably be used again soon, such as a loop counter.
* **Spatial locality**: the neighbours of what was used will probably be needed soon, such as the next array element.

Two formulas measure the effect:

```text
hit rate            = hits / all accesses          miss rate = 1 - hit rate
average access time = hit time + miss rate x miss penalty
```

With a hit time of 1 ns, a penalty of 80 ns and 95% hits: 1 + 0.05 × 80 = **5 ns**. At 90% hits: 1 + 0.10 × 80 = **9 ns**.
Five points of hit rate make memory almost twice as fast. That is why the miss rate is the number to watch.

## Real-world analogy

You are writing an assignment. The page under your hand is a **register**. The three books open on your desk are the
**cache**. The shelf in your room is **RAM**, and the public library across the city is the **disk**.

You need one line from a book on the shelf. You do not copy the line and put the book back; you bring the whole book to
the desk, since the next lines probably matter too (spatial locality). You keep it there, since you may look again
(temporal locality). When the desk is full, one book must go back. And if two books are only allowed on the same
corner of the desk, you will swap them all day although the rest of the desk is empty. That is a conflict miss.

## Visual explanation

Our model cache is **direct-mapped**: each block has exactly one allowed line. It has 4 lines of 16 bytes.

```text
address 68  ->  block  = 68 // 16 = 4        (which 16-byte piece of RAM)
                offset = 68 %  16 = 4        (which byte inside the piece)
                line   =  4 %   4 = 0        (the only place it may sit)
                tag    =  4 //  4 = 1        (the name written on the line)

 line 0  [tag 0 | bytes 0-15 ]   <--- blocks 0, 4, 8, 12 ... compete for this line
 line 1  [tag 0 | bytes 16-31]   <--- blocks 1, 5, 9, 13 ...
 line 2  [ empty             ]   <--- blocks 2, 6, 10, 14 ...
 line 3  [ empty             ]   <--- blocks 3, 7, 11, 15 ...
```

In binary this needs no division: 68 is `1 00 0100`, which reads as tag `1`, line `00`, offset `0100`. Because sizes are
powers of two, the hardware only cuts the address into three groups of bits.

Now trace eight accesses by hand:

```text
address  block  line  tag   what is on the line    result
      0      0     0    0   empty                  MISS  (load block 0)
      4      0     0    0   tag 0                  hit
      8      0     0    0   tag 0                  hit
     12      0     0    0   tag 0                  hit
     16      1     1    0   empty                  MISS  (load block 1)
     20      1     1    0   tag 0                  hit
     64      4     0    1   tag 0                  MISS  (block 4 pushes block 0 out)
      0      0     0    0   tag 1                  MISS  (block 0 must come back)

4 hits of 8 = 50%      average = 1 + 0.50 x 80 = 41 ns
```

## Code example

The same cache as a Python model, checked against the table above.

```python
BLOCK_SIZE = 16
LINES = 4
HIT_TIME = 1       # ns
PENALTY = 80       # ns

def simulate(addresses):
    tags = [None] * LINES            # None means: this line is empty
    hits = 0
    for address in addresses:
        block = address // BLOCK_SIZE
        line = block % LINES
        tag = block // LINES
        if tags[line] == tag:
            hits += 1
            result = "hit"
        else:
            tags[line] = tag         # load the block, throw the old one out
            result = "MISS"
        print(f"{address:4} block {block} line {line} tag {tag} {result}")
    return hits

trace = [0, 4, 8, 12, 16, 20, 64, 0]
hits = simulate(trace)
miss_rate = 1 - hits / len(trace)
average = HIT_TIME + miss_rate * PENALTY
print(f"hits {hits} of {len(trace)}, average {average:.1f} ns")
```

## Step-by-step walkthrough

1. `tags` is all the memory the model needs. A real line also stores the 16 data bytes and a "valid" bit; here `None`
   plays the role of "not valid yet".
2. `address // BLOCK_SIZE` finds the block. Addresses 0 to 15 all give block 0, so they share one line.
3. `block % LINES` finds the line. Block 4 gives 0, exactly like block 0. This is the source of the conflict.
4. `block // LINES` is the **tag**. The line number alone cannot say whether block 0, 4 or 8 is sitting there; the tag can.
5. If the tag matches, it is a hit. Otherwise the new tag overwrites the old one. No other line is even considered,
   although lines 2 and 3 are still empty.
6. The last line prints `hits 4 of 8, average 41.0 ns`, the same as the hand calculation.

Real caches are usually **set-associative**: a block may choose among, for example, 8 places in its set, and the cache
removes an old one, often roughly the **least recently used**. That avoids most conflicts for a little more hardware.

Misses come in three kinds. A **compulsory** miss is the first ever use of a block. A **capacity** miss happens since the
program uses more data than the cache can hold. A **conflict** miss happens since too many blocks share one place.

## Another worked example

A table of 8 × 8 numbers, 8 bytes each, is stored row after row. The cache has 4 lines of 64 bytes, so one line holds
exactly one row. We visit all 64 numbers twice: once row by row, once column by column.

```python
BLOCK_SIZE = 64
LINES = 4
SIZE = 8           # an 8 x 8 table
ITEM = 8           # bytes per number

def count_misses(addresses):
    tags = [None] * LINES
    misses = 0
    for address in addresses:
        block = address // BLOCK_SIZE
        line, tag = block % LINES, block // LINES
        if tags[line] != tag:
            tags[line] = tag
            misses += 1
    return misses

def address_of(row, col):
    return (row * SIZE + col) * ITEM

by_row = [address_of(r, c) for r in range(SIZE) for c in range(SIZE)]
by_col = [address_of(r, c) for c in range(SIZE) for r in range(SIZE)]

for name, trace in (("row by row", by_row), ("column by column", by_col)):
    misses = count_misses(trace)
    rate = 100 * (len(trace) - misses) / len(trace)
    print(f"{name}: {misses} misses, hit rate {rate:.1f}%")
```

What is new here:

* `address_of` shows how a two-dimensional table lives in one-dimensional memory: skip `row` full rows, then `col` items.
* Row by row, each row costs one miss and then seven hits: `row by row: 8 misses, hit rate 87.5%`.
* Column by column, each step jumps 64 bytes, so it always enters another block. By the time the loop returns to row 0,
  row 4 has taken its line: `column by column: 64 misses, hit rate 0.0%`.
* Both loops do the same work and give the same sum. Only the order differs. In C, Java or NumPy this effect is easy to
  measure on large tables. In plain Python lists it is weaker, since a list holds references to objects elsewhere.

## Common mistakes

* **Averaging the two times.** (1 + 80) / 2 is only right if exactly half of the accesses miss. Weight by the miss rate.
* **Mixing hit rate and miss rate.** Only misses pay the penalty. If your result is close to the penalty although the hit
  rate is high, you swapped them.
* **Counting the hit time wrongly.** In the formula above, the penalty is the *extra* time. If a question gives the total
  time of a miss instead, use hit rate × hit time + miss rate × total miss time. Read the question first.
* **Calling cache "extra RAM".** Cache holds *copies*. A 16 MB cache does not add 16 MB to your memory.
* **Believing that more RAM always speeds things up.** RAM helps when programs do not fit. If half of it is free, more
  RAM changes little.
* **Optimising the loop order of 50 items.** Everything fits in the cache anyway. Measure first, and care about large data.

## Try it yourself

Do the first two on paper, then check them with the model.

1. **Average time.** The hit time is 2 ns, the penalty is 100 ns and 97% of the accesses are hits.
   *Expected:* `5.0 ns` (2 + 0.03 × 100).
2. **Cut an address.** Use the first model (16-byte blocks, 4 lines) for address 100. Find block, line, tag and offset.
   *Expected:* block 6, line 2, tag 1, offset 4.
3. **A bigger cache.** In the second program set `LINES = 8`. First predict the misses of both orders.
   *Expected:* 8 misses and a hit rate of 87.5% for both, because the whole table (512 bytes) now fits.

If a number surprises you, print the block, line and tag of each access. The table shows the reason at once.

## Mini assignment

Extend the first program to a **two-way set-associative** cache of the same size: 2 sets with 2 places each. The set is
`block % 2` and the tag is `block // 2`. Keep a small list of tags per set, the most recently used at the end. On a hit,
move the tag to the end. On a miss with a full set, remove the first one. Run the same eight addresses. How many hits do
you get now, and which access changed from a miss to a hit? Write two sentences that explain why. (Check: the last access
to address 0 becomes a hit, so there are 5 hits.)

## Summary

* Every byte of memory has an address; *n* address bits reach 2ⁿ bytes.
* DRAM is the large main memory, SRAM the small fast cache, and flash keeps the firmware without power.
* Memory is layered since fast, large and cheap do not come together. Locality is what makes the layers work.
* An address splits into tag, line and offset. The tag tells which block is really there.
* Average access time = hit time + miss rate × miss penalty, so a few points of hit rate matter a lot.
* Walk through data in the order it is stored. Next comes the slow, permanent end of the hierarchy: **storage**.
