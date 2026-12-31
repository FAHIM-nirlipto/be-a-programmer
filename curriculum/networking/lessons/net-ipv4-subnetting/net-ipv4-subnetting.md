---
id: net-ipv4-subnetting
title: IPv4 Addresses and Subnetting
module: net-ipv4-subnetting
order: 1
difficulty: intermediate
minutes: 60
language: python
prerequisites: [net-wireless]
objectives:
  - Convert an IPv4 address and a prefix length into bits and back.
  - Find network address, broadcast address and host range by hand, bit by bit.
  - Use the block size as a shortcut and check the result with Python's ipaddress module.
  - Decide whether two hosts can talk directly or need a router.
  - Divide an address block for groups of different sizes (VLSM) without waste or overlap.
challenges: [net-ipv4-subnetting-ch-subnet-by-hand, net-ipv4-subnetting-ch-vlsm-plan]
projects: [net-office-design]
quiz:
  - type: choice
    question: A host has the address 192.168.10.77/26. What is its network address?
    options: ["192.168.10.0", "192.168.10.64", "192.168.10.76", "192.168.10.127"]
    answer: 1
    explanation: A /26 has blocks of 64 addresses, starting at 0, 64, 128 and 192. 77 lies in the block from 64 to 127, whose first address is the network.
  - type: output
    question: What does this print?
    code: |
      print(77 & 192, 77 | 63)
    answer: "64 127"
    explanation: 77 is 01001101. AND with 11000000 keeps the first two bits (64), and OR with 00111111 sets all host bits to 1 (127). These are the last numbers of the network and the broadcast address.
  - type: choice
    question: Which of these addresses is private?
    options: ["172.32.0.5", "192.169.1.1", "11.0.0.1", "172.20.5.9"]
    answer: 3
    explanation: The private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16 to 172.31) and 192.168.0.0/16. Only 172.20.5.9 lies inside one of them.
  - type: choice
    question: What is the mask of a /20 network?
    options: ["255.255.240.0", "255.255.20.0", "255.255.255.240", "255.255.15.0"]
    answer: 0
    explanation: 20 bits are two full octets and four more bits. 11110000 is 128 + 64 + 32 + 16 = 240 in the third octet.
  - type: output
    question: What does this print?
    code: |
      prefix = 27
      print(2 ** (32 - prefix) - 2)
    answer: "30"
    explanation: 5 host bits give 32 addresses. The network and the broadcast address cannot be given to hosts.
  - type: choice
    question: A room needs addresses for 30 PCs and for the router interface. What is the smallest suitable subnet?
    options: ["/28", "/27", "/26", "/25"]
    answer: 2
    explanation: That is 31 addresses for hosts, and a /27 has only 30. The router interface is easily forgotten. A /26 has 62.
  - type: choice
    question: PC A is 192.168.1.120/25 and PC B is 192.168.1.130/25, both on the same switch. Can they talk directly?
    options:
      - "Yes, because the first three numbers are the same"
      - "Yes, because they are on the same switch"
      - "No, because both addresses are private"
      - "No, A is in 192.168.1.0/25 and B in 192.168.1.128/25, so a router is needed"
    answer: 3
    explanation: A /25 has blocks of 128. 120 is in the first block, 130 in the second. Each PC therefore sends to its gateway, although the cable leads to the same switch.
exercise:
  prompt: >
    For the last octet of 10.0.0.150/27, the program should print network and broadcast. The network is correct, but the broadcast is taken from the next
    block. Correct it.
  language: python
  starter: |
    octet = 150
    block = 2 ** (32 - 27)
    network = octet // block * block
    broadcast = network + block
    print(network, broadcast)
  expectedOutput: "128 159"
  hint: The block has 32 addresses and the network address is the first of them. Which number does the last one have?
  solution: |
    octet = 150
    block = 2 ** (32 - 27)
    network = octet // block * block
    broadcast = network + block - 1
    print(network, broadcast)
---

## Why it matters

