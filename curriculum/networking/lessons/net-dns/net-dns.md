---
id: net-dns
title: DNS
module: net-dns
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [net-tcp-udp]
objectives:
  - Follow a name from your computer through the resolver, the root and the TLD to the authoritative server.
  - Choose the right record type and avoid the typical CNAME and MX mistakes.
  - Calculate how long an old answer can survive in caches.
  - Move a service to a new address without an outage and check the change with dig.
challenges: [net-dns-ch-immortal-cache, net-dns-ch-missing-shop, net-dns-ch-follow-the-question]
quiz:
  - type: choice
    question: "Your laptop asks the resolver of the provider for www.example.com. Nobody has asked for this name before. Who knows the final answer?"
    options:
      - "The root servers, because they store all names of the internet"
      - "The servers for .com, because the name ends with .com"
      - "The authoritative servers of example.com"
      - "The default gateway"
    answer: 2
    explanation: "Root and TLD servers only refer the resolver to the next responsible servers. The records of example.com are on its own authoritative servers."
  - type: choice
    question: "An A record had a TTL of 86400 seconds. You change the address now. What is true?"
    options:
      - "Some resolvers may give out the old address for up to 24 more hours"
      - "All users get the new address at once"
      - "All users keep the old address for exactly 24 hours"
      - "The change is only valid after a restart of the web server"
    answer: 0
    explanation: "Each resolver keeps its copy until its own time runs out. One that asked a minute ago keeps the old answer for almost a day, another one asks again right now."
  - type: output
    question: What does this print?
    code: |
      fetched_at = 1000
      ttl = 300
      for now in (1100, 1299, 1300):
          left = fetched_at + ttl - now
          print(now, "cache" if left > 0 else "ask again")
    answer: |
      1100 cache
      1299 cache
      1300 ask again
    explanation: "The copy is valid for 300 seconds. At 1300 the remaining time is 0, and a TTL of 0 must not be served from the cache any more."
  - type: choice
    question: "You want example.com itself (without www) to be an alias for shop.example.net and create a CNAME for it. Why does this not work?"
    options:
      - "A CNAME may only point to an IP address"
      - "A CNAME must point to a name in the same domain"
      - "CNAME records have been removed from DNS"
      - "Where a CNAME is, no other records are allowed, but example.com needs at least SOA and NS records"
    answer: 3
    explanation: "This is a rule of RFC 1034. For the bare domain, use A and AAAA records, or a special function of your DNS provider that resolves the target itself."
  - type: choice
    question: "Which record tells other mail servers where to deliver mail for info@example.com?"
    options:
      - "The A record of example.com, always"
      - "The MX record of example.com"
      - "The PTR record of info"
      - "The CNAME record of mail"
    answer: 1
    explanation: "MX names the mail servers with a preference number, and the smallest number is tried first. Only if there is no MX record at all does a sender try the address of the domain itself."
  - type: output
    question: What does this print?
    code: |
      name = "api.shop.example.com"
      labels = name.split(".")
      for i in range(len(labels) - 1, -1, -1):
          print(".".join(labels[i:]))
    answer: |
      com
      example.com
      shop.example.com
      api.shop.example.com
    explanation: "DNS names are read from right to left: first the top-level domain, then the domain, then its subdomains."
  - type: choice
    question: "You opened new.example.com a minute too early and got NXDOMAIN. Now the record exists, but you still get NXDOMAIN, while a colleague already sees it. Why?"
    options:
      - "The record has a wrong type"
      - "Your resolver has cached the negative answer for a while"
      - "Your colleague uses HTTP/3"
      - "NXDOMAIN means that the server is overloaded"
    answer: 1
    explanation: "\"This name does not exist\" is stored too. The SOA record of the zone limits for how long. Create the record first and test it afterwards."
exercise:
  prompt: >
    A record has a TTL of 86400 seconds. The plan is to lower it to 300, wait, and then change the address. The program
    calculates the waiting times, but it has mixed up the two TTL values. Before the change you must wait until no resolver has the old
    TTL any more. After the change, the old address may live as long as the new TTL. Repair it so that it prints
    `wait 24.0 h before the change` and `keep the old server 5.0 min after it`.
  language: python
  starter: |
    old_ttl = 86400
    new_ttl = 300
    before = new_ttl
    after = old_ttl
    print("wait", before / 3600, "h before the change")
    print("keep the old server", after / 60, "min after it")
  expectedOutput: |
    wait 24.0 h before the change
    keep the old server 5.0 min after it
  hint: A resolver that asked one second before you lowered the TTL still works with the old value.
  solution: |
    old_ttl = 86400
    new_ttl = 300
    before = old_ttl
    after = new_ttl
    print("wait", before / 3600, "h before the change")
    print("keep the old server", after / 60, "min after it")
---

## Why it matters

People remember names, sockets need addresses. Between the two stands DNS, the Domain Name System. Almost every action in
a program begins with a DNS question: opening a page, calling an API, connecting to a database, delivering a mail. If the
answer is wrong or late, everything looks broken, although every server is running.

