---
id: computer-fundamentals-cheatsheet
title: Computer Fundamentals Cheat Sheet
category: cheatsheet
tracks: [computer-fundamentals, fundamentals]
languages: [text, python]
summary: Number systems, data formats, bit masks, CPU, cache, storage, boot, scheduling, spreadsheets and troubleshooting - the tables and formulas of the track in one place.
---

# Computer Fundamentals Cheat Sheet

Everything in short form, in the order of the track. Speeds and sizes are typical orders of magnitude, not the data of one
particular machine.

## 1. Computers and parts

| Generation | Technology | Type by size | Typical job |
|---|---|---|---|
| First | vacuum tubes | Microcontroller | controls one device |
| Second | transistors | Personal computer | one user, many jobs |
| Third | integrated circuits | Server | serves many other computers |
| Fourth | microprocessors | Mainframe | very many small transactions |
| Fifth | defined by goals: parallel work, AI | Supercomputer | one giant calculation |

The two halves of the table are independent lists. A supercomputer is not a "fifth generation computer".

| Part | Before you buy, check |
|---|---|
| CPU | exact model, socket, watts, support by the motherboard |
| RAM | DDR4 or DDR5, module size (DIMM or SO-DIMM), free slot or soldered |
| Storage | NVMe or SATA, free M.2 slot, capacity |
| Power supply | watts with a reserve, connectors, quality |
| Port | USB-C is a shape; read the speed and whether it charges |

## 2. Number systems

| Decimal | Binary | Octal | Hex | | Decimal | Binary | Octal | Hex |
|---|---|---|---|---|---|---|---|---|
| 0 | 0000 | 0 | 0 | | 8 | 1000 | 10 | 8 |
| 1 | 0001 | 1 | 1 | | 9 | 1001 | 11 | 9 |
| 2 | 0010 | 2 | 2 | | 10 | 1010 | 12 | A |
| 3 | 0011 | 3 | 3 | | 11 | 1011 | 13 | B |
| 4 | 0100 | 4 | 4 | | 12 | 1100 | 14 | C |
| 5 | 0101 | 5 | 5 | | 13 | 1101 | 15 | D |
| 6 | 0110 | 6 | 6 | | 14 | 1110 | 16 | E |
| 7 | 0111 | 7 | 7 | | 15 | 1111 | 17 | F |

* **Any base to decimal:** digit x place value, then add. `2F` in hex = 2 x 16 + 15 = 47.
* **Decimal to any base:** divide again and again, read the remainders from the last to the first.
* **Fraction to binary:** multiply by 2 again and again, read the whole parts from the first to the last. 0.625 = 0.101.
* **Binary to hex:** groups of 4 bits from the right. **Binary to octal:** groups of 3 from the right.
* Python: `0b101`, `0o17`, `0x2F`; `bin(n)`, `oct(n)`, `hex(n)`; `int("2F", 16)`.

| Power of two | Value | Remember it as |
|---|---|---|
| 2^8 | 256 | patterns of one byte |
| 2^10 | 1,024 | KiB |
| 2^16 | 65,536 | number of ports |
| 2^20 | 1,048,576 | MiB |
| 2^30 | 1,073,741,824 | GiB |
| 2^32 | 4,294,967,296 | addresses with 32 bits, 4 GiB |

## 3. Data formats

