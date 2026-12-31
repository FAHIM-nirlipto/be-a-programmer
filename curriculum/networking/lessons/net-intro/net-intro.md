---
id: net-intro
title: What Is a Computer Network?
module: net-intro
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: []
objectives:
  - Tell LAN, MAN and WAN apart by size, owner and technology.
  - Compare star, ring, bus and mesh topologies by cost and by what breaks.
  - Say what a switch, a router, an access point and a modem or ONU each do.
  - Choose between copper, fibre and wireless for a given distance and speed.
  - Calculate how long a transfer takes from its size, the bandwidth and the distance.
challenges: [net-intro-ch-transfer-time, net-intro-ch-slow-branch-office]
quiz:
  - type: choice
    question: Your internet plan is "100 Mbit/s". What is the highest download speed, in megabytes per second, that you can expect?
    options: ["100 MB/s", "800 MB/s", "12.5 MB/s", "1 MB/s"]
    answer: 2
    explanation: Line speed is counted in bits and files in bytes. One byte is 8 bits, so 100 / 8 = 12.5 MB/s. Headers make the real number a little lower.
  - type: output
    question: A full mesh connects every device directly to every other device. What does this print for 6 devices?
    code: |
      n = 6
      print(n * (n - 1) // 2)
    answer: "15"
    explanation: Each of the 6 devices has 5 partners, which makes 30, but every cable was counted from both ends, so there are 15 cables.
  - type: choice
    question: In a star network with one switch, the cable of one PC is cut. What happens?
    options:
      - "Only that PC loses the network"
      - "The whole network stops"
      - "The two PCs next to it lose the network too"
      - "Nothing, the other cables take over"
    answer: 0
    explanation: Each PC has its own cable to the switch. The weak point of a star is the switch in the middle, not a single cable.
  - type: choice
    question: Which device passes packets between your home network and your provider's network?
    options: ["The switch", "The network card", "The access point", "The router"]
    answer: 3
    explanation: A router connects different networks. A switch and an access point connect devices inside one network. Home boxes often contain all three in one case.
  - type: output
    question: Signals travel about 200,000 km per second in fibre. What does this print for a 4,000 km cable?
    code: |
      km = 4000
      one_way_ms = km / 200_000 * 1000
      print(f"{one_way_ms:.0f} ms one way, {2 * one_way_ms:.0f} ms round trip")
    answer: "20 ms one way, 40 ms round trip"
    explanation: 4000 / 200000 is 0.02 s, which is 20 ms. The answer has to travel back, so the round trip takes at least 40 ms on any plan.
  - type: choice
    question: A video call has clear pictures, but people keep talking over each other because every answer comes late. What is the most likely problem?
    options:
      - "The bandwidth is too low"
      - "The latency is too high"
      - "The hard disk is full"
      - "The network is a LAN"
    answer: 1
    explanation: Clear pictures show that enough data arrives per second. The late answers are delay, which is latency.
  - type: choice
    question: A bank connects its 40 branches in different districts over lines rented from an operator. What is this network called?
    options: ["LAN", "PAN", "WAN", "Bus"]
    answer: 2
    explanation: It covers a large area and uses lines that belong to someone else, the two typical signs of a WAN. Inside each branch there is a LAN.
exercise:
  prompt: >
    A 150 MB file is downloaded over a 30 Mbit/s line. The program divides megabytes by megabits and promises 5 seconds.
    Correct the calculation so that it prints the real time.
  language: python
  starter: |
    size_mb = 150        # megabytes
    speed_mbit = 30      # megabits per second
    seconds = size_mb / speed_mbit
    print(f"{seconds:.1f} seconds")
  expectedOutput: "40.0 seconds"
  hint: Both numbers must use the same unit. How many megabits are in one megabyte?
  solution: |
    size_mb = 150        # megabytes
    speed_mbit = 30      # megabits per second
    seconds = size_mb * 8 / speed_mbit
    print(f"{seconds:.1f} seconds")
---

## Why it matters

"The network is slow" is one of the most common complaints in any office, and one of the least useful. Slow because the
line is thin, because the server is far away, or because one switch in the corridor is dying? Each of these has a different
fix, and buying a faster internet plan repairs only the first one. This lesson gives you the words and the small
calculations that turn a complaint into a question you can answer. You met IP addresses, DNS and ports in *Basic
Networking*. Now we go underneath them: the devices, the cables and the physics.

## The simple explanation

A **computer network** is a group of devices that are connected so that they can exchange data. Three things are always
there: **devices** (also called nodes or hosts), **links** between them (cable, fibre or radio), and **protocols**, the
rules both sides follow. If one of the three is missing, there is no communication.

**Networks by size**

| Name | Covers | Example | Who owns the lines |
|---|---|---|---|
| PAN (personal area) | a few metres | phone and earbuds | you |
| LAN (local area) | a room, a building, a campus | school lab, home Wi-Fi | the organisation itself |
| MAN (metropolitan area) | a city | city offices joined by a fibre ring | usually an operator |
| WAN (wide area) | districts, countries | bank branches, the internet | operators, rented by you |

Size is only the visible difference. The important one is ownership: in a LAN you can change every cable yourself, in a
WAN you have a contract and a phone number.

**Devices**

* A **network card** (NIC) is the plug of a computer into the network, for cable or for Wi-Fi.
* A **switch** connects devices of one network by cable and sends data only to the port that needs it.
* An **access point** (AP) does the same job by radio: it brings wireless devices into the LAN.
* A **router** connects different networks, for example your LAN and your provider's network.
* A **modem** or **ONU** translates between your equipment and the provider's line. An ONU does it for fibre.
* A **firewall** decides which traffic may pass.

The small box at home is usually a router, a switch, an access point and a firewall in one case.

**Links**

| Link | Typical reach of one run | Good for | Watch out for |
|---|---|---|---|
| Twisted pair, Cat 5e | 100 m at 1 Gbit/s | desks, cameras, access points | electrical noise, lightning between buildings |
| Twisted pair, Cat 6A | 100 m at 10 Gbit/s | servers, new buildings | thicker and stiffer cable |
| Multimode fibre | some hundred metres | between floors and nearby buildings | needs matching optics |
| Single-mode fibre | many kilometres | between buildings, cities, countries | never look into a fibre end |
| Wi-Fi | one or a few rooms | phones, laptops | shared by everyone, walls |

**Two different kinds of "fast"**

* **Bandwidth** is how many bits per second a link can carry. It is measured in Mbit/s or Gbit/s.
* **Latency** is how long one bit needs to arrive. It is measured in milliseconds (ms).
* **Throughput** is what you really get. It is always below the bandwidth, because of headers, sharing and lost packets.

Note the units. Line speed is given in **bits** (small b), file size in **bytes** (capital B), and 1 byte = 8 bits.

## Real-world analogy

Think of a highway between two cities. Bandwidth is the number of lanes: more lanes, more trucks per hour. Latency is the
length of the road: with ten lanes, the first truck still needs the same five hours. If you move a whole warehouse, you want
lanes. If you send one letter and wait for the reply, extra lanes do not help at all and only a shorter road does. A LAN
is the private road inside a factory, repaired by the factory. A WAN is the public highway: you pay a toll, and when it is
blocked, you call somebody.

## Visual explanation

The shape of the connections is called the **topology**.

```text
 STAR                 RING                 BUS (historic)          FULL MESH

  A     B            A ----- B            A    B    C    D          A ----- B
   \   /             |       |            |    |    |    |          | \   / |
   [SW]              |       |          ==+====+====+====+==        |   X   |
   /   \             |       |              one shared cable        | /   \ |
  C     D            D ----- C                                      D ----- C

 4 links             4 links              1 cable                  6 links
 switch fails:       one link fails:      cable fails:             one link fails:
 all are cut off     the other way        the whole network        two other ways
                     round still works    stops                    remain
```

A real office is an **extended star** (also called a tree): one switch per floor, all joined to a central switch, with the
router at the top.

```text
        internet
           |
         [ONU]
           |
        [router]
           |
     [central switch]
      /     |      \
 [SW 1F] [SW 2F] [SW 3F]        <- one switch per floor
  | | |   | | |   | | (AP)
  PCs     PCs     PCs  phones
```

## Code example

First by hand. A report of 5 MB goes from Dhaka to a branch over a 20 Mbit/s line. The fibre route is 300 km long, and light in
fibre covers about 200,000 km per second.

```text
 1. size in bits        5 MB x 8              = 40 Mbit
 2. transmission time   40 Mbit / 20 Mbit/s   = 2 s         (putting all bits on the line)
 3. propagation time    300 km / 200,000 km/s = 0.0015 s    (one bit travelling to the other end)
 4. total               2 s + 0.0015 s        = 2.0015 s
```

Now Python does the same for three very different jobs:

```python
KM_PER_SECOND = 200_000   # light in glass fibre, rounded

def transfer_ms(size_mb, mbit_per_s, km):
    transmission = size_mb * 8 / mbit_per_s * 1000
    propagation = km / KM_PER_SECOND * 1000
    return transmission, propagation

jobs = [
    ("report to a branch", 5, 20, 300),
    ("backup in the city", 750, 100, 20),
    ("chat message abroad", 0.001, 20, 8000),
]

for name, size, speed, km in jobs:
    t, p = transfer_ms(size, speed, km)
    share = p / (t + p) * 100
    print(f"{name:20} send {t:9.1f} ms + travel {p:5.1f} ms   distance is {share:.1f}% of the time")
```

Output:

```text
report to a branch   send    2000.0 ms + travel   1.5 ms   distance is 0.1% of the time
backup in the city   send   60000.0 ms + travel   0.1 ms   distance is 0.0% of the time
chat message abroad  send       0.4 ms + travel  40.0 ms   distance is 99.0% of the time
```

## Step-by-step walkthrough

1. `size_mb * 8` turns megabytes into megabits. Without the 8, every answer would be eight times too small.
2. Megabits divided by megabits per second gives seconds. `* 1000` makes milliseconds, the usual unit for delay.
3. `km / KM_PER_SECOND` is the travel time. It does not contain the bandwidth: a faster plan cannot shorten it.
4. The backup spends its minute almost only on sending. A line with twice the bandwidth would finish in half the time.
5. The chat message spends 99% of its time travelling. Doubling the bandwidth would save 0.2 ms out of 40.4 ms.
6. The model leaves something out. Real packets also wait in the queues of routers and are processed there, and cables never run in
   a straight line, so measured latency is higher than the calculated minimum. The calculation tells you what is impossible,
   for example 10 ms round trip over 4,000 km.

You measure the round trip on a real network with `ping`:

```bash norun
ping -c 3 203.0.113.10       # Linux and macOS
ping -n 3 203.0.113.10       # Windows
```

```text
Example output (Linux, shortened)
64 bytes from 203.0.113.10: icmp_seq=1 ttl=54 time=41.8 ms
64 bytes from 203.0.113.10: icmp_seq=2 ttl=54 time=42.1 ms
64 bytes from 203.0.113.10: icmp_seq=3 ttl=54 time=41.9 ms
```

## Another worked example

The second big question about a network is what happens when something breaks. We describe three topologies as lists of links,
remove one device at a time and count the largest group that can still talk.

```python
def largest_group(links, removed):
    neighbours = {}
    for a, b in links:
        neighbours.setdefault(a, set()).add(b)
        neighbours.setdefault(b, set()).add(a)
    todo = set(neighbours) - {removed}
    best = 0
    while todo:
        stack, size = [todo.pop()], 0
        while stack:
            node = stack.pop()
            size += 1
            for other in neighbours[node] & todo:
                todo.remove(other)
                stack.append(other)
        best = max(best, size)
    return best

networks = {
    "star": [("SW", "A"), ("SW", "B"), ("SW", "C"), ("SW", "D")],
    "ring": [("A", "B"), ("B", "C"), ("C", "D"), ("D", "E"), ("E", "A")],
    "two switches": [(s, pc) for s in ("SW1", "SW2") for pc in "ABC"],
}

for name, links in networks.items():
    devices = sorted({d for link in links for d in link})
    worst = min(devices, key=lambda d: largest_group(links, d))
    left = largest_group(links, worst)
    print(f"{name:13} {len(links)} links, worst failure {worst}: {left} of {len(devices) - 1} still connected")
```

What is new here:

* A network is stored as pairs of names. This is a **graph**, and the search with `stack` walks from neighbour to neighbour.
* A device whose failure splits the network is a **single point of failure**. In the star it is the switch.
* The output is `star          4 links, worst failure SW: 1 of 4 still connected`, then
  `ring          5 links, worst failure A: 4 of 4 still connected`, and for the two switches
  `two switches  6 links, worst failure A: 4 of 4 still connected`.
* Reliability costs links. With two switches every PC needs two cables and two network ports, which is why offices do
  this for servers and between switches, but not for every desk.

## Common mistakes

* **Mixing up MB and Mbit.** 40 Mbit/s downloads 5 MB per second, not 40. Always write the unit, with the correct b or B.
* **Buying bandwidth against latency.** If a page makes 50 small requests one after another to a server 200 ms away, it needs 10 s
  on every plan. Fewer requests or a nearer server helps.
* **Thinking Wi-Fi is the internet.** Wi-Fi is one way into the LAN. You can have full Wi-Fi bars and no internet, and you can have
  internet without any Wi-Fi.
* **Judging the topology by the cable layout.** Star or ring describes who is connected to whom, not how the cables look in the
  ceiling.
* **Running one copper cable over 100 m "because it works".** It may work today and lose packets on a hot day. Put a
  switch in between or use fibre.
* **Forgetting electricity.** After load shedding, the ONU, the router and every switch on the way need power, not
  only the server.

## Try it yourself

Do the calculation on paper first, then check it with the code above.

1. A lecture video of 900 MB is downloaded at 60 Mbit/s. How long does the transmission take?
   *Expected:* 7200 Mbit / 60 Mbit/s = 120 s, or 2 minutes.
2. Office and server are 6,000 km of fibre apart. What is the smallest possible round trip?
   *Expected:* 30 ms one way, 60 ms round trip.
3. In the second program, add the link `("SW1", "SW2")` and remove PC `B`'s link to `SW2`. Which device is now the worst failure, and
   how many remain connected?
   *Expected:* `two switches  6 links, worst failure SW1: 3 of 4 still connected`.

If your paper and the program disagree, look at the units first.

## Mini assignment

Draw the network of a place you know: your home, your department or a shop. Look only at what is visible and do not open
anything. Mark every device with its type and every link with its medium. Then answer three questions in writing:
which part is LAN and where does the WAN begin, which device is the single point of failure, and which link would you
improve first? For the last answer, measure or estimate the round trip to a site you use and say whether bandwidth
or latency is the bigger problem.

## Summary

* A network needs devices, links and common rules (protocols).
* LAN, MAN and WAN differ in size, but above all in who owns and repairs the lines.
* Modern LANs are stars or extended stars. The device in the middle is their single point of failure.
* Switches connect devices inside a network, routers connect networks, and an ONU or modem connects you to the provider's line.
* Transmission time = size in bits / bandwidth. Propagation time = distance / signal speed.
* More bandwidth helps large transfers. Small, chatty communication suffers from latency.
* Next you will see how all the rules of a network are sorted into layers.