Two PCs are connected to the same switch and cannot reach each other. A new branch gets addresses that already exist elsewhere. A cloud firewall rule is one number too
wide. Behind all three is the same skill: seeing where a network begins and where it ends. *Networking for Security* in the Cyber Security track shows how to read
a range with Python. Here you learn to **calculate** it, with paper and pencil, because in an exam, in an interview and in a server room without internet, you have nothing else. Python comes
afterwards and checks your result.

## The simple explanation

An IPv4 address is a number with **32 bits**. To make it readable, it is written as four groups of 8 bits (**octets**), each as a decimal number from 0 to 255. The eight places of an
octet have these values:

```text
 128   64   32   16    8    4    2    1
   0    1    0    0    1    1    0    1     = 64 + 8 + 4 + 1 = 77
```

The address has two parts. The front bits name the **network**, the rest names the **host** in it. The **prefix length** after the slash says how many bits belong to the network. `/26` means: 26 network bits
and 32 - 26 = 6 host bits. The **subnet mask** says the same in another way: 1 for every network bit, 0 for every host bit.

| Prefix | Mask, last octet in bits | Mask | Addresses | For hosts |
|---|---|---|---|---|
| /24 | 00000000 | 255.255.255.0 | 256 | 254 |
| /25 | 10000000 | 255.255.255.128 | 128 | 126 |
| /26 | 11000000 | 255.255.255.192 | 64 | 62 |
| /27 | 11100000 | 255.255.255.224 | 32 | 30 |
| /28 | 11110000 | 255.255.255.240 | 16 | 14 |
| /29 | 11111000 | 255.255.255.248 | 8 | 6 |
| /30 | 11111100 | 255.255.255.252 | 4 | 2 |

Two addresses of every subnet have a special job: the first one (all host bits 0) is the **network address**, the last one (all host bits 1) is the **broadcast address**. That is
why 2 is subtracted. Exceptions: a /31 may be used for a link between two routers, with both addresses as hosts (RFC 3021), and a /32 means a single address.

**Private addresses** (RFC 1918) may be used by everyone inside their own network: `10.0.0.0/8`, `172.16.0.0/12` (172.16 to 172.31) and `192.168.0.0/16`. They are not forwarded on
the internet. The notation with a free prefix length is called **CIDR**. Older books speak of classes A, B and C with fixed sizes. That system is history, and a `10.x.x.x` network can be a /24 today.

**VLSM** (variable length subnet masks) means that the parts of one block may have different sizes: a large one for the lab, a tiny one for a router link.

## Real-world analogy

A block of addresses is a long piece of cloth, and subnetting is cutting it. You may only cut in half, and each half again in half: 256, 128, 64, 32. Whoever needs 50 gets the piece of 64,
because 32 is too small and there is no piece of 50. A sensible tailor cuts the largest pieces first. If he starts with small ones, he has a lot of cloth left in the end, but no
piece that is large enough. And from every piece, however small, the first and the last centimetre are lost for the hem: network and broadcast.

## Visual explanation

`192.168.10.77/26`, bit by bit. The line `|` stands between bit 26 and bit 27:

```text
              192      .   168     .    10     .  77
 address   11000000 . 10101000 . 00001010 . 01|001101
 mask      11111111 . 11111111 . 11111111 . 11|000000     /26 = 255.255.255.192
 -------------------------------------------------------  AND: 1 only if both are 1
 network   11000000 . 10101000 . 00001010 . 01|000000     192.168.10.64
 broadcast 11000000 . 10101000 . 00001010 . 01|111111     192.168.10.127
                                            network|host
```

And where this block lies in the whole /24:

```text
 0            64           128          192          255
 |-----/26-----|-----/26-----|-----/26-----|-----/26-----|
               ^ .77 is here
               64 = network, 65 ... 126 = hosts, 127 = broadcast
```

## Code example

**The hand method** for `192.168.10.77/26`:

```text
 1. host bits           32 - 26 = 6
 2. block size          2^6 = 64
 3. octet of the cut    26 is between 24 and 32, so it is the 4th octet
 4. that octet          77 = 01001101
 5. host bits to 0      01000000 = 64        -> network    192.168.10.64
 6. host bits to 1      01111111 = 127       -> broadcast  192.168.10.127
 7. host range          network + 1 to broadcast - 1:  192.168.10.65 - 192.168.10.126
 8. number of hosts     64 - 2 = 62
```

