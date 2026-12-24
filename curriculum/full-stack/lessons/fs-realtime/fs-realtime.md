---
id: fs-realtime
title: "Real-Time Features: Polling, Server-Sent Events and WebSockets"
module: fs-realtime
order: 1
difficulty: intermediate
minutes: 50
language: javascript
prerequisites: [fs-auth]
objectives:
  - Choose between polling, server-sent events and WebSockets with clear reasons.
  - Send and receive a server-sent event stream, including event ids and resuming after a break.
  - Reconnect with growing, random delays, so that a restart does not become an attack on your own server.
  - Handle lost, repeated and late messages, and secure a long-lived connection.
challenges: [fs-realtime-ch-sse-parser, fs-realtime-ch-counted-twice]
quiz:
  - type: choice
    question: A page shows the status of one parcel, which changes about three times a day. What is the most sensible start?
    options:
      - "A WebSocket with a message broker"
      - "Polling, for example once a minute while the page is visible"
      - "Reloading the page every second"
      - "A server-sent event stream for every visitor"
    answer: 1
    explanation: A minute of delay hurts nobody, and polling needs no new infrastructure. Real-time technology has a running cost, so there should be a reason for it.
  - type: choice
    question: Which statement about server-sent events is correct?
    options:
      - "Browser and server can both send at any time over the same stream"
      - "Only the server sends; the browser reconnects by itself and reports the last event id it saw"
      - "They need a special protocol that begins with sse://"
      - "They can carry binary data such as video"
    answer: 1
    explanation: SSE is a normal HTTP response that does not end. It is one-way and text only, but reconnecting and Last-Event-ID are built into the browser.
  - type: output
    question: This calculates the waiting time before each attempt. What does it print?
    code: |
      const delays = [0, 1, 2, 3, 4, 5].map(n => Math.min(20, 2 ** n));
      console.log(delays.join(" "));
    answer: "1 2 4 8 16 20"
    explanation: The delay doubles each time, but never becomes longer than the limit of 20 seconds.
  - type: choice
    question: Why do you add a random part (jitter) to the reconnect delay?
    options:
      - "To hide the server address"
      - "So that thousands of clients which lost the connection together do not all come back at the same moment"
      - "Because browsers forbid fixed timers"
      - "To make the messages arrive in the right order"
    answer: 1
    explanation: After a restart every client starts the same countdown. Without randomness they return in waves, and each wave can bring the server down again.
  - type: output
    question: Event ids arrive as text. What does this print?
    code: |
      const last = "9", incoming = "10";
      console.log(incoming > last, Number(incoming) > Number(last));
    answer: "false true"
    explanation: Text is compared character by character, and "1" comes before "9". Convert ids to numbers before you compare them.
  - type: choice
    question: After a reconnect, the client receives an order event that it already had. What is the best reaction?
    options:
      - "Treat it as an error and close the connection"
      - "Ignore it, because its id is not newer than the last one processed"
      - "Add its amount to the total again"
      - "Reload the page"
    answer: 1
    explanation: A repeated message is normal when a server replays the last events to be safe. A client that remembers the last id can ignore it without harm.
  - type: choice
    question: A WebSocket is opened with a login cookie. What must the server check itself during the handshake?
    options:
      - "Nothing, because CORS protects WebSockets"
      - "The Origin header and the user's session"
      - "Only the browser version"
      - "The size of the screen"
    answer: 1
    explanation: Browsers send the cookie even if another site opens the socket, and CORS does not stop it. So the server compares Origin with a list of allowed sites and checks the session.
