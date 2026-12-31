---
id: computer-network-electronics-glossary
title: Computer, Network and Electronics Glossary
category: glossary
tracks: [computer-fundamentals, networking, electronics]
languages: [text]
summary: Plain-language definitions of 100 words from three tracks - how a computer works, how networks carry data and how circuits behave - from access point to Zener diode.
---
# Computer, Network and Electronics Glossary

Short definitions of the words you meet when you look below your code: in the machine, on the wire and in the circuit.
Terms are in alphabetical order; a word in **bold** inside a definition has its own entry. The letters in brackets show the track:
C = Computer Fundamentals, N = Networking, E = Electronics.

## A

**Access point (AP)** (N) - A device that brings wireless devices into the **LAN**. The box at home is usually an access point, a
**switch** and a **router** in one case.

**ADC (analogue-to-digital converter)** (E) - Measures a **voltage** in steps. With 10 bits and 5 V there are 1024 steps of about
4.9 mV.

**Address** (C) - The number of a byte in memory. With n address bits there are 2^n addresses.

**Alternating current (AC)** (E) - Current that changes direction again and again. The mains in Bangladesh has 220 V at 50 Hz.
Compare **direct current**.

**ALU (arithmetic logic unit)** (C) - The part of the CPU that calculates and compares. It does not decide anything; the **control
unit** does the directing.

**ARP (Address Resolution Protocol)** (N) - Asks the local network by **broadcast** which **MAC address** belongs to an IPv4
address. IPv6 uses Neighbour Discovery instead.

## B

**Bandwidth** (N) - How many bits per second a link can carry. Compare **latency** and **throughput**.

**BIOS** (C) - The old kind of **firmware** of a PC. It reads the first sector of the disk. Compare **UEFI**.

**Boot loader** (C) - A small program that loads the **kernel** into RAM and hands over to it.

**Breadboard** (E) - A board with holes for trying out circuits without soldering. The five holes of a half row are connected.

**Broadcast** (N) - A message to everybody in the local network. The last address of an IPv4 **subnet** is its broadcast address.
IPv6 has none.

## C

**Cache** (C) - Small, fast memory with copies of recently used data. If the data is there it is a hit, otherwise a miss.

**Capacitance** (E) - How much charge a **capacitor** takes per volt. The unit is the farad (F); real parts have µF, nF or pF.

**Capacitor** (E) - A part that stores charge on two plates. Its **voltage** cannot jump, and for steady DC it is an open gap.

**CNAME** (N) - A **DNS** record that makes one name an alias of another.

**Context switch** (C) - Saving the **registers** of one **process** and loading those of another. It costs time in which no
program makes progress.

**Control unit** (C) - The part of the CPU that decodes an instruction and tells the other parts what to do.

**Current** (E) - How much charge passes a point per second. The unit is the ampere (A), the formula I = Q / t.

**Cutoff frequency** (E) - The border of a **filter**. For a resistor and a capacitor fc = 1 / (2 x pi x R x C), and there 70.7 %
of the input remains.

## D

**Deadlock** (C) - Several processes wait for each other in a circle, and none can go on.

**Default gateway** (N) - The **router** to which a computer sends everything that is not for its own **subnet**.

**DHCP** (N) - Gives a device its IP address, mask, gateway and DNS servers automatically, for a limited time called the
**lease**.

**Diode** (E) - A part that lets current through in one direction only. The printed ring marks the cathode.

**Direct current (DC)** (E) - Current that always flows in the same direction, as from a battery.

**DNS** (N) - The distributed directory that turns names such as `www.example.com` into IP addresses.

**DRAM** (C) - The kind of memory in RAM modules. Each bit is a charge that has to be refreshed all the time. Compare **SRAM**.

**Driver** (C) - Software that translates the general orders of the **kernel** into the language of one device.

## E

**Encapsulation** (N) - Each layer puts its own header in front of the data that it gets from the layer above.

**Encoding** (C) - The rule that says how characters become bytes, for example **UTF-8**.