**The shortcut** without bits: the blocks begin at multiples of the block size, 0, 64, 128, 192. Which is the largest that is not above 77? It is 64. The next block begins at 128, so this one
ends at 127.

Now the program does exactly these steps with bit operators, without any library:

```python
def to_int(text):
    number = 0
    for octet in text.split("."):
        number = number * 256 + int(octet)
    return number

def to_text(number):
    return ".".join(str(number >> shift & 255) for shift in (24, 16, 8, 0))

def subnet(address, prefix):
    host_bits = 32 - prefix
    mask = (2 ** 32 - 1) >> host_bits << host_bits
    network = to_int(address) & mask
    broadcast = network + 2 ** host_bits - 1
    return mask, network, broadcast

mask, network, broadcast = subnet("192.168.10.77", 26)
print(f"address   {to_int('192.168.10.77'):032b}")
print(f"mask      {mask:032b}  {to_text(mask)}")
print(f"network   {network:032b}  {to_text(network)}")
print(f"broadcast {broadcast:032b}  {to_text(broadcast)}")
print("hosts    ", to_text(network + 1), "-", to_text(broadcast - 1))
```

Output:

```text
address   11000000101010000000101001001101
mask      11111111111111111111111111000000  255.255.255.192
network   11000000101010000000101001000000  192.168.10.64
broadcast 11000000101010000000101001111111  192.168.10.127
hosts     192.168.10.65 - 192.168.10.126
```

Only now, as a check, the module that you would use in real programs:

```python
import ipaddress

interface = ipaddress.ip_interface("192.168.10.77/26")
net = interface.network
print(net, net.netmask, net.broadcast_address, net.num_addresses - 2)
print(ipaddress.ip_address("192.168.10.130") in net)
```

It prints `192.168.10.64/26 255.255.255.192 192.168.10.127 62` and then `False`, because 130 belongs to the next block, 128 to 191.

## Step-by-step walkthrough

1. `to_int` reads the address like a number in base 256: multiply what you have by 256 and add the next octet. The result is one number of 32 bits.
2. `(2 ** 32 - 1)` is 32 ones. Shifting right by 6 and left by 6 replaces the last 6 with zeros. That is the mask.
3. `&` is the AND of the drawing. It keeps the network bits and sets the host bits to 0.
4. The broadcast is the network plus the block size minus 1. In bits: all host bits are 1.
5. `to_text` cuts the 32 bits back into four octets. `>> shift` moves the wanted octet to the end, `& 255` keeps only it.
6. `:032b` prints a number with 32 binary digits, including leading zeros.
7. `ip_interface` accepts an address **with** host bits. `ip_network("192.168.10.77/26")` would raise a `ValueError`, because 77 is not the beginning of a block.

**When the cut is in the third octet.** For `172.16.45.200/20`, 4 bits of the third octet belong to the network. The block size in this octet is 256 - 240 = 16. 45 lies between 32 and 47. So
the network is `172.16.32.0`, and the broadcast is `172.16.47.255`: the third octet is the end of its block, and the fourth is all ones. There are 2^12 - 2 = 4094 host addresses.

**Can two hosts talk directly?** Each host calculates the network for itself and for the target, *with its own mask*. If the results are equal, it asks by ARP for the target, otherwise it sends to the gateway.

## Another worked example

A training centre has `192.168.10.0/24` and needs four subnets: lab 100 hosts, office 50, servers 12, router link 2. By hand, the largest first:

```text
 need        + 2    next power of 2   prefix   begins at   ends at
 lab   100   102    128 = 2^7         /25      .0          .127
 office 50    52     64 = 2^6         /26      .128        .191
 server 12    14     16 = 2^4         /28      .192        .207
 link    2     4      4 = 2^2         /30      .208        .211
 free                                          .212        .255
```

We let `ipaddress` check the finished plan. A plan is good if every subnet lies in the block, has enough hosts and overlaps with no other:

