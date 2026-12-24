---
id: fund-networking
title: "Basic Networking: IP, DNS, Ports and localhost"
module: fund-networking
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-http-json]
objectives:
  - Explain what an IP address is and tell IPv4 from IPv6, public from private.
  - Describe how DNS turns a domain name into an IP address.
  - Explain ports and why one computer can run many servers at once.
  - Use localhost and 127.0.0.1 to reach programs on your own machine.
challenges: [fund-networking-ch-ports]
quiz:
  - type: choice
    question: What does DNS do?
    options:
      - "Encrypts your traffic"
      - "Translates a name like example.com into an IP address"
      - "Assigns ports to programs"
      - "Speeds up downloads"
    answer: 1
    explanation: DNS is the internet's phone book - it looks up the IP address for a domain name.
  - type: choice
    question: Your Spring Boot app runs on your laptop on port 8080. Which address opens it in your browser?
    options: ["http://8080.localhost", "http://localhost:8080", "http://127.0.0.1/8080", "http://www.8080.com"]
    answer: 1
    explanation: The host comes first (localhost), then a colon and the port number.
  - type: output
    question: What does this print?
    code: |
      import ipaddress
      ip = ipaddress.ip_address("192.168.1.10")
      print(ip.is_private)
    answer: "True"
    explanation: 192.168.x.x is a private range used inside home and office networks.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlparse
      u = urlparse("https://shop.example.com:8443/cart")
      print(u.hostname, u.port)
    answer: "shop.example.com 8443"
    explanation: urlparse splits the URL; the hostname is the name part and the explicit port is 8443.
  - type: choice
    question: Why can a single server run a web server and a database at the same time?
    options:
      - "Because they have different IP addresses"
      - "Because each program listens on its own port"
      - "Because DNS separates them"
      - "It cannot - you need two computers"
    answer: 1
    explanation: One IP address, many ports. For example the web server on 443 and PostgreSQL on 5432.
  - type: output
    question: What does this print?
    code: |
      from urllib.parse import urlparse
      u = urlparse("http://localhost/api/users")
      print(u.port, u.port or 80)
    answer: "None 80"
    explanation: The URL does not name a port, so u.port is None and the default HTTP port 80 is used instead.
  - type: choice
    question: Your app runs on port 8080 and listens only on 127.0.0.1. A friend on the same Wi-Fi types your laptop's address with port 8080. What happens?
    options:
      - "It works, because you are on the same Wi-Fi"
      - "The connection fails, because the app accepts connections only from your own machine"
      - "DNS changes the address automatically"
      - "Your friend sees the app on port 80 instead"
    answer: 1
    explanation: 127.0.0.1 is the loopback address. A program listening only there cannot be reached from any other device.
---

## Why it matters

The moment you build anything beyond a single script, you meet networking. "The app cannot connect to the
database", "port 8080 is already in use", "it works on my machine but not on the server", "DNS has not propagated
yet" - these are daily sentences in a developer's life. You do not need to be a network engineer, but you do need a
clear picture of how one program finds another. That picture has four pieces: **IP addresses**, **DNS**,
**ports** and **localhost**.

## The simple explanation

**IP address** - every device on a network has an address so data can be delivered to it, just as every house has
a postal address.

* **IPv4** looks like `142.250.183.14`: four numbers from 0 to 255. There are only about 4.3 billion of them, which
  is not enough for the world.
* **IPv6** looks like `2001:db8::8a2e:370:7334`: much longer, with practically unlimited addresses.
* **Private** addresses such as `192.168.x.x`, `10.x.x.x` and `172.16.x.x - 172.31.x.x` are used inside a home or
  office. Your router has one **public** address on the internet and shares it among all your devices.

**DNS** (Domain Name System) - humans remember `github.com`, computers need an IP address. When you type a name,
your computer asks a DNS resolver "what is the IP of github.com?" and gets back a number. Answers are cached for a
while (the *TTL*, time to live), which is why a DNS change can take minutes or hours to reach everyone.

