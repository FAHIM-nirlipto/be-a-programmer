---
id: net-ipv6
title: IPv6
module: net-ipv6
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [net-ipv4-subnetting]
objectives:
  - Shorten an IPv6 address by the rules and write it out in full again.
  - Read a prefix and divide a /48 into /64 subnets by hand.
  - Recognise global, unique local, link-local and multicast addresses by their beginning.
  - Explain how a device gets its address by itself (SLAAC) and what replaces ARP.
  - Describe how IPv4 and IPv6 run side by side and which mistakes happen then.
challenges: [net-ipv6-ch-shorten-address, net-ipv6-ch-predict-subnets]
quiz:
  - type: choice
    question: What is the correct short form of `2001:0db8:0000:0000:0000:0000:0001:0000`?
    options: ["2001:db8::1", "2001:db8:0:0::1:0", "2001:db8::1:0", "2001:db8::1::"]
    answer: 2
    explanation: Leading zeros are removed in every group, and the longest run of zero groups becomes `::`. The last group is a separate 0 and must stay, otherwise it would be another address.
  - type: output
    question: A provider gives you a /48, and every LAN gets a /64. What does this print?
    code: |
      print(2 ** (64 - 48))
    answer: "65536"
    explanation: 16 bits lie between /48 and /64. They number your subnets, so you can have 65,536 LANs.
  - type: choice
    question: Every IPv6 interface has an address that begins with `fe80`. What is it for?
    options:
      - "For talking to neighbours on the same link, and never beyond a router"
      - "For access to the internet"
      - "For sending to all devices in the world"
      - "It is a fault, because DHCP did not answer"
    answer: 0
    explanation: It is the link-local address. It is always there and is used for the neighbour search and for reaching the router, among other things. In IPv4, 169.254.x.x often does point to a DHCP fault, which causes the confusion.
  - type: choice
    question: Why may `::` appear only once in an address?
    options:
      - "Because it stands for the network part"
      - "Because the address would otherwise be too short"
      - "Because browsers cannot read it twice"
      - "Because nobody could tell how many zero groups each of the two stands for"
    answer: 3
    explanation: An address has eight groups. With one `::` you can calculate the missing number, with two you cannot.
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      print(ipaddress.ip_address("2001:0DB8::00FF"))
    answer: "2001:db8::ff"
    explanation: The module prints the recommended short form, with lowercase letters and without leading zeros.
  - type: choice
    question: A PC uses automatic configuration (SLAAC). From where does it get the front half of its address?
    options:
      - "From its MAC address"
      - "From a router advertisement in its LAN"
      - "From the DNS server"
      - "From the IPv4 address"
    answer: 1
    explanation: The router announces the /64 prefix of the LAN. The device adds the back half, the interface identifier, by itself.
  - type: choice
    question: A server gets an IPv6 address in addition to IPv4. The firewall has rules for IPv4 only. What is the danger?
    options:
      - "The server becomes slower"
      - "IPv4 stops working"
      - "Services that are blocked over IPv4 may be reachable over IPv6"
      - "None, because nobody can guess such a long address"
    answer: 2
    explanation: Both protocols work independently of each other, and many firewalls have separate rules. An address in DNS does not even have to be guessed. So every rule must exist for both.
exercise:
  prompt: >
    The program should write every group of an address with four digits. It adds the zeros on the wrong side, so `db8` becomes `db80`, which is a different number.
    Correct it.
  language: python
  starter: |
    address = "2001:db8:10:2:0:0:0:25"
    groups = [g.ljust(4, "0") for g in address.split(":")]
    print(":".join(groups))
  expectedOutput: "2001:0db8:0010:0002:0000:0000:0000:0025"
  hint: Leading zeros stand on the left. There is a string method for exactly this, or use the counterpart of ljust.
  solution: |
    address = "2001:db8:10:2:0:0:0:25"
    groups = [g.zfill(4) for g in address.split(":")]
    print(":".join(groups))
---

## Why it matters

