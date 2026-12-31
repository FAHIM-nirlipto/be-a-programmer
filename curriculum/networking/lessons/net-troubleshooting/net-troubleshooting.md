---
id: net-troubleshooting
title: "Network Design and Troubleshooting"
module: net-troubleshooting
order: 1
difficulty: intermediate
minutes: 70
language: python
prerequisites: [net-app-protocols]
objectives:
  - Turn the needs of a small office into VLANs, subnets, gateways and DHCP ranges.
  - Find the layer of a fault with a fixed order of tests before changing any setting.
  - Interpret ping, traceroute, dig, curl and a short packet capture correctly.
  - Write a troubleshooting report with evidence, cause and prevention.
challenges: [net-troubleshooting-ch-check-the-plan, net-troubleshooting-ch-read-the-capture]
quiz:
  - type: choice
    question: "On a PC, `ping` to the address of a web server works, but opening the site by name fails with \"name not resolved\". Where do you look first?"
    options:
      - "At the network cable"
      - "At the default gateway"
      - "At DNS: which resolver does the PC use, and does it answer?"
      - "At the TLS certificate of the site"
    answer: 2
    explanation: "The way to the address works, so cable, address and gateway are fine. TLS would come only after the name has been resolved."
  - type: choice
    question: "`ping server` gets no answer. What does this prove?"
    options:
      - "Only that no reply came back; the server may be fine and simply not answer ping"
      - "That the server is switched off"
      - "That the cable is broken"
      - "That DNS is wrong"
    answer: 0
    explanation: "Many firewalls drop ICMP. Test the port that you really need, for example with curl or nc, before you call a server dead."
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      staff = ipaddress.ip_network("10.50.1.0/25")
      for text in ("10.50.1.126", "10.50.1.130"):
          print(text, ipaddress.ip_address(text) in staff)
    answer: |
      10.50.1.126 True
      10.50.1.130 False
    explanation: "A /25 has 128 addresses, here 10.50.1.0 to 10.50.1.127. A device with 10.50.1.130 is in another subnet and needs a router to reach the staff."
  - type: choice
    question: "In a capture on your laptop you see your SYN, and immediately afterwards an RST from the server. What is the most likely reason?"
    options:
      - "The packets are too large for the line"
      - "The DNS answer has expired"
      - "A firewall silently drops the packets"
      - "The server was reached, but no program listens on this port"
    answer: 3
    explanation: "An RST is an answer, so the way works in both directions. Silent dropping would show several SYNs and no answer at all."
  - type: choice
    question: "Ten minutes ago everything worked, now one department is offline. Which question brings you forward fastest?"
    options:
      - "Which cable category is installed in the building?"
      - "What was changed in the last ten minutes, and what do the affected devices have in common?"
      - "Should we buy a new router?"
      - "Which browser do they use?"
    answer: 1
    explanation: "Most faults follow a change, and the common point of the affected devices (switch, VLAN, subnet) limits the area where you must search."
  - type: output
    question: What does this print?
    code: |
      mtu = 1500
      ip_header = 20
      icmp_header = 8
      print(mtu - ip_header - icmp_header)
    answer: "1472"
    explanation: "This is the largest ping payload that fits into one Ethernet packet without fragmentation, and therefore the value for an MTU test."
  - type: choice
    question: "In an office, guests, staff PCs and servers share one subnet. What is the best reason to separate them into VLANs?"
    options:
      - "Traffic between the groups then passes a router or firewall, where rules can decide who may reach what"
      - "VLANs make the internet line faster"
      - "Each VLAN gets its own public address"
      - "Devices in a VLAN need no IP address"
    answer: 0
    explanation: "Inside one subnet, devices talk directly, and no rule stands between a guest's phone and the server. The separation creates the place for the rules."
exercise:
  prompt: >
    You test the path through a line with an MTU of 1492 bytes. The program should print the largest ping payload that passes without
    fragmentation. It forgets the ICMP header, so the test packets are too big. Repair it so that it prints `1464`.
  language: python
  starter: |
    mtu = 1492
    ip_header = 20
    icmp_header = 8
    payload = mtu - ip_header
    print(payload)
  expectedOutput: "1464"
  hint: The payload is what remains after both headers have been taken away.
  solution: |
    mtu = 1492
    ip_header = 20
    icmp_header = 8
    payload = mtu - ip_header - icmp_header
    print(payload)
---

## Why it matters

"The internet is broken." You will hear this sentence in every job, and it can mean thirty different things: a loose
plug, a full address pool, an expired certificate, a wrong DNS record. Two people react differently. One restarts the router,
changes the DNS server and reinstalls the browser, and in the end nobody knows what helped. The other runs five tests in a
fixed order and says after four minutes: "The gateway answers, names do not. It is the resolver."

This lesson makes you the second person. It also shows the other side: a network that was planned well has fewer faults, and
you find the remaining ones faster.

## The simple explanation

**Part 1: planning.** Ask about people and devices before you think of addresses. Our example is *Meghna Threads*, a fictional
fashion supplier with one floor in Gazipur:

| Group | Devices today | With 50% reserve | May reach |
|---|---|---|---|
| Guests (Wi-Fi) | 100 | 150 | only the internet |
| Staff | 50 | 75 | internet, servers, printers |
| Servers | 10 | 15 | updates on the internet |
| Printers, access points, cameras | 12 | 18 | nothing by themselves |

Each group gets a **VLAN** and a **subnet**. Take the smallest power of two that holds the devices plus the gateway, the network address and
the broadcast address. Sort by size, the largest first, so that no gaps appear:

```text
 guests   150 + 3 = 153  -> 256 addresses -> /24   10.50.0.0/24     10.50.0.0   - 10.50.0.255
 staff     75 + 3 =  78  -> 128 addresses -> /25   10.50.1.0/25     10.50.1.0   - 10.50.1.127
 devices   18 + 3 =  21  ->  32 addresses -> /27   10.50.1.128/27   10.50.1.128 - 10.50.1.159
 servers   15 + 3 =  18  ->  32 addresses -> /27   10.50.1.160/27   10.50.1.160 - 10.50.1.191
 everything together lies in 10.50.0.0/23
```

Write down for each subnet: VLAN number, gateway (for example always the first address), DHCP range, fixed addresses and the person responsible. The
router between the VLANs is the place for the rules "who may reach what".

**Part 2: finding faults.** The method has six steps:

1. **Describe** the problem exactly: who, what, since when, which message? "Slow" is not a description, "the login takes 20 seconds since 9:00" is.
2. **Limit** it: one device or all, one website or all, Wi-Fi or cable too? What was changed?
3. **Test the layers** in order. Each test either proves a part or shows the place.
4. **Form one assumption** and test it with **one** change. If it does not help, undo it.
5. **Check** with the person who reported it.
6. **Write down** cause and repair.

**Five tests** are enough for most cases:

| # | Question | Command (Linux / Windows) | If it fails |
|---|---|---|---|
| 1 | Do I have a link and a correct address? | `ip addr` / `ipconfig /all` | cable, Wi-Fi, DHCP |
| 2 | Does my gateway answer? | `ping 10.50.1.1` | VLAN, mask, switch, router |
| 3 | Do I reach an address outside? | `ping` or `traceroute` / `tracert` | routing, NAT, provider |
| 4 | Is the name resolved? | `dig` / `nslookup` | DNS |
| 5 | Does the service answer on its port? | `curl -v`, `nc -vz host 443` | firewall, service, TLS |

You can go from the bottom up, or start in the middle with test 3 and save half of the steps. If test 3 works, then 1 and 2 are
fine as well.

## Real-world analogy

A good doctor does not give five medicines at once. She asks, measures the temperature, listens to the lungs, and orders one precise test. If the patient gets
better, she knows why.

Looking for a fault in a network is also like a power cut in a house. Is only the lamp dark? Then it is the bulb. The whole room? The fuse. The whole street? The
supplier. You do not open the lamp if the street is dark. "Who else is affected?" is the cheapest test of all.

## Visual explanation

```text
                              internet
                                 |
                           [ router / firewall ]     rules between the VLANs
                                 | one cable, all VLANs (trunk)
                             [ switch ]
             +--------------+----+-----------+----------------+
          VLAN 10        VLAN 20          VLAN 30          VLAN 40
          guests         staff            devices          servers
        10.50.0.0/24   10.50.1.0/25    10.50.1.128/27    10.50.1.160/27
        gw .0.1        gw .1.1         gw .1.129         gw .1.161

 search from a staff PC:
 (1) own address  ->  (2) gateway  ->  (3) address outside  ->  (4) name  ->  (5) port
      ok                ok                ok                   FAILS   = look at DNS, not at cables
```

## Code example

The program calculates the plan from the numbers of devices, the same way as above.

```python
import ipaddress

groups = [("staff", 75), ("guests", 150), ("servers", 15), ("devices", 18)]
block = ipaddress.ip_network("10.50.0.0/23")

def prefix_for(devices):
    size = 4
    while size < devices + 3:          # gateway, network address, broadcast address
        size *= 2
    return 32 - (size.bit_length() - 1)

start = int(block.network_address)
for name, devices in sorted(groups, key=lambda group: -group[1]):
    prefix = prefix_for(devices)
    network = ipaddress.ip_network((start, prefix))
    gateway = network.network_address + 1
    free = network.num_addresses - 3 - devices
    print(f"{name:<8} {str(network):<16} gateway {str(gateway):<12} free {free}")
    start += network.num_addresses

print("fits into the block:", start <= int(block.broadcast_address) + 1)
```

Output:

```text
guests   10.50.0.0/24     gateway 10.50.0.1    free 103
staff    10.50.1.0/25     gateway 10.50.1.1    free 50
devices  10.50.1.128/27   gateway 10.50.1.129  free 11
servers  10.50.1.160/27   gateway 10.50.1.161  free 14
fits into the block: True
```

## Step-by-step walkthrough