**Port** - an IP address gets the data to the right *computer*; the **port** gets it to the right *program* on
that computer. A port is a number from 0 to 65535. Some are well known:

| Port | Usually used by |
|---|---|
| 22 | SSH (remote terminal) |
| 80 | HTTP |
| 443 | HTTPS |
| 3306 | MySQL |
| 5432 | PostgreSQL |
| 1521 | Oracle Database |
| 8080 | common choice for development web servers (Spring Boot default) |
| 5173 | Vite dev server (React front-ends) |

Only one program can *listen* on a given port at a time. That is why you sometimes see "Address already in use".

**localhost** - a special name that always means "this same computer". It resolves to `127.0.0.1` (IPv4) or `::1`
(IPv6). Traffic to localhost never leaves your machine, which makes it perfect for development.

**TCP and UDP** - the two common ways to send data. TCP is reliable and ordered (web, databases, email); UDP is fast
but may lose packets (video calls, games, DNS lookups).

## Real-world analogy

Imagine a large apartment building. The **street address** of the building is the IP address. Each **flat
number** inside is a port: the post office (the network) delivers a letter to the building, and the flat number
decides whether it reaches the web server living in flat 443 or the database in flat 5432. **DNS** is the city
directory where you look up "Rahman Family" and find "House 12, Road 5". And **localhost** is writing "to myself"
on a note and leaving it on your own desk - it never goes to the post office at all.

## Visual explanation

```text
 You type: https://shop.example.com/cart

 1. DNS lookup        shop.example.com  --->  [DNS resolver]  --->  203.0.113.25
 2. Connect           your laptop 192.168.1.10:53122  ===TCP===>  203.0.113.25:443
 3. HTTPS request     GET /cart
 4. Response          200 OK + HTML

 Inside the server 203.0.113.25:
   port 443  -> web server (nginx)
   port 8080 -> Java application (only reachable from inside)
   port 5432 -> PostgreSQL       (only reachable from inside)
```

## Code example

The standard library can analyse addresses and URLs without touching the network.

```python
import ipaddress
from urllib.parse import urlparse

DEFAULT_PORTS = {"http": 80, "https": 443}

urls = [
    "https://shop.example.com/cart",
    "http://localhost:8080/api/health",
    "http://192.168.1.20:5173/",
]

for text in urls:
    u = urlparse(text)
    port = u.port or DEFAULT_PORTS[u.scheme]
    print(f"{u.hostname:18} port {port:5}  path {u.path}")

print()
for addr in ["127.0.0.1", "192.168.1.20", "10.0.0.5", "8.8.8.8", "::1"]:
    ip = ipaddress.ip_address(addr)
    kind = "loopback" if ip.is_loopback else "private" if ip.is_private else "public"
    print(f"{addr:13} IPv{ip.version}  {kind}")

network = ipaddress.ip_network("192.168.1.0/24")
print()
print("Addresses in", network, "=", network.num_addresses)
print("Is 192.168.1.77 inside?", ipaddress.ip_address("192.168.1.77") in network)
```

Looking up a real name needs the network, so this part is `norun`:

```python norun
import socket
print(socket.gethostbyname("example.com"))   # asks DNS, prints an IPv4 address
print(socket.gethostbyname("localhost"))     # 127.0.0.1 - no network needed for this one
```

## Step-by-step walkthrough

1. `urlparse(text)` splits a URL into parts: `scheme` (`https`), `hostname`, `port`, `path`.
2. `u.port` is `None` when the URL does not say a port, so `u.port or DEFAULT_PORTS[u.scheme]` falls back to 443
   for HTTPS and 80 for HTTP - exactly what a browser does.
3. The f-string `{u.hostname:18}` pads the name to 18 characters so the columns line up.
4. `ipaddress.ip_address(addr)` checks that the text is a valid IP and returns an object that knows its `version`
   (4 or 6) and whether it is loopback (`127.0.0.1`, `::1`) or private.
