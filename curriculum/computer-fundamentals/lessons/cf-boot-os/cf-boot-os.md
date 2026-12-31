---
id: cf-boot-os
title: From Power Button to Desktop
module: cf-boot-os
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [cf-storage-filesystems]
objectives:
  - Put the steps from the power button to the login screen in order and say what each one hands over.
  - Compare BIOS with MBR and UEFI with GPT.
  - Explain what a kernel, a driver, user mode and kernel mode are.
  - Explain interrupts and system calls and calculate why polling and tiny writes waste time.
  - Use the last message on the screen to tell in which step a computer got stuck.
challenges: [cf-boot-os-ch-mini-kernel, cf-boot-os-ch-nested-interrupts, cf-boot-os-ch-order-the-boot]
quiz:
  - type: choice
    question: Which order is correct for a modern PC?
    options:
      - "Boot loader, firmware, kernel, login screen, drivers"
      - "Firmware, kernel, boot loader, first process, login screen"
      - "Firmware, boot loader, kernel, first process, login screen"
      - "Kernel, firmware, boot loader, first process, login screen"
    answer: 2
    explanation: The firmware is in a chip on the board and can run at once. It finds the boot loader on a disk, the loader brings the kernel into RAM, and the kernel starts the first process.
  - type: choice
    question: Where does UEFI firmware look for the boot loader?
    options:
      - "In the first 512-byte sector of the disk, in front of the partitions"
      - "In a file on the EFI system partition"
      - "In the master file table of the Windows partition"
      - "In the RAM, where the last session left it"
    answer: 1
    explanation: UEFI can read a simple FAT file system and starts an .efi file from the EFI system partition. The first sector is the way of the old BIOS. RAM is empty after switching on.
  - type: output
    question: Each write call costs a trip into the kernel. How many trips does this program count?
    code: |
      size = 10000
      buffer = 4096
      calls = 0
      while size > 0:
          size -= buffer
          calls += 1
      print(calls)
    answer: "3"
    explanation: 10000 -> 5904 -> 1808 -> below zero. Two full buffers and one partly filled one need three calls, instead of 10000 calls with one byte each.
  - type: choice
    question: A program divides a list, sorts it and then saves the result to a file. Which part needs a system call?
    options: ["Sorting the list", "Calling its own function", "Dividing two numbers", "Saving the file"]
    answer: 3
    explanation: Calculating with its own memory needs no help from the kernel. The disk belongs to the kernel, so opening and writing a file are system calls.
  - type: choice
    question: You press a key while the CPU is running a video program. What happens first?
    options:
      - "An interrupt pauses the running program and the kernel runs a short handler"
      - "The video program notices the key, as it asks for keys in a loop"
      - "The key waits until the video program ends"
      - "The CPU restarts the instruction from the beginning"
    answer: 0
    explanation: The CPU finishes the current instruction, saves where it was, runs the handler and continues. The video program does not notice anything.
  - type: output
    question: A device is asked 1000 times per second, 2 microseconds each time. What does this print?
    code: |
      busy_us = 1000 * 2
      print(f"{100 * busy_us / 1_000_000:.1f}%")
    answer: "0.2%"
    explanation: 2000 of 1,000,000 microseconds are spent asking. That sounds little, but it is spent for each device, also when nobody touches the keyboard.
  - type: choice
    question: The screen says "No bootable device". The fans run and the firmware menu opens normally. What do you check first?
    options:
      - "The graphics driver of the operating system"
      - "Whether too many programs start at login"
      - "The keyboard layout"
      - "The boot order, a forgotten USB stick and whether the firmware sees the disk"
    answer: 3
    explanation: The firmware works, but it found no boot loader. Drivers and start programs come much later in the chain, so they cannot be the cause.
exercise:
  prompt: >
    Writing 1,000,000 bytes with a 4096-byte buffer needs one system call for each full buffer and one more for the rest.
    The program should print the number of calls, `245`. It forgets the rest. Fix it so that it is also right when nothing
    is left over.
  language: python
  starter: |
    size = 1_000_000
    buffer = 4096
    calls = size // buffer
    print(calls)
  expectedOutput: "245"
  hint: Check the remainder, size % buffer. If it is not zero, one more call is needed.
  solution: |
    size = 1_000_000
    buffer = 4096
    calls = size // buffer
    if size % buffer != 0:
        calls += 1
    print(calls)
---

## Why it matters

Between the power button and the desktop lie a few seconds and a chain of small programs, each of which knows only
enough to start the next. When a computer "does not start", the chain has broken somewhere, and whoever knows the links
finds the place in minutes. The same knowledge explains your programs: why saving one byte at a time is slow, why an app
cannot read another app's memory, and why a faulty driver can stop the whole machine while a faulty app cannot.

The lesson on operating systems told you *what* an OS does. Here we look at *how* it gets in charge and how it stays there.

## The simple explanation

**A chain of helpers.** RAM is empty after switching on, and the CPU cannot read files by itself. So it begins with code
that needs no power to survive:

1. **Firmware.** A program in a flash chip on the motherboard. It tests and prepares the most important hardware (**POST**,
   power-on self-test), then looks for something to start.
