---
id: cf-storage-filesystems
title: Storage and File Systems
module: cf-storage-filesystems
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [cf-memory-cache]
objectives:
  - Explain how hard disks and SSDs work and calculate the time of a random and a sequential read.
  - Describe how a disk is divided into partitions, blocks and files.
  - Calculate the blocks and the wasted space of a file, and explain fragmentation.
  - Compare RAID 0, 1, 5, 6 and 10 by capacity and by the failures they survive.
  - Say why RAID is not a backup, and plan backups with the 3-2-1 rule.
challenges: [cf-storage-filesystems-ch-blocks-needed, cf-storage-filesystems-ch-raid-or-backup]
quiz:
  - type: choice
    question: A hard disk turns 7200 times per minute. How long does it wait on average for the right sector to come round?
    options: ["About 8.3 ms", "About 0.14 ms", "About 4.2 ms", "About 120 ms"]
    answer: 2
    explanation: "7200 turns per minute are 120 per second, so one turn takes 1000 / 120 = 8.33 ms. On average the sector is half a turn away, which is 4.17 ms. 8.3 ms is the worst case."
  - type: output
    question: What does this print?
    code: |
      block = 4096
      size = 10000
      blocks = (size + block - 1) // block
      print(blocks, blocks * block - size)
    answer: "3 2288"
    explanation: Two blocks hold only 8192 bytes, so three are needed. They offer 12288 bytes, and 2288 of them stay unused.
  - type: choice
    question: Four disks of 2 TB form a RAID 5. How much space can you use, and how many failed disks does it survive?
    options: ["6 TB and one disk", "4 TB and two disks", "8 TB and one disk", "4 TB and one disk"]
    answer: 0
    explanation: RAID 5 spends the space of one disk on parity, so (4 - 1) x 2 = 6 TB remain. A second failure before the rebuild is finished loses the data. 4 TB and two disks is RAID 6.
  - type: choice
    question: Somebody deletes a folder on a server with RAID 1 by mistake. What happens?
    options:
      - "The second disk still has the folder until the next synchronisation at night"
      - "The parity can rebuild the folder"
      - "The folder is deleted on both disks at the same moment"
      - "RAID 1 asks for confirmation before it deletes on the second disk"
    answer: 2
    explanation: A mirror copies every write, also the wrong ones. RAID 1 has no parity and no memory of yesterday. Only a backup brings the folder back.
  - type: output
    question: Parity is the XOR of the data. The disk with b is broken. What does this print?
    code: |
      a, b = 12, 10
      parity = a ^ b
      print(parity, a ^ parity)
    answer: "6 10"
    explanation: 1100 XOR 1010 is 0110, so 6. XOR of the surviving data and the parity gives back the lost value, 10.
  - type: choice
    question: Why should you not defragment an SSD as you would a hard disk?
    options:
      - "Files on an SSD can never be split into pieces"
      - "An SSD has no moving head, so there is little to gain and the extra writes wear it"
      - "An SSD has no blocks that could be moved"
      - "Defragmenting would remove the partitions"
    answer: 1
    explanation: Files on an SSD do become fragmented, but a jump costs it almost nothing. Its cells survive a limited number of write cycles, so needless writing only costs lifetime.
  - type: choice
    question: You want to use a 4 TB disk as one single partition. Which partition table do you choose?
    options: ["MBR, since it is supported by every PC", "Either, the size plays no role", "None, one partition needs no table", "GPT"]
    answer: 3
    explanation: With the usual 512-byte sectors, MBR stores sector numbers in 32 bits and ends at 2 TiB. GPT uses 64-bit numbers and also keeps a second copy of the table at the end of the disk.
