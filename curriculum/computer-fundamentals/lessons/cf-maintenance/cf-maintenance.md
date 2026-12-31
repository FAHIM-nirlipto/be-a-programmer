---
id: cf-maintenance
title: Maintenance and Troubleshooting
module: cf-maintenance
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [cf-software-office]
objectives:
  - Find a fault with a fixed method instead of trying things at random.
  - Tell from a few measurements whether CPU, heat, memory or disk makes a computer slow.
  - Recognise the warning signs of a dying disk and act in the right order.
  - Recognise malware, prevent it and recover from it without making the damage worse.
  - Check that a backup is complete, unchanged and really can be restored.
challenges: [cf-maintenance-ch-backup-check, cf-maintenance-ch-slow-after-minutes]
quiz:
  - type: choice
    question: A colleague says "The internet is broken." What is the best first step?
    options:
      - "Reinstall the browser"
      - "Buy a new router"
      - "Ask what exactly happens, since when, and whether other devices and other sites work"
      - "Change the network settings one after the other until it works"
    answer: 2
    explanation: First describe the fault. If the phone on the same Wi-Fi works, router and line are fine, and the search is limited to one computer. Everything else is guessing.
  - type: choice
    question: CPU 15%, memory 98% used, thousands of pages per second are moved between RAM and disk, disk 100% busy. What is short?
    options: ["Memory", "The disk", "The CPU", "The network"]
    answer: 0
    explanation: The disk is only busy because the system uses it as a substitute for RAM. That is thrashing. A faster disk would ease the symptom, and fewer open programs or more RAM remove the cause.
  - type: output
    question: One of 16 start programs causes a crash. In every test you switch off half of the suspects. What does this print?
    code: |
      suspects = 16
      tests = 0
      while suspects > 1:
          suspects = suspects // 2
          tests += 1
      print(tests)
    answer: "4"
    explanation: 16, 8, 4, 2, 1 - four halvings. One by one it could take up to 15 tests.
  - type: choice
    question: The SMART data of a hard disk shows that the number of reallocated sectors grows every week. What do you do first?
    options:
      - "Defragment the disk so that the bad sectors are used less"
      - "Copy the important data to another disk now, then replace the disk"
      - "Format the disk, which repairs the sectors"
      - "Nothing, since the overall status still says PASSED"
    answer: 1
    explanation: A growing number means that the disk is wearing out. Every heavy action costs it lifetime, so the data goes first. The overall status often changes only when it is too late.
  - type: choice
    question: A message demands money, and more and more files get a strange ending. What is the right first action?
    options:
      - "Plug in the backup disk quickly and save what is left"
      - "Pay at once, before the price goes up"
      - "Rename the files back to their old ending"
      - "Take the computer off the network and leave the backup disk unplugged"
    answer: 3
    explanation: Isolation stops the spread to shared folders and other machines. A backup disk that is plugged in now would be encrypted too. Payment gives no guarantee, and a new name does not decrypt anything.
  - type: output
    question: What does this print?
    code: |
      import hashlib
      a = hashlib.sha256(b"marks 80").hexdigest()
      b = hashlib.sha256(b"marks 30").hexdigest()
      print(a == b, len(a))
    answer: "False 64"
    explanation: One changed character gives a completely different hash. SHA-256 always has 256 bits, which are 64 hexadecimal digits.
  - type: choice
    question: A laptop battery is swollen, and the case is slightly open. What is right?
    options:
      - "Press the case together and go on working with the charger"
      - "Make a small hole so that the gas can escape"
      - "Switch off, do not charge it any more, keep it away from things that burn and take it to a service centre"
      - "Discharge it completely with a game and then fold the case shut"
    answer: 2
    explanation: A swollen lithium battery can catch fire. Pressure, piercing, charging and heat make this more likely. It must be replaced and disposed of by professionals.
exercise:
  prompt: >
    You look for one faulty item among 100 by testing half of the suspects each time. In the worst case, the fault is always in the
    larger half. The program should print the number of tests in the worst case, `7`. It rounds the halves down and prints 6. Fix it.
  language: python
  starter: |
    suspects = 100
    tests = 0
    while suspects > 1:
        suspects = suspects // 2
        tests += 1
    print(tests)
  expectedOutput: "7"
  hint: The halves of 25 are 12 and 13. Which one belongs to the worst case?
  solution: |
    suspects = 100
    tests = 0
    while suspects > 1:
        suspects = (suspects + 1) // 2
        tests += 1
    print(tests)
---

## Why it matters

"My computer is slow, can you have a look?" As soon as people know that you study computers, you will hear this sentence for the rest of
your life. Many helpers now click around, install a "cleaner" and format the disk in the end. Sometimes it works, and nobody knows why.
A professional works differently: observe, suspect, test, and change **one** thing at a time. The same method finds bugs in
programs and failures on servers. And at the end of this lesson stands the question of everyone who has lost data: was there a
backup, and did anybody ever try it?

## The simple explanation

**Six steps of troubleshooting:**

