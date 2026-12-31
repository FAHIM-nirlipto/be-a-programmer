---
id: net-tcp-udp
title: "TCP, UDP and Sockets"
module: net-tcp-udp
order: 1
difficulty: intermediate
minutes: 65
language: python
prerequisites: [net-dhcp-nat]
objectives:
  - Explain ports, and why one server port can hold thousands of connections at the same time.
  - Calculate sequence and acknowledgement numbers through the handshake, a data transfer and a lost segment.
  - Tell flow control from congestion control and calculate the highest speed that a window allows.
  - Choose between TCP and UDP and write socket code that treats TCP as a stream of bytes.
challenges: [net-tcp-udp-ch-cut-the-stream, net-tcp-udp-ch-count-the-bytes]
quiz:
  - type: choice
    question: "A client starts the handshake with SEQ 4000. Which acknowledgement number does the server send back in its SYN-ACK?"
    options:
      - "4000"
      - "4001"
      - "5000"
      - "1"
    answer: 1
    explanation: "The ACK number names the next byte that is expected. The SYN itself counts as one, so after 4000 comes 4001."
  - type: output
    question: What does this print?
    code: |
      seq = 5001
      for length in (1460, 1460, 80):
          print("seq", seq, "ack back", seq + length)
          seq += length
    answer: |
      seq 5001 ack back 6461
      seq 6461 ack back 7921
      seq 7921 ack back 8001
    explanation: "Sequence numbers count bytes, not packets. Each segment starts where the last one ended."
  - type: choice
    question: "A web server listens on port 443. How can 5,000 clients be connected to this one port?"
    options:
      - "The server opens a new listening port for each client"
      - "The clients take turns, so only one is connected at any moment"
      - "The operating system uses ports above 65535 for them"
      - "A connection is identified by both addresses and both ports, and this combination is different for each client"
    answer: 3
    explanation: "Source address, source port, destination address and destination port together (with the protocol) name one connection. The server side may be the same in all of them."
  - type: choice
    question: "Your program calls sendall() twice with 100 bytes each. The other side calls recv(4096) once. What can it receive?"
    options:
      - "Anything from 1 to 200 bytes, because TCP does not keep the borders of messages"
      - "Always exactly 100 bytes, because each call is one message"
      - "Always exactly 200 bytes"
      - "4096 bytes, filled up with zeros"
    answer: 0
    explanation: "TCP delivers an ordered stream of bytes. The program must mark where a message ends, for example with a length in front or a newline."
  - type: choice
    question: "The receiver of a large download is an old phone that cannot store data quickly. Which mechanism slows down the sender for the sake of the phone?"
    options:
      - "Congestion control with cwnd"
      - "The three-way handshake"
      - "Flow control with the receive window"
      - "The checksum"
    answer: 2
    explanation: "The receiver reports in every ACK how much space is left (the window). Congestion control protects the network in between, not the receiver."
  - type: output
    question: What does this print?
    code: |
      expected = 100
      for seq, length in [(100, 50), (200, 50), (250, 50), (150, 50)]:
          if seq == expected:
              expected += length
          print(expected, end=" ")
    answer: "150 150 150 200"
    explanation: "150 is missing, so the ACK stays at 150 twice. This simple receiver does not store early segments. After 150 arrives, it only reaches 200, and the later data must be sent again. Real TCP normally keeps it."
  - type: choice
    question: "Which application is the best fit for plain UDP?"
    options:
      - "Downloading a software update"
      - "Transferring money between two banks"
      - "Sending the current position of players in a fast game 30 times per second"
      - "Synchronising a database"
    answer: 2
    explanation: "A lost position is worthless after 33 ms, because a newer one follows. Waiting for a retransmission would be worse than the gap. The others need every byte."
