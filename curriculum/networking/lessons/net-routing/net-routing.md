---
id: net-routing
title: Routing
module: net-routing
order: 1
difficulty: intermediate
minutes: 60
language: python
prerequisites: [net-ipv6]
objectives:
  - Read a routing table and find the route for a destination with longest prefix match, on paper and in Python.
  - Explain what a router changes in a packet, and why TTL stops packets from circling forever.
  - Decide when a static route is enough and when a routing protocol is needed.
  - Compare OSPF inside one organisation with BGP between organisations.
challenges: [net-routing-ch-choose-route, net-routing-ch-ttl-loop]
quiz:
  - type: choice
    question: "A router has the routes 0.0.0.0/0, 10.0.0.0/8, 10.4.0.0/16 and 10.4.8.0/24. Which one does it use for 10.4.9.20?"
    options:
      - "0.0.0.0/0, because it is the first in the list"
      - "10.4.8.0/24, because it is the longest prefix in the table"
      - "10.4.0.0/16, because it is the longest prefix that contains the address"
      - "10.0.0.0/8, because it covers the most addresses"
    answer: 2
    explanation: "10.4.9.20 is not inside 10.4.8.0/24 (10.4.8.0 to 10.4.8.255). Of the three routes that do contain it, /16 is the longest."
  - type: choice
    question: "A PC sends a packet to a server that is two routers away (no NAT). What does the first router change?"
    options:
      - "The destination IP address becomes the address of the next router"
      - "The TTL goes down, and the packet gets a new frame with new MAC addresses"
      - "Only the destination port changes"
      - "Nothing, routers copy packets without any change"
    answer: 1
    explanation: "The IP addresses name the two ends and stay the same. The frame only lives on one link, so every hop builds a new one, and every router lowers the TTL by at least one."
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      routes = ["0.0.0.0/0", "172.16.0.0/12", "172.20.0.0/16"]
      target = ipaddress.ip_address("172.31.5.9")
      hits = [r for r in routes if target in ipaddress.ip_network(r)]
      print(hits)
    answer: "['0.0.0.0/0', '172.16.0.0/12']"
    explanation: "172.16.0.0/12 runs from 172.16.0.0 to 172.31.255.255, so it contains the address. 172.20.0.0/16 does not. The /12 would win."
  - type: choice
    question: "Host A can send to host B, but no reply ever arrives at A. The route from A to B is correct. What should you check first?"
    options:
      - "Whether the routers on B's side have a route back to A's network"
      - "Whether A uses the same MAC address as B"
      - "Whether the TTL of A is larger than 255"
      - "Whether BGP is running on A"
    answer: 0
    explanation: "Routing is decided separately for each direction. A missing return route is one of the most common reasons for one-way traffic."
  - type: choice
    question: "Which statement about OSPF and BGP is correct?"
    options:
      - "OSPF connects different companies, BGP is only used inside an office"
      - "Both always choose the path with the smallest delay in milliseconds"
      - "BGP routers draw a complete map of the internet and run Dijkstra on it"
      - "OSPF finds the lowest-cost path inside one organisation, BGP exchanges reachable prefixes between autonomous systems and follows policy"
    answer: 3
    explanation: "OSPF is a link-state protocol with costs. BGP carries prefixes with the list of autonomous systems on the way, and each network applies its own rules."
  - type: output
    question: What does this print?
    code: |
      ttl = 4
      for router in ["R1", "R2", "R3", "R4", "R5"]:
          ttl -= 1
          if ttl == 0:
              print("time exceeded from", router)
              break
      else:
          print("delivered")
    answer: "time exceeded from R4"
    explanation: "R1 lowers the TTL to 3, R2 to 2, R3 to 1 and R4 to 0. R4 drops the packet and reports it. This is exactly the trick that traceroute uses."
  - type: choice
    question: "Two routes have the same prefix 10.9.0.0/16. One is static, one was learned by OSPF. How does a router decide?"
    options:
      - "It always sends half of the packets each way"
      - "It takes the one that was added last"
      - "The prefix length is a tie, so it compares how much it trusts each source, and only then metrics within one source"
      - "It drops the packets because the table is not clear"
    answer: 2
    explanation: "Longest prefix comes first. For equal prefixes most systems rank the source (Cisco calls it administrative distance). Metrics of different protocols cannot be compared with each other."