2. **Boot loader.** A small program on the disk, for example GRUB or the Windows Boot Manager. It loads the kernel into RAM
   and hands over.
3. **Kernel.** The core of the operating system. It sets up memory management, starts its drivers and mounts the main file
   system.
4. **First process.** On most Linux systems that is **systemd** with process ID 1. It starts services: network, sound, login.
5. **Login screen and desktop.** Ordinary programs, started by the ones before.

**Old and new firmware:**

| | BIOS (old) | UEFI (today) |
|---|---|---|
| Finds the loader in | the first 512-byte sector of the disk | a file on the **EFI system partition** (FAT) |
| Usual partition table | MBR | GPT |
| Protection | none | **Secure Boot** checks the signature of the loader |

Many people still say "BIOS" for both, also when they mean the UEFI setup menu.

**Drivers.** The kernel does not know every printer in the world. A **driver** translates general orders ("write this
block") into the language of one device. Many drivers run with the full rights of the kernel, which is why a bad one can
crash the whole system.

**Two modes.** The CPU itself separates the levels. In **kernel mode** every instruction is allowed. In **user mode**, where
your programs run, touching the disk or another program's memory is forbidden, and the hardware enforces it.

**System calls: the program asks.** If a program wants a file, it puts a number and the arguments into registers and runs a
special instruction. The CPU switches to kernel mode, the kernel checks the rights, does the work and returns the result.

**Interrupts: the hardware reports.** A key press, a finished disk read or a timer sends a signal. The CPU finishes its
current instruction, saves its place, runs a short **handler** in the kernel and continues where it was. The opposite would
be **polling**: asking again and again "is there anything?".

The timer interrupt is the most important of all. It returns control to the kernel many times per second, even when a
program is caught in an endless loop.

## Real-world analogy

Early morning at a shopping centre. The **guard** (firmware) has a key and a short list. He checks light and water, then
wakes the **caretaker** (boot loader), whose only job is to fetch the **manager** (kernel). The manager opens the
office, calls the technicians who know the lifts and the air conditioning (drivers) and lets the shops open (processes).

During the day no shopkeeper touches the main fuse. He fills in a form at the office window, and the office decides: that
is a **system call**. And the manager does not walk from door to door asking "is there a fire?". There is an alarm bell:
an **interrupt**. After the bell he goes back to the page he was reading.

## Visual explanation

```text
 power on
    |
    v
 [firmware]     in a chip         POST, finds a disk        stuck here: beeps, no logo
    |
    v
 [boot loader]  on the disk       loads the kernel          stuck here: "No bootable device"
    |
    v
 [kernel]       now in RAM        memory, drivers, disk     stuck here: kernel panic, blue screen
    |
    v
 [first process]  PID 1           starts services           stuck here: waits for a service
    |
    v
 [login, desktop]                 your programs             stuck here: black screen after login


 user mode      program ----------------+             +-------> program goes on
                                        | system call | result
 ---------------------------------------v-------------+----------------------------
 kernel mode                 check rights -> driver -> device
                                                         |
                                        interrupt: "ready" when the data is there
```

How much does polling cost? A keyboard is asked 1000 times per second, 2 µs each time. You type 10 keys per second, and
handling an interrupt takes 5 µs. (Model figures, chosen for easy calculation.)

```text
polling:     1000 x 2 us = 2000 us per second = 0.2 %     also when nobody types
interrupts:    10 x 5 us =   50 us per second = 0.005 %   40 times less, and nothing when idle
```

## Code example

A model of the chain. Each stage either hands over or reports where it stopped.

```python
def boot(name, order, disks, drivers):
    print(f"--- {name}")
    print("firmware: POST ok")
    disk = None
    for device in order:                       # try the devices one after the other
        content = disks.get(device)
        if content is None:
            print(f"firmware: {device} not connected")
        elif "loader" not in content:
            print(f"firmware: {device} has no boot loader")
        else:
            disk = device
            break
    if disk is None:
        return "No bootable device"
    print(f"boot loader: started from {disk}")
    if "kernel" not in disks[disk]:
        return "kernel file not found"
    print("kernel: in RAM, starting drivers")
    if disks[disk]["needs"] not in drivers:
        return f"kernel panic: no driver for {disks[disk]['needs']}"
    print("kernel: root file system mounted")
    print("first process: PID 1 starts the services")
    return "login screen"

ssd = {"loader": "grub", "kernel": "vmlinuz", "needs": "nvme"}
photos = {}                                    # a USB stick with pictures only

print("=>", boot("office PC", ["usb", "ssd"], {"usb": photos, "ssd": ssd}, ["nvme", "usb"]))
print("=>", boot("wrong order", ["usb"], {"usb": photos, "ssd": ssd}, ["nvme", "usb"]))
print("=>", boot("old kernel", ["ssd"], {"ssd": ssd}, ["usb"]))
```

## Step-by-step walkthrough

1. `order` is the **boot order** of the firmware menu. The firmware takes the first device with a boot loader, not the
   first device that exists.
2. The office PC finds the USB stick with photos, sees no loader on it and goes on to the SSD:
   `firmware: usb has no boot loader`, then `boot loader: started from ssd`. The result is `=> login screen`. A real PC may
   stop at such a stick with an error message; that is why "remove all USB sticks" is good first advice.
3. In "wrong order" the SSD is healthy but not in the list, so the result is `=> No bootable device`. The data is safe. The
   mistake is a setting.
4. The "old kernel" is in RAM but cannot read the disk it came from: `=> kernel panic: no driver for nvme`. Linux avoids this
   with an **initramfs**, a small temporary file system with the needed drivers, which the boot loader loads together with
   the kernel.
5. The function returns at the first problem. A real start behaves the same way: the **last** message tells you which link
   worked, and the next one is the suspect.

## Another worked example

A system call is far more expensive than a normal function call. Programs therefore collect data in a **buffer** and ask
the kernel rarely. The class below counts the calls instead of really writing.

```python
class Kernel:
    def __init__(self):
        self.calls = 0

    def write(self, data):              # stands for the real system call
        self.calls += 1

class BufferedWriter:
    def __init__(self, kernel, size):
        self.kernel, self.size, self.buffer = kernel, size, b""

    def write(self, data):
        self.buffer += data
        while len(self.buffer) >= self.size:
            self.kernel.write(self.buffer[:self.size])
            self.buffer = self.buffer[self.size:]

    def flush(self):
        if self.buffer:
            self.kernel.write(self.buffer)
            self.buffer = b""

CALL_US = 0.5                           # model: one system call costs 0.5 microseconds
for size in (1, 100, 4096):
    kernel = Kernel()
    out = BufferedWriter(kernel, size)
    for _ in range(2000):               # 2000 log lines of 50 bytes = 100,000 bytes
        out.write(b"x" * 50)
    out.flush()
    print(f"buffer {size:4}: {kernel.calls:6} calls, {kernel.calls * CALL_US:8.1f} us")
```

What is new here:

* The program writes the same 100,000 bytes three times. Only the number of trips into the kernel changes: 100,000 calls
  with a buffer of 1, then 1000, then 25.
* By hand: 100,000 / 4096 = 24.4, so 24 full buffers and one rest: 25 calls, 12.5 µs instead of 50,000 µs.
* `flush` sends the rest. Without it, the last 1696 bytes would never reach the kernel. That is why a crashed program can
  lose the last lines of its log, and why Python's `with open(...)` closes and flushes files for you.
* Python's `open` and `print` already use buffers. You get this gain for free, as long as you do not flush after every line.

## Common mistakes

* **Mixing up firmware and operating system.** The firmware menu opens even without any disk. If it works, look further
  down the chain.
* **Changing several firmware settings at once.** Change one, note the old value, test.
* **Reinstalling as the first step.** "No bootable device" is often a forgotten USB stick, a changed boot order or a loose
  cable. A reinstallation deletes data and cures none of these.
* **Switching off during a firmware update.** The chip then contains half a program, and the board may not start again. Use a
  charged battery or a UPS, which matters where the power fails often.
* **Calling every kernel entry an interrupt.** A system call comes from the program, on purpose. An interrupt comes from
  the hardware, at any time.
* **Drivers from "free driver" websites.** Take them from the system's own update or the manufacturer. They run with the
  highest rights.

## Try it yourself

1. **Read the message.** A Linux PC shows the GRUB menu, and after choosing an entry it reports
   `kernel panic - not syncing: VFS: Unable to mount root fs`. Which stages worked, and which one is the suspect?
   *Expected:* Firmware and boot loader worked and the kernel is running. It cannot read the root file system: a missing
   driver, a wrong disk name or a damaged file system.
2. **Compare the cost.** A network card receives 200,000 packets per second. Each interrupt costs 5 µs. What share of a second
   is that? *Expected:* 1,000,000 µs = 100% of one core. This is why fast network cards report many packets with one
   interrupt.
3. **Find the best buffer.** Add the sizes 1000 and 65536 to the tuple in the second program.
   *Expected:* 100 calls and 2 calls. Above some size the gain becomes tiny, since hardly any calls are left to save.

When you get stuck, ask one question: is it the program that wants something, or the hardware that reports something?

## Mini assignment

Restart your computer and write a log of what you see, with times: logo, spinning circle, login screen, usable desktop. Match
every point with a stage from the diagram. Then open the list of start programs (Windows: Task Manager, *Startup apps*; Linux
with systemd: `systemd-analyze blame`) and name the three slowest or least useful entries. Do not switch anything off
that you cannot explain. Finish with a table "symptom, stage, first check" with five rows that you could give to a colleague
without technical knowledge.

## Summary

* Firmware → boot loader → kernel → first process → desktop. Each stage starts the next.
* BIOS reads the first sector of the disk; UEFI starts a file from the EFI system partition and can check signatures.
* Programs run in user mode. Only the kernel and its drivers may touch the hardware.
* System calls come from programs, interrupts from hardware. Both lead into the kernel.
* Fewer, larger system calls are faster than many tiny ones: that is the job of a buffer.
* The last message shows the last stage that worked. Next: what the kernel does with many **processes** at once.