IPv4 has about 4.3 billion addresses, fewer than there are people on earth, and most people have more than one device. For years the internet has lived with a trick: many devices share one public address. IPv6 removes the
cause. Many mobile networks and large websites already use it, and your phone may well have an IPv6 address at this moment without telling you. If you do not know IPv6, you overlook half of the network:
in logs, in firewall rules and in the question "why does it work from home but not from the office?"

## The simple explanation

An IPv6 address has **128 bits**, four times as many as IPv4. It is written in hexadecimal, as eight groups of 16 bits with colons between them. One hexadecimal digit is exactly 4 bits, so a group has
up to four digits:

```text
 2001:0db8:0010:0002:0000:0000:0000:0025
```

**Shortening** (recommended form, RFC 5952):

1. Remove leading zeros in every group: `0db8` becomes `db8`, `0000` becomes `0`.
2. Replace the **longest** run of at least two zero groups with `::`, only once per address. If two runs are equally long, take the first.
3. Write letters in lowercase.

The result is `2001:db8:10:2::25`.

**Prefixes** work as in IPv4, only the numbers are larger. The usual division:

| Part | Bits | Who decides |
|---|---|---|
| Global prefix, often a /48 or /56 | 48 (56) | the provider |
| Subnet number | 16 (8) | you |
| Interface identifier | 64 | the device itself |

A LAN is a **/64**. You do not calculate whether 50 or 500 hosts fit in: a /64 has 2^64 addresses. So the question is no longer "how large?" but only "which number does this LAN get?"

**Address types**, recognisable by the beginning:

| Type | Range | Task |
|---|---|---|
| Global unicast | `2000::/3` (begins with 2 or 3) | public, valid worldwide |
| Unique local (ULA) | `fc00::/7`, in practice `fd...` | internal, similar to private IPv4 addresses |
| Link-local | `fe80::/10` | only on this link, every interface has one |
| Multicast | `ff00::/8` | to a group, for example `ff02::1` = all devices on the link |
| Loopback | `::1` | this computer |
| Documentation | `2001:db8::/32` | for examples like the ones here |

There is **no broadcast**. Its tasks are done by multicast. It is normal for one interface to have several addresses at the same time.

**Automatic configuration (SLAAC, RFC 4862).** The router regularly sends *router advertisements*: "The prefix here is 2001:db8:10:2::/64, I am your gateway." The device adds 64 bits of its own and checks whether somebody already uses the
result. Phones and PCs normally choose random bits and change them from time to time (privacy addresses), so that nobody can follow them from network to network. DHCPv6 also exists, for networks that want to
assign addresses centrally.

**Neighbour Discovery** replaces ARP. The question "who has this address?" goes by ICMPv6 to a small multicast group and does not disturb everybody.

## Real-world analogy

IPv4 is like the old short telephone numbers: at some point they were all given out, and whole offices shared one line with a switchboard. IPv6 is the change to longer numbers, with so many that every desk
gets its own. The front part of the number is the area and the company, given by the operator. The middle part is the department, and you decide about that yourself. The last part is the
extension, and here every phone picks a free one by itself. During the change, both systems are in use, and most desks have two phones.

## Visual explanation

```text
 2001:0db8:0010 : 0002 : 0000:0000:0000:0025
 |------------|   |--|   |-----------------|
  48 bits         16      64 bits
  from provider   subnet  interface identifier
 |-------------------|
     /64 = this LAN

 one site  2001:db8:10::/48
   |-- 2001:db8:10:0::/64    routers and servers
   |-- 2001:db8:10:1::/64    office
   |-- 2001:db8:10:2::/64    lab
   ...
   '-- 2001:db8:10:ffff::/64    65,536 LANs in total
```

A device joins the network:

```text
  PC                                                   router
   | 1. gives itself fe80::...                            |
   | 2. "is there a router?"  to ff02::2 -------------->  |
   | 3. <-------- "prefix 2001:db8:10:2::/64, gateway me" |
   | 4. prefix + own 64 bits = 2001:db8:10:2:91c4:...     |
   | 5. "does anybody use this already?"  silence = ok    |
```