## F

**File system** (C) - The order on a disk that turns blocks into named files, for example NTFS or ext4.

**Filter** (E) - A circuit that lets some frequencies through and weakens others. A low-pass lets the slow signals through, a
high-pass the fast ones.

**Firewall** (N) - Decides by rules which traffic may pass.

**Firmware** (C) - Software in a chip of the device. It runs first after switching on.

**Flip-flop** (E) - A circuit that stores one bit and takes over a new value only at the edge of the clock.

**Floating point** (C) - A format for numbers with a point: sign, exponent and fraction. Many decimal fractions, such as 0.1, are only
stored approximately.

**Flyback diode** (E) - A **diode** across a coil, motor or relay. It gives the current a harmless path when the **transistor**
switches off.

**Forward voltage** (E) - The **voltage** that remains across a conducting **diode**: about 0.7 V for silicon, about 2 V for a red
LED.

**Fragmentation** (C) - The blocks of a file are scattered over the disk. This slows a hard disk down and hardly matters for an SSD.

**Frame** (N) - The unit of data at layer 2, for example on Ethernet. In virtual memory (C), a frame is a piece of RAM that holds one
**page**.

## G

**GPIO** (E) - A general purpose pin of a **microcontroller** that the program uses as an input or an output.

**Ground** (E) - The reference point of a circuit, 0 V. In a battery circuit it is usually the minus pole.

## H

**Handshake** (N) - The start of a **TCP** connection: SYN, SYN-ACK, ACK.

**Hexadecimal** (C) - The number system with base 16 and the digits 0 to 9 and A to F. One digit stands for exactly four bits.

## I

**Inductor** (E) - A coil of wire that stores energy in a magnetic field. Its **current** cannot jump.

**Interrupt** (C) - A signal from the hardware that makes the CPU pause and run a short piece of code called a handler. Compare
**system call**.

**IP address** (N) - The address of a device for communication between networks: 32 bits in IPv4, 128 bits in IPv6.

## K

**Kernel** (C) - The core of the operating system. It manages memory, processes and devices and is allowed to do everything.

**Kirchhoff's laws** (E) - The currents into a node add up to zero, and so do the voltages around a closed loop.

## L

**LAN (local area network)** (N) - The network in a room, a building or a campus. The organisation owns the lines. Compare **WAN**.

**Latency** (N) - How long data needs to arrive, in milliseconds.

**Lease** (N) - The time for which **DHCP** lends an address. A client renews it after half of the time.

**Logic gate** (E) - A small circuit that calculates with high and low, for example AND, OR, NOT or NAND.

**Longest prefix match** (N) - The rule of **routers**: of all matching routes, the one with the longest prefix wins.

## M

**MAC address** (N) - The 48-bit address of a network interface. It is used only on the local link.

**Mask** (C) - A number that marks the bits you mean, for example `1 << 3` for bit 3. For networks see **subnet mask**.

**Microcontroller** (E) - Processor, memory and input/output pins on one chip. It controls one device.

**MOSFET** (E) - A **transistor** that is controlled by the **voltage** at its gate. For a small control voltage, RDS(on) must be
specified at exactly that voltage.

**MTU** (N) - The largest packet that a link carries in one piece, on Ethernet usually 1500 bytes.

## N

**NAT** (N) - Replaces private addresses and **ports** by a public address and port, so that many devices share one address. It is not a
**firewall**.

## O

**Ohm's law** (E) - V = I x R, always with the **voltage** across that one part.

**Op-amp (operational amplifier)** (E) - A chip that amplifies the difference between its two inputs enormously. Two resistors in the
feedback set the gain.

**Overflow** (C) - A result does not fit into the available bits. In a signed byte, 127 + 1 becomes -128.

## P

**Packet** (N) - The unit of data at layer 3. A **router** reads its IP header.

**Page** (C) - A piece of virtual memory, usually 4 KB. If it is not in RAM when it is needed, a page fault occurs and the kernel
loads it.