exercise:
  prompt: >
    The program reads a destination address and prints the next hop. It takes the first route that matches, so the
    default route always wins. Change it so that the longest matching prefix wins. For the input `10.20.30.77` it
    must print `10.0.0.10`.
  language: python
  input: "10.20.30.77\n"
  starter: |
    import ipaddress

    routes = [
        ("0.0.0.0/0", "192.0.2.1"),
        ("10.20.0.0/16", "10.0.0.6"),
        ("10.20.30.64/26", "10.0.0.10"),
        ("10.0.0.0/8", "10.0.0.2"),
    ]
    target = ipaddress.ip_address(input().strip())
    for prefix, next_hop in routes:
        if target in ipaddress.ip_network(prefix):
            print(next_hop)
            break
  expectedOutput: "10.0.0.10"
  hint: Remember the best route so far and its prefix length, and print only after the loop. A network object has the attribute prefixlen.
  solution: |
    import ipaddress

    routes = [
        ("0.0.0.0/0", "192.0.2.1"),
        ("10.20.0.0/16", "10.0.0.6"),
        ("10.20.30.64/26", "10.0.0.10"),
        ("10.0.0.0/8", "10.0.0.2"),
    ]
    target = ipaddress.ip_address(input().strip())
    best_length = -1
    best_hop = "unreachable"
    for prefix, next_hop in routes:
        network = ipaddress.ip_network(prefix)
        if target in network and network.prefixlen > best_length:
            best_length = network.prefixlen
            best_hop = next_hop
    print(best_hop)
---

## Why it matters

A switch can only connect devices of one network. As soon as your laptop in Rajshahi talks to a server in Singapore,
the packet crosses a chain of **routers**, and each of them has to answer one question: *where do I send this next?*

You meet routing more often than you think. A cloud server that cannot reach its database, a VPN that works in only one
direction, a branch office that loses the head office after a cable cut: these are routing problems. The people who solve
them quickly do not guess. They read the routing table and calculate the answer, and that is what you will do here.

## The simple explanation

**First decision, on your own computer.** Before a packet leaves, the host checks whether the destination is inside its
own subnet. If yes, it delivers directly. If not, it hands the packet to its **default gateway**, the router of the subnet.

**The routing table.** A router keeps a list of routes. Each route says: "for addresses in this *prefix*, send to this
*next hop* through this *interface*". Routes come from three sources:

| Source | How it gets into the table | Typical use |
|---|---|---|
| Connected | automatically, for each network on its own interfaces | the router's direct neighbours |
| Static | a person writes it | small networks, the default route |
| Dynamic | routers tell each other (OSPF, BGP) | many routers, changing links |

**Longest prefix match.** Several routes may contain the same address. The router uses the one with the **longest
prefix**, because it is the most specific. The order in the table does not matter. The default route `0.0.0.0/0` contains
every IPv4 address, but with length 0 it loses against any other match. It is the answer when nothing better exists. If
no route matches at all, the router drops the packet, normally with an ICMP "destination unreachable" message.

Let us do it by hand. The table contains these prefixes, and the packet goes to `10.20.30.77`:

```text
 prefix            next hop      does it contain 10.20.30.77?
 0.0.0.0/0         192.0.2.1     yes, always                                    length  0
 10.0.0.0/8        10.0.0.2      yes, the first 8 bits are 10                   length  8
 10.20.0.0/16      10.0.0.6      yes, the first 16 bits are 10.20               length 16
 10.20.30.64/26    10.0.0.10     check the last octet:                          length 26
                                   64 = 01|000000
                                   77 = 01|001101   the first 2 bits are equal -> yes
 longest match: /26 -> send to 10.0.0.10
```

For `10.20.30.140` the last octet is `10|001100`. Its first two bits are `10`, not `01`, so the /26 does not match, and
the /16 wins.

**What a router changes.** The source and destination IP addresses stay the same from end to end (NAT, in the next
lesson, is the exception). The Ethernet frame lives only on one link: every router removes it and builds a new one with
new MAC addresses. The router also lowers the **TTL** (time to live, called hop limit in IPv6) by one.

**Why TTL exists.** Imagine that R1 sends unknown addresses to R2, and R2 sends them back to R1. Without a limit, such a
packet would circle forever. With TTL, the router that lowers it to 0 throws the packet away and reports ICMP
"time exceeded" to the sender. `traceroute` turns this into a tool: it sends probes with TTL 1, 2, 3 and so on, and
each router on the way reveals itself.

**Static or dynamic?** With three routers you can write every route by hand. With thirty you cannot, and a static route
does not notice that a link two hops away is broken. **Routing protocols** solve this:

* **OSPF** (Open Shortest Path First) works *inside* one organisation. Each router describes its links and their costs to
  all others in its area. So every router there has the same map and calculates the cheapest paths with Dijkstra's
  algorithm. Hello packets notice when a neighbour disappears.
