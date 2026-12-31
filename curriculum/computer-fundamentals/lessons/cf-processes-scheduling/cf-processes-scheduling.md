---
id: cf-processes-scheduling
title: Processes, Scheduling and Virtual Memory
module: cf-processes-scheduling
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [cf-boot-os]
objectives:
  - Describe the states of a process and what a context switch saves.
  - Draw Gantt charts for FCFS, SJF and round robin and calculate waiting and turnaround time.
  - Translate a virtual address with a page table and explain a page fault and thrashing.
  - Compare FIFO and LRU page replacement by hand.
  - Name the four conditions of a deadlock and break one of them.
challenges: [cf-processes-scheduling-ch-lru-page-faults, cf-processes-scheduling-ch-two-locks]
quiz:
  - type: choice
    question: A process asks for data from the disk. In which state is it until the data arrives?
    options:
      - "Running, since it has not finished yet"
      - "Ready, since it wants to continue"
      - "Terminated, and the kernel starts it again later"
      - "Waiting (blocked), and another process gets the CPU"
    answer: 3
    explanation: Ready means "could run at once if a CPU were free". This process could not, because it lacks its data. After the disk interrupt it becomes ready, not immediately running.
  - type: choice
    question: Three jobs arrive at time 0 with 24, 3 and 3 ms of work and run in this order (FCFS). What is the average waiting time?
    options: ["17 ms", "27 ms", "10 ms", "3 ms"]
    answer: 0
    explanation: "They wait 0, 24 and 27 ms, so (0 + 24 + 27) / 3 = 17 ms. 27 ms is the average turnaround time (24, 27, 30). With the short jobs first the average waiting time would be only 3 ms."
  - type: output
    question: A page has 4096 bytes. What does this print for the virtual address 5000?
    code: |
      address = 5000
      page_table = {0: 5, 1: 2}
      page, offset = divmod(address, 4096)
      print(page, offset, page_table[page] * 4096 + offset)
    answer: "1 904 9096"
    explanation: 5000 = 1 x 4096 + 904. Page 1 lies in frame 2, and the offset stays the same, so 2 x 4096 + 904 = 9096.
  - type: choice
    question: In round robin the quantum is made longer than every job. How does the scheduler behave then?
    options: ["Like shortest job first", "Like first come, first served", "It never switches, so the first job runs forever", "Like priority scheduling"]
    answer: 1
    explanation: Each job finishes within its first turn, so the jobs run in the order of the queue. A very short quantum is the other extreme, and there the time goes into switching.
  - type: output
    question: FIFO page replacement with 3 frames. How many page faults does this count?
    code: |
      memory, faults = [], 0
      for page in [1, 2, 3, 1, 4, 1]:
          if page not in memory:
              faults += 1
              if len(memory) == 3:
                  memory.pop(0)
              memory.append(page)
      print(faults)
    answer: "5"
    explanation: 1, 2 and 3 are loaded, then 1 is a hit. Page 4 throws out page 1, the oldest one, although it was just used. So 1 is a fault again.
  - type: choice
    question: What does the operating system do on a normal page fault, where the page belongs to the process but lies on disk?
    options:
      - "It ends the process with a segmentation fault"
      - "It restarts the process from the beginning"
      - "It loads the page into a free frame, corrects the page table and repeats the instruction"
      - "It gives the process an empty page, and the old content is lost"
    answer: 2
    explanation: The process only notices that the access took longer. A segmentation fault is the answer to an address that does not belong to the process.
  - type: choice
    question: All programs must take the locks in the same fixed order. Which deadlock condition does this rule break?
    options: ["Circular wait", "Mutual exclusion", "Hold and wait", "No preemption"]
    answer: 0
    explanation: If everybody takes lock 1 before lock 2, nobody can hold 2 while waiting for 1, so no circle can form. The locks remain exclusive, and a program may still hold one lock while it waits for the next.