exercise:
  prompt: >
    A download uses a window of 65,535 bytes, and the round trip takes 80 ms. In each round trip, at most one window can be
    sent. The program should print the highest possible speed in megabits per second with two decimals, but it calculates
    bytes instead of bits and uses milliseconds as if they were seconds. Repair it so that it prints `6.55`.
  language: python
  starter: |
    window_bytes = 65535
    round_trip_ms = 80
    speed = window_bytes / round_trip_ms
    print(round(speed / 1_000_000, 2))
  expectedOutput: "6.55"
  hint: One byte has 8 bits, and 80 ms are 80 / 1000 seconds.
  solution: |
    window_bytes = 65535
    round_trip_ms = 80
    speed = window_bytes * 8 / (round_trip_ms / 1000)
    print(round(speed / 1_000_000, 2))
---

## Why it matters

IP does its best and promises nothing. A packet can get lost, arrive twice, or be overtaken by a later one. Still, a 4 GB
file arrives without a single wrong byte, and a video call keeps running although packets disappear. The difference is made
one layer above IP, by **TCP** and **UDP**.

Every backend developer meets this layer: "Connection refused" or "timed out"? Why is the transfer to Singapore slow
although the line is fast? Why does the server receive half a JSON document? After this lesson you can answer all three.

## The simple explanation

**Ports.** The IP address leads to the machine, the port to the program. Ports are 16-bit numbers. IANA divides them into system
ports (0-1023, such as 22, 53 and 443), user ports (1024-49151) and dynamic ports (49152-65535). A client normally
gets a free high port from its operating system. One connection is named by five values: protocol, source address, source port,
destination address, destination port. So one laptop can open ten tabs to the same server.

**UDP** adds only 8 bytes to a packet: two ports, a length and a checksum. There is no connection, no repetition and no
order. It is quick and simple, and the application must cope with losses.

**TCP** builds a reliable connection from unreliable packets. It uses five ideas:

1. **Handshake.** Both sides agree on starting numbers: SYN, SYN-ACK, ACK.
2. **Sequence numbers.** Every *byte* has a number. The receiver can sort the data and notice a gap.
3. **Acknowledgements.** The ACK number says "I have everything before this number, send me this one next".
4. **Retransmission.** What is not acknowledged is sent again: when a timer runs out, or earlier, after three duplicate ACKs.
5. **Windows.** The sender may have only a limited amount of unacknowledged data on the way.

**Calculate it by hand.** The client starts with 1000, the server with 5000. A SYN counts as one byte. The client sends a
request of 300 bytes, and the server answers with 2000 bytes in two segments of at most 1460 bytes:

```text
 client -> server   SYN          seq 1000
 server -> client   SYN-ACK      seq 5000   ack 1001      (1000 + 1)
 client -> server   ACK          seq 1001   ack 5001      (5000 + 1)
 client -> server   300 bytes    seq 1001   ack 5001
 server -> client   ACK          seq 5001   ack 1301      (1001 + 300)
 server -> client   1460 bytes   seq 5001   ack 1301
 server -> client    540 bytes   seq 6461   ack 1301      (5001 + 1460)
 client -> server   ACK          seq 1301   ack 7001      (6461 + 540)
```

**Two windows, two reasons.** The *receive window* protects the receiver: "I have room for this many bytes". This is **flow
control**. The *congestion window* protects the network: the sender starts carefully, grows quickly (slow start), then slowly,
and slows down when packets get lost. This is **congestion control**. The smaller window decides.

**The window limits the speed.** Per round trip, at most one window can be sent. With 65,535 bytes and 80 ms:

```text
 65,535 bytes x 8       = 524,280 bits per round trip
 524,280 bits / 0.080 s = 6,553,500 bit/s = about 6.55 Mbit/s     even on a 1 Gbit/s line
 needed for 100 Mbit/s: 100,000,000 x 0.080 / 8 = 1,000,000 bytes on the way
```

The window field in the header has 16 bits, so 65,535 is its maximum. The *window scale* option, agreed on in the
handshake, multiplies it, and modern systems use it by default.