DNS also decides how a move goes. A company changes its hosting, changes the address in DNS, switches off the old server, and
half of the customers see an error until the next day. With one hour of planning, nobody would have noticed. You will
learn this plan here.

## The simple explanation

**A distributed directory.** No single server knows all names. The names form a tree that is read from right to left:
the root, then `com` or `bd` (top-level domains, TLD), then `example.com`, then `www.example.com`. Each part of the tree
that is managed separately is a **zone**. The owner of a zone runs **authoritative servers** with the true records.

**Four roles in one question:**

1. The **stub resolver** in your operating system. It only asks and waits. Before that, it looks into its own cache and the `hosts` file.
2. The **recursive resolver**, run by your provider, your company or a public service. It does the work and stores answers.
3. The **root** and **TLD** servers. They do not know the address, but they name the next responsible servers.
4. The **authoritative server** of the domain. It gives the final answer.

**Record types you need every day:**

| Type | Answers the question | Example value |
|---|---|---|
| `A` / `AAAA` | Which IPv4 / IPv6 address? | `203.0.113.10` / `2001:db8::10` |
| `CNAME` | What is the real name of this alias? | `shops.example.net.` |
| `MX` | Which server takes the mail? | `10 mail.example.com.` |
| `NS` | Which servers are responsible for the zone? | `ns1.example.com.` |
| `TXT` | Free text, for example SPF for mail | `"v=spf1 mx -all"` |
| `PTR` | Which name belongs to this address (reverse)? | `mail.example.com.` |
| `SOA` | Basic data of the zone | serial number, times |

**Caching and TTL.** Each record has a TTL in seconds. A resolver may keep the answer for this time. A long TTL means fewer
questions and quick answers, a short one means that changes arrive sooner. "This name does not exist" (NXDOMAIN) is
stored too. How long is limited by the SOA record.

People say "DNS needs 48 hours to *propagate*". But nothing is spread. Old copies simply expire, and you can calculate when:

```text
 TTL 3600 s = 1 h.   You change the record at 10:20.
 Resolver A asked at 09:50  -> copy valid until 10:50  -> old answer for 30 more minutes
 Resolver B asked at 10:19  -> copy valid until 11:19  -> old answer for 59 more minutes
 Worst case: asked just before 10:20 -> until 11:20 = time of change + old TTL
```

**The transport.** Questions normally travel over UDP port 53. If an answer is too big, it comes back marked as truncated, and the
client asks again over TCP port 53. So a firewall must allow both. Classic DNS is not encrypted. DNS over TLS (port 853) and
DNS over HTTPS hide the questions from people in between. **DNSSEC** solves another problem: it signs records, so that a
resolver notices forged answers, but it does not hide anything.

## Real-world analogy

You look for a house in a village in Kurigram. At the national post office, they say: "I do not know the house, but the
district office in Kurigram is responsible." There you hear: "Ask the union office." The union office knows the house. You are the
recursive resolver, and the friend who sent you is the stub resolver.

You write the address in your notebook with the remark "valid for one month". The next friend gets the answer from the notebook at once. If
the family moves in the meantime, the notebook is wrong until the month is over. The village has done nothing wrong, your copy is just old.

## Visual explanation

```text
 laptop            resolver of the provider
   |  www.example.com?  |
   |------------------->|  cache empty
   |                    |---- www.example.com? ---> root          "ask the servers of com"
   |                    |---- www.example.com? ---> com servers   "ask ns1.example.com"
   |                    |---- www.example.com? ---> ns1           "A 203.0.113.10, TTL 300"
   |                    |  stores the answer for 300 s
   |<-------------------|
   |  203.0.113.10      |
   |                    |
   |  the next customer who asks within 300 s gets the answer from the cache
```

## Code example

This program plays the recursive resolver. Each server knows only its own part, and a referral (`NS`) leads to the next one.

```python
servers = {
    "root": {"com": ("NS", "com-server")},
    "com-server": {"example.com": ("NS", "example-server")},
    "example-server": {
        "example.com": ("A", "203.0.113.10"),
        "www.example.com": ("CNAME", "example.com"),
    },
}

def ask(server, name):
    zone = servers[server]
    if name in zone:
        return zone[name]
    labels = name.split(".")
    for i in range(1, len(labels)):
        parent = ".".join(labels[i:])
        if parent in zone and zone[parent][0] == "NS":
            return zone[parent]
    return ("NXDOMAIN", "-")

def resolve(name):
    server = "root"
    while True:
        kind, value = ask(server, name)
        print(f"  {server:<14} {name:<17} -> {kind} {value}")
        if kind == "NS":
            server = value
        elif kind == "CNAME":
            name, server = value, "root"
        else:
            return value

print("result:", resolve("www.example.com"))
print("result:", resolve("shop.example.com"))
```

Output:

```text
  root           www.example.com   -> NS com-server
  com-server     www.example.com   -> NS example-server
  example-server www.example.com   -> CNAME example.com
  root           example.com       -> NS com-server
  com-server     example.com       -> NS example-server
  example-server example.com       -> A 203.0.113.10
result: 203.0.113.10
  root           shop.example.com  -> NS com-server
  com-server     shop.example.com  -> NS example-server
  example-server shop.example.com  -> NXDOMAIN -
result: -
```

