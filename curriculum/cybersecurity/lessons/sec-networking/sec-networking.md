---
id: sec-networking
title: "Networking for Security: IPs, Subnets, Ports, DNS and HTTP"
module: sec-networking
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [sec-ethics-law]
objectives:
  - Read IPv4 addresses and CIDR notation and work out what a subnet contains with Python's ipaddress module.
  - Recognise private, public and loopback addresses and explain why they matter in logs and firewall rules.
  - Explain ports, TCP versus UDP and the three-way handshake.
  - Describe what DNS and HTTP status codes tell a defender.
challenges: [sec-networking-ch-allowed-subnet, sec-networking-ch-classify-address]
quiz:
  - type: output
    question: How many addresses does a /12 network contain? What does this print?
    code: |
      import ipaddress
      print(ipaddress.ip_network("172.16.0.0/12").num_addresses)
    answer: "1048576"
    explanation: "A /12 fixes 12 of the 32 bits, leaving 20 bits for hosts: 2 ** 20 = 1,048,576 addresses."
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      net = ipaddress.ip_network("172.16.0.0/12")
      print(ipaddress.ip_address("172.31.255.1") in net, ipaddress.ip_address("172.32.0.1") in net)
    answer: "True False"
    explanation: 172.16.0.0/12 runs from 172.16.0.0 to 172.31.255.255. 172.32.0.1 is just outside - a classic mistake when people guess that "172.anything" is private.
  - type: choice
    question: A web server's log shows thousands of requests per minute from one address, all answered with 401. What is the most likely story?
    options:
      - "The server is overloaded"
      - "Someone is guessing passwords or tokens - every attempt is being rejected as unauthenticated"
      - "The pages were deleted"
      - "The client is being redirected"
    answer: 1
    explanation: "401 means 'not authenticated'. A burst of 401s from one source is a typical sign of password guessing; a defender would rate-limit (429) or block it."
  - type: choice
    question: Which statement about TCP and UDP is correct?
    options:
      - "UDP sets up a connection with a three-way handshake; TCP does not"
      - "TCP is connection-oriented and retransmits lost data; UDP just sends datagrams with no handshake or delivery guarantee"
      - "HTTP always uses UDP"
      - "Ports exist only in UDP"
    answer: 1
    explanation: TCP's SYN, SYN-ACK, ACK handshake and acknowledgements make it reliable. UDP is lighter and is used for DNS queries, video calls and games.
  - type: choice
    question: Why does it matter that 127.0.0.1 is a loopback address?
    options:
      - "It is the address of the internet's main router"
      - "Traffic to it never leaves the machine, so a service listening only on 127.0.0.1 cannot be reached from the network"
      - "It is always blocked by firewalls"
      - "It belongs to the 10.0.0.0/8 network"
    answer: 1
    explanation: Binding an admin service to 127.0.0.1 instead of 0.0.0.0 (all interfaces) is a simple way to keep it off the network.
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      office = ipaddress.ip_network("10.20.0.0/22")
      small = ipaddress.ip_network("10.20.2.0/24")
      wide = ipaddress.ip_network("10.20.0.0/16")
      print(small.subnet_of(office), wide.subnet_of(office))
    answer: "True False"
    explanation: 10.20.0.0/22 covers 10.20.0.0 to 10.20.3.255, so the whole /24 at 10.20.2.0 fits inside. The /16 is bigger than the /22, so it cannot fit.
  - type: choice
    question: A test database must be used only by programs on the same machine. Which setup is safest?
    options:
      - "Listen on 0.0.0.0 and choose an unusual port number"
      - "Listen on 127.0.0.1 only, so no other machine can connect to it"
      - "Listen on the public address and give the address to nobody"
      - "Allow 0.0.0.0/0 in the firewall only during office hours"
    answer: 1
    explanation: A loopback listener cannot be reached from the network at all. An unusual port or a secret address only hides the service, and scanners find it anyway.
exercise:
  prompt: >
    A firewall rule allows the subnet 10.20.0.0/22. Complete the program so it prints the network, the broadcast
    address, the number of usable host addresses (all addresses minus network and broadcast), and whether two
    addresses fall inside it.
  language: python
  starter: |
    import ipaddress

    net = ipaddress.ip_network("10.20.0.0/22")
    print("network:", net)
    # TODO: broadcast, usable hosts, and the two membership checks
  expectedOutput: |
    network: 10.20.0.0/22
    broadcast: 10.20.3.255
    usable hosts: 1022
    10.20.3.200 inside: True
    10.20.4.1 inside: False
  hint: "Use net.broadcast_address, net.num_addresses - 2, and ipaddress.ip_address(text) in net."
  solution: |
    import ipaddress

    net = ipaddress.ip_network("10.20.0.0/22")
    print("network:", net)
    print("broadcast:", net.broadcast_address)
    print("usable hosts:", net.num_addresses - 2)
    for text in ["10.20.3.200", "10.20.4.1"]:
        print(f"{text} inside: {ipaddress.ip_address(text) in net}")