```python
import ipaddress
from itertools import combinations

block = ipaddress.ip_network("192.168.10.0/24")
plan = {
    "lab": ("192.168.10.0/25", 100),
    "office": ("192.168.10.128/26", 50),
    "servers": ("192.168.10.192/28", 12),
    "link": ("192.168.10.208/30", 2),
}

nets = {name: ipaddress.ip_network(text) for name, (text, _) in plan.items()}
for name, (_, need) in plan.items():
    net = nets[name]
    room = net.num_addresses - 2
    ok = net.subnet_of(block) and room >= need
    print(f"{name:8} {str(net):19} need {need:3} room {room:3} {'ok' if ok else 'PROBLEM'}")

clashes = [(a, b) for a, b in combinations(nets, 2) if nets[a].overlaps(nets[b])]
used = sum(net.num_addresses for net in nets.values())
print("overlaps:", clashes, " used:", used, "of", block.num_addresses)
```

What is new here:

* `combinations(nets, 2)` gives every pair once, and `overlaps` compares the two.
* The four lines end with `ok`, with room for `126`, `62`, `14` and `2` hosts. The last line is `overlaps: []  used: 212 of 256`.
* The server subnet has room for 14 and 12 are needed. Two in reserve is little. In a real plan, ask how much each group will grow **before** you cut.
* With four equal /26 subnets, the lab would not have fitted: 62 is less than 100. That is the advantage of VLSM.

## Common mistakes

* **Forgetting + 2 or the router.** 30 PCs need 30 + 1 router + network + broadcast = 33 addresses, so a /26.
* **Letting a block begin anywhere.** A /26 can begin at 0, 64, 128 or 192, never at 100. The beginning is always a multiple of the size.
* **Comparing only the first three numbers.** That is right for a /24 and wrong for all others.
* **Different masks in one network.** If PC A has /24 and PC B has /25, A may think B is a neighbour while B sends its answers to the gateway. Such faults look mysterious.
* **Treating .0 and .255 as always forbidden.** In a /23 such as `10.0.0.0/23`, the address `10.0.0.255` is an ordinary host address.
* **Using `192.168.1.0/24` everywhere.** When two offices are connected later, or an employee joins by VPN from home, the same addresses exist twice.
* **Taking public addresses for an internal network** because they are "free". They belong to somebody, and you will not be able to reach that somebody.

## Try it yourself

On paper, bit by bit. Only then use the program.

1. `10.20.30.150/27`: network, broadcast and number of hosts?
   *Expected:* `10.20.30.128`, `10.20.30.159`, 30.
2. `172.16.45.200/22`: network and broadcast?
   *Expected:* `172.16.44.0` and `172.16.47.255` (block size 4 in the third octet).
3. Divide `192.168.50.0/24` for 60, 25 and 10 hosts, the largest first.
   *Expected:* `192.168.50.0/26`, `192.168.50.64/27`, `192.168.50.96/28`.

Do ten of these with addresses of your own. After that, the block sizes 128, 64, 32, 16, 8 and 4 come by themselves.

## Mini assignment

A school gets `10.40.0.0/22`. It has 210 pupil devices, 90 lab PCs, 45 staff devices, 20 cameras, 10 servers and two links between routers. Plan
the subnets by hand: write the needed size, the prefix, the network, the broadcast, the first and the last host for each. Reserve one address for the gateway in every subnet that has users. Say how much space is left and where it lies.
At the end, put your plan into the checking program of the second example. If it reports a problem, correct the plan on paper and not only in the code.

## Summary

* An IPv4 address has 32 bits. The prefix length says how many of them name the network.
* Network: host bits 0. Broadcast: host bits 1. Hosts: everything in between, 2^(host bits) - 2.
* The shortcut is the block size: 256 minus the mask octet. Blocks begin at its multiples.
* Private ranges: 10/8, 172.16/12, 192.168/16.
* Two hosts talk directly only if both calculate the same network. Otherwise they need a router.
* VLSM: sort by size, cut the largest first, always to the next power of two, and leave room to grow.
* `ipaddress` checks your work. The next lesson transfers all this to 128 bits: IPv6.