## Step-by-step walkthrough

1. `ask` first looks for the exact name. If it is not there, it looks for a responsible parent zone, and returns the referral.
2. `resolve` starts at the root and follows the referrals. The laptop sees none of this.
3. For `www.example.com` the answer is a CNAME, an alias. The resolver must now look for the **other** name. Here it starts again
   at the root. A real resolver has just learned the way and goes straight to the right server.
4. `shop.example.com` leads to the authoritative server too, but it has no such record. Only this server may say NXDOMAIN, because
   it is responsible for the zone.

With `dig` you ask the same questions on a real network:

```bash norun
dig www.example.com A                    # ask your normal resolver
dig @ns1.example.com www.example.com A   # ask the authoritative server directly
dig +trace www.example.com               # follow the way from the root yourself
dig example.com MX +short                # only the values
```

A shortened example answer. The number `212` is the time that is left in the cache of the resolver:

```text
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 41873
;; ANSWER SECTION:
www.example.com.     212    IN   CNAME   example.com.
example.com.         212    IN   A       203.0.113.10
```

## Another worked example

Now the time comes into play. The address changes at second 1200. When does a customer behind a caching resolver notice?

```python
history = [(0, "192.0.2.10", 3600), (1200, "198.51.100.7", 3600)]   # since when, address, ttl

def authoritative(now):
    valid = [entry for entry in history if entry[0] <= now]
    return valid[-1][1], valid[-1][2]

cached_address, expires = None, 0
for now in (600, 1190, 1300, 4100, 4200, 4300):
    if now >= expires:
        cached_address, ttl = authoritative(now)
        expires = now + ttl
        source = "asked"
    else:
        source = "cache"
    truth = authoritative(now)[0]
    note = "" if truth == cached_address else "  <- old address!"
    print(f"{now:>5}  {cached_address:<13} {source}{note}")
```

What is new here:

* The program compares the cached answer with the truth on the authoritative server.
* At 600 the resolver asks and may keep the answer until 600 + 3600 = 4200. The lines for 1300 and 4100 end with
  `<- old address!`, although the change happened at 1200.
* At exactly 4200 the copy has expired, the resolver asks, and the customer gets `198.51.100.7`.
* **The safe plan** follows from this. Lower the TTL to 300 and wait for the *old* TTL (here one hour). Then change the
  address. Keep both servers running for at least five more minutes, better until the old one gets no more requests. At the end, raise the TTL again.

## Common mistakes

* **Lowering the TTL at the same moment as changing the address.** Resolvers have already stored the old record with the old TTL. The
  new, short TTL helps only those who ask afterwards.
* **Switching off the old server at once.** Some programs keep addresses even longer than the TTL allows. Look at the old
  server's log before you stop it.
* **CNAME beside other records.** A name with a CNAME may have no other data. The bare domain therefore cannot be a CNAME.
* **MX pointing to an alias.** The target of an MX record must be a name with its own A or AAAA record, not a CNAME.
* **Forgetting the dot in a zone file.** `shops.example.net` without a dot at the end is completed to
  `shops.example.net.example.com.`.
* **Testing only with your own resolver.** Ask the authoritative server as well. If it is right and your resolver is not, you only have to wait.
* **Suspecting the server when the name fails.** If the connection works by address but not by name, look at DNS first.

## Try it yourself

1. **Calculate the worst case.** The TTL is 14400 seconds, and the address changes at 22:00. Until when can somebody see the old one?
   *Expected:* `02:00` the next day.
2. **Add a record.** In the first program, add `"shop.example.com": ("CNAME", "www.example.com")`. How many lines does the search for
   `shop.example.com` print before the result? *Expected:* `9`, three for each of the three names.
3. **Plan backwards.** The move should happen on Friday at 20:00, and the TTL is 86400. When must you lower the TTL at the latest?
   *Expected:* `Thursday 20:00`.

A plan in DNS always starts from the old TTL, because the caches of others are already working with it.

## Mini assignment

A school moves its website from `192.0.2.50` to `203.0.113.50`. The mail stays with the same provider. TTL of all records: 43200.

1. Write the zone as a small table: bare domain, `www`, mail, name servers. Mark which records change.
2. Write a time plan with date and time for each step: lower the TTL, change, check, switch off, raise the TTL.
3. Write down the three `dig` commands with which you check the change, and what you expect to see.
4. Use `dig` or `nslookup` on a domain that you like. Which types of records does it have, and how long are the TTLs? Only read, change nothing.

## Summary

* DNS is a tree of zones. Resolvers follow referrals from the root to the authoritative servers.
* A and AAAA give addresses, CNAME an alias, MX the mail servers, NS the responsible servers.
* Answers live in caches until their TTL ends, even the answer "does not exist".
* Worst case for an old answer: time of the change plus the old TTL. So lower the TTL early, then change, then switch off.
* Compare the resolver with the authoritative server before you blame anything.
* Next you will use the address: HTTP, TLS and other application protocols.