* **BGP** (Border Gateway Protocol) works *between* organisations. The internet consists of tens of thousands of
  **autonomous systems** (AS): providers, universities, cloud companies. BGP tells a neighbour "I can reach these
  prefixes, and this is the list of AS numbers on the way". It chooses by policy first (which partner is preferred or
  cheaper), and the length of the AS path comes only after that.

## Real-world analogy

Think of a parcel from Khulna to a house in Sylhet. The sorting centre in Khulna does not know the house. Its rule says
"everything for Sylhet division: truck to Dhaka". Dhaka has a more precise rule, and the Sylhet office knows the
street. Nobody knows the whole way, and every office makes only the next step.

The most precise rule wins: "Zindabazar: van 4" beats "Sylhet city: van 1", which beats "everything else: Dhaka". The
address on the parcel never changes, but the parcel rides in a new vehicle on each section. That vehicle is the frame.

OSPF is one courier company with a shared map of its own roads. BGP is the set of contracts between courier companies:
"give me your parcels for these districts, I can bring them there".

## Visual explanation

```text
 PC                      R1                       R2                    server
 10.1.1.10 ---- 10.1.1.1 [ ] 10.0.0.1 ---- 10.0.0.2 [ ] 10.2.2.1 ---- 10.2.2.20

            link 1                     link 2                    link 3
 frame   MAC-PC -> MAC-R1a       MAC-R1b -> MAC-R2a        MAC-R2b -> MAC-SRV    new on each link
 IP      10.1.1.10 -> 10.2.2.20  10.1.1.10 -> 10.2.2.20    10.1.1.10 -> 10.2.2.20  never changes
 TTL     64                      63                        62                    -1 per router

 R1 table                          R2 table
 10.1.1.0/24  connected            10.2.2.0/24  connected
 10.0.0.0/30  connected            10.0.0.0/30  connected
 10.2.2.0/24  via 10.0.0.2         10.1.1.0/24  via 10.0.0.1   <- without this line, no reply
```

## Code example

This small router keeps a table, finds the best route and explains its choice.

```python
import ipaddress

table = [
    ("0.0.0.0/0", "192.0.2.1", "static"),
    ("10.0.0.0/8", "10.0.0.2", "ospf"),
    ("10.20.0.0/16", "10.0.0.6", "ospf"),
    ("10.20.30.64/26", "10.0.0.10", "static"),
    ("10.0.0.0/30", "directly connected", "connected"),
]

def lookup(address):
    target = ipaddress.ip_address(address)
    best = None
    for prefix, next_hop, source in table:
        network = ipaddress.ip_network(prefix)
        if target in network:
            if best is None or network.prefixlen > best[0].prefixlen:
                best = (network, next_hop, source)
    return best

for address in ["10.20.30.77", "10.20.30.140", "10.99.1.1", "10.0.0.2", "198.51.100.7"]:
    network, next_hop, source = lookup(address)
    print(f"{address:<14} {str(network):<16} {next_hop} ({source})")
```

Output:

```text
10.20.30.77    10.20.30.64/26   10.0.0.10 (static)
10.20.30.140   10.20.0.0/16     10.0.0.6 (ospf)
10.99.1.1      10.0.0.0/8       10.0.0.2 (ospf)
10.0.0.2       10.0.0.0/30      directly connected (connected)
198.51.100.7   0.0.0.0/0        192.0.2.1 (static)
```

## Step-by-step walkthrough

1. `table` holds prefix, next hop and source of each route. The order is mixed on purpose.
2. `target in network` compares the network bits, the same check that you did by hand with 64 and 77.
3. `best` starts as `None`. A route replaces it only if it matches **and** is longer than the best one so far.
4. The first two results confirm the hand calculation. One address changes the route because of two bits.
5. `10.0.0.2` is inside both 10.0.0.0/8 and 10.0.0.0/30. The connected /30 wins, so the router delivers it itself.
6. `198.51.100.7` matches only the default route and leaves towards the provider at `192.0.2.1`.

Real routers do not loop over the table. They use tree structures or special memory, because a full internet table is
very large. The result is the same.

On a real machine you read the table with these commands:

```bash norun
ip route                      # Linux: the whole IPv4 table
ip route get 198.51.100.7     # Linux: which route would be used for this address?
route print                   # Windows
sudo ip route add 10.2.2.0/24 via 10.0.0.2    # Linux: add a static route until the next restart
```

## Another worked example

