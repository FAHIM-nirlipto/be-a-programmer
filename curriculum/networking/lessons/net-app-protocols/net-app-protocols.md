---
id: net-app-protocols
title: "HTTP, TLS and Other Application Protocols"
module: net-app-protocols
order: 1
difficulty: intermediate
minutes: 65
language: python
prerequisites: [net-dns]
objectives:
  - Read an HTTP/1.1 message byte by byte and explain what HTTP/2 and HTTP/3 change.
  - Count the round trips of a page and explain where the time goes.
  - Say precisely what a TLS certificate proves and what it does not prove.
  - Describe the way of a mail and choose the right protocol for remote access and file transfer.
challenges: [net-app-protocols-ch-check-certificate, net-app-protocols-ch-host-key-warning]
quiz:
  - type: choice
    question: "A website has a valid certificate, and the browser shows no warning. What do you know for certain?"
    options:
      - "The company behind the site is honest"
      - "The server has no security holes"
      - "You are talking to a server that controls the key for this domain name, and nobody in between can read or change the data"
      - "The site has been checked by the government"
    answer: 2
    explanation: "TLS proves the name and protects the way. A fraudster can get a valid certificate for his own domain, for example a name that looks similar to your bank."
  - type: output
    question: What does this print?
    code: |
      text = "চা"
      print(len(text), len(text.encode("utf-8")))
    answer: "2 6"
    explanation: "The word has 2 characters, and each needs 3 bytes in UTF-8. Content-Length counts bytes, so it would have to be 6."
  - type: choice
    question: "One server with one IP address hosts shop.example.com and api.example.com. How does it know which site an HTTP/1.1 request is for?"
    options:
      - "From the header Host"
      - "From the source port of the client"
      - "From the TTL of the DNS record"
      - "It cannot know, each site needs its own address"
    answer: 0
    explanation: "HTTP/1.1 requires the Host header. For HTTPS, the client also sends the name in the TLS handshake (SNI), so that the server can choose the right certificate."
  - type: choice
    question: "What is the main reason why a lost packet disturbs HTTP/3 less than HTTP/2?"
    options:
      - "HTTP/3 does not use encryption"
      - "HTTP/3 never repeats lost data"
      - "HTTP/3 sends every packet twice"
      - "HTTP/3 runs over QUIC, which orders each stream separately, while in HTTP/2 one gap in the TCP stream stops all streams"
    answer: 3
    explanation: "TCP knows only one stream of bytes. If a piece is missing, everything behind it waits. QUIC repeats lost data too, but only the affected stream has to wait."
  - type: output
    question: What does this print?
    code: |
      raw = "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\n\r\nno such page"
      head, body = raw.split("\r\n\r\n", 1)
      print(head.split("\r\n")[0].split(" ")[1], len(body))
    answer: "404 12"
    explanation: "An empty line separates head and body. The second word of the status line is the code, and 'no such page' has 12 characters."
  - type: choice
    question: "Your mail program sends a mail through your provider. Which statement is correct?"
    options:
      - "It fetches and sends with IMAP, SMTP is only an old name for it"
      - "It hands the mail over with SMTP (port 465 or 587), and the receiver reads it with IMAP"
      - "It connects directly to the phone of the receiver"
      - "It uses DNS to transport the text of the mail"
    answer: 1
    explanation: "SMTP moves mail from sender to server and from server to server. IMAP is for reading the mailbox. DNS only tells which server is responsible (MX)."
  - type: choice
    question: "You must send files to a server automatically every night. Which choice is best?"
    options:
      - "FTP, because it is the simplest protocol for files"
      - "Telnet, because it works on every system"
      - "SFTP with an SSH key, because login and data are encrypted and only one port is needed"
      - "HTTP without TLS, because the server is inside the country"
    answer: 2
    explanation: "Plain FTP and Telnet send passwords readable over the network. SFTP is a file protocol inside SSH, and in spite of its name it is not FTP."
exercise:
  prompt: >
    This server builds an HTTP answer with a Bangla text. Browsers cut off the end of the text, because `Content-Length` counts characters. It must
    count the bytes of the UTF-8 text. Repair it so that it prints `Content-Length: 26`.
  language: python
  starter: |
    text = "দাম: 50 টাকা"
    length = len(text)
    print(f"Content-Length: {length}")
  expectedOutput: "Content-Length: 26"
  hint: Turn the text into bytes first. Strings have the method encode().
  solution: |
    text = "দাম: 50 টাকা"
    length = len(text.encode("utf-8"))
    print(f"Content-Length: {length}")
---

## Why it matters

So far, bytes have reached the right program in the right order. Now the two programs must understand each other. This is the job
of **application protocols**: who speaks first, how a message looks, what an error means.

You use HTTP every day, mostly through a library that hides everything. As long as it works, that is comfortable. But then
a certificate expires on Friday evening, a page needs three seconds although the server answers in 20 ms, or SSH suddenly
warns that somebody may be listening. In these moments you need to know what happens under the library.

## The simple explanation

You know methods, status codes and headers from the lesson on HTTP and JSON. Here we go one level deeper.

