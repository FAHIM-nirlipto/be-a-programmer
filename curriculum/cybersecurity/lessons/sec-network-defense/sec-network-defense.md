---
id: sec-network-defense
title: "Firewalls, Segmentation and Network Defence"
module: sec-network-defense
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-logging-monitoring]
objectives:
  - Write firewall rules with a default-deny policy and explain why rule order matters (first match wins).
  - Match source and destination addresses against CIDR ranges and ports against ranges with Python's ipaddress module.
  - Design a segmented network where each tier can reach only what it really needs.
  - Explain least exposure, egress filtering and the difference between an IDS and an IPS.
challenges: [sec-network-defense-ch-rule-evaluator, sec-network-defense-ch-fail-open-bug]
quiz:
  - type: choice
    question: "A firewall has these rules in order: (1) deny tcp any any 22, (2) allow tcp 10.0.9.0/24 any 22. The admin at 10.0.9.4 cannot SSH. Why?"
    options:
      - "SSH does not use TCP"
      - "With first-match evaluation, rule 1 matches the admin's packet before rule 2 is ever checked"
      - "10.0.9.4 is not inside 10.0.9.0/24"
      - "Firewalls always evaluate allow rules last"
    answer: 1
    explanation: Most firewalls stop at the first matching rule. A broad deny placed above a narrow allow shadows it - put specific rules first and the broad catch-all last.
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      net = ipaddress.ip_network("10.0.1.0/24")
      print(ipaddress.ip_address("10.0.1.200") in net, ipaddress.ip_address("10.0.2.1") in net)
    answer: "True False"
    explanation: A /24 keeps the first 24 bits fixed, so 10.0.1.0/24 covers 10.0.1.0 to 10.0.1.255. 10.0.2.1 is in a different /24.
  - type: output
    question: How many addresses does this network contain?
    code: |
      import ipaddress
      print(ipaddress.ip_network("192.168.10.16/28").num_addresses)
    answer: "16"
    explanation: 32 - 28 = 4 host bits, and 2 to the power 4 is 16 addresses (192.168.10.16 to 192.168.10.31).
  - type: choice
    question: What is the main difference between an IDS and an IPS?
    options:
      - "An IDS encrypts traffic, an IPS decrypts it"
      - "An IDS watches and alerts; an IPS sits in the traffic path and can block what it detects"
      - "An IPS is only for IPv6"
      - "There is no difference"
    answer: 1
    explanation: An intrusion detection system observes a copy of the traffic and raises alerts. An intrusion prevention system is inline, so it can drop packets - which also means a false positive can block real users.
  - type: choice
    question: "The database server listens on 0.0.0.0:5432 but only the app server on the same machine uses it. What is the best least-exposure fix?"
    options:
      - "Change the port to 15432 so attackers cannot find it"
      - "Bind it to 127.0.0.1 (or a private interface) and block 5432 at the firewall"
      - "Add a longer database password and leave it public"
      - "Nothing - databases are meant to be reachable"
    answer: 1
    explanation: A service that is not reachable cannot be attacked from the network. Moving to another port is obscurity, not protection; port scanners find every open port.
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      big = ipaddress.ip_network("10.0.0.0/16")
      small = ipaddress.ip_network("10.0.2.0/24")
      print(small.subnet_of(big), big.subnet_of(small))
    answer: "True False"
    explanation: Every address of 10.0.2.0/24 lies inside 10.0.0.0/16, but most of the /16 lies outside the /24.
  - type: choice
    question: A stateful firewall lets your web server open a connection to an update server. What do you need for the replies to come back?
    options:
      - "A rule that allows all inbound traffic"
      - "Nothing extra - the firewall remembers the connection and lets its replies in"
      - "A rule that opens port 22"
      - "Turning the firewall off during updates"
    answer: 1
    explanation: A stateful firewall tracks connections, so rules are written for the side that starts them. Opening all inbound traffic would undo default deny.