| Bits | Unsigned | Signed (two's complement) |
|---|---|---|
| 8 | 0 to 255 | -128 to 127 |
| 16 | 0 to 65,535 | -32,768 to 32,767 |
| 32 | 0 to 4,294,967,295 | -2,147,483,648 to 2,147,483,647 |
| n | 0 to 2^n - 1 | -2^(n-1) to 2^(n-1) - 1 |

* **Negative number:** write the positive one in full width, turn all bits around, add 1. `0000 0101` becomes `1111 1011` = -5.
* **Floating point (IEEE 754, 32 bits):** 1 sign bit, 8 exponent bits (stored + 127), 23 fraction bits. Never compare with `==`.
* **UTF-8:** 1 byte for ASCII, 3 for a Bangla letter, 4 for most emoji.
* **Units:** kB, MB, GB, TB are steps of 1000. KiB, MiB, GiB, TiB are steps of 1024. A "1 TB" disk is about 931 GiB.
* **b is a bit, B is a byte.** 480 Mbit/s = 60 MB/s.

```text
picture (uncompressed)   width x height x 3 bytes
sound (uncompressed)     samples per second x bytes per sample x channels x seconds
transfer time            size in bytes x 8 / bits per second
```

## 4. Logic and bit masks

| A | B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

**De Morgan:** (A·B)' = A' + B' and (A + B)' = A'·B'. **Absorption:** A + A·B = A.

```python
x = 0b10000001
print(f"{x | (1 << 3):08b}")     # set bit 3
print(f"{x & ~(1 << 0):08b}")    # clear bit 0
print(f"{x ^ (1 << 7):08b}")     # toggle bit 7
print((x & (1 << 7)) != 0)       # test bit 7
print(13 << 2, 13 >> 2)          # times 4, divided by 4 without the rest
```

It prints `10001001`, `10000000`, `00000001`, `True` and `52 3`. Bits are counted from the right, starting at 0.

## 5. CPU

```text
fetch     instruction from the address in the PC into the IR, PC moves on
decode    the control unit works out what to do
execute   ALU calculates, or memory is read or written, or a jump changes the PC
```

| Formula | Meaning |
|---|---|
| time = instructions x CPI / clock speed | CPI = cycles per instruction |
| one cycle = 1 / clock speed | 4 GHz: 0.25 ns |
| cycles without pipeline = stages x instructions | 5 stages, 20 instructions: 100 |
| cycles with an ideal pipeline = stages + instructions - 1 | the same example: 24 |

More cores help only if the work can be divided. Compare clock speeds only within the same model family.

## 6. Memory and cache

| Level | Typical size | Typical time |
|---|---|---|
| Register | a few hundred bytes | under 1 ns |
| L1 cache | tens of KB per core | about 1 ns |
| L2 cache | hundreds of KB to a few MB | about 4 ns |
| L3 cache | several to tens of MB | about 15 ns |
| RAM | 8 to 64 GB | about 100 ns |
| SSD | 256 GB to 4 TB | about 100 µs |
| Hard disk | 1 to 20 TB | about 10 ms |

```text
average access time = hit time + miss rate x miss penalty          1 + 0.05 x 80 = 5 ns
block  = address // block size        offset = address % block size
line   = block % number of lines      tag    = block // number of lines      (direct-mapped)
page   = address // page size         the offset inside the page stays the same
```

## 7. Storage

```text
hard disk read   = seek time + half a turn + transfer time       half a turn = 30,000 ms / rpm
blocks of a file = file size / block size, rounded up            slack = blocks x block size - file size
```

| RAID | Usable disks of n | Survives the loss of |
|---|---|---|
| 0 | n | no disk |
| 1 | 1 of 2 | one disk |
| 5 | n - 1 (at least 3 disks) | any one disk |
| 6 | n - 2 (at least 4 disks) | any two disks |
| 10 | n / 2 (at least 4 disks) | one disk per mirrored pair |

* **MBR:** four primary partitions, up to 2 TiB with 512-byte sectors. **GPT:** the modern table, usually 128 partitions.
* RAID is not a backup. **3-2-1:** 3 copies, 2 kinds of media, 1 in another place. A backup counts after a tested restore.

## 8. Boot and operating system

| Stage | Stuck here, you see |
|---|---|
| Firmware (UEFI), POST | beeps, no logo |
| Boot loader | "No bootable device" |
| Kernel | kernel panic, blue screen |
| First process, services | waiting for a service |
| Login, desktop | black screen after login |

**System call** = a program asks the kernel, on purpose. **Interrupt** = the hardware reports, at any time.

| Scheduling | Rule | Weakness |
|---|---|---|
| FCFS | first come, first served | one long job holds up the short ones |
| SJF | shortest job first | long jobs can starve |
| Round robin | everybody gets a time slice | more context switches |
| Priority | most important first | starvation, cure: ageing |

```text
turnaround = completion - arrival      waiting = turnaround - burst      response = first start - arrival
```

**Deadlock** needs all four: mutual exclusion, hold and wait, no preemption, circular wait. A fixed lock order breaks the circle.

## 9. Spreadsheet and licences

| Reference | Copied one row down | Copied one column right |
|---|---|---|
| `B2` | `B3` | `C2` |
| `$B$2` | `$B$2` | `$B$2` |
| `$B2` | `$B3` | `$B2` |
| `B$2` | `B$2` | `C$2` |

```text
=IF(B2>=33,"pass","fail")            =SUMIF(A2:A6,"Pen",D2:D6)
=COUNTIF(A2:A6,"Pen")                =VLOOKUP(A2,$J$2:$K$20,2,FALSE)      FALSE = exact match
```

MIT and Apache 2.0: keep the notice and the licence text. GPL: when you distribute, pass on the source under the same licence. No licence: no permission. This is
an overview and not legal advice.

## 10. When something is wrong

**Describe - suspect - test - repair - verify - write down.** Save the data before you repair. Change one thing at a time.

| What you see | Likely cause | First step |
|---|---|---|
| CPU near 100%, clock normal | too much calculation | find the process |
| CPU near 100%, clock far too low, hot | thermal throttling | clean the air path |
| memory full, heavy paging, disk busy | too little RAM | close programs |
| disk busy, memory free | slow or failing disk | back up, then check SMART |
| everything idle, one site slow | network or the other side | test another site |

**Safety:** switch off *and* unplug before you open a desktop case. **Never open a power supply**: its capacitors can stay charged. Do not
use a swollen battery.