exercise:
  prompt: >
    A hard disk has a seek time of 9 ms and turns 7200 times per minute. The program should print the average time to reach
    a random sector (seek time plus **half** a turn) with two decimals, `13.17`. It forgot that a turn is measured per
    minute and that only half a turn is needed. Fix it.
  language: python
  starter: |
    seek_ms = 9
    rpm = 7200
    turn_ms = 1000 / rpm
    print(f"{seek_ms + turn_ms:.2f}")
  expectedOutput: "13.17"
  hint: One minute has 60,000 milliseconds. Divide by the turns per minute first, then take half.
  solution: |
    seek_ms = 9
    rpm = 7200
    turn_ms = 60000 / rpm
    print(f"{seek_ms + turn_ms / 2:.2f}")
---

## Why it matters

RAM forgets, storage remembers. Your exam results, your code, a shop's sales of ten years: all of it lives on a disk that
will fail one day. Whoever knows how a disk works understands why copying 10,000 small photos takes longer than copying
one film of the same size, why a "full" disk can hold fewer files than the numbers promise, and why the sentence "we have
RAID, so we need no backup" has cost many companies their data.

## The simple explanation

**Hard disk (HDD).** Round plates with a magnetic layer spin all the time, and a head on an arm floats above them. A read
has three parts:

```text
time = seek time          (the arm moves to the right track)
     + rotational delay   (wait until the sector comes round, on average half a turn)
     + transfer time      (the bytes pass under the head)
```

**SSD.** No moving parts. Bits are trapped charge in flash cells. Reading any place takes about the same short time. Two
things are special: an SSD writes small **pages** but can only erase large groups of them, and each cell survives a limited
number of write cycles. The controller therefore spreads writes over all cells (**wear levelling**). The operating system
uses the **TRIM** command to tell it which pages are no longer needed.

**Partitions.** A disk is one long row of numbered sectors. A **partition table** divides it into areas, for example one
for the system and one for your data. The old format **MBR** allows four primary partitions and, with 512-byte sectors, disks
up to 2 TiB. Its successor **GPT** has 64-bit sector numbers, room for many partitions (usually 128) and a backup copy.

**File system.** It turns "sector 81,344" into `thesis.docx`. NTFS (Windows), ext4 (Linux), APFS (macOS) and exFAT (memory
cards) are examples. Every file system answers the same questions:

* *Where is it?* The disk area is cut into **blocks** of equal size, often 4 KB (Windows calls them clusters). The system
  notes which blocks belong to which file.
* *What is it?* Size, times, owner and rights are **metadata**, kept apart from the content (in an **inode** on Linux, in
  the master file table on NTFS).
* *What is free?* A map marks used and free blocks.
* *What if the power fails halfway?* A **journal** notes the planned change first. After a crash the system finishes it or
  drops it, so the structure stays consistent. The last unsaved lines of your document can still be lost.

A file always occupies whole blocks. The unused rest of the last block is called **slack space**.

**Fragmentation** means that the blocks of a file are scattered. On a hard disk each jump costs a seek. On an SSD it hardly
matters.

**RAID** joins several disks into one:

| Level | Idea | Usable space with *n* disks | Survives |
|---|---|---|---|
| RAID 0 | split the data (striping) | n | nothing, one failure loses everything |
| RAID 1 | same data on both disks (mirror) | 1 of 2 | one disk |
| RAID 5 | striping + one parity | n − 1 (at least 3 disks) | any one disk |
| RAID 6 | striping + two parities | n − 2 (at least 4 disks) | any two disks |
| RAID 10 | mirrored pairs, striped | n / 2 (at least 4 disks) | one disk per pair |

RAID keeps a system **running** when a disk dies. A **backup** brings back **earlier data**. The well-known 3-2-1 rule:
**3** copies, on **2** different kinds of media, **1** of them in another place.

## Real-world analogy

A hard disk is a huge library with one librarian. Fetching a single page from ten different halls takes all day, since
walking is the slow part. Reading ten pages of one book is quick. An SSD is a wall of pigeonholes in front of your desk:
every compartment is equally close.