---

## Why it matters

Almost every security alert contains network facts: a source address, a destination port, a protocol, a DNS name, an
HTTP status code. A SOC analyst who cannot tell whether `10.4.2.17` is inside the company or out on the internet, or
whether port 3389 being open matters, cannot triage the alert. Firewall rules, cloud security groups and access lists
are written in CIDR notation, and a single wrong prefix length can expose a whole network. You do not need to be a
network engineer, but you need to read these facts fluently.

## The simple explanation

**IP addresses.** An IPv4 address is 32 bits, written as four numbers from 0 to 255: `192.168.10.42`. IPv6 addresses
are 128 bits, written in hexadecimal: `2001:db8::1`.

**CIDR and subnets.** `192.168.10.0/24` means "the first 24 bits are the network, the rest identify hosts". Fewer
fixed bits means a bigger network:

```text
 192.168.10.0/24
 11000000.10101000.00001010 | 00000000
 <------ 24 network bits --> <8 host bits>  -> 2^8 = 256 addresses
 first: 192.168.10.0 (network)   last: 192.168.10.255 (broadcast)   usable: 254

 /32 = one address     /24 = 256     /16 = 65,536     /8 = 16,777,216     /0 = everything
```

**Special ranges** you will see constantly:

| Range | Meaning |
|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | private (RFC 1918) - inside homes and companies, not routed on the internet |
| `127.0.0.0/8`, `::1` | loopback - the machine itself |
| `169.254.0.0/16` | link-local - a machine that failed to get an address from DHCP |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `2001:db8::/32` | reserved for documentation and examples |
| everything else (mostly) | public internet addresses |

**Ports and protocols.** An IP address finds the machine; a **port** (0-65535) finds the program on it. Common ones:
22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 3389 Remote Desktop, 5432 PostgreSQL. A database port open to
the internet is a finding in almost every review.

**TCP** is connection-oriented and reliable: it starts with a three-way handshake and resends lost data. **UDP** just
sends datagrams with no handshake - faster, used for DNS queries, voice and video.

```text
 client                     server:443
   | ---- SYN --------------->  |   "can we talk?"
   | <--- SYN-ACK ------------  |   "yes, I am listening"
   | ---- ACK --------------->  |   connection open, data flows
```

**DNS** turns names into addresses. Record types: `A` (IPv4), `AAAA` (IPv6), `CNAME` (alias), `MX` (mail server),
`TXT` (text, used for email security records such as SPF and DMARC). Defenders watch DNS because malware has to look up
where to connect, and look-alike domains (`rnybank.example` for `mybank.example`) are used in phishing.

**HTTP status codes** tell you what happened to a request: `200` OK, `301/302` redirect, `400` bad request, `401` not
authenticated, `403` authenticated but not allowed, `404` not found, `429` too many requests (rate limited), `500`
server error, `503` service unavailable. Bursts of 401s suggest password guessing; many 404s on paths like
`/wp-admin` or `/.env` suggest an automated scanner; a sudden wave of 500s may mean someone found input that breaks
your code.

## Real-world analogy

An IP address is the street address of a building, and a port is the flat number inside it. A subnet is a
neighbourhood: `/24` is a small lane of 256 houses, `/16` is a whole district. Private addresses are internal room
numbers that mean nothing outside the building. DNS is the phone book that turns "Rahim's Pharmacy" into a street
address, and an HTTP status code is the note the shopkeeper hands back: "here you go", "show your ID first", "you are
not allowed in this room", "we are closed".

## Code example

Python's standard-library `ipaddress` module does the bit arithmetic for you - and rejects malformed input:

```python
import ipaddress

office = ipaddress.ip_network("192.168.10.0/24")
print("network:  ", office.network_address)
print("broadcast:", office.broadcast_address)
print("usable:   ", office.num_addresses - 2)

for text in ["192.168.10.42", "192.168.11.5", "127.0.0.1", "10.0.0.8", "11.22.33.44"]:
    ip = ipaddress.ip_address(text)
    print(f"{text:<14} in office: {str(ip in office):<5}  private: {str(ip.is_private):<5}  loopback: {ip.is_loopback}")

try:
    ipaddress.ip_address("192.168.10.300")
except ValueError as e:
    print("rejected:", e)
```

Output:

```text
network:   192.168.10.0
broadcast: 192.168.10.255
usable:    254
192.168.10.42  in office: True   private: True   loopback: False
192.168.11.5   in office: False  private: True   loopback: False
127.0.0.1      in office: False  private: True   loopback: True
10.0.0.8       in office: False  private: True   loopback: False
11.22.33.44    in office: False  private: False  loopback: False
rejected: '192.168.10.300' does not appear to be an IPv4 or IPv6 address
```

## Step-by-step walkthrough

1. `ip_network("192.168.10.0/24")` builds a network object. It is strict: `192.168.10.5/24` raises an error because
   host bits are set (pass `strict=False` to have it rounded down to the network).