**HTTP/1.1 is text.** A request is a start line, headers, an empty line and an optional body. Each line ends with `\r\n`.
Two headers matter most: `Host` names the website, because many sites share one address, and `Content-Length` gives the size of the body in
**bytes**. Without a clear length, the receiver would not know where the message ends in the TCP stream.

**The versions** keep the meaning (GET is GET, 404 is 404) and change the transport:

| Version | Runs over | What is new |
|---|---|---|
| HTTP/1.1 | TCP | one answer after the other on each connection, so browsers open several |
| HTTP/2 | TCP, in browsers always with TLS | binary frames, many requests at once (streams), compressed headers |
| HTTP/3 | QUIC over UDP | streams without common waiting, TLS 1.3 built in, quicker start |

**TLS** puts a protected channel between TCP and the application. HTTPS is HTTP inside TLS. In TLS 1.3 (RFC 9846, before that RFC 8446) it goes
like this:

1. The client sends its *ClientHello*: the possible algorithms, its part of a key exchange and normally the name of the server (SNI).
2. The server answers with its own part. Now both can calculate the same secret key, and an eavesdropper cannot. From here on, everything is encrypted.
3. The server sends its **certificate** and signs the handshake with the private key that belongs to it.
4. The client checks the certificate: Is it signed by an authority that I trust? Is the name right? Is today within the dates? Only then does it send the request.

**What it proves:** the other side controls the key for this *name*, and nobody in between reads or changes the data. **What it does
not prove:** that the company is honest, that the server is safe, or who *you* are. For that there is a login.

**Mail** needs two kinds of protocols. **SMTP** transports: your program hands the mail to your provider (port 465 with TLS from the
start, or 587 with STARTTLS). The provider asks DNS for the MX record of the receiver and passes the mail on, server to server, on port 25. **IMAP** reads: the
receiver's program looks into the mailbox (port 993 with TLS).

**SSH** (port 22) gives you a protected terminal on another machine. Here there is usually no certificate authority. The server
has a **host key**, and your client remembers it at the first visit. **SFTP** transfers files through SSH. The old **FTP** sends
the password in readable form and opens extra connections for the data, which is troublesome with firewalls and NAT.

## Real-world analogy

A certificate is like a national ID card. It proves: this person is really Nasrin Akter. It does not prove that she will repay your loan. The browser
is the bank clerk: is the card issued by the right office, does the photo match, is it still valid?

HTTP/1.1 is a counter with one queue: whoever has a difficult case holds up everybody. HTTP/2 has many counters, but all documents
arrive on one conveyor belt. If the belt stops, all counters wait. HTTP/3 gives each counter its own belt.

SSH works like the first meeting with a business partner. You remember the face. If another person opens the door next time and claims
to be him, you ask before you hand over the money.

## Visual explanation

```text
 HTTPS with TCP and TLS 1.3                    HTTP/3 with QUIC

 client                    server              client                    server
   | SYN ------------------> |                   | ClientHello ----------> |
   | <-------------- SYN-ACK |  1 round trip     | <--- ServerHello, cert  |  1 round trip
   | ACK, ClientHello -----> |                   | GET /  ---------------> |
   | <--- ServerHello, cert  |  1 round trip     | <--------------- 200 OK |  1 round trip
   | GET /  ---------------> |
   | <--------------- 200 OK |  1 round trip
                                               total: 2 round trips
 total: 3 round trips
```

With 80 ms per round trip, the first answer arrives after 240 ms or 160 ms, plus DNS and the work of the server.

## Code example

This little server receives raw bytes, exactly as they come from a socket, and hosts two websites on one address.

```python
SITES = {"shop.example.com": "Welcome to the shop", "api.example.com": "চা: 15"}

def parse(raw):
    head, body = raw.split(b"\r\n\r\n", 1)
    lines = head.decode("ascii").split("\r\n")
    method, path, version = lines[0].split(" ")
    headers = {}
    for line in lines[1:]:
        name, value = line.split(":", 1)
        headers[name.lower()] = value.strip()
    return method, path, headers, body

def answer(raw):
    method, path, headers, body = parse(raw)
    if "host" not in headers:
        status, text = "400 Bad Request", "Host is missing"
    elif headers["host"] not in SITES:
        status, text = "404 Not Found", "unknown site"
    else:
        status, text = "200 OK", SITES[headers["host"]]
    data = text.encode("utf-8")
    head = f"HTTP/1.1 {status}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: {len(data)}\r\n\r\n"
    return head.encode("ascii") + data

for host in ("Host: shop.example.com", "HOST:api.example.com", "Host: old.example.com", "X-Test: 1"):
    reply = answer(f"GET / HTTP/1.1\r\n{host}\r\n\r\n".encode("ascii"))
    lines = reply.split(b"\r\n")
    print(f"{host:<24} {lines[0].decode():<25} {lines[2].decode()}")
```

Output:

```text
Host: shop.example.com   HTTP/1.1 200 OK           Content-Length: 19
HOST:api.example.com     HTTP/1.1 200 OK           Content-Length: 10
Host: old.example.com    HTTP/1.1 404 Not Found    Content-Length: 12
X-Test: 1                HTTP/1.1 400 Bad Request  Content-Length: 15
```