exercise:
  prompt: >
    `nextDelay(attempt, random)` should return the waiting time in milliseconds: the base is 1000 and doubles with each
    attempt (0, 1, 2...), but it is never above 30000. Then take a random part of it: half of the delay is fixed, and the
    other half is multiplied by `random` (0 to 1). Round to a whole number. The starter always waits one second.
  language: javascript
  starter: |
    function nextDelay(attempt, random) {
      return 1000;
    }

    console.log(nextDelay(0, 0), nextDelay(0, 1));
    console.log(nextDelay(3, 0.5));
    console.log(nextDelay(10, 0), nextDelay(10, 1));
  expectedOutput: |
    500 1000
    6000
    15000 30000
  hint: "const full = Math.min(30000, 1000 * 2 ** attempt); the result is full / 2 + (full / 2) * random."
  solution: |
    function nextDelay(attempt, random) {
      const full = Math.min(30000, 1000 * 2 ** attempt);
      return Math.round(full / 2 + (full / 2) * random);
    }

    console.log(nextDelay(0, 0), nextDelay(0, 1));
    console.log(nextDelay(3, 0.5));
    console.log(nextDelay(10, 0), nextDelay(10, 1));
---

## Why it matters

A customer orders biryani and stares at the page: accepted? cooking? on the way? A shop owner wants to hear a sound as
soon as an order arrives. Two teachers edit the same timetable. In all these cases the interesting thing happens on
the server, *after* the page was loaded, and HTTP has a simple rule: the server speaks only when it is asked.

There are several ways around this rule, and beginners often take the biggest one, a WebSocket, for everything. Then
come the surprises: the connection is lost in the lift, messages arrive twice, a deployment throws ten thousand users
out at the same second. This lesson shows which technique fits, and how to survive a bad connection. The second part
is the harder one.

## The simple explanation

| | Polling | Server-sent events (SSE) | WebSocket |
|---|---|---|---|
| Idea | ask again every n seconds | one HTTP response that never ends | an open two-way line |
| Direction | browser asks | server to browser | both |
| Delay | up to n seconds | almost none | almost none |
| Reconnecting | not needed | built in | you write it |
| Special needs | none | no buffering in the proxy | proxy and server support, `ws://` or `wss://` |
| Good for | status pages, slow changes | notifications, live lists, progress | chat, games, editing together |

**Long polling** is a cousin of polling: the server holds the answer back until there is news or, say, 30 seconds have
passed. It gives a short delay with ordinary requests.

A good order of questions: *May the information be a minute old?* Then poll. *Does only the server have news?* Then
use SSE, and let the browser send its own actions with normal `POST` requests. *Do both sides talk all the time?* Then
use a WebSocket.

An SSE stream is plain text with the type `text/event-stream`. Each event is a few lines and ends with an **empty
line**:

```text
id: 41
event: order
data: {"orderId": 1207, "status": "cooking"}

: a comment, often sent as a sign of life

id: 42
event: order
data: {"orderId": 1207, "status": "on the way"}
```

If the connection breaks, the browser waits a little, connects again and sends the header `Last-Event-ID: 42`. So the
server knows where to continue.

## Real-world analogy

Your friend is travelling from Khulna to Dhaka and you want to know when he arrives.

**Polling** is calling him every ten minutes: "Are you there?" Simple, but mostly useless calls. **SSE** is asking him
to send you a text message at each stop. You only read. If you had no network, you write, "My last message was from
Faridpur", and he sends the rest. A **WebSocket** is a phone call that you leave open: both can talk at any time, but it
costs battery all the way, and when it drops, somebody has to dial again.

And **backoff** is what a polite person does when the line is busy: try again after one minute, then two, then four.

## Visual explanation

```text
 polling                    SSE                              WebSocket
 browser    server          browser          server          browser          server
   |-- new? -->|              |-- GET /stream -->|              |== handshake ===>|
   |<-- no ----|              |<-- id 41 --------|              |<--- message ----|
   |-- new? -->|              |<-- id 42 --------|              |---- message --->|
   |<-- no ----|              x   (tunnel)       |              |<--- message ----|
   |-- new? -->|              |-- GET, last 42 ->|              x   (tunnel)      |
   |<-- YES ---|              |<-- id 43 --------|              |== handshake ===>|   your code,
                                                                                      your resume logic

 server restarts at 10:00:00, 10 000 clients

 fixed delay 5 s      10:00:05  ##########################  everybody at once
 backoff + jitter     10:00:00  ###  ####  ###  ##  ###  #  ##  #  spread over many seconds
```