1. **Describe.** What exactly happens? Since when? What changed before it? Can you repeat it?
2. **Suspect.** List likely causes. Begin with the simple and frequent ones: cable, power, full disk, last update.
3. **Test.** Choose the test that rules out the most. Change one thing at a time.
4. **Repair.** Save the data first. Think about how to go back if it gets worse.
5. **Verify.** Repeat the action that failed, not just any action.
6. **Write down.** Symptom, cause, solution. Next time it takes two minutes.

The strongest trick is **halving**. If the fault is in a chain, test in the middle: does the phone work on the same Wi-Fi? Then everything from
the router outwards is fine. With 16 suspects, 4 tests are enough, since 16 → 8 → 4 → 2 → 1.

**Which resource is short?** The task manager shows it, if you know what to look for:

| Pattern | Likely cause | Helps |
|---|---|---|
| CPU near 100%, normal clock | too much calculation | find the process, faster CPU |
| CPU near 100%, clock far below normal, hot | **thermal throttling** | clean the air path, use a hard surface |
| memory nearly full, heavy paging, disk busy | too little RAM | close programs, more RAM |
| disk busy, memory free | slow or failing disk | check its health, use an SSD |
| everything idle, only one site slow | network or the other side | test another site |

**Heat.** A chip that gets too hot lowers its clock to protect itself. Dust, a blanket under the laptop, a dead fan or dried-out thermal paste are
the usual reasons.

**Disk health.** Disks keep a diary called **SMART**. On hard disks, watch *reallocated* and *pending* sectors, and
above all whether they **grow**. SSDs report how much of their write lifetime is used. A disk can also die without any warning.

**Malware** is software that works against you:

| Kind | Behaviour |
|---|---|
| Virus | attaches itself to files and spreads when they are opened |
| Worm | spreads by itself through the network |
| Trojan | looks useful and does something else in secret |
| Ransomware | encrypts files and demands money |
| Spyware | collects passwords and messages |

*Signs:* unknown programs at start, a security program that was switched off, messages sent in your name, strange file endings. None of them is
proof. *Prevention:* install updates, use software from the official source, work without administrator rights, show file
name extensions (`invoice.pdf.exe` is no PDF), use multi-factor login and keep one backup offline.

**Updates** close holes that attackers already know. Restart when asked: many corrections only work afterwards.

## Real-world analogy

A good doctor does not hand out all the medicines of the pharmacy. She asks since when it hurts, measures the temperature, and orders the one
test that separates two suspicions. She changes one medicine at a time, since otherwise she would never know which one helped. She writes everything into the
file. And she knows that a vaccination (updates, backups) is cheaper than any operation.

## Visual explanation

```text
                        "The computer is slow"
                                 |
                   always, or only sometimes / since a change?
                                 |
                    look at the four values while it is slow
                                 |
      +----------------+---------+--------+--------------------+
      |                |                  |                    |
  CPU ~100%        memory ~full       disk ~100%          all are low
      |            + paging           memory free               |
  clock normal?        |                  |               network? one program
   |        |      RAM is short       check SMART,        waiting for something?
  yes       no     (disk is only      BACK UP FIRST
   |        |       the victim)
 which    HEAT:
 process? air path
```

Three machines by hand:

```text
          CPU    clock (of normal)  temp    memory   paging/s   disk     verdict
video     100%   45%                97 C    60%      0          5%       heat, clock is throttled
office     20%   100%               55 C    97%      3500       100%     memory, the disk is the victim
archive     8%   100%               48 C    45%      2          100%     disk itself
```

## Code example

The table as rules. The order of the rules is the important part.

```python
def diagnose(m):
    if m["memory"] >= 90 and m["paging"] >= 1000:
        return "memory: close programs or add RAM"
    if m["cpu"] >= 90 and m["clock"] <= 70 and m["temp"] >= 90:
        return "heat: clean the air path, check the fan"
    if m["cpu"] >= 90:
        return "CPU: find the busy process"
    if m["disk"] >= 90:
        return "disk: back up first, then check its health"
    return "no shortage here: look at the network or the program"

machines = {
    "video":   dict(cpu=100, clock=45, temp=97, memory=60, paging=0, disk=5),
    "office":  dict(cpu=20, clock=100, temp=55, memory=97, paging=3500, disk=100),
    "archive": dict(cpu=8, clock=100, temp=48, memory=45, paging=2, disk=100),
    "shop":    dict(cpu=5, clock=100, temp=41, memory=50, paging=0, disk=3),
}
for name, values in machines.items():
    print(f"{name:8} {diagnose(values)}")

suspects, tests = 16, 0
while suspects > 1:                       # halving: how many tests for 16 suspects?
    suspects = (suspects + 1) // 2
    tests += 1
print("tests by halving:", tests)
```

## Step-by-step walkthrough

1. **Memory comes first.** The office PC also has a disk at 100%. With the disk rule in front, the owner would buy a new disk for a machine
   that lacks RAM.