exercise:
  prompt: >
    Three jobs arrive at time 0 and run in the given order (FCFS). The program should print the average **waiting** time with
    one decimal place, `17.0`. It adds the job's own work before it notes the waiting time, so it prints the turnaround time.
    Fix it.
  language: python
  starter: |
    bursts = [24, 3, 3]
    clock = 0
    total_wait = 0
    for burst in bursts:
        clock += burst
        total_wait += clock
    print(f"{total_wait / len(bursts):.1f}")
  expectedOutput: "17.0"
  hint: A job waits until it starts. What does the clock show at that moment?
  solution: |
    bursts = [24, 3, 3]
    clock = 0
    total_wait = 0
    for burst in bursts:
        total_wait += clock
        clock += burst
    print(f"{total_wait / len(bursts):.1f}")
---

## Why it matters

Your laptop has perhaps eight cores and several hundred processes, and still the music plays while a program compiles. Someone
decides who may calculate and for how long: the **scheduler**. Someone else gives each program the feeling that it has the
whole memory for itself: **virtual memory**. If you understand both, you can explain why a machine with too little RAM does not become a
bit slower but suddenly almost stands still, and why two correct programs can block each other forever. Scheduling
tables and page faults are also classics in semester finals and job tests.

## The simple explanation

A **process** is a running program with its own memory, open files and a place in the code. The kernel keeps all this in a
record, the **process control block**. A process is always in one of these states:

* **new**: being created
* **ready**: could run, waits for a CPU
* **running**: has a CPU now
* **waiting** (blocked): waits for something else, such as the disk, the network or a key
* **terminated**: finished

A **context switch** saves the registers of one process and loads those of another. It costs time in which nobody's
work gets done, and afterwards the cache is full of the wrong data.

**Scheduling algorithms:**

| Name | Rule | Strength | Weakness |
|---|---|---|---|
| **FCFS** | first come, first served | simple, fair by arrival | one long job holds up all short ones |
| **SJF** | shortest job first | smallest average waiting time | length must be guessed; long jobs can starve |
| **Round robin** | everybody gets a slice (**quantum**), then the next | quick reaction | more context switches |
| **Priority** | the most important first | urgent work goes first | unimportant jobs can **starve** |

The cure for starvation is **ageing**: the longer a job waits, the higher its priority rises. Real systems mix these ideas.

Three times are always asked for:

```text
turnaround time = completion - arrival        (the whole stay)
waiting time    = turnaround - burst          (burst = the job's own CPU time)
response time   = first start - arrival       (how long until something happens)
```

**Virtual memory.** Programs use **virtual** addresses. Virtual memory is cut into **pages**, usually 4 KB, and RAM into **frames** of
the same size. The **page table** of a process says which page lies in which frame. The hardware (MMU) translates every
access and keeps recent translations in a small cache, the **TLB**. The benefits: processes cannot see each other's memory, and not
every page has to be in RAM.

If a page is missing, a **page fault** occurs: the kernel loads it from disk and repeats the instruction. If RAM is
full, another page must go. **FIFO** removes the one that was loaded first, **LRU** the one that was not used for the longest time.
If there is far too little RAM, the pages of all processes push each other out, and the machine only moves pages: **thrashing**.

**Deadlock.** Several processes wait for each other in a circle, and none can go on. All four conditions must hold:
**mutual exclusion** (only one can use the resource), **hold and wait** (keep one, ask for another), **no preemption** (nobody can take
it away) and **circular wait**. Breaking one is enough.

## Real-world analogy

A barber with one chair and a row of waiting customers. The man in the chair is **running**, the men on the bench are **ready**. One
has gone out to fetch the photo of the haircut he wants: he is **waiting**, and it makes no sense to keep the chair free for him.

First come, first served annoys the boy who only needs two minutes and sits behind a wedding party. Shortest first pleases the
boy, but on a busy day the groom's turn never comes. Round robin would be a barber who cuts five minutes on each head in turn:
everybody sees progress, but sweeping the chair each time costs a lot.

A **deadlock**: two barbers share one pair of scissors and one comb. One holds the scissors and waits for the comb, the other
holds the comb and waits for the scissors. Both are polite, and both stand there until closing time.

## Visual explanation