**Pipeline** (C) - The CPU works on several instructions at the same time, each at another stage.

**Port** (N) - A 16-bit number that leads to the right program on a computer, for example 443 for HTTPS. A port can also be a
socket on a device.

**Private address** (N) - An address from `10.0.0.0/8`, `172.16.0.0/12` or `192.168.0.0/16`. It is not forwarded on the internet.

**Process** (C) - A running program with its own memory, open files and a place in the code.

**Protocol** (N) - The rules that both sides of a communication follow.

**Pull-up resistor** (E) - Holds an open input at high, so that it does not pick up noise.

**PWM (pulse width modulation)** (E) - Switching quickly between on and off. The share of time that is on, the duty cycle, sets the average.

## R

**RAID** (C) - Joins several disks into one. Most levels survive a disk failure, RAID 0 does not. RAID is not a backup.

**Register** (C) - A very fast storage place inside the CPU. In electronics (E) it is a group of **flip-flops** with one clock.

**Resistance** (E) - How strongly a part holds the **current** back. The unit is the ohm (Ω).

**RMS (root mean square)** (E) - The DC voltage that would heat a resistor equally. For a sine wave it is the peak value divided by 1.414.

**Router** (N) - Connects different networks and forwards **packets** between them.

## S

**Scheduling** (C) - How the **kernel** decides which **process** gets the CPU next, for example round robin.

**Short circuit** (E) - A path with almost no **resistance**. The current becomes very large and heats wires and batteries.

**SRAM** (C) - Fast memory made of small transistor circuits, used for **cache**. It needs no refresh but a lot of chip area. Compare
**DRAM**.

**SSID** (N) - The name of a Wi-Fi network. Hiding it is not a protection.

**Subnet** (N) - A part of an address range. `/26` means that 26 bits name the network and 6 bits the devices.

**Subnet mask** (N) - The prefix length in another form: 1 for each network bit, 0 for each host bit. `/26` is `255.255.255.192`.

**Switch** (N) - Connects devices of one network and learns which **MAC address** is at which socket.

**System call** (C) - A program asks the **kernel** for a service, for example to read a file. Compare **interrupt**.

## T

**TCP** (N) - Delivers a complete stream of bytes in the right order and repeats what was lost. Compare **UDP**.

**Throughput** (N) - The amount of data per second that really arrives. It is always below the **bandwidth**.

**Time constant** (E) - R x C or L / R, written as τ. After one τ a capacitor has reached 63 %, after five over 99 %.

**TLS** (N) - Encrypts a connection and proves the name of the server. HTTPS is HTTP inside TLS.

**Transistor** (E) - A part with which a small signal controls a large current. It works as a switch or an amplifier.

**TTL (time to live)** (N) - In an IP **packet**, a number that every router lowers by one, so that nothing circles forever. In
**DNS**, the seconds for which an answer may be stored.

**Two's complement** (C) - The usual way to store negative whole numbers. The first bit has a negative place value, in a byte -128.

## U

**UDP** (N) - Sends single packets without a connection and without a guarantee. Small and quick, for example for DNS questions.

**UEFI** (C) - The **firmware** of today's PCs. It starts a **boot loader** file from the EFI system partition.

**UTF-8** (C) - The usual **encoding** for text. An ASCII character needs 1 byte, a Bangla letter 3.

## V

**Virtual memory** (C) - Every **process** has its own addresses, and the hardware translates them into places in RAM.

**VLAN** (N) - Several logical **switches** in one device. Devices in different VLANs need a **router** to reach each other.

**Voltage** (E) - The energy per charge between two points. The unit is the volt (V).

**Voltage divider** (E) - Two resistors in series that make a smaller voltage: Vout = Vin x R2 / (R1 + R2). Good for signals, not for
motors.

## W

**WAN (wide area network)** (N) - A network over districts or countries. The lines belong to operators.

## Z

**Zener diode** (E) - A **diode** that holds an almost fixed voltage in reverse. It always needs a series resistor.