2. **Heat comes before CPU.** Both show 100%. The low clock is what separates them.
3. The limits 90, 70 and 1000 are choices for this model, not laws of nature. For real systems, note normal values while everything
   is fine. Only then do you know what "too much" means.
4. "shop" matches no rule. This is a result too: the machine is waiting for something outside, for example a slow server.
5. `(suspects + 1) // 2` keeps the larger half, so it counts the worst case. The last line is `tests by halving: 4`.

To look at real values on Linux:

```bash norun
free -h                     # memory and swap
top                         # processes, sorted by CPU
sudo smartctl -a /dev/sda   # SMART diary of a disk (package smartmontools)
```

```text
(example output, shortened)
SMART overall-health self-assessment test result: PASSED
  5 Reallocated_Sector_Ct   ...   24
197 Current_Pending_Sector  ...    8
```

"PASSED" and still 24 sectors replaced and 8 waiting: back up today, and compare the numbers again next week. On Windows the task
manager shows the four values, and several manufacturers offer free health tools for their disks.

## Another worked example

A backup job reports "finished" every night. Is the copy complete and unchanged? A **hash** gives every content a fingerprint: same
content, same fingerprint. The program compares originals and copies, and it raises the alarm if suspiciously many files changed
in one night.

```python
import hashlib

def fingerprint(content):
    return hashlib.sha256(content).hexdigest()[:8]

original = {"marks.csv": b"Rina,80", "fees.csv": b"Karim,1500",
            "plan.txt": b"Exam on Sunday", "logo.png": b"\x89PNG..."}
backup = {"marks.csv": b"Rina,80", "fees.csv": b"Karim,150",
          "logo.png": b"\x89PNG..."}

for name, content in original.items():
    if name not in backup:
        print(f"{name:10} MISSING")
    elif fingerprint(content) != fingerprint(backup[name]):
        print(f"{name:10} DIFFERENT")
    else:
        print(f"{name:10} ok {fingerprint(content)}")

def changed_percent(yesterday, today):
    changed = sum(1 for n in yesterday if today.get(n) != yesterday[n])
    return 100 * changed // len(yesterday)

tonight = {name: b"\x00scrambled" for name in original}
percent = changed_percent(original, tonight)
print(f"changed since yesterday: {percent}%")
if percent >= 50:
    print("STOP: do not overwrite the old backup, ask a person")
```

What is new here:

* `plan.txt` is missing and `fees.csv` lost a digit. The nightly message "finished" noticed neither of the two.
* A hash cannot say *what* changed. It only answers "the same or not", but reliably and fast.
* On a normal day a few files change. If 100% change at once, it may be ransomware, and the job must not replace the good
  copy with the encrypted one. This is why you keep **several versions**.
* The last proof is still a **restore**: copy the files to another folder or machine and open them.

## Common mistakes

* **Changing five things at once.** Afterwards you do not know what helped or what caused the new fault.
* **Repairing before saving.** A disk check or a reinstallation can finish off a dying disk. Data first.
* **Installing "cleaners", "boosters" and driver finders.** They rarely help, and some of them are malware themselves.
* **Installing two antivirus programs.** They get in each other's way. One that is up to date is enough.
* **Changing passwords on the infected computer.** The spyware reads along. Use a clean device.
* **Opening the power supply.** Never do it: its capacitors can hold a dangerous voltage even when it is unplugged. Let a service
  centre replace the whole unit. Before any other work inside the case, switch off and pull the plug.
* **Never testing the restore.** You will find out on the worst day.

## Try it yourself

1. **How many tests?** One of 60 browser extensions breaks a page. How many tests does halving need in the worst case?
   *Expected:* 6 (60 → 30 → 15 → 8 → 4 → 2 → 1).
2. **A new machine.** Add `"game": dict(cpu=98, clock=100, temp=78, memory=70, paging=10, disk=20)` to the first program.
   *Expected:* `CPU: find the busy process`, since the clock is normal.
3. **Order matters.** Move the disk rule to the first place. Whose verdict changes?
   *Expected:* only "office", which now wrongly gets the disk verdict.

Write your guess down before every test. A guess that turns out wrong teaches you more than a lucky click.

## Mini assignment

Diagnose a real or invented fault and write a one-page report: symptom in the user's words, what changed before, three suspects, each test with
its result, the cause, the repair, and how you verified it. Include at least one measurement as evidence. Then make a small maintenance
calendar for your own computer: what do you do weekly, monthly and yearly? One of the entries must be "restore one file from the backup and
open it". Do it today for the first time and note how long it took.

## Summary

* Describe, suspect, test, repair, verify, write down. Change one thing at a time, and halve the suspects.
* Look at CPU, clock, memory, paging and disk **together**. The busiest part is sometimes only the victim.
* Growing SMART error counts mean: save the data now.
* With malware: isolate, do not plug in the backup, use a clean device for passwords, reinstall and restore from a clean copy.
* A backup counts when it is complete, has several versions, is partly offline and has been restored once.
* You have reached the end of the track. From a single bit to a running, well-kept system, you now know what happens under your code.