2. `network_address` and `broadcast_address` are the first and last addresses; neither is given to a normal host.
3. `ip in office` is a real bit-level check, not a string comparison. `192.168.11.5` starts with "192.168.1" but is in
   a different /24 - string prefix checks get this wrong.
4. `is_private` is True for RFC 1918 addresses, and note that the module also counts loopback and other special
   ranges as private - so check `is_loopback` first if you need to tell them apart. Exact flags have shifted slightly
   between Python versions, which is why careful tools list the ranges they care about explicitly.
5. `11.22.33.44` is outside every special range, so it is public - traffic from it came from the internet.
6. `300` is not a valid octet, so `ip_address` raises `ValueError`. Validating addresses with the module, rather than
   a home-made regular expression, avoids a whole class of parsing bugs (it also rejects leading zeros such as
   `010.0.0.1`, which different tools used to interpret differently).

## Another worked example

The first example asked where one address is. A common review task asks the opposite: given the firewall rules of
your lab, which rules let too many machines reach a sensitive port? We judge each rule by its source network and port.

```python
import ipaddress

SENSITIVE = {22: "SSH", 3389: "Remote Desktop", 5432: "PostgreSQL"}
OFFICE = ipaddress.ip_network("192.168.10.0/24")

rules = [
    ("0.0.0.0/0", 443),
    ("0.0.0.0/0", 5432),
    ("192.168.10.0/26", 22),
    ("192.168.0.0/16", 3389),
]

for source, port in rules:
    net = ipaddress.ip_network(source)
    if port not in SENSITIVE:
        verdict = "ok (public service)"
    elif net.subnet_of(OFFICE):
        verdict = "ok (office only)"
    else:
        verdict = f"REVIEW: {net.num_addresses:,} addresses can reach {SENSITIVE[port]}"
    print(f"{source:<16} {port:<5} {verdict}")
```

What is new here:

* `subnet_of` asks whether one whole network fits inside another. `in` tests a single address.
* `num_addresses` turns a prefix length into a number a manager understands. `{:,}` adds the thousands separators.
* A private range can still be too wide: `192.168.0.0/16` is 65,536 addresses, far more than the office.
* The first and third rules print `ok (public service)` and `ok (office only)`. The second prints
  `REVIEW: 4,294,967,296 addresses can reach PostgreSQL` and the fourth
  `REVIEW: 65,536 addresses can reach Remote Desktop`.

## Common mistakes

* **Guessing ranges.** "172.x is private" is wrong: only 172.16.0.0 to 172.31.255.255 is.
* **Comparing addresses as strings.** `"10.0.0.10" < "10.0.0.9"` is True as text. Use `ipaddress` objects.
* **Opening `0.0.0.0/0` "for a minute".** That rule means the whole internet, and temporary rules are often forgotten.
* **Binding services to every interface.** A development database listening on `0.0.0.0` is reachable by anyone who
  can reach the machine; bind to `127.0.0.1` unless it really must be shared.
* **Confusing 401 and 403.** 401 means "who are you?"; 403 means "I know who you are, and the answer is no".
* **Trusting the source address blindly.** Behind a proxy or load balancer, the address in your log may be the proxy's,
  and headers such as `X-Forwarded-For` can be forged by the client unless your proxy sets them.

## Try it yourself

Three short drills. Write each one in the Playground with the `ipaddress` module.

1. **A tiny network.** Print the number of addresses in `10.0.0.0/30`.
   *Expected:* `4`.
2. **Find the network.** A host is configured as `192.168.10.77/26`. Use `ip_network(..., strict=False)` to print its
   network, then its broadcast address. *Expected:* `192.168.10.64/26`, then `192.168.10.127`.
3. **Which quarter?** Split `192.168.10.0/24` with `.subnets(new_prefix=26)` and print the one subnet that contains
   `192.168.10.200`. *Expected:* `192.168.10.192/26`.

Before you run each drill, work out the answer on paper with `2 ** (32 - prefix)`.

## Mini assignment

On your own computer, list the ports your machine is listening on (`netstat -an` on Windows, `ss -tuln` on Linux) and,
for each, write down the program, whether it listens on `127.0.0.1` or on all interfaces, and whether that is
necessary. Then write a Python script that reads a few lines of a made-up web log (`ip status path`) from stdin and
counts 401s and 404s per source address. Only inspect your own machine and your own data.

## Summary

* IPv4 is 32 bits; CIDR `/n` fixes the first n bits, leaving 2^(32-n) addresses.
* Know the private (10/8, 172.16/12, 192.168/16), loopback (127/8) and link-local (169.254/16) ranges.
* Ports identify programs; TCP is reliable and connection-based, UDP is fire-and-forget.
* DNS maps names to addresses and is a rich source of detection data.
* HTTP status codes in logs reveal guessing (401), scanning (404) and breakage (500).
* Use `ipaddress` for parsing and membership checks instead of string tricks.
