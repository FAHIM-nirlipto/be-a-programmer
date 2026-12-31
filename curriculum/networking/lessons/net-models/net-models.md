---
id: net-models
title: OSI and TCP/IP Models
module: net-models
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [net-intro]
objectives:
  - Name the seven OSI layers and the four TCP/IP layers, with one task for each.
  - Follow a message down one side (encapsulation) and up the other (decapsulation).
  - Use the right word for the data unit of each layer - segment, packet, frame, bits.
  - Say which headers a switch and a router read, and which ones change on the way.
  - Use the layers to narrow down a fault before changing any setting.
challenges: [net-models-ch-frame-count, net-models-ch-two-captures]
quiz:
  - type: choice
    question: What is the data unit of the transport layer called when TCP is used?
    options: ["Frame", "Packet", "Bit", "Segment"]
    answer: 3
    explanation: TCP makes segments, IP puts them into packets, Ethernet puts those into frames, and the physical layer sends bits.
  - type: output
    question: A 300-byte message gets a TCP header (20), an IP header (20), an Ethernet header (14) and an Ethernet checksum (4). What does this print?
    code: |
      size = 300
      for extra in (20, 20, 14 + 4):
          size += extra
          print(size)
    answer: |
      320
      340
      358
    explanation: Each layer adds its own part around what it received. Nothing inside is changed, the unit only grows.
  - type: choice
    question: A packet passes through a normal router (no NAT). Which addresses change?
    options:
      - "The MAC addresses change, the IP addresses stay the same"
      - "The IP addresses change, the MAC addresses stay the same"
      - "Both change"
      - "Neither changes"
    answer: 0
    explanation: MAC addresses are valid for one link, so the router builds a new frame for the next link. The IP addresses name the two ends of the whole journey.
  - type: choice
    question: "`ping 203.0.113.10` works, but the browser says that the name shop.example.com cannot be found. Where do you look first?"
    options:
      - "At the cable, layer 1"
      - "At the routing, layer 3"
      - "At DNS, which belongs to the application layer"
      - "At the switch, layer 2"
    answer: 2
    explanation: A successful ping proves that layers 1 to 3 work on that path. Turning a name into an address is the job of DNS, an application layer protocol.
  - type: output
    question: What does this print?
    code: |
      layers = ["application", "transport", "internet", "link"]
      print(" > ".join(reversed(layers)))
    answer: "link > internet > transport > application"
    explanation: The sender goes from application down to link. The receiver unpacks in the opposite order, so the outermost header is read first.
  - type: choice
    question: You change from Wi-Fi to cable, and your browser needs no update. Which advantage of layering does this show?
    options:
      - "Layers make the network faster"
      - "One layer can be replaced as long as it offers the same service to the layer above"
      - "Layers encrypt the data"
      - "The browser contains drivers for both"
    answer: 1
    explanation: The browser only uses the transport layer. How the bits travel is hidden behind the lower layers.
  - type: choice
    question: Which OSI layers are combined in the application layer of the TCP/IP model?
    options: ["1 and 2", "3 and 4", "4, 5 and 6", "5, 6 and 7"]
    answer: 3
    explanation: Session, presentation and application (5, 6, 7) are one layer in TCP/IP. The program or its libraries take care of all three.
exercise:
  prompt: >
    The receiver must remove the headers in the right order: the header that was added last comes off first. The program
    removes them in the order in which the sender added them, so it finds the wrong header and stops. Correct the order.
  language: python
  starter: |
    frame = "ETH|IP|TCP|GET /cart"
    for header in ["TCP", "IP", "ETH"]:
        if not frame.startswith(header + "|"):
            print("expected", header, "but found", frame)
            break
        frame = frame.removeprefix(header + "|")
        print("removed", header)
    else:
        print("data:", frame)
  expectedOutput: |
    removed ETH
    removed IP
    removed TCP
    data: GET /cart
  hint: Look at the text in frame. Which header stands at the very beginning?
  solution: |
    frame = "ETH|IP|TCP|GET /cart"
    for header in ["ETH", "IP", "TCP"]:
        if not frame.startswith(header + "|"):
            print("expected", header, "but found", frame)
            break
        frame = frame.removeprefix(header + "|")
        print("removed", header)
    else:
        print("data:", frame)