```text
            admitted              gets the CPU                 exit
   [new] ------------> [ready] ------------------> [running] --------> [terminated]
                        ^   ^                        |    |
                        |   +--- time slice over ----+    | asks for disk, network, key
                        |                                 v
                        +------- data has arrived ---- [waiting]
```

Three jobs: P1 (arrives 0, needs 6), P2 (arrives 1, needs 3), P3 (arrives 2, needs 1). All times in ms.

```text
time      0  1  2  3  4  5  6  7  8  9  10

FCFS      |P1               |P2      |P3|      waiting: P1 0, P2 5, P3 7    average 4.00
SJF       |P1               |P3|P2      |      waiting: P1 0, P2 6, P3 4    average 3.33
RR q=2    |P1   |P2   |P3|P1   |P2|P1   |      waiting: P1 4, P2 4, P3 2    average 3.33

P2 with FCFS: completion 9, turnaround 9 - 1 = 8, waiting 8 - 3 = 5
```

The round-robin queue, step by step: P1 runs 0 to 2. Meanwhile P2 and P3 have arrived, so the queue is P2, P3, P1. P2 runs
2 to 4 and still needs 1. P3 runs 4 to 5 and is finished. P1 runs 5 to 7, P2 finishes at 8, P1 at 10. If a new job arrives at
the same moment as a slice ends, we let the new one queue first; state this rule in an exam.

SJF and round robin have the same average here, but look at the response time: P3 starts after 2 ms with round robin, after 4
with SJF and after 7 with FCFS.

## Code example

One simulator is enough for two algorithms: FCFS is round robin with a quantum longer than every job.

```python
from collections import deque

def round_robin(jobs, quantum):
    """jobs: list of (name, arrival, burst), sorted by arrival"""
    left = {name: burst for name, _, burst in jobs}
    coming = deque(jobs)
    queue = deque()
    clock, chart, done = 0, [], {}

    def admit():                                  # move arrived jobs into the queue
        while coming and coming[0][1] <= clock:
            queue.append(coming.popleft()[0])

    admit()
    while queue or coming:
        if not queue:                             # nothing to do: jump to the next arrival
            clock = coming[0][1]
            admit()
        name = queue.popleft()
        slice_ = min(quantum, left[name])
        chart.append(f"{name}:{clock}-{clock + slice_}")
        clock += slice_
        left[name] -= slice_
        admit()                                   # new jobs queue before the old one
        if left[name] > 0:
            queue.append(name)
        else:
            done[name] = clock
    return chart, done

jobs = [("P1", 0, 6), ("P2", 1, 3), ("P3", 2, 1)]
for label, quantum in (("FCFS", 100), ("RR 2", 2)):
    chart, done = round_robin(jobs, quantum)
    waits = {n: done[n] - arrival - burst for n, arrival, burst in jobs}
    print(label, " ".join(chart))
    print("  waiting", waits, f"average {sum(waits.values()) / len(waits):.2f}")
```

## Step-by-step walkthrough

1. `left` remembers how much work each job still needs. `queue` is the **ready** state, `coming` holds the jobs that have not
   arrived yet.
2. `admit` moves every job whose arrival time has come into the queue.
3. If the queue is empty but jobs are still coming, the CPU is **idle** and the clock jumps to the next arrival. Forgetting
   this case is the most common bug in such simulators.
4. `min(quantum, left[name])` lets a job stop early when it has finished. P3 needs only 1 of its 2 ms.
5. After the slice, new arrivals enter the queue first, then the interrupted job. That is the rule from above.
6. Waiting time = completion − arrival − burst. The output is `average 4.00` for FCFS and `average 3.33` for round robin,
   as in the hand calculation.

A context switch is free in this model. In reality, with a quantum of 4 ms and a switch of 1 ms, 1 of every 5 ms would be lost.
So the quantum must be long compared with the switch, but short enough that people do not notice the wait.

## Another worked example

Now memory. The program translates virtual addresses with a page table. `None` marks a page that belongs to the process but
lies on disk.

