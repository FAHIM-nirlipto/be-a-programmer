---
id: net-dhcp-nat
title: DHCP and NAT
module: net-dhcp-nat
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [net-routing]
objectives:
  - Follow the four DHCP messages and name the settings that a client receives.
  - Calculate lease renewal times and choose a pool size and lease time that fit the users.
  - Trace a packet through NAT with port translation in both directions.
  - Explain what NAT breaks, what port forwarding does, and why NAT does not replace a firewall.
challenges: [net-dhcp-nat-ch-empty-pool, net-dhcp-nat-ch-wrong-gateway]
quiz:
  - type: choice
    question: "What is the correct order of the messages when a new laptop gets an address?"
    options:
      - "Request, Offer, Discover, Acknowledge"
      - "Discover, Offer, Request, Acknowledge"
      - "Offer, Discover, Acknowledge, Request"
      - "Discover, Request, Offer, Acknowledge"
    answer: 1
    explanation: "The client looks for servers (Discover), servers propose an address (Offer), the client asks for one of them (Request), and that server confirms (Acknowledge)."
  - type: choice
    question: "A PC shows the address 169.254.83.12 and cannot open any website. What does that tell you?"
    options:
      - "The PC has a public address from the provider"
      - "The DNS server of the PC is wrong, but everything else works"
      - "The router has run out of NAT ports"
      - "The PC did not get an answer from a DHCP server and gave itself a link-local address"
    answer: 3
    explanation: "169.254.0.0/16 is the IPv4 link-local range. Routers do not forward it, so the PC can reach at most its neighbours on the same link."
  - type: output
    question: What does this print?
    code: |
      lease_hours = 8
      start = 9
      print(start + lease_hours * 0.5, start + lease_hours * 0.875, start + lease_hours)
    answer: "13.0 16.0 17"
    explanation: "With the default values, the client renews at 50% of the lease (13:00) with its own server, from 87.5% on (16:00) it asks any server, and at 17:00 it must stop using the address."
  - type: choice
    question: "Two PCs behind one router both use source port 50000 to contact the same web server. How does the router tell the answers apart?"
    options:
      - "It gives each of the two flows its own public port and remembers both in its table"
      - "It reads the private address in the HTTP headers"
      - "It sends every answer to both PCs"
      - "It asks the web server for the MAC address"
    answer: 0
    explanation: "Port translation makes the pair of public address and public port unique. The table leads each answer back to the right private address and port."
  - type: output
    question: What does this print?
    code: |
      table = {40001: "192.168.1.10:50000", 40002: "192.168.1.11:50000"}
      for port in (40002, 40003):
          print(port, table.get(port, "dropped"))
    answer: |
      40002 192.168.1.11:50000
      40003 dropped
    explanation: "Nobody inside opened a flow with public port 40003, so the router has no entry and does not know where to send the packet."
  - type: choice
    question: "You want customers on the internet to reach a web server at 192.168.1.20 behind your router. What do you need?"
    options:
      - "A longer DHCP lease for the server"
      - "Nothing, private addresses are reachable from everywhere"
      - "A fixed address for the server and a port forwarding rule on the router"
      - "A second default gateway on the server"
    answer: 2
    explanation: "Without a rule, new connections from outside find no NAT entry. The rule sends, for example, public port 443 to 192.168.1.20:443, and that address must not change."
  - type: choice
    question: "The WAN side of your home router shows the address 100.70.4.9. A website reports that you come from 203.0.113.80. What follows?"
    options:
      - "The website is wrong"
      - "Your provider translates addresses once more, so port forwarding on your own router is not enough"
      - "Your router has been attacked"
      - "Your PC uses IPv6"
    answer: 1
    explanation: "100.64.0.0/10 is shared address space for carrier-grade NAT. The public address belongs to the provider's NAT device, where you cannot create a rule."
exercise:
  prompt: >
    This NAT table is wrong: the router remembers only the private port. When two PCs use the same source port, the second one
    takes over the entry of the first. Change the key so that both PCs get their own public port. The program must print
    `40001 40002 40001`.
  language: python
  starter: |
    table = {}
    next_port = 40001

    def translate(ip, port):
        global next_port
        key = port
        if key not in table:
            table[key] = next_port
            next_port += 1
        return table[key]

    a = translate("192.168.1.10", 50000)
    b = translate("192.168.1.11", 50000)
    again = translate("192.168.1.10", 50000)
    print(a, b, again)
  expectedOutput: "40001 40002 40001"
  hint: A flow from inside is identified by the address and the port together. A tuple can be a dictionary key.
  solution: |
    table = {}
    next_port = 40001

    def translate(ip, port):
        global next_port
        key = (ip, port)
        if key not in table:
            table[key] = next_port
            next_port += 1
        return table[key]

    a = translate("192.168.1.10", 50000)
    b = translate("192.168.1.11", 50000)
    again = translate("192.168.1.10", 50000)
    print(a, b, again)
---

## Why it matters

You walk into a café in Sylhet, tap on the Wi-Fi name, and a few seconds later a page opens. You did not type an address,
a mask or a gateway, and forty other guests share one public address with you. **DHCP** did the first part, **NAT** the second.