---

## Why it matters

A web page can fail to load because of a loose plug, a wrong IP address, a blocked port or a bug in the server. If you treat
this as one big problem, you try things at random. Layers cut it into small questions with yes or no as an answer: is
there a signal, can I reach the neighbour, can I reach the other network, does the program answer? Engineers talk in these numbers every day,
"that is a layer 2 problem", and so do job interviews. You already know IP addresses and ports from *Basic
Networking*. Here you see where each of them lives and how they fit into each other.

## The simple explanation

Communication is too big a job for one program, so it is divided into **layers**. Every layer has one task, uses the
layer below it and offers a service to the layer above it. The layers on both computers follow the same rules, the **protocols**.

There are two models. The **OSI model** has seven layers and is the language people use to talk about networks. The **TCP/IP
model** has four and describes the protocols the internet really uses.

| OSI layer | Task | Data unit | Examples | TCP/IP layer |
|---|---|---|---|---|
| 7 Application | what the program wants | message | HTTP, DNS, SMTP | Application |
| 6 Presentation | format, encoding, encryption | message | UTF-8, JPEG | Application |
| 5 Session | opening and keeping a dialogue | message | login sessions, RPC | Application |
| 4 Transport | from program to program | segment (TCP), datagram (UDP) | TCP, UDP | Transport |
| 3 Network | from network to network | packet | IPv4, IPv6, ICMP | Internet |
| 2 Data link | to the neighbour on the same link | frame | Ethernet, Wi-Fi | Link |
| 1 Physical | bits as voltage, light or radio | bits | cable, connectors | Link |

A sentence for the seven, from 1 to 7: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.

Many books draw TCP/IP with five layers and show physical and link separately. All of these are drawings of the same reality. Some
protocols do not fit neatly either: TLS sits between transport and application, and ARP between link and internet. A
model is a map, not a law.

**Encapsulation.** The sender goes from top to bottom. Each layer takes what comes from above, does not look inside, and puts its own
**header** in front. Ethernet also adds a checksum at the end. The receiver goes from bottom to top and removes them again.

**Who reads what?** A switch works at layer 2 and reads the Ethernet header. A router works at layer 3 and also reads the IP header. Only the
two end computers normally look at layers 4 to 7. (Firewalls are an exception: they often read more.)

## Real-world analogy

You send a birthday card from Khulna to a friend in Rangpur by courier. You write the card (the message) and put it into an envelope with
your friend's name, "flat 4B" (transport: which person). The envelope goes into a bag with the full address (network: from city to city). For
the first part of the journey, the bag gets a tag "van 12, to the Khulna depot" (link: only the next stop). At the depot,
the van tag is torn off and a new one is attached: "truck 7, to the Dhaka hub". The address on the bag stays the same all the way,
the tag changes at every stop. And no driver opens your envelope.

## Visual explanation

Encapsulation, with typical header sizes in bytes:

```text
 application                                  [ HTTP message 300 ]
 transport                         [ TCP 20 ][ HTTP message 300 ]              = 320  segment
 internet                 [ IP 20 ][ TCP 20 ][ HTTP message 300 ]              = 340  packet
 link       [ Ethernet 14 ][ IP 20 ][ TCP 20 ][ HTTP message 300 ][ FCS 4 ]    = 358  frame
 physical   0101100111010010111...                                             = 2864 bits
```

The way through the devices. Every device goes up only as far as it has to:

```text
   PC                 switch               router                switch              server
 +-------------+                                                                 +-------------+
 | application | <------------------------- HTTP ------------------------------> | application |
 | transport   | <------------------------- TCP -------------------------------> | transport   |
 | internet    | <------------ IP -----> [ internet ] <----------- IP ---------> | internet    |
 | link        | <-> [ link ] <--------> [ link     ] <---------> [ link ] <---> | link        |
 +-------------+                                                                 +-------------+
        frame 1: PC -> router (MAC)              frame 2: router -> server (MAC)
```

## Code example

First the hand calculation: how much of a line carries useful data? The **MTU** of Ethernet, the largest packet that fits into a frame,
is normally 1500 bytes.

```text
 1. room for data in one packet   1500 - 20 (IP) - 20 (TCP)              = 1460 bytes
 2. frame                         1500 + 14 + 4                          = 1518 bytes
 3. efficiency                    1460 / 1518                            = 96.2 %
 4. a 10,000 byte message         10000 / 1460 = 6.85, rounded up        = 7 packets
```

(TCP often adds options, which costs a few more bytes per packet. We use the smallest headers.)

Now the principle in Python. Each layer is a dictionary around the data of the layer above it, and each has a field that says what
is inside:

```python
def send(message):
    segment = {"to_port": 80, "data": message}
    packet = {"to_ip": "192.168.1.20", "protocol": "TCP", "data": segment}
    return {"to_mac": "02:00:00:00:00:20", "type": "IPv4", "data": packet}

def receive(frame, my_mac, my_ip, programs):
    if frame["to_mac"] != my_mac:
        return "link: not my MAC address, ignored"
    packet = frame["data"]
    if packet["to_ip"] != my_ip:
        return "internet: not my IP address, dropped"
    segment = packet["data"]
    if segment["to_port"] not in programs:
        return f"transport: nobody listens on port {segment['to_port']}"
    program = programs[segment["to_port"]]
    return f"application: {program} gets {segment['data']!r}"

frame = send("GET /cart")
print(receive(frame, "02:00:00:00:00:20", "192.168.1.20", {80: "web server"}))
print(receive(frame, "02:00:00:00:00:99", "192.168.1.99", {80: "web server"}))
print(receive(frame, "02:00:00:00:00:20", "192.168.1.77", {80: "web server"}))
print(receive(frame, "02:00:00:00:00:20", "192.168.1.20", {5432: "database"}))
```

Output:

```text
application: web server gets 'GET /cart'
link: not my MAC address, ignored
internet: not my IP address, dropped
transport: nobody listens on port 80
```

## Step-by-step walkthrough

1. `send` starts with the message and wraps it three times. The variable names are the names of the data units.
2. The last line of `send` builds the outermost part, the frame. On a cable, this part arrives first.
3. `receive` checks from outside to inside. Each layer has its own address: MAC, then IP, then port.
4. In the second call, another computer sees the frame. It stops at the first question and never learns what is inside.
5. In the third call the MAC address is right but the IP address is not. A router would now pass the packet on, a normal computer drops it.
6. In the fourth call everything up to layer 3 is right, but no program waits on port 80. The user sees "connection refused".
7. Each of the four results names the layer at which the journey ended. Troubleshooting asks exactly the same questions.

The same order on a real Linux computer, from bottom to top (the names are examples):

```bash norun
ip link show eth0          # layer 1-2: is the interface up?
ping -c 2 192.168.1.1      # layer 3: do I reach my router?
ping -c 2 203.0.113.10     # layer 3: do I reach another network?
dig shop.example.com       # layer 7: does the name become an address?
curl -I http://shop.example.com   # layers 4-7: does the program answer?
```

## Another worked example

Which parts of a packet survive the journey? We send one packet through two routers and write down what is on the wire on each link.

