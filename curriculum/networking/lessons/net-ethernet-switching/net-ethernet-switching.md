---
id: net-ethernet-switching
title: Ethernet, Switches and VLANs
module: net-ethernet-switching
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [net-models]
objectives:
  - Read the fields of an Ethernet frame and the parts of a MAC address.
  - Predict for each frame whether a switch learns, forwards, floods or drops.
  - Explain how ARP finds the MAC address that belongs to an IP address.
  - Say why a loop of cables stops a network and what the Spanning Tree Protocol does about it.
  - Divide one switch into VLANs and connect switches with a trunk.
challenges: [net-ethernet-switching-ch-learning-switch, net-ethernet-switching-ch-vlan-flood]
projects: [net-packet-simulator]
quiz:
  - type: choice
    question: A switch receives a frame. Which address does it use to learn?
    options:
      - "The destination MAC address"
      - "The source IP address"
      - "The source MAC address"
      - "The destination IP address"
    answer: 2
    explanation: The source address proves that this device is reachable through the port where the frame came in. The destination is only used to look up the way out.
  - type: choice
    question: The destination MAC address is not in the table. What does the switch do?
    options:
      - "It sends the frame out of every port of the VLAN except the one it came from"
      - "It drops the frame"
      - "It sends an error to the sender"
      - "It asks the router"
    answer: 0
    explanation: This is flooding. The right device receives the frame, the others ignore it. As soon as the device answers, the switch knows its port.
  - type: output
    question: What does this print?
    code: |
      table = {}
      for port, src in [(1, "A"), (2, "B"), (3, "A")]:
          table[src] = port
      print(table)
    answer: "{'A': 3, 'B': 2}"
    explanation: A was seen on port 1 first and later on port 3. The newest sighting wins, so a laptop that moves to another socket is found again after its first frame.
  - type: choice
    question: Your PC 192.168.1.10/24 wants to reach 198.51.100.80 on the internet. For which address does it send an ARP request?
    options:
      - "For 198.51.100.80"
      - "For its own address"
      - "For the DNS server of the website"
      - "For the IP address of its default gateway"
    answer: 3
    explanation: ARP works only inside the local network. The frame has to go to the router first, so the PC needs the router's MAC address.
  - type: output
    question: A VLAN tag has 12 bits for the VLAN number, and the values 0 and 4095 are reserved. What does this print?
    code: |
      print(2 ** 12 - 2)
    answer: "4094"
    explanation: 12 bits give 4096 values. Without the two reserved ones, 1 to 4094 can be used.
  - type: choice
    question: Somebody plugs both ends of one cable into the same simple switch, which has no loop protection. What happens at the next broadcast?
    options:
      - "The switch drops it because it sees its own frame"
      - "The broadcast circles and multiplies until the network is unusable"
      - "Nothing, the TTL ends the loop after 64 rounds"
      - "The connection becomes twice as fast"
    answer: 1
    explanation: An Ethernet frame has no TTL. Every round floods the broadcast again, which is a broadcast storm. Managed switches prevent it with the Spanning Tree Protocol.
  - type: choice
    question: Two PCs on the same switch are in VLAN 10 and VLAN 20. How can they exchange data?
    options:
      - "Directly, because they share the switch"
      - "Only if they have the same MAC address"
      - "Through a router or a layer 3 switch that is connected to both VLANs"
      - "Never"
    answer: 2
    explanation: Two VLANs behave like two separate switches. As between any two networks, a router has to pass the packets on, and there you can also set rules.
exercise:
  prompt: >
    The program should print the ports to which a switch floods a frame that came in on port 2. It forgets the most
    important rule and sends the frame back to where it came from. Correct it.
  language: python
  starter: |
    ports = [1, 2, 3, 4]
    came_in = 2
    out = [p for p in ports]
    print("flood to", out)
  expectedOutput: "flood to [1, 3, 4]"
  hint: Add a condition to the list comprehension.
  solution: |
    ports = [1, 2, 3, 4]
    came_in = 2
    out = [p for p in ports if p != came_in]
    print("flood to", out)