## Code example

A complete SSE server with Node's built-in `http` module. It keeps the last events, so a returning browser can catch
up. Save it as `server.js` and start it with `node server.js`.

```javascript norun
const http = require("http");

const clients = new Set();
const recent = [];                       // the last 100 events
let nextId = 1;

function format(e) {
  return `id: ${e.id}\nevent: ${e.type}\ndata: ${JSON.stringify(e.data)}\n\n`;
}

function publish(type, data) {
  const e = { id: nextId++, type, data };
  recent.push(e);
  if (recent.length > 100) recent.shift();
  for (const res of clients) res.write(format(e));
}

http.createServer((req, res) => {
  if (req.url !== "/api/orders/stream") {
    res.writeHead(404).end();
    return;
  }
  // a real server checks the session cookie here, before it sends anything
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  const last = Number(req.headers["last-event-id"] || 0);
  for (const e of recent) if (e.id > last) res.write(format(e));
  clients.add(res);
  const alive = setInterval(() => res.write(": alive\n\n"), 15000);
  req.on("close", () => {
    clearInterval(alive);
    clients.delete(res);
  });
}).listen(3000);

setInterval(() => publish("order", { orderId: 1207, at: new Date().toISOString() }), 5000);
```

The browser side is short, because `EventSource` reconnects by itself:

```javascript norun
const source = new EventSource("/api/orders/stream");
source.addEventListener("order", (e) => {
  const order = JSON.parse(e.data);
  document.querySelector("#status").textContent = `Order ${order.orderId}: ${order.at}`;
});
source.onerror = () => console.log("connection lost, the browser will try again");
```

With a WebSocket, you write this part yourself:

```javascript norun
function connect(attempt = 0) {
  const socket = new WebSocket("wss://shop.example.org/ws/orders");
  socket.onopen = () => { attempt = 0; };
  socket.onmessage = (e) => handle(JSON.parse(e.data));
  socket.onclose = () => {
    const full = Math.min(30000, 1000 * 2 ** attempt);
    setTimeout(() => connect(attempt + 1), full / 2 + Math.random() * (full / 2));
  };
}
connect();
```

## Step-by-step walkthrough

1. `text/event-stream` tells the browser that this answer is a stream. The function never calls `res.end()`.
2. `format` writes the three fields. The two `\n\n` at the end are important: without the empty line the browser waits
   for more and shows nothing.
3. `publish` gives each event a growing id and stores it in `recent`. The array is limited, otherwise the memory
   grows for months.
4. A returning browser sends `Last-Event-ID`. The server first sends what is newer, and only then adds the client to
   the set. There is no `await` in between, so no event can slip through.
5. The comment `: alive` every 15 seconds keeps proxies from closing a quiet connection.
6. `req.on("close")` removes the client. If you forget this, the server writes to dead connections forever.
7. In the WebSocket client, `onclose` starts the next attempt with a growing delay, half of it random. A successful
   connection sets the counter back to 0.
8. This server keeps its clients in one process. With several processes, an order may arrive at process A while the
   customer is connected to process B. Then a shared message system such as Redis pub/sub must carry the news between
   them.

## Another worked example

Networks do not promise "exactly once". After a reconnect the same event may come again, and if the server had
already thrown away old events, some are missing. This client handles both cases, and it runs in the Playground.

```javascript
class OrderFeed {
  constructor() {
    this.lastId = 0;
    this.orders = new Map();
    this.log = [];
  }

  receive({ id, orderId, status }) {
    if (id <= this.lastId) {
      this.log.push(`${id}: repeated, ignored`);
      return;
    }
    if (this.lastId > 0 && id > this.lastId + 1) {
      this.log.push(`${id}: gap after ${this.lastId}, reload the full list`);
    }
    this.lastId = id;
    this.orders.set(orderId, status);
  }
}

const feed = new OrderFeed();
const stream = [
  { id: 41, orderId: 1207, status: "accepted" },
  { id: 42, orderId: 1208, status: "accepted" },
  // --- tunnel, the server repeats the last event to be safe ---
  { id: 42, orderId: 1208, status: "accepted" },
  { id: 43, orderId: 1207, status: "cooking" },
  // --- laptop closed for an hour ---
  { id: 90, orderId: 1208, status: "delivered" },
];
stream.forEach(e => feed.receive(e));

console.log(feed.log.join("\n"));
console.log([...feed.orders].map(([id, status]) => `${id}=${status}`).join(" "));
```