**Closing.** Each side sends a FIN when it has nothing more to say. The side that closes first waits a while in the state
TIME-WAIT, so that late packets do not end up in a new connection. An RST ends a connection at once.

## Real-world analogy

UDP is a loudspeaker announcement at Kamalapur station. If a train passes at that moment, you miss a word, and nobody repeats it.
For an announcement, this is fine.

TCP is a careful phone call in which you dictate a long account number. First: "Can you hear me?", "Yes, can you hear me?",
"Yes." Then you dictate in groups, and the other person says "I have everything up to the eighth digit". If she repeats this
three times, you know that the ninth got lost. If she says "slowly, my pen is slow", that is flow control. If the line crackles
and you slow down by yourself, that is congestion control.

## Visual explanation

```text
 sender                                         receiver
   |  seq 1001  6 bytes "Hello "   ------------>  |  has everything up to 1006
   |  <------------------------------- ack 1007   |
   |  seq 1007  5 bytes "from "    ----X  lost    |
   |  seq 1012  6 bytes "Bogura"   ------------>  |  gap! keeps "Bogura", still needs 1007
   |  <------------------------------- ack 1007   |  duplicate ACK
   |  seq 1018  1 byte  "!"        ------------>  |  keeps "!"
   |  <------------------------------- ack 1007   |  duplicate ACK
   |  seq 1007  5 bytes "from "    ------------>  |  gap closed, all delivered in order
   |  <------------------------------- ack 1019   |
```

## Code example

The receiver's side as a program: it sorts, keeps early segments, ignores duplicates and calculates the ACK.

```python
def receive(segments, expected):
    early = {}
    text = ""
    for seq, data in segments:
        if seq >= expected:
            early[seq] = data
        while expected in early:
            piece = early.pop(expected)
            text += piece
            expected += len(piece)
        print(f"seq {seq} {data!r:<9} -> ack {expected}  waiting: {sorted(early)}")
    return text

arrived = [
    (1001, "Hello "),
    (1012, "Bogura"),      # 1007 was lost on the way
    (1018, "!"),
    (1007, "from "),       # sent again
    (1001, "Hello "),      # a late duplicate
]
print("application reads:", receive(arrived, 1001))
```

Output:

```text
seq 1001 'Hello '  -> ack 1007  waiting: []
seq 1012 'Bogura'  -> ack 1007  waiting: [1012]
seq 1018 '!'       -> ack 1007  waiting: [1012, 1018]
seq 1007 'from '   -> ack 1019  waiting: []
seq 1001 'Hello '  -> ack 1019  waiting: []
application reads: Hello from Bogura!
```

## Step-by-step walkthrough

1. `expected` is the number of the next byte that is missing. This is exactly the ACK number.
2. A segment with `seq >= expected` is new and is put into `early`. The late duplicate 1001 is smaller, so it is ignored.
3. The `while` loop delivers everything that now fits without a gap. After 1007 arrives, "from ", "Bogura" and "!" follow at once.
4. Lines 2 and 3 repeat `ack 1007`. For a real sender these are duplicate ACKs. After three of them it sends the missing
   segment again without waiting for the timer (*fast retransmit*).
5. The application sees one clean text. It never learns that there was a gap, it only had to wait a little.

This waiting has a name: **head-of-line blocking**. "Bogura" was there but could not be delivered. You will meet it again with HTTP/2.

In a real program you do not count bytes. You use a **socket**, and the operating system does the rest:

```python norun
import socket

with socket.create_connection(("shop.example.com", 7000), timeout=5) as conn:   # handshake happens here
    conn.sendall(b"PRICE 4711\n")
    answer = b""
    while not answer.endswith(b"\n"):        # one recv() may return only a part
        part = conn.recv(4096)
        if not part:                         # b"" means: the other side has closed
            break
        answer += part
print(answer.decode())
```