---

## Why it matters

Nearly every wired network uses Ethernet and switches, and Wi-Fi leads into them after a few metres. Many strange faults
live here: a network that dies when someone "tidies up" the cables, a printer that disappears after a move, a guest who can see
the accounts department's PCs. You cannot find these faults if a switch is only a box with blinking lights to you. The good
news: a switch follows three simple rules, and you will write them in twenty lines of Python.

## The simple explanation

**The MAC address.** Every network interface has an address of 48 bits, written as six pairs of hexadecimal digits, for
example `02:1a:2b:00:00:07`. The first half usually identifies the manufacturer, the second half the card. (Addresses that start with `02` are
assigned locally and not by a manufacturer, which makes them good for examples.) The MAC address is meant for
the local link only. `ff:ff:ff:ff:ff:ff` is the **broadcast** address: everybody in the local network reads it.

**The frame.** Ethernet sends data in frames:

| Field | Bytes | Meaning |
|---|---|---|
| Destination MAC | 6 | who should read it (first, so that switches can decide quickly) |
| Source MAC | 6 | who sent it |
| Type | 2 | what is inside: `0800` IPv4, `0806` ARP, `86DD` IPv6 |
| Data | 46-1500 | usually an IP packet, filled up if it is too short |
| FCS | 4 | checksum, a damaged frame is thrown away |

**The switch** has a table: MAC address -> port. For each frame it does this:

1. **Learn:** write the *source* address and the port into the table.
2. **Look up** the *destination* address.
   * Found on another port: **forward** to this port only.
   * Found on the same port: **drop**, the receiver has it already.
   * Not found, or broadcast: **flood** to all ports except the one it came from.

Entries that are not used are deleted after a while, on many devices after 300 seconds.

**ARP** (Address Resolution Protocol) connects IP and MAC. Your PC knows the IP address of its neighbour but needs a MAC address for the
frame. So it asks everybody: "Who has 192.168.1.20?" The owner answers with its MAC address, and the PC keeps the answer in its
**ARP cache** for a short time. If the target is in another network, the PC asks for the MAC address of its **default gateway**, the
router.

**VLANs** (virtual LANs) divide one switch into several logical ones. A port that belongs to one VLAN is an **access port**, for PCs and
printers. A port that carries several VLANs, for example between two switches, is a **trunk**. On a trunk, each frame gets a
4-byte tag with the VLAN number (standard IEEE 802.1Q), so that the other side knows where it belongs.

## Real-world analogy

A new receptionist starts in an office building with numbered doors. A letter for Ms Akter arrives. The receptionist does not know her door, so
he carries copies to all doors. He also notes who *hands in* letters and from which door: "Mr Barua, door 3." After a day he
knows almost everyone and goes straight to the right door. If somebody moves, their next letter corrects the list. That is a learning switch.
VLANs are two companies in the same building with one reception: the receptionist never carries a letter of one company
to the doors of the other, not even when he has to ask everyone.

## Visual explanation

Four PCs, an empty table. A sends to B, then B answers:

```text
            [ switch ]                 table after the frame     what the switch did
            1  2  3  4
            |  |  |  |
            A  B  C  D

 1. A -> B  in 1, out 2 3 4            A:1                       learned A, B unknown: flood
 2. B -> A  in 2, out 1                A:1  B:2                  learned B, A known: forward
 3. A -> B  in 1, out 2                A:1  B:2                  both known: forward
```

Two switches with two VLANs and one trunk:

```text
   VLAN 10 office      VLAN 20 guests
   [PC1] [PC2]         [Laptop1]
     |     |              |
   +-1-----2--------------3---+   trunk, frames tagged 10 or 20   +--------------------+
   |        switch SW1      8 |===================================| 8   switch SW2     |
   +--------------------------+                                   +-1-----------2------+
                                                                    |           |
                                                                  [PC3]     [Laptop2]
                                                                  VLAN 10   VLAN 20

 A broadcast of PC1 reaches PC2 and PC3. Laptop1 and Laptop2 never see it.
```

## Code example

The three rules as a program:

```python
BROADCAST = "ff:ff"

class Switch:
    def __init__(self, ports):
        self.ports = ports
        self.table = {}

    def receive(self, port, src, dst):
        self.table[src] = port                       # rule 1: learn
        out = self.table.get(dst)                    # rule 2: look up
        if dst != BROADCAST and out == port:
            return "drop, same port"
        if dst != BROADCAST and out is not None:
            return f"forward to {out}"
        others = [p for p in self.ports if p != port]
        return f"flood to {others}"                  # rule 3: flood

sw = Switch([1, 2, 3, 4])
frames = [
    (1, "aa:01", "aa:02"),
    (2, "aa:02", "aa:01"),
    (1, "aa:01", "aa:02"),
    (3, "aa:03", BROADCAST),
    (4, "aa:01", "aa:03"),
    (2, "aa:02", "aa:01"),
]
for port, src, dst in frames:
    print(f"in {port}: {src} -> {dst}  {sw.receive(port, src, dst)}")
print(sw.table)
```

Output (the MAC addresses are shortened to two pairs):

```text
in 1: aa:01 -> aa:02  flood to [2, 3, 4]
in 2: aa:02 -> aa:01  forward to 1
in 1: aa:01 -> aa:02  forward to 2
in 3: aa:03 -> ff:ff  flood to [1, 2, 4]
in 4: aa:01 -> aa:03  forward to 3
in 2: aa:02 -> aa:01  forward to 4
{'aa:01': 4, 'aa:02': 2, 'aa:03': 3}
```

## Step-by-step walkthrough

1. `self.table[src] = port` always comes first. Even a frame that is dropped later has taught the switch something.
2. In the first frame `aa:02` is unknown, so the frame is flooded. PC 3 and PC 4 see the address, notice that it is not theirs and ignore it.
3. The answer in the second frame teaches the switch where `aa:02` is. From then on, PC 3 and PC 4 are left in peace.
4. The broadcast is flooded every time. It is an address that no device has as its own, so it never gets into the table as a source.
5. In the fifth frame `aa:01` appears on port 4: the laptop was moved. The assignment overwrites the old entry.
6. The last frame therefore goes to port 4 and not to port 1. If the laptop had stayed silent after the move, the switch would have sent to the
   old port until the entry expired. That is the reason why some devices announce themselves after a move.

**Why a loop is so dangerous.** Two switches are joined by two cables without any protection. A broadcast goes over cable 1, is flooded back over cable 2, and so
on. An Ethernet frame has no TTL, so nobody ends the circle. By hand, for the smallest frame at 1 Gbit/s:

```text
 64 bytes frame + 8 bytes preamble + 12 bytes gap   = 84 bytes = 672 bits
 1,000,000,000 bit/s / 672 bit                      = about 1,488,095 frames per second
```

One forgotten frame can fill the line, and every PC has to read every broadcast. The **Spanning Tree Protocol** (STP) prevents this:
the switches talk to each other, find the loop and block one port. If the active cable fails, the blocked port is opened. So
two cables between switches are good, as long as STP is on.

## Another worked example

Before a frame can be built, the PC needs a MAC address. This program makes the decision of a PC: local or gateway, cache or question.