exercise:
  prompt: >
    A server shows these listening ports. Only 80 and 443 should be public and 22 should be reachable from the admin
    subnet only. Complete the loop so it prints, for every port in ascending order, `<port> <process>: public`,
    `<port> <process>: admin subnet only` or `<port> <process>: close or bind to 127.0.0.1`.
  language: python
  starter: |
    listening = {6379: "redis-server", 443: "nginx", 22: "sshd", 8080: "java-debug", 80: "nginx", 3306: "mysqld"}
    public = {80, 443}
    admin_only = {22}

    for port in listening:
        # TODO: sort the ports and decide what to do with each one
        print(port, listening[port])
  expectedOutput: |
    22 sshd: admin subnet only
    80 nginx: public
    443 nginx: public
    3306 mysqld: close or bind to 127.0.0.1
    6379 redis-server: close or bind to 127.0.0.1
    8080 java-debug: close or bind to 127.0.0.1
  hint: "Loop over sorted(listening). Check `port in public` first, then `port in admin_only`, and treat everything else as unneeded exposure."
  solution: |
    listening = {6379: "redis-server", 443: "nginx", 22: "sshd", 8080: "java-debug", 80: "nginx", 3306: "mysqld"}
    public = {80, 443}
    admin_only = {22}

    for port in sorted(listening):
        if port in public:
            action = "public"
        elif port in admin_only:
            action = "admin subnet only"
        else:
            action = "close or bind to 127.0.0.1"
        print(f"{port} {listening[port]}: {action}")
---

## Why it matters

Every open port is a door. Attackers continuously scan the whole IPv4 internet, and a database, cache or debug
port that is accidentally reachable is usually found within hours. Many real data leaks were not clever hacks at
all - just a Redis, Elasticsearch or MongoDB instance listening on the internet without authentication.

Network defence will not fix a SQL injection bug in your code, but it decides **how far an attacker can go** after
one thing breaks. If the web server is compromised and the network lets it reach only the database on one port,
the damage is limited. If everything can talk to everything (a "flat network"), one weak laptop can become the
whole company. This is defence in depth applied to the network.

As always: scan and test only networks you own or have written permission to test. Unauthorised scanning and
access are crimes in most countries (for example under the US CFAA, the UK Computer Misuse Act, and Bangladesh's
cyber law in force - the Cyber Security Act 2026; check the current text).

## The simple explanation

A **firewall** looks at each connection - protocol, source address, destination address, destination port - and
compares it with an ordered list of **rules**. Each rule says *allow* or *deny*.

* **First match wins.** Rules are checked top to bottom and the first rule that matches decides. Order is
  therefore part of the security: put narrow, specific rules first and broad rules last.
* **Default deny.** If nothing matches, the answer is *deny*. You list what is allowed; everything else is blocked.
  The opposite ("allow unless denied") means every new service is exposed until somebody remembers to block it.
* **CIDR ranges** describe groups of addresses: `10.0.1.0/24` means "the first 24 bits are fixed" - 256 addresses
  from 10.0.1.0 to 10.0.1.255. `0.0.0.0/0` means every IPv4 address.
* **Stateful** firewalls remember connections: if the web server opened a connection out, the replies are allowed
  back in automatically, so you write rules only for the direction that *starts* the connection.

**Segmentation** splits the network into zones with firewalls between them, so each tier reaches only what it needs.
**Least exposure** means a service listens only where it must (`127.0.0.1` instead of `0.0.0.0`) and only the
ports in the design are open. **Egress filtering** limits *outbound* traffic too, so malware on a server cannot
freely call home.

```text
   Internet
      |
      | only tcp/443
      v
 +-----------+   tcp/5432 only    +-------------+
 | WEB tier  | -----------------> | DATA tier   |      no route from Internet
 | 10.0.1.0/24                    | 10.0.2.0/24 |  <-- to DATA tier at all
 +-----------+                    +-------------+
      ^                                  ^
      |  tcp/22 only                     |  tcp/22 only
 +----------------------------------------------+
 | ADMIN subnet 10.0.9.0/24 (VPN + MFA)         |
 +----------------------------------------------+
```

An **IDS** (intrusion detection system, e.g. Suricata or Zeek in passive mode) watches a copy of the traffic and
raises alerts using **signatures** (known bad patterns) or **anomalies** (unusual behaviour). An **IPS** sits inline
and can drop the traffic it flags. Both produce logs - which feed the detection rules from the previous lesson.