Both work silently until they do not. "Connected, no internet", "it works for me but not for my colleague", "nobody
can reach my server from outside": very often one of these two is behind it. If you know the messages and the table, you
find the reason in minutes.

## The simple explanation

**DHCP** (Dynamic Host Configuration Protocol) hands out settings to devices. A new device has no address yet, so it calls
into the whole local network. The dialogue has four messages, and their initials form the word **DORA**:

1. **Discover**, client to everybody: "Is there a DHCP server?" The source is `0.0.0.0`, the target `255.255.255.255`.
2. **Offer**, server: "You could have 192.168.1.23."
3. **Request**, client to everybody: "I take the offer of *this* server." Other servers hear it and withdraw theirs.
4. **Acknowledge**, server: "Confirmed. It is yours for 8 hours."

The client uses UDP port 68, the server port 67. The answer contains more than an address: the subnet mask, the default
gateway, the DNS servers and the **lease time**.

**The lease.** An address is only lent. By default the client asks its own server for an extension at 50% of the time (T1). If
it hears nothing, from 87.5% on (T2) it asks any server. Without an answer, it must give the address up at the end:

```text
 lease 8 h, start 09:00
 T1 = 0.5   x 8 h = 4 h  -> 13:00  renew with the same server
 T2 = 0.875 x 8 h = 7 h  -> 16:00  ask any server
 end          8 h        -> 17:00  stop using the address
```

**Reservation.** Printers and servers should always have the same address. In the DHCP server you bind an address to the
MAC address of the device. You still manage everything in one place.

**Relay.** A broadcast does not cross a router. In a company with ten VLANs, you do not need ten servers. The router in each VLAN
runs a *relay agent*, which passes the messages on to a central server and tells it from which subnet they came.

**NAT** (Network Address Translation) exists because public IPv4 addresses are scarce. Inside, everybody uses private
addresses, which routers on the internet do not forward. The home router replaces the private source address with its one public
address. To keep the flows apart, it also translates the **port**. The exact name is NAPT, and many people say PAT. For
every flow, the router writes a line in its table, and with this line the answer finds its way back.

**From outside to inside** there is no line in the table for a new connection. If you run a server, you add a rule by hand:
**port forwarding**, for example "public port 443 goes to 192.168.1.20:443".

**Carrier-grade NAT.** Many providers do not even give you a public address. They use the shared range `100.64.0.0/10`
between your router and their own, larger NAT device. Then hundreds of customers may share an address, and port
forwarding on your router has no effect.

## Real-world analogy

DHCP is the reception of a hotel. You ask for a room, get a proposal, accept it, and receive the key with the date of departure.
If you want to stay, you extend in time. If you leave without a word, the room stays blocked until the booked date.

NAT is the telephone exchange of an office. All 200 employees call out with one number. The operator notes "line 7: Ms.
Sultana, third floor" and connects the reply. If a stranger calls without an extension, she does not know whom to put
through, unless there is a rule: "questions about orders always go to extension 20". That is port forwarding.

## Visual explanation

```text
 private network 192.168.1.0/24              router                     internet
                                       public 203.0.113.5
 PC-A 192.168.1.10:50000 ----+                                        web server
                             +----> [  NAT table  ] ---------------->  198.51.100.80:443
 PC-B 192.168.1.11:50000 ----+

 NAT table        private side             public side
                  192.168.1.10:50000  <->  203.0.113.5:40001
                  192.168.1.11:50000  <->  203.0.113.5:40002

 out    source 192.168.1.11:50000   becomes   source 203.0.113.5:40002
 back   target 203.0.113.5:40002    becomes   target 192.168.1.11:50000
```

## Code example

The router's table needs two directions: from inside to outside, and back.

```python
PUBLIC = "203.0.113.5"
to_public = {}      # (private ip, private port) -> public port
to_private = {}     # public port -> (private ip, private port)
next_port = 40001

def outgoing(ip, port):
    global next_port
    flow = (ip, port)
    if flow not in to_public:
        to_public[flow] = next_port
        to_private[next_port] = flow
        next_port += 1
    return f"{PUBLIC}:{to_public[flow]}"

def incoming(port):
    if port not in to_private:
        return "dropped, no entry"
    ip, private_port = to_private[port]
    return f"{ip}:{private_port}"

print("A goes out as", outgoing("192.168.1.10", 50000))
print("B goes out as", outgoing("192.168.1.11", 50000))
print("A again      ", outgoing("192.168.1.10", 50000))
print("answer 40002 ->", incoming(40002))
print("stranger 8080 ->", incoming(8080))

to_private[443] = ("192.168.1.20", 443)      # port forwarding, written by the administrator
print("visitor 443 ->", incoming(443))
```

Output:

```text
A goes out as 203.0.113.5:40001
B goes out as 203.0.113.5:40002
A again       203.0.113.5:40001
answer 40002 -> 192.168.1.11:50000
stranger 8080 -> dropped, no entry
visitor 443 -> 192.168.1.20:443
```

## Step-by-step walkthrough