What is new here:

* One number, `lastId`, answers three questions: Is it new? Is it a repetition? Is something missing?
* The output is `42: repeated, ignored`, then `90: gap after 43, reload the full list`, and finally
  `1207=cooking 1208=delivered`.
* Order 1207 still says "cooking" after the gap. That may be wrong, since its later events were lost. This is why the
  client must fetch the full list with a normal `GET` and then go on listening.
* The rule behind it: **a stream tells you that something changed; the database knows what is true.** Every real-time
  page needs a normal way to load the current state.

## Common mistakes

* **WebSockets by reflex.** They bring load balancing, reconnect and monitoring work. Ask first whether polling every
  30 seconds would do.
* **Polling that never sleeps.** Stop when the tab is hidden (`document.visibilityState`), and use ETags, so that "no
  change" is a tiny `304`.
* **Reconnecting immediately in a loop.** When the server is down, your own users become an attack.
* **A proxy that buffers.** Nginx collects the answer by default, and SSE events arrive in one lump. Turn off
  `proxy_buffering` for this path.
* **Too many streams.** Over HTTP/1.1 a browser opens only six connections per domain, shared by all tabs. Use HTTP/2.
* **Checking the login only at the start.** A connection can live for hours. Close it when the session ends or the
  role changes.
* **Tokens in the URL.** `EventSource` and `WebSocket` cannot set an `Authorization` header in the browser, so people
  write `?token=...`, which lands in log files. Prefer the HttpOnly cookie, or a ticket that works once for a few seconds.

## Try it yourself

Three drills: one on paper, two in the Playground.

1. **Choose the technique.** (a) exam results page that opens at 10:00, (b) progress of a file conversion, (c) two
   people drawing on one board, (d) weather on a home page. *Expected:* (a) polling with random delays or SSE, (b) SSE,
   (c) WebSocket, (d) polling every few minutes, or no update at all.
2. **Cost of polling.** 5000 users poll every 5 seconds, and there is news once a minute. Write a program that prints
   the requests per minute, and how many of them bring news (one per user). *Expected:* `60000 5000`.
3. **Break the feed.** In the worked example, give the third event the id `44` and the fourth `43`. *Expected:* the
   log now says `44: gap after 42, reload the full list`, `43: repeated, ignored` and `90: gap after 44, reload the
   full list`, and the order 1207 stays `accepted`. Explain in one sentence why "ignored" is the wrong word for 43.

Test real-time code with the aeroplane mode of your phone. Ten seconds offline teach more than a day of reading.

## Mini assignment

Start the SSE server above and open the page in a browser. In the DevTools Network tab, click on the stream and watch
the events arrive. Stop the server, wait, start it again and look at the request header `Last-Event-ID`. You will
notice a problem: after the restart the server counts from 1 again. For a browser that already saw event 12, the
new events 1 to 3 look old, so everything published before it came back is never repeated. Think of two solutions (one of them stores the ids somewhere), implement one, and
describe in five sentences what a user sees during the whole restart.

## Summary

* Choose the smallest tool: polling for slow changes, SSE for news from the server, WebSockets for real dialogue.
* SSE is a never-ending HTTP response. Events end with an empty line, and ids make it possible to continue.
* Reconnect with exponential backoff plus jitter, and with an upper limit.
* Expect repeated, missing and late messages. Remember the last id, and reload the full state after a gap.
* Check login and `Origin` when the connection opens, and close it when the session ends.
* Next: **testing** all this, so that you can change it without fear.