5. `ip_network("192.168.1.0/24")` describes a whole range. `/24` means the first 24 bits are fixed, leaving 8 bits
   = 256 addresses. This "CIDR" notation appears constantly in cloud and Docker settings.
6. `in network` checks membership - the same question a firewall rule asks.

## Another worked example

Before starting a project's services on one machine, you want to know two things: will any two of them fight over a
port, and which of them can be reached from other computers?

```python
import ipaddress

services = [
    ("web app", "0.0.0.0", 8080),
    ("database", "127.0.0.1", 5432),
    ("old web app", "127.0.0.1", 8080),
    ("frontend", "127.0.0.1", 5173),
]

used = {}
for name, address, port in services:
    if port in used:
        print(f"{name}: cannot start, port {port} is taken by {used[port]}")
        continue
    used[port] = name
    if ipaddress.ip_address(address).is_loopback:
        reach = "only this machine"
    else:
        reach = "other machines too"
    print(f"{name}: port {port}, {reach}")
```

What is new here:

* A server chooses which address it **listens** on. `127.0.0.1` accepts only local connections, while `0.0.0.0`
  means "every network interface of this machine".
* A dictionary remembers which port is taken, imitating the "Address already in use" error. (In this simple model,
  `0.0.0.0:8080` blocks `127.0.0.1:8080` too.)
* The database stays on loopback, a safe choice during development.
* The output is `web app: port 8080, other machines too`, `database: port 5432, only this machine`,
  `old web app: cannot start, port 8080 is taken by web app` and `frontend: port 5173, only this machine`.

## Common mistakes

* **"Connection refused".** It usually means nothing is listening on that port: the server is not started, or
  started on a different port. Check the port in the startup log first.
* **"Address already in use" / "Port 8080 was already in use".** Another program (often an old copy of your own
  app) is still running. Stop it, or choose a different port.
* **Using localhost inside Docker.** Inside a container, `localhost` means *the container itself*, not your laptop.
  You will meet this when you learn Docker.
* **Forgetting the port in the URL.** `http://localhost/api` goes to port 80, not to your app on 8080.
* **Opening database ports to the internet.** Databases should be reachable only from the application server, not
  from the whole world.
* **Blaming the code for a DNS problem.** If `ping example.com` fails but `ping 93.184.215.14` works, the problem is
  name resolution, not your program.

## Try it yourself

Use a terminal and the code above.

1. Run `ping -c 2 localhost` (on Windows: `ping -n 2 localhost`).
   *Expected:* two replies from `127.0.0.1` or `::1`.
2. In the worked example, change the old web app's port to `8081`.
   *Expected:* `old web app: port 8081, only this machine`.
3. Check whether `172.20.1.5` and `172.40.1.5` are private with `ipaddress`.
   *Expected:* `True`, then `False`.

When something cannot connect, ask in order: is it running, on which port, on which address?

## Mini assignment

1. Find your own IP address: `ipconfig` on Windows, `ip addr` on Linux, `ifconfig` or System Settings on macOS.
   Is it private or public? Use the code above to check.
2. Run `nslookup github.com` in a terminal and note the IP address it returns.
3. Start Python's tiny built-in web server in an empty folder with `python -m http.server 8000`, then open
   `http://localhost:8000` in your browser. Now try to start a second copy on the same port and read the error.
   Stop both with Ctrl+C.

## Summary

* An **IP address** finds the computer; a **port** finds the program on it.
* **DNS** translates names into IP addresses and caches the answers for a while.
* Private ranges (`192.168.x.x`, `10.x.x.x`) live inside local networks; your router shares one public IP.
* **localhost** = `127.0.0.1` = this machine; perfect for development.
* Well-known ports: 22 SSH, 80 HTTP, 443 HTTPS, 5432 PostgreSQL, 8080 a typical dev server.
* Next you will learn how to keep all of this safe: passwords, hashing, HTTPS and least privilege.