```python
PAGE = 4096
page_table = {0: 5, 1: 2, 2: None}      # page -> frame
free_frames = [7]

def translate(address):
    page, offset = divmod(address, PAGE)
    if page not in page_table:
        return f"{address}: page {page} is not ours -> segmentation fault"
    note = ""
    if page_table[page] is None:
        page_table[page] = free_frames.pop()
        note = " (page fault, loaded from disk)"
    frame = page_table[page]
    return f"{address}: page {page} offset {offset} -> {frame * PAGE + offset}{note}"

for address in (100, 5000, 8200, 8204, 20000):
    print(translate(address))
```

What is new here:

* By hand for 5000: 5000 / 4096 = 1 remainder 904. Page 1 is in frame 2, so 2 × 4096 + 904 = **9096**. The offset never changes.
* 8200 is in page 2, which is on disk. The kernel loads it into frame 7: 7 × 4096 + 8 = 28680. The next access to the same page,
  8204, finds it in RAM. That is locality again.
* 20000 is in page 4, which the process does not own. That is a bug in the program, not a lack of memory.
* The program sees consecutive addresses, although pages 0, 1 and 2 lie in frames 5, 2 and 7.

And if no frame is free? With 3 frames and the page sequence 1 2 3 1 4 1:

```text
page      1    2    3    1    4                 1
FIFO      F    F    F    hit  F (1 goes out)    F (2 goes out)     5 faults
LRU       F    F    F    hit  F (2 goes out)    hit                4 faults
```

FIFO removes page 1 since it was loaded first, although it was just used. LRU notices the use and keeps it.

## Common mistakes

* **Mixing up waiting and turnaround time.** Turnaround includes the job's own work, waiting does not.
* **Forgetting the arrival time.** A job that arrives at 2 and starts at 9 waited 7 ms, not 9.
* **Letting SJF look into the future.** At time 0 only P1 has arrived, so P1 starts, although shorter jobs come later. The
  preemptive version would switch then.
* **Mixing up ready and waiting.** Ready lacks only a CPU. Waiting lacks something else.
* **Calling each page fault an error.** Loading a program happens through page faults. Only very many of them are a problem.
* **Ending a process at random when the machine is slow.** Look first which resource is short: CPU, memory or disk.
* **Taking locks in different orders.** This is the everyday cause of deadlocks in programs and databases.

## Try it yourself

1. **The convoy.** Jobs with 10, 1 and 1 ms arrive together at time 0. Calculate the average waiting time for the order
   10, 1, 1 and for 1, 1, 10. *Expected:* 7.00 ms and 1.00 ms.
2. **Another quantum.** Run the first program with quantum 1. Draw the chart first.
   *Expected:* `P1:0-1 P2:1-2 P1:2-3 P3:3-4 P2:4-5 P1:5-6 P2:6-7 P1:7-8 P1:8-9 P1:9-10`, average 2.67.
3. **Find the frame.** The page table is `{0: 3, 1: 8}` and a page has 4096 bytes. Where does the virtual address 4100 lie?
   *Expected:* page 1, offset 4, physical address 32772.

If your chart and the program disagree, compare the queue after each slice. The first difference shows the broken rule.

## Mini assignment

Extend the simulator with **shortest job first**: at every free moment choose, among the jobs that have already arrived, the
one with the shortest burst and let it run to the end. Check it with the three jobs of the lesson (average 3.33). Then add a job P4
that arrives at 3 and needs 2 ms, and compare the three algorithms in a table: average waiting time, worst waiting time,
number of context switches. Write three sentences: which algorithm would you take for a print queue, which for a desktop, and why?

## Summary

* A process is new, ready, running, waiting or terminated. A context switch exchanges the registers and costs time.
* FCFS is simple, SJF has the shortest average waiting time, round robin reacts quickly, priorities need ageing.
* Waiting time = completion − arrival − burst.
* Page tables map pages to frames. The offset stays. A missing page causes a page fault, too many cause thrashing.
* LRU keeps what was used recently; FIFO does not look at the use.
* A deadlock needs four conditions. A fixed lock order breaks the circle. Next: the **software** that runs as these processes.