The **file system** is the catalogue at the entrance. Burn the catalogue and all books are still there, but nobody finds
them. **RAID 1** is a second librarian who does the same in a second building: if one building closes, the other goes on.
But ask to destroy a book, and both destroy it. The **backup** is the photocopy from last night in another city.

## Visual explanation

```text
 one disk (GPT)
 +-----+----------------+------------------------------------+-----------+
 | GPT | EFI partition  | system partition (file system)     | GPT copy  |
 +-----+----------------+------------------------------------+-----------+
                                      |
                                      v
        metadata:  thesis.docx -> 10,000 bytes, blocks 0, 1, 2
        free map:  1 1 1 1 1 0 0 0
        blocks:    [0][1][2][3][4][5][6][7]     4096 bytes each
                             ^ the last block of thesis.docx is only partly full
```

Now the disk times by hand. Seek 9 ms, 7200 turns per minute, 160 MB/s, and an SSD that needs 0.1 ms per random read:

```text
one turn            60,000 ms / 7200        = 8.33 ms      half a turn = 4.17 ms
transfer of 4 KB    4,000 B / 160,000 B/ms  = 0.025 ms
one random read     9 + 4.17 + 0.025        = 13.19 ms

1000 random reads of 4 KB   1000 x 13.19    = 13.2 s
the same 4 MB in one piece  9 + 4.17 + 25   = 38.2 ms      about 345 times faster
SSD, 1000 random reads      1000 x 0.1      = 0.1 s
```

## Code example

This model writes files into the first free blocks, as simple file systems do. Watch what a deleted file does to the next one.

```python
BLOCK = 4096
disk = ["."] * 12

def blocks_needed(size):
    return (size + BLOCK - 1) // BLOCK          # round up

def write(name, size):
    need = blocks_needed(size)
    free = [i for i, owner in enumerate(disk) if owner == "."]
    if need > len(free):
        print(f"{name}: disk full")
        return
    for i in free[:need]:
        disk[i] = name
    slack = need * BLOCK - size
    print(f"write {name}: {need} blocks, slack {slack:4}  {''.join(disk)}")

def delete(name):
    for i, owner in enumerate(disk):
        if owner == name:
            disk[i] = "."
    print(f"delete {name}:                      {''.join(disk)}")

def fragments(name):
    pieces, previous = 0, None
    for owner in disk:
        if owner == name and previous != name:
            pieces += 1
        previous = owner
    return pieces

write("A", 10000)
write("B", 5000)
write("C", 9000)
delete("B")
write("D", 15000)
write("E", 9000)
print("pieces of A:", fragments("A"), " pieces of D:", fragments("D"))
```

## Step-by-step walkthrough

1. `blocks_needed` rounds **up** without floating-point numbers. 10,000 bytes need 3 blocks. Exactly 4096 bytes need 1.
2. `write` collects the numbers of all free blocks and takes the first ones. A real system uses cleverer strategies, for
   example looking for a gap that fits the whole file.
3. After A, B and C the disk is `AAABBCCC....`. C has 3288 bytes of slack.
4. `delete` only marks blocks as free. In the same way, a real delete normally leaves the old bytes on a hard disk until
   something overwrites them. So recovery is sometimes possible, and simply deleting is no safe erasing.
5. D needs 4 blocks. Two fit in the gap, two go to the end: `AAADDCCCDD..`. D is now in 2 pieces.
6. E needs 3 blocks but only 2 are free: `E: disk full`. `fragments` counts how often a run of the same name begins.

On a real Linux machine, `lsblk` shows disks and partitions:

```bash norun
lsblk
```

```text
(example output)
NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS
nvme0n1     259:0    0 476.9G  0 disk
├─nvme0n1p1 259:1    0   512M  0 part /boot/efi
├─nvme0n1p2 259:2    0 460.4G  0 part /
└─nvme0n1p3 259:3    0    16G  0 part [SWAP]
```

## Another worked example

How can RAID 5 lose a disk and still know its content? The answer is XOR, which you met with bitwise operations. Three data
disks each hold four bytes. A fourth holds the parity.