## Step-by-step walkthrough

1. `raw.split(b"\r\n\r\n", 1)` cuts at the first empty line. Everything before it is the head, everything after it the body.
2. The first line has three parts: method, path and version. The `split(":", 1)` cuts only at the first colon, because a value may contain more, such as `Host: localhost:8080`.
3. Header names do not distinguish upper and lower case. `name.lower()` makes `Host` and `HOST` the same.
4. The `Host` header selects the website. A request without it is an error in HTTP/1.1, and the answer must be 400.
5. `len(data)` counts bytes. `চা: 15` has 6 characters but 10 bytes, because the two Bangla characters need 3 bytes each.
6. The status line, two headers and an empty line come before the data. The client reads exactly `Content-Length` bytes and then
   knows that the answer is complete. So the connection can stay open for the next request.

On a real network you can watch all of this:

```bash norun
curl -v https://example.com/                                     # handshake, headers and body
curl -sI https://example.com/                                    # only the headers
openssl s_client -connect example.com:443 -servername example.com   # certificate chain and dates
```

## Another worked example

Why is a page slow although the server is quick? We count round trips for a page with 6 files and compare four ways.

```python
FILES = 6

def total(setup, mode):
    if mode == "new connection each time":
        return FILES * (setup + 1)
    if mode == "one after the other":
        return setup + FILES
    return setup + 2            # first the page, then all other files together

ways = [
    ("HTTP/1.1, TLS 1.2", 3, "new connection each time"),
    ("HTTP/1.1, TLS 1.3", 2, "one after the other"),
    ("HTTP/2,   TLS 1.3", 2, "all together"),
    ("HTTP/3,   QUIC   ", 1, "all together"),
]
for name, setup, mode in ways:
    trips = total(setup, mode)
    print(f"{name}  {mode:<25} {trips:>2} round trips  {trips * 80:>4} ms at 80 ms")
```

What is new here:

* `setup` is the number of round trips before the first request: TCP 1, then TLS 1.2 another 2 or TLS 1.3 another 1. QUIC does both in one.
* The results are `24`, `8`, `4` and `3` round trips, or 1920, 640, 320 and 240 ms. The server did not get any quicker.
* The biggest step is the reuse of the connection. So check first whether your client really does this. In Python, for example, a session or
  a connection pool does it.
* The model is simple. Browsers open several HTTP/1.1 connections at once, and large files need extra round trips because of the TCP window.

## Common mistakes

* **"The padlock means that the site is genuine."** It means that the *name* is right. Read the name. `bank.example.com.pay.example.net`
  belongs to `example.net`.
* **Switching off the certificate check** (`verify=False`, `curl -k`) to get rid of an error. Then anybody in between can play the server.
  Repair the cause: a wrong name, an expired date, a missing intermediate certificate or a wrong clock.
* **Counting characters instead of bytes.** With English text, nobody notices it. With Bangla, the answer is cut off.
* **Forgetting to renew.** Certificates have an end date. Renew them automatically, and also let a monitor warn you some weeks before.
* **Blocking UDP 443 and wondering.** Then HTTP/3 does not work. Browsers fall back to HTTP/2, so it is slower but not broken.
* **Ignoring SSH's warning about a changed host key.** Often the server was reinstalled, but it can be an attack. Compare the fingerprint
  with one from a safe source first.
* **Thinking that TLS on the way means encrypted storage.** On each mail server in between, the mail is readable.

## Try it yourself

1. **Calculate the length.** How many bytes does `Price: ৳` followed by `50` have in UTF-8? The sign ৳ needs 3 bytes. *Expected:* `12`.
2. **Count round trips.** Set `FILES = 20` in the second program. *Expected:* `80`, `22`, `4` and `3` round trips.
3. **Read a name.** Is a certificate for `*.example.com` valid for `shop.example.com`, for `a.shop.example.com`, and for `example.com`?
   *Expected:* `yes`, `no`, `no`. The star stands for exactly one label.

In the second drill, look at which numbers did not change. That is the advantage of parallel streams.

## Mini assignment

Choose a website that you use often. Only look, do not attack or change anything.

1. Open the developer tools of the browser, tab *Network*, and reload the page. Turn on the column *Protocol*. Which versions do you see (`h2`, `h3`)?
2. Look at the timing of the first request. How long do DNS, connection, TLS and waiting take?
3. Look at the certificate: for which names is it valid, who issued it, and when does it end?
4. Write a half-page note for a non-technical manager: "What does the padlock tell our customers, and what does it not?"

## Summary

* An HTTP/1.1 message is a start line, headers, an empty line and a body whose length is given in bytes.
* HTTP/2 sends many streams over one TCP connection. HTTP/3 uses QUIC, so a loss holds up only one stream.
* TLS proves the name of the server and protects the way. It says nothing about honesty.
* Distance costs round trips. Reuse connections before you buy a bigger server.
* SMTP transports mail, IMAP reads it, SSH gives a protected terminal, and SFTP replaces FTP.
* Next you will put everything together: plan a small network and find faults step by step.