1. `prefix_for` doubles the size until everything fits. For 75 devices: 4, 8, 16, 32, 64, 128, because 64 is smaller than 78.
2. `bit_length() - 1` turns the size into the number of host bits. 128 is `10000000`, 8 digits, so 7 host bits and a /25.
3. The groups are sorted from large to small. So each subnet automatically begins at a permitted border. With the order small to large, a /24
   could start at 10.50.1.160, and this is not a valid network. `ip_network` would report an error.
4. `free` shows the reserve that is left on top of the 50%. If it is close to 0, take the next larger subnet now. A later change is expensive.
5. The last line checks that the plan does not run out of its block.

In a real office, many people simply use a /24 per VLAN, because it is easy to read, and private addresses are plentiful. Then the
calculation shows you that it is enough. Tight planning is important in the cloud, in large companies and with public addresses.

## Another worked example

Now a fault. Three staff members report problems, and you have run the five tests on each PC. The program looks for the **first** failed test, because the
later ones fail only as a consequence.

```python
TESTS = ["address", "gateway", "outside", "name", "port"]
PLACE = {
    "address": "link or DHCP",
    "gateway": "VLAN, subnet mask or switch port",
    "outside": "routing, NAT or provider",
    "name": "DNS resolver",
    "port": "firewall or the service itself",
}
reports = {
    "PC-21": [True, True, True, False, False],
    "PC-34": [True, False, False, False, False],
    "PC-40": [True, True, True, True, False],
}

for pc, results in reports.items():
    first_failed = next((test for test, ok in zip(TESTS, results) if not ok), None)
    if first_failed is None:
        print(pc, "network is fine, ask again what exactly fails")
    else:
        print(f"{pc}: {first_failed} fails -> {PLACE[first_failed]}")
```

What is new here:

* `next(..., None)` returns the first failed test, or `None` if all are fine.
* The result is `PC-21: name fails -> DNS resolver`, `PC-34: gateway fails -> VLAN, subnet mask or switch port` and
  `PC-40: port fails -> firewall or the service itself`. Three times "no internet", three different causes.
* PC-34 failed four tests, but it has only **one** problem. If you started with DNS there, you would lose an hour.
* If the tests do not decide it, look at the packets. In Wireshark, filters such as `dns`, `tcp.port == 443` and `ip.addr == 10.50.1.34` show
  only the relevant ones.

Three patterns that you should recognise in a capture:

```text
 SYN, SYN, SYN, no answer          packets are dropped: firewall, wrong route, or host off
 SYN, RST                          the host is reached, but nobody listens on the port
 SYN, SYN-ACK, ACK, then nothing   the network works, the program is stuck or waits for something
```

## Common mistakes

* **Changing several things at once.** If it works afterwards, you do not know why. If it does not, you have a second problem.
* **"Ping does not work, so the server is down."** ICMP is often blocked. Test the real port.
* **Reading traceroute too strictly.** A slow or silent router in the middle often just answers probes with low priority. It only matters if
  the delay stays high at *all* later hops.
* **Forgetting the size of packets.** Small requests work, large transfers hang, often with a VPN. Test the MTU:
  `ping -M do -s 1472 host` (Linux) or `ping -f -l 1472 host` (Windows). 1472 + 8 + 20 = 1500 bytes.
* **Testing only from your own desk.** You sit in another VLAN than the user. Run the tests on the affected device.
* **Capturing other people's traffic.** A capture can contain passwords and private messages. Record only on networks for which you have permission,
  use a narrow filter, and delete the file afterwards.
* **Leaving no notes.** The same fault comes back in six months, and somebody starts from zero.

## Try it yourself

1. **Plan on paper.** A coaching centre needs 60 devices for students, 14 for staff and 5 for servers, reserve included. Use 10.60.0.0/24, sorted by size.
   Which subnets do you get? *Expected:* `10.60.0.0/26` (60 + 3 = 63 addresses, so it only just fits), `10.60.0.64/27` and `10.60.0.96/29`.
2. **Check with the program.** Enter these three groups and the block in the first program. *Expected:* free addresses `1`, `15` and `0`.
3. **Read the evidence.** On a PC, tests 1 to 4 work. `nc -vz shop.example.com 443` reports "Connection refused" at once. Where do you look?
   *Expected:* at the server: `no program is listening on port 443`.

The plan from the first drill fits, but would you build it like this? The free addresses give the answer.

## Mini assignment

This is a piece for your portfolio. Choose an organisation that you know: a school, a clinic, a small factory.

1. Write a table of the groups with numbers of devices and the reserve. Say where each number comes from.
2. Draw the network with router, switches, access points, VLANs and subnets.
3. Write five rules "who may reach what", with a reason for each.
4. Invent one fault, for example a wrong VLAN on a switch port. Write a report on one page: description, five tests with their results, cause, repair, and how
   to prevent it. Somebody who was not there must be able to follow it.

## Summary

* Plan from groups and devices to VLANs and subnets, with a reserve, the largest group first.
* Separation into VLANs creates the place where rules between groups can work.
* Describe, limit, test the layers, change one thing, check, write down.
* The first failed test shows the place. Everything after it is only a consequence.
* A refused connection, silence and a stuck program look different in a capture and have different causes.
* You have now followed a packet through all layers. The Cyber Security track continues with attacks and defence.