1. `flow = (ip, port)` identifies the sender. The port alone is not enough, because A and B both use 50000.
2. For a new flow the router takes the next free public port and writes **both** dictionaries.
3. When A sends again, the entry already exists. The public port stays 40001, so the web server sees one connection.
4. `incoming(40002)` looks into the second dictionary and finds B. The web server never learns the private address.
5. Port 8080 has no entry. Nobody inside asked for this packet, so the router has no place to send it.
6. The line for 443 is a permanent entry, made by a person. That is all port forwarding does.

A real router also stores the protocol (TCP or UDP) and often the address of the other side. And it deletes entries after a
quiet time, because ports are limited.

## Another worked example

The café in Sylhet has a pool of 100 addresses, and 20 guests arrive every hour for 10 hours. A guest stays for one hour and
leaves without saying goodbye, so the address stays blocked until the lease ends. We count the busiest moment for
different lease times.

```python
POOL = 100
STAY = 60                                   # minutes in the cafe
arrivals = [3 * i for i in range(200)]      # one guest every 3 minutes, 10 hours

def blocked_until(arrival, lease):
    end = arrival + lease
    renew = arrival + lease / 2             # T1: the client extends while it is present
    while renew < arrival + STAY:
        end = renew + lease
        renew += lease / 2
    return end

for lease in (30, 120, 1440):
    ends = [blocked_until(a, lease) for a in arrivals]
    busiest = max(sum(1 for a, e in zip(arrivals, ends) if a <= now < e) for now in arrivals)
    verdict = "fits" if busiest <= POOL else "pool is empty, guests get nothing"
    print(f"lease {lease:>4} min: {busiest:>3} addresses needed, {verdict}")
```

What is new here:

* It is not only the number of guests that counts, but also how long an address stays blocked after they have gone.
* The program prints `25`, `40` and `200` addresses for leases of 30, 120 and 1440 minutes. Only the last one does not fit.
* Check the middle case by hand: a guest with a 120-minute lease leaves before the first renewal at minute 60. The address
  is blocked for 120 minutes, and in this time 120 / 3 = 40 guests arrive.
* A very short lease is not free either: every device renews more often. For a café one or two hours is sensible, for an
  office with fixed staff a day or more.

## Common mistakes

* **Fixed addresses inside the pool.** Somebody types 192.168.1.50 into a printer while DHCP hands out .50 too. Two devices
  then have one address, and both work only sometimes. Use a reservation, or keep fixed addresses outside the pool.
* **A second DHCP server by accident.** A private Wi-Fi router plugged into the office network with a LAN port answers DHCP
  requests too. Some PCs get a wrong gateway. Managed switches can block this with *DHCP snooping*.
* **"NAT protects us, we need no firewall."** NAT drops unknown packets only because it has no table entry. It checks nothing
  that is started from inside, and IPv6 normally works without NAT. Rules belong in a firewall.
* **Testing port forwarding from inside.** Many routers do not translate a request from the inside to their own public
  address. Test from a mobile connection before you change more settings.
* **Forgetting that idle entries disappear.** A quiet connection can lose its NAT entry, and then nothing arrives any more.
  Programs with long connections therefore send small keep-alive messages.
* **Blocking by public IP address.** Behind one address there may be a whole campus or, with carrier-grade NAT,
  hundreds of families.

## Try it yourself

1. **Lease on paper.** A lease lasts 24 hours and starts on Monday at 10:00. When are T1, T2 and the end?
   *Expected:* `Monday 22:00`, `Tuesday 07:00`, `Tuesday 10:00`.
2. **Read the table.** In the first program, add a third call `outgoing("192.168.1.10", 50001)` after "A again". Which public
   port does it get, and why not 40001? *Expected:* `203.0.113.5:40003`, because another source port is another flow.
3. **A bigger crowd.** In the second program, let a guest arrive every minute for 10 hours (`arrivals = list(range(600))`)
   and look at the lease of 120 minutes. *Expected:* `120 addresses needed`, so the pool is empty.

For the last one, think first: which number in the hand calculation changes?

## Mini assignment

Look at your own connection. Do not change anything in a network that is not yours.

1. Find your address, mask, gateway, DNS server and, if shown, the lease times: `ipconfig /all` on Windows, `ip addr`,
   `ip route` and `resolvectl status` on many Linux systems.
2. Compare your address with the one a "what is my IP" page shows. If you may open your router's page, note its WAN address
   as well. Is there NAT once, twice, or not at all?
3. Plan DHCP for a coaching centre with 3 printers, 12 staff PCs and about 60 students who change every two hours. Write down
   the subnet, the pool, the reservations and the lease times with a reason for each.

## Summary

* DHCP uses Discover, Offer, Request, Acknowledge and delivers address, mask, gateway, DNS servers and lease time.
* Clients renew at 50% of the lease. An address stays blocked until the lease ends, even if the device has gone.
* A 169.254.x.x address means that no DHCP server answered.
* NAT with port translation maps each private address and port to one public port, and the table leads the answers back.
* New connections from outside need port forwarding, and behind carrier-grade NAT even that is not enough.
* Next you will look inside the flows themselves: ports, connections and reliable delivery with TCP and UDP.