## Real-world analogy

A large hospital does not let every visitor walk everywhere. The main entrance is open to the public, wards need a
visitor badge, the pharmacy and the operating theatres only open for staff cards, and the server room has one door
with a log book. The guard at each door has a short list: "staff cards and badge type B may enter; *everybody else
may not*". That list is a firewall rule set with default deny, and the separate zones are segmentation. If a thief
gets into the waiting room, he still cannot reach the pharmacy.

## Code example

A tiny packet filter: ordered rules, CIDR matching with `ipaddress`, port ranges, first match wins, default deny.

```python
import ipaddress

# (action, protocol, source, destination, ports) - checked top to bottom, first match wins
RULES = [
    ("allow", "tcp", "any",         "10.0.1.10/32", "443"),   # public HTTPS to the web server
    ("allow", "tcp", "10.0.1.0/24", "10.0.2.20/32", "5432"),  # web tier -> database, nothing else
    ("allow", "tcp", "10.0.9.0/24", "10.0.0.0/16",  "22"),    # SSH only from the admin subnet
    ("deny",  "any", "any",         "any",          "any"),   # explicit default deny (logged)
]


def port_matches(spec, port):
    if spec == "any":
        return True
    if "-" in spec:
        low, high = map(int, spec.split("-"))
        return low <= port <= high                     # ranges are inclusive
    return port == int(spec)


def addr_matches(spec, ip):
    return spec == "any" or ipaddress.ip_address(ip) in ipaddress.ip_network(spec)


def decide(proto, src, dst, port):
    for number, (action, r_proto, r_src, r_dst, r_ports) in enumerate(RULES, start=1):
        if (r_proto in ("any", proto) and addr_matches(r_src, src)
                and addr_matches(r_dst, dst) and port_matches(r_ports, port)):
            return action.upper(), f"rule {number}"    # first match wins - stop here
    return "DENY", "no rule matched"                    # implicit default deny


packets = [
    ("tcp", "198.51.100.23", "10.0.1.10", 443),   # internet user -> website
    ("tcp", "198.51.100.23", "10.0.2.20", 5432),  # internet -> database directly
    ("tcp", "10.0.1.15",     "10.0.2.20", 5432),  # web server -> database
    ("tcp", "10.0.9.4",      "10.0.2.20", 22),    # admin laptop -> SSH on database
    ("tcp", "10.0.1.15",     "10.0.2.20", 22),    # web server -> SSH on database
]
for proto, src, dst, port in packets:
    verdict, reason = decide(proto, src, dst, port)
    print(f"{src} -> {dst}:{port} {verdict} ({reason})")
```

Output:

```text
198.51.100.23 -> 10.0.1.10:443 ALLOW (rule 1)
198.51.100.23 -> 10.0.2.20:5432 DENY (rule 4)
10.0.1.15 -> 10.0.2.20:5432 ALLOW (rule 2)
10.0.9.4 -> 10.0.2.20:22 ALLOW (rule 3)
10.0.1.15 -> 10.0.2.20:22 DENY (rule 4)
```

## Step-by-step walkthrough

1. `RULES` is an ordered list. The comments say *why* each rule exists - real rule sets need that too, or nobody
   dares to remove an old rule.
2. `addr_matches` turns text into real objects: `ipaddress.ip_network("10.0.1.0/24")` and
   `ipaddress.ip_address("10.0.1.15")`. The `in` operator does correct bit-level matching, which string tricks such
   as `startswith("10.0.1.1")` cannot (that would wrongly match 10.0.1.150).
3. `port_matches` supports `any`, a single port and an **inclusive** range like `8000-8100`.
4. `decide` returns as soon as a rule matches - this `return` inside the loop *is* "first match wins".
5. The last rule is an explicit deny-all. It is redundant with the `return "DENY"` after the loop, but explicit
   catch-all rules are useful because the firewall can **log** what they block.
6. Look at the results: the internet cannot reach the database, and even the compromised-looking web server cannot
   SSH sideways into the database - only the admin subnet can. That is segmentation doing its job.

## Another worked example