## Another worked example

How long does a file really take? TCP starts small. We send 500 segments, begin with 10 (the start value of RFC 6928), double per round trip up to
a threshold of 64, and then add one per round trip. The receiver's window sets a second limit.

```python
def round_trips(segments, receive_window, threshold=64):
    window = 10
    sent = 0
    trips = 0
    while sent < segments:
        sent += min(window, receive_window)
        trips += 1
        if window < threshold:
            window = min(window * 2, threshold)     # slow start
        else:
            window += 1                             # congestion avoidance
    return trips

for receive_window in (1000, 50):
    trips = round_trips(500, receive_window)
    for rtt_ms in (5, 80):
        print(f"receive window {receive_window:>4}, rtt {rtt_ms:>2} ms: {trips} round trips, {trips * rtt_ms} ms")
```

What is new here:

* `min(window, receive_window)` is the rule from above: the smaller window decides.
* The rounds with a large receive window are 10, 20, 40, 64, 65, 66 and so on. The sum passes 500 in round 10. With a window of
  only 50 segments, it takes 12 rounds.
* The distance decides more than the line speed: 10 round trips are `50 ms` inside the country and `800 ms` at 80 ms per round
  trip. This is why content is placed close to the users and why connections are reused.
* The model leaves out losses. After a loss, a sender reduces its window. How much and how it grows again depends on the
  algorithm. Many systems use CUBIC today.

## Common mistakes

* **"One send is one recv."** It works on your own machine with small messages and fails in production. Mark the end of a message
  with a length or a separator, and read in a loop.
* **Confusing refused with timeout.** *Refused* means the machine answered with RST: nobody listens on this port. *Timeout* means no
  answer at all: often a firewall that drops packets, a wrong address or a missing return route.
* **Mixing up the two windows.** Flow control is about the receiver, congestion control about the network.
* **"UDP is always faster."** It saves the handshake and the waiting, not the distance. If you need all data, you must build the
  repetition yourself. QUIC, the basis of HTTP/3, does exactly this on top of UDP.
* **No timeout in the client.** Without one, a program can wait for a dead server for a very long time.
* **"An ACK means that the work is done."** It only says that the bytes reached the other operating system. Whether the program
  has stored the order, only an answer from the program tells you.

## Try it yourself

1. **By hand.** Client SEQ 7000, server SEQ 200. After the handshake the client sends 80 bytes, then 120 bytes. What is the server's ACK number
   afterwards? *Expected:* `7201`.
2. **Another loss.** In the first program, remove the line with the retransmitted 1007 from `arrived`. *Expected:* the last line is
   `application reads: Hello `, although "Bogura!" arrived.
3. **The missing window.** Which window in bytes do you need for 50 Mbit/s at a round trip of 120 ms? *Expected:* `750000`.

For the third one, write the units next to every number. Most mistakes here are a forgotten factor of 8.

## Mini assignment

Write two small programs for your own computer: a server on `127.0.0.1`, port 7000, and a client.

1. The client sends lines such as `ADD 20 22`. The server answers with the result and a newline.
2. Let the client send three commands in a single `sendall`. The server must answer all three.
3. Start the client while the server is off, and note the error message. Then use an address in your network that no device has, with a
   timeout of 3 seconds. Explain the difference between the two errors with one sentence each.
4. Decide with a reason whether you would use TCP or UDP for: a chat, a temperature sensor that reports every second, a voice call, an exam upload.

## Summary

* A port names the program. Two addresses, two ports and the protocol name a connection.
* UDP sends single packets without a guarantee. TCP delivers a complete stream of bytes in the right order.
* The ACK number is the next expected byte. SYN and FIN count as one each.
* Flow control protects the receiver, congestion control the network, and window divided by round trip time limits the speed.
* TCP knows no messages. Your program must mark where a message ends.
* Next you will see how a name like `example.com` becomes the address that a socket needs: DNS.