```python
def forward(frame, router_mac, next_mac):
    """A router removes the frame, reduces the TTL and builds a new frame."""
    packet = dict(frame["packet"])
    packet["ttl"] -= 1
    if packet["ttl"] == 0:
        return None
    return {"src": router_mac, "dst": next_mac, "packet": packet}

def show(link, frame):
    p = frame["packet"]
    print(f"{link:8} MAC {frame['src']} -> {frame['dst']}   IP {p['src']} -> {p['dst']}   TTL {p['ttl']}")

packet = {"src": "192.168.1.10", "dst": "192.168.9.20", "ttl": 64}
frame = {"src": "PC", "dst": "R1", "packet": packet}
show("link 1", frame)
frame = forward(frame, "R1", "R2")
show("link 2", frame)
frame = forward(frame, "R2", "SRV")
show("link 3", frame)

packet = {"src": "192.168.1.10", "dst": "192.168.9.20", "ttl": 1}
print("TTL 1 at the first router:", forward({"src": "PC", "dst": "R1", "packet": packet}, "R1", "R2"))
```

What is new here:

* The frame lives for one link only. On link 2 it reads `MAC R1 -> R2`, and neither the PC nor the server appears in it. (We write names
  instead of real MAC addresses.)
* The IP addresses are `192.168.1.10 -> 192.168.9.20` on all three links, because they name the ends of the journey.
* The **TTL** (time to live) starts at 64 here and shows `TTL 64`, `TTL 63`, `TTL 62`. Each router takes one away.
* A packet whose TTL reaches 0 is thrown away, so the last line prints `TTL 1 at the first router: None`. This stops lost packets from
  circling forever.

## Common mistakes

* **Learning the names without the tasks.** "Layer 3 = network" helps little. "Layer 3 finds the way to another network, a router
  reads it" helps with a real fault.
* **Counting OSI from the top.** Layer 1 is the cable, layer 7 is the application.
* **Saying "packet" for everything.** In conversation it is fine. In an exam or a bug report, frame, packet and segment are different
  things.
* **Expecting the server to see your MAC address.** It sees the MAC address of the last router. Yours never left your LAN.
* **Starting at layer 7.** Reinstalling the browser does not repair a loose cable. Check from the bottom up, or start in the middle with a
  ping and then decide on a direction.
* **Reading too much into a failed ping.** Some systems do not answer pings on purpose. A successful ping proves something, a failed one is only
  a hint.

## Try it yourself

1. A message of 1000 bytes is sent in one TCP segment over Ethernet. How big are segment, packet and frame?
   *Expected:* 1020, 1040 and 1058 bytes.
2. How many packets are needed for a 50,000 byte picture with an MTU of 1500, and how many bytes of the picture does the last packet carry?
   *Expected:* 50000 / 1460 = 34.2, so 35 packets, and the last one carries 50000 - 34 x 1460 = 360 bytes.
3. In the first program, call `receive` with the programs `{80: "web server"}` after changing `to_port` in `send` to 8080.
   *Expected:* `transport: nobody listens on port 8080`.

Say aloud which layer each number or message belongs to.

## Mini assignment

Collect five fault reports, from your own experience or invented, for example "the Wi-Fi symbol has a cross", "only one website
does not open" or "ping to the router works, ping to the internet does not". For each one, write a row: the highest layer that surely
works, the layer you suspect, one test that would confirm it and the person or company who would repair it. Then arrange your five tests in the order in
which you would do them, and explain the order in two sentences.

## Summary

* Layers divide communication into small tasks. Each layer uses the one below and serves the one above.
* OSI has seven layers and gives us the vocabulary. TCP/IP has four and describes the real protocols.
* Data units: message, segment, packet, frame, bits. Each layer adds its header, the receiver removes them in the opposite order.
* A switch reads layer 2, a router reads up to layer 3, the end computers read everything.
* MAC addresses change on every link. IP addresses stay the same as long as no NAT is involved, and the TTL falls by one per router.
* Headers cost space: with an MTU of 1500, one TCP packet carries at most 1460 bytes.
* Next you will open the frame itself and see how switches learn.