The packet filter answers "what happens to this packet?". A reviewer also asks "is any rule in this list useless?".
A rule is **shadowed** when an earlier rule already matches everything it would match, so it never decides
anything. This checker finds such rules by comparing the list with itself, without sending a single packet.

```python
import ipaddress

RULES = [
    ("allow", "any",         "10.0.1.10/32", "443"),
    ("deny",  "any",         "10.0.0.0/16",  "22"),
    ("allow", "10.0.9.0/24", "10.0.2.20/32", "22"),     # SSH for the admin subnet
    ("allow", "10.0.1.0/24", "10.0.2.20/32", "5432"),
]

def network(spec):
    return ipaddress.ip_network("0.0.0.0/0" if spec == "any" else spec)

def covers(earlier, later):
    _, e_src, e_dst, e_port = earlier
    _, l_src, l_dst, l_port = later
    return (network(l_src).subnet_of(network(e_src))
            and network(l_dst).subnet_of(network(e_dst))
            and e_port in ("any", l_port))

def shadowed(rules):
    found = []
    for i, later in enumerate(rules):
        for j, earlier in enumerate(rules[:i]):
            if covers(earlier, later):
                found.append((i + 1, j + 1, earlier[0] != later[0]))
                break
    return found

for number, by, conflict in shadowed(RULES):
    note = "and says the OPPOSITE" if conflict else "(duplicate)"
    print(f"rule {number} never runs: rule {by} covers it {note}")
```

What is new here:

* The checker reasons about **whole ranges** with `subnet_of`: is every source and every destination of the later
  rule already inside the earlier one? All these rules are for TCP, so the protocol is left out.
* It prints `rule 3 never runs: rule 2 covers it and says the OPPOSITE`. The administrators are locked out,
  although the list appears to let them in.
* A shadowed rule with the opposite action is a real bug. One with the same action is only clutter.
* The fix is to move rule 3 above rule 2. After that the narrow allow is checked first and the broad deny still
  stops everybody else.
* This simple check compares one earlier rule at a time and single ports only. It does not notice a rule that
  several earlier rules cover together.

## Common mistakes

* **"Temporary" any-any rules** added during debugging and never removed.
* **Shadowed rules** - a broad rule above a specific one, so the specific rule never runs.
* **Default allow** at the end of the list, or a firewall that fails open when its rule file does not load.
* **Services bound to 0.0.0.0** "because it worked". Use `ss -tlnp` (Linux) to see what really listens where.
* **Security by obscurity** - moving SSH to port 2222 reduces noise in the logs but protects nothing.
* **Ignoring outbound traffic.** Without egress rules, a compromised server can send your data anywhere.
* **Forgetting IPv6.** A perfect IPv4 rule set is useless if the same host is wide open on IPv6.

## Try it yourself

Three short drills. Run them on your own computer; no real network is needed.

1. **Inside or outside?** Check whether `10.0.9.200` belongs to `10.0.9.0/25`. *Expected:* `False`.
2. **Size of a zone.** Print the number of addresses in `172.16.4.0/22`. *Expected:* `1024`.
3. **Break the order.** In your copy of the packet filter, add `("deny", "tcp", "any", "any", "22")` as the first
   rule and test the admin laptop packet again. *Expected:* `DENY (rule 1)`.

Before changing a real rule list, write down which packets must still pass and which must still be blocked.

## Mini assignment

Draw the network of a small online shop: a public website, an internal admin panel, an API, a PostgreSQL database
and a Redis cache. Put each part in a zone, then write the complete rule list (most specific first, default deny
last) in the format used above. Feed ten packets you invent - five that must pass, five that must not - through the
example program and check every verdict. Finally write one sentence per rule explaining why it exists.

## Summary

* Firewalls compare each connection to an ordered rule list; the first matching rule decides.
* Default deny: allow only what the design needs and block everything else - and log the blocks.
* CIDR ranges and port ranges must be matched precisely; use `ipaddress`, never string prefixes.
* Segmentation and least exposure limit how far an attacker can move after one system falls.
* An IDS detects and alerts; an IPS can also block. Both are sources for monitoring, not replacements for it.