```python
disk1 = b"RICE"
disk2 = b"FISH"
disk3 = b"MILK"

def xor_all(*parts):
    result = bytearray(len(parts[0]))
    for part in parts:
        for i, value in enumerate(part):
            result[i] ^= value
    return bytes(result)

parity = xor_all(disk1, disk2, disk3)
print("parity:", parity.hex(" "))

# disk2 dies: rebuild it from everything that is left
rebuilt = xor_all(disk1, disk3, parity)
print("rebuilt disk2:", rebuilt)

# disk3 dies as well: one equation, two unknowns
print("only disk1 and parity:", xor_all(disk1, parity) == disk2)
```

What is new here:

* A value XORed with itself gives 0. `disk1 ^ disk3 ^ parity` contains disk 1 and disk 3 twice, so only disk 2 remains:
  `rebuilt disk2: b'FISH'`.
* The parity is as large as **one** disk, no matter how many data disks there are. That is the "n − 1" of the table.
* With two disks lost, the result is a mixture of both, and the last line prints `False`. RAID 6 keeps a second, different
  kind of parity for that case.
* Real RAID 5 spreads the parity blocks over all disks, so that no single disk has to take part in every write.

## Common mistakes

* **Calling RAID a backup.** It protects against a dead disk, not against deletion, ransomware, fire, theft or a bug.
* **Never testing the restore.** A backup you have never restored is a hope. Restore one file every month.
* **Rounding blocks down.** A file of 4097 bytes needs two blocks, not one. And one of exactly 4096 bytes needs one, not two.
* **Taking the full turn.** The average rotational delay is *half* a turn. The full turn is the worst case.
* **Pulling out the USB stick.** Writes may still wait in RAM. "Eject" writes them out first.
* **Filling a disk to the last byte.** Systems need free space for updates, temporary files and, on SSDs, for spreading
  writes. Keeping some room free, roughly 10 to 20 percent, is a common rule of thumb.
* **Formatting to "repair" a disk with important data.** Copy the data first, then experiment.

## Try it yourself

1. **A faster disk.** A disk turns 5400 times per minute and has a seek time of 12 ms. Calculate the average time to
   reach a random sector. *Expected:* `17.56 ms` (12 + half of 11.11).
2. **Small files.** 1000 files of 100 bytes each lie on a file system with 4096-byte blocks. How much space do they use, and
   how much of it is wasted? *Expected:* 4,096,000 bytes used, 3,996,000 wasted. (Some file systems store tiny files
   inside the metadata; our model does not.)
3. **A better strategy.** In the model, change `write` so that it takes the blocks 8 to 11 for D, the first gap in which
   the whole file fits. *Expected:* `AAA..CCCDDDD` and one piece for D.

If your block numbers are off by one, test the sizes 4095, 4096 and 4097. Errors hide at the borders.

## Mini assignment

Write a backup plan for a small coaching centre in Khulna: one PC with 200 GB of student records and question papers. Name
three copies, two kinds of media and the copy outside the building. For each copy, note how often it is made and who checks
it. Then answer three questions with your plan: The PC is stolen on Tuesday. A teacher deleted a file ten days ago. All files
on the PC were encrypted by malware while the USB disk was connected. Which copy helps in each case, and how much work is
lost?

## Summary

* A hard disk read is seek + half a turn + transfer, so random reads are slow and sequential ones fast. SSDs hardly care.
* MBR ends at 2 TiB with 512-byte sectors. GPT is the modern partition table.
* A file system maps names to blocks. Files use whole blocks, the rest is slack, and scattered blocks are fragmentation.
* RAID 1, 5, 6 and 10 keep a system running after a disk failure. RAID 0 makes the risk larger.
* Only a separate, tested copy is a backup: 3 copies, 2 media, 1 elsewhere.
* Next you will follow the machine from the **power button to the desktop**, where these partitions are needed first.