The first example used a finished table. But how does OSPF fill it? Each router knows the map with the costs and
calculates the cheapest way. Four offices are connected like this, and then the cable between Dhaka and Cumilla breaks:

```python
import heapq

links = {("Dhaka", "Cumilla"): 10, ("Cumilla", "Chattogram"): 10,
         ("Dhaka", "Barishal"): 15, ("Barishal", "Chattogram"): 30}

def cheapest(links, start, goal):
    queue = [(0, [start])]
    done = set()
    while queue:
        cost, path = heapq.heappop(queue)
        here = path[-1]
        if here == goal:
            return cost, path
        if here in done:
            continue
        done.add(here)
        for (a, b), price in links.items():
            if here in (a, b):
                other = b if here == a else a
                heapq.heappush(queue, (cost + price, path + [other]))
    return None

print(cheapest(links, "Dhaka", "Chattogram"))
del links[("Dhaka", "Cumilla")]
print(cheapest(links, "Dhaka", "Chattogram"))
print(cheapest(links, "Dhaka", "Cumilla"))
```

What is new here:

* The cost of a path is the sum of its links: 10 + 10 = 20 against 15 + 30 = 45. The first line prints
  `(20, ['Dhaka', 'Cumilla', 'Chattogram'])`.
* `heapq` always returns the cheapest unfinished path, which is the idea of Dijkstra's algorithm.
* After the cable cut, nobody types anything. The second line is `(45, ['Dhaka', 'Barishal', 'Chattogram'])`.
* Cumilla itself is still reachable, but the long way round, for 15 + 30 + 10 = 55. The last line is
  `(55, ['Dhaka', 'Barishal', 'Chattogram', 'Cumilla'])`.
* The administrator sets the costs. In many products they follow from the bandwidth of the link, not from its delay.

## Common mistakes

* **"The first matching route wins."** That is how firewall rules usually work. In routing, the longest prefix wins, in any order.
* **Forgetting the way back.** `ping` needs a request *and* a reply. If R2 has no route to 10.1.1.0/24, the request
  arrives and the answer gets lost, and it looks as if the server were dead.
* **Comparing metrics before prefixes.** A /24 with cost 1000 beats a /16 with cost 1. Metrics count only between routes
  for the *same* prefix, and only within the same protocol.
* **Two default routes pointing at each other.** This is a routing loop. In traceroute you see the same two addresses
  alternating until the limit is reached.
* **A gateway outside the subnet.** A host with 192.168.5.20/24 cannot normally use 192.168.6.1 as its gateway, because
  it must reach the gateway directly.
* **Reading traceroute stars as a failure.** `* * *` in the middle means that this router did not answer the probe. If later
  hops answer, packets are passing through it.

## Try it yourself

Do the first two on paper, then check them with the code above.

1. **Choose the route.** The table has 0.0.0.0/0, 192.168.0.0/16, 192.168.12.0/22 and 192.168.14.0/24. Which one is used
   for 192.168.13.200, and which for 192.168.14.9? *Expected:* `192.168.12.0/22` and `192.168.14.0/24`.
2. **Count the TTL.** A PC sends with TTL 128. At the server the TTL is 117. How many routers were on the way?
   *Expected:* `11`.
3. **Change the costs.** Set the cost of `("Barishal", "Chattogram")` to 4 in the second program and run it again.
   *Expected:* the first line is `(19, ['Dhaka', 'Barishal', 'Chattogram'])`.

Always write down the bits of the octet in which the prefix ends. All other octets are easy.

## Mini assignment

A company has a head office (10.10.0.0/16), a branch in Bogura (10.20.0.0/16) and one in Jashore (10.30.0.0/16). Each branch
has one line to the head office, and only the head office has internet access.

1. Draw the three routers with addresses for the two lines between them. Use two /30 networks from 172.16.0.0/24.
2. Write the routing table of all three routers with static routes. The branches need only one static route each. Why?
3. Trace a packet from 10.20.0.5 to 10.30.0.9 and back. Name the matching route at each router.
4. The company buys a line from Bogura to Jashore as a backup. Write three sentences on why OSPF is now worth it.

## Summary

* A host sends local traffic directly and everything else to its default gateway.
* The longest matching prefix wins. The default route 0.0.0.0/0 is the last choice, not the first.
* IP addresses stay the same end to end, frames are new on every link, and the TTL falls by one per router.
* Routing needs a correct path in both directions.
* Static routes suit small, stable networks. OSPF calculates cheapest paths inside an organisation, and BGP exchanges
  prefixes between autonomous systems by policy.
* Next you will see how a device gets its address and gateway automatically, and what NAT does at the edge.