## Code example

**Write out in full, by hand.** How many groups does `::` stand for in `2001:db8:10:2::25`?

```text
 left of ::     2001 db8 10 2      = 4 groups
 right of ::    25                 = 1 group
 missing        8 - 4 - 1          = 3 groups of 0000
 result         2001:0db8:0010:0002:0000:0000:0000:0025
```

**Find a network when the cut is inside a group.** For `2001:db8:10:2b::9/60`:

```text
 60 bits = 3 full groups (48) + 12 bits of the 4th group
 4th group     002b = 0000 0000 0010 | 1011      12 bits | 4 bits
 last 4 to 0          0000 0000 0010 | 0000    = 0020
 network       2001:db8:10:20::/60
```

Every hexadecimal digit is 4 bits, so with prefixes that are multiples of 4 (/48, /52, /56, /60, /64) you only replace digits with zeros and never have to write bits.

The same in Python, first by our own steps, then with the module as a check:

```python
import ipaddress

def expand(text):
    if "::" in text:
        left, right = text.split("::")
        left = left.split(":") if left else []
        right = right.split(":") if right else []
        groups = left + ["0"] * (8 - len(left) - len(right)) + right
    else:
        groups = text.split(":")
    return ":".join(g.zfill(4) for g in groups)

TYPES = {"global": "2000::/3", "unique local": "fc00::/7", "link-local": "fe80::/10",
         "multicast": "ff00::/8", "loopback": "::1/128"}

def kind(text):
    address = ipaddress.ip_address(text)
    for name, network in TYPES.items():
        if address in ipaddress.ip_network(network):
            return name
    return "other"

for text in ["2001:db8:10:2::25", "fe80::1", "fd12:3456:789a::5", "ff02::1", "::1"]:
    full = expand(text)
    print(full, kind(text), full == ipaddress.ip_address(text).exploded)

print(ipaddress.ip_network("2001:db8:10:2b::9/60", strict=False))
```

Output:

```text
2001:0db8:0010:0002:0000:0000:0000:0025 global True
fe80:0000:0000:0000:0000:0000:0000:0001 link-local True
fd12:3456:789a:0000:0000:0000:0000:0005 unique local True
ff02:0000:0000:0000:0000:0000:0000:0001 multicast True
0000:0000:0000:0000:0000:0000:0000:0001 loopback True
2001:db8:10:20::/60
```

## Step-by-step walkthrough

1. `split("::")` separates the address at the gap. For `::1` the left part is empty, so we turn it into an empty list and not into `[""]`.
2. `8 - len(left) - len(right)` is the same subtraction as on paper.
3. `zfill(4)` adds zeros on the left until a group has four digits.
4. `kind` tests the address against the ranges of the table. `in` compares bits and not text.
5. The last column compares our result with `exploded`, the long form of the module. `True` five times: the hand method is right.
6. `strict=False` allows host bits in the text and sets them to zero. The result is the /60 that we calculated by hand.

On a real computer (the names and addresses are examples):

```bash norun
ip -6 addr show dev eth0              # Linux: all IPv6 addresses of the card
ping -6 2001:db8:10:2::1              # ping over IPv6
ping -6 fe80::1%eth0                  # link-local needs the interface after %
curl -g "http://[2001:db8:10:2::25]:8080/"   # in URLs the address stands in brackets
```

The brackets are necessary because a colon also separates the port. And `%eth0` is necessary because `fe80::1` can exist on every link of the computer.

## Another worked example

An office has `2001:db8:10::/48` and three VLANs. The administrator wants the VLAN number to be visible in the address. There are two ways, and only one is easy to read.