```python
import ipaddress

LAN = ipaddress.ip_network("192.168.1.0/24")
GATEWAY = "192.168.1.1"
owners = {"192.168.1.1": "aa:fe", "192.168.1.20": "aa:20"}   # devices that are switched on

cache = {}

def mac_for(target):
    next_hop = target if ipaddress.ip_address(target) in LAN else GATEWAY
    if next_hop in cache:
        return f"cache: {next_hop} is {cache[next_hop]}"
    if next_hop not in owners:
        return f"broadcast 'who has {next_hop}?', no answer"
    cache[next_hop] = owners[next_hop]
    return f"broadcast 'who has {next_hop}?', answer {cache[next_hop]}"

for target in ["192.168.1.20", "192.168.1.20", "198.51.100.80", "203.0.113.10", "192.168.1.77"]:
    print(f"{target:14} {mac_for(target)}")
```

What is new here:

* The PC first asks "is the target in my network?". Only then does it know *whose* MAC address it needs.
* The first line prints `192.168.1.20   broadcast 'who has 192.168.1.20?', answer aa:20`, the second one
  `192.168.1.20   cache: 192.168.1.20 is aa:20`. The question is asked once.
* The two internet addresses lead to the same next hop. `198.51.100.80` asks for `192.168.1.1`, and `203.0.113.10` finds this answer
  in the cache already: `203.0.113.10   cache: 192.168.1.1 is aa:fe`.
* The last line ends with `no answer`: the device is off or does not exist. A real PC then reports "Destination host unreachable".

On a real computer you see the cache with `ip neigh` (Linux) or `arp -a` (Windows).

## Common mistakes

* **Mixing up learning and looking up.** Learn from the source, look up the destination. This is the most frequent exam mistake in this topic.
* **Believing a switch keeps traffic secret.** It floods unknown addresses and every broadcast. Privacy comes from encryption, separation from VLANs.
* **Sending ARP to the internet.** ARP never crosses a router. Outside, the last router does the same job for its own network.
* **Setting different VLANs on the two ends of a trunk.** If VLAN 20 is not allowed on one side, exactly the guests have no network and all the others
  are fine.
* **Thinking that a VLAN is a subnet.** The VLAN separates at layer 2, the subnet is the address range at layer 3. In practice you give each VLAN its own subnet, but you
  have to configure both.
* **Closing a loop with an unmanaged switch under a desk.** Before you plug in a loose cable end, look where the other end is.

## Try it yourself

1. A switch with an empty table and ports 1 to 4 receives, in this order: C (port 3) to A, A (port 1) to C, B (port 2) to A. Write down the action
   for each. *Expected:* flood to 1, 2, 4; forward to 3; forward to 1.
2. Add the frame `(3, "aa:02", "aa:03")` to the end of the list in the first program. *Expected:*
   `in 3: aa:02 -> aa:03  drop, same port`.
3. A switch has 24 ports: 1-10 are VLAN 10, 11-20 are VLAN 20, 21-24 are VLAN 30. A PC on port 5 sends a broadcast. How many ports send it out?
   *Expected:* 9.

If one of your answers differs, draw the table after every single frame.

## Mini assignment

A small clinic has one switch with 16 ports and wants to separate three groups: 6 office PCs, 4 cameras and 3 access ports for visitors. A second switch with 8 ports is planned in the
next building. Make a table with port number, device, mode (access or trunk) and VLAN for both switches, and leave at least one port free. Then answer: which
two groups may talk to each other, which device must pass the packets on, and what would go wrong if somebody added a
second cable between the switches while STP was off?

## Summary

* A MAC address has 48 bits and is valid on the local link. `ff:ff:ff:ff:ff:ff` reaches everyone in the VLAN.
* A switch learns from the source address and decides by the destination address: forward, flood or drop.
* ARP asks by broadcast for the MAC address behind an IP address. For foreign networks the question is about the gateway.
* Ethernet frames have no TTL. A loop leads to a broadcast storm, and STP blocks one port to prevent it.
* VLANs make several logical switches out of one. Access ports carry one VLAN, trunks carry many with an 802.1Q tag.
* Between VLANs you need a router or a layer 3 switch.
* Next the cable disappears: how the same LAN works by radio.