```python
import ipaddress

site = ipaddress.ip_network("2001:db8:10::/48")
base = int(site.network_address)

for name, vlan in [("office", 10), ("guests", 20), ("devices", 30)]:
    counted = ipaddress.ip_network((base + (vlan << 64), 64))
    readable = ipaddress.ip_network(f"2001:db8:10:{vlan}::/64")
    print(f"VLAN {vlan} {name:8} counted {counted}   readable {readable}   gateway {readable[1]}")

lan = ipaddress.ip_network("2001:db8:10:20::/64")
print("addresses in one LAN:", lan.num_addresses)
print("whole IPv4 internets in it:", lan.num_addresses // 2 ** 32)
```

What is new here:

* `vlan << 64` moves the subnet number in front of the 64 interface bits, exactly to its place in the drawing.
* The groups are **hexadecimal**. Subnet number 20 is written `14`, so the first way prints `2001:db8:10:14::/64` for VLAN 20.
* The second way simply writes the digits 20. The network is `2001:db8:10:20::/64`. As a number that is 32, but people recognise it at once. Many offices do it like this.
* `readable[1]` is the first address after the network, `2001:db8:10:20::1` for the guests. Such short addresses are popular for gateways.
* The last lines print `18446744073709551616` addresses, that is `4294967296` complete IPv4 internets in a single LAN.

**Side by side.** Nobody can switch the whole internet over in one night. The most common way is **dual stack**: every device has both an IPv4 and an IPv6 address. DNS gives both (record types `A` and `AAAA`), and modern
programs start the connection attempts shortly after one another and take the one that answers first ("Happy Eyeballs", RFC 8305). In networks with only IPv6, **NAT64** together with DNS64 translates for access to old IPv4 servers. **Tunnels** pack IPv6 packets into IPv4 when a section in between knows
only IPv4.

## Common mistakes

* **Removing zeros at the end of a group.** `2001:db8:1000::` is not `2001:db8:1::`. Only *leading* zeros disappear.
* **Using `::` for a single zero group or twice.** The first is not recommended, the second is invalid.
* **Making LANs smaller than /64 to "save".** SLAAC then stops working. There is enough space.
* **Thinking that without NAT everything is open.** NAT was never the protection, the firewall is. Block incoming connections for IPv6 too.
* **Blocking all of ICMPv6.** Then the neighbour search, the router advertisements and the messages about packet sizes fail. Some connections hang without a clear reason.
* **Saving addresses in a text field with 15 characters.** That was enough for IPv4. The full IPv6 text form needs 39 characters. Store addresses in a proper network type where possible, and always compare the normalised form.

## Try it yourself

1. Shorten `2001:0db8:0000:00a0:0000:0000:0000:0300`.
   *Expected:* `2001:db8:0:a0::300`.
2. How many groups does `::` stand for in `2001:db8::7:0:1`, and what does the full form look like?
   *Expected:* 3 groups, `2001:0db8:0000:0000:0000:0007:0000:0001`.
3. You get `2001:db8:77:ab00::/56`. How many /64 LANs is that, and what are the first and the last?
   *Expected:* 256 LANs, from `2001:db8:77:ab00::/64` to `2001:db8:77:abff::/64`.

Check your results with `ipaddress` after you have written them down.

## Mini assignment

Take the plan of the school from the last lesson and give every subnet an IPv6 network from `2001:db8:40::/48`. Write a table: name, VLAN, IPv4 subnet, IPv6 /64, gateway address. Below it, answer in full sentences: how do the pupil devices get their addresses, which
incoming connections does the firewall allow over IPv6, and how do you test that a website is reached over IPv6 and not only over IPv4? If your own connection has IPv6, look at the addresses of your device and
sort them by type. Do not publish your real addresses.

## Summary

* IPv6 has 128 bits, written as eight groups in hexadecimal. Remove leading zeros, `::` once for the longest run of zeros.
* The usual division is prefix from the provider, subnet number, and 64 bits for the device. A LAN is a /64.
* 2 or 3 at the beginning is global, `fd` internal, `fe80` only this link, `ff` multicast. There is no broadcast.
* With SLAAC the router announces the prefix, and the device forms its own address. Neighbour Discovery replaces ARP.
* Dual stack means two networks: DNS records, firewall rules and tests are needed for both.
* Next: how routers find the way between all these networks.
