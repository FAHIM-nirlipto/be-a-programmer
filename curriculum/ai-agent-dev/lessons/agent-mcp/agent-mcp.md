---
id: agent-mcp
title: Model Context Protocol
module: agent-mcp
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [agent-retrieval]
objectives:
  - Explain host, client and server, and the problem that MCP solves.
  - Tell tools, resources and prompts apart by who decides to use them.
  - Read and write the JSON-RPC messages for discovering and calling a tool.
  - Report protocol errors and tool errors in the right place, and name the main security duties.
challenges: [agent-mcp-ch-mini-server, agent-mcp-ch-silent-client]
projects: [agent-mcp-server]
quiz:
  - type: choice
    question: Which MCP feature is meant to be chosen by the user, for example from a menu?
    options:
      - "Prompts"
      - "Tools"
      - "Resources"
      - "Notifications"
    answer: 0
    explanation: Prompts are templates that the user picks. Tools are called by the model, and resources are loaded by the application.
  - type: output
    question: A message without an id is a notification and gets no answer. What does this print?
    code: |
      messages = [{"id": 0, "method": "tools/list"}, {"method": "notifications/cancelled"}, {"id": "a7", "method": "tools/call"}]
      for m in messages:
          if "id" in m:
              print("reply to", m["id"])
    answer: |
      reply to 0
      reply to a7
    explanation: The test is whether the key id exists. The number 0 is a valid id, so a test like `if m.get("id")` would wrongly ignore the first request.
  - type: choice
    question: A tool runs, but the city it was asked for does not exist. Under MCP, how should the server report this?
    options:
      - "As a JSON-RPC error with code -32601, so that the host can log the problem"
      - "By closing the connection"
      - "As a normal result with `isError` set to true and a helpful text"
      - "By sending no answer"
    answer: 2
    explanation: The model can react to this problem, so it belongs in the tool result. JSON-RPC errors are for problems with the request itself, such as an unknown method.
  - type: choice
    question: Your stdio server prints "server started" with `print()`, and no host can use it. Why?
    options:
      - "Hosts allow only silent programs for security reasons"
      - "Standard output carries the protocol, so every other text on it breaks the messages"
      - "The print() function is too slow for JSON-RPC, so the host stops waiting for the first answer"
      - "The text must be sent as a prompt"
    answer: 1
    explanation: With the stdio transport, each line on standard output must be a valid MCP message. Write logs to standard error.
  - type: output
    question: A host adds the server name in front of each tool name. What does this print?
    code: |
      servers = {"shop": ["search"], "mail": ["search", "send"]}
      names = [f"{s}_{t}" for s, tools in servers.items() for t in tools]
      print(len(names), len(set(names)), names[0])
    answer: |
      3 3 shop_search
    explanation: Both servers have a tool called search, but with the prefix all three names are different. The dictionary keeps its insertion order, so shop_search comes first.
  - type: choice
    question: A company handbook should be attached to the conversation by the application when the user opens a certain project. Which MCP feature fits best?
    options:
      - "A tool, because every piece of data must be fetched by the model"
      - "A prompt, because the user reads the handbook"
      - "A resource, because the application decides when to load it"
      - "A notification, because no answer is needed"
    answer: 2
    explanation: Resources are data that the application chooses to load. Tools are chosen by the model, and prompts are templates picked by the user.
exercise:
  prompt: >
    An agent uses two MCP servers, and both have a tool called `search`. Write `merge(servers)`. It returns a dictionary that maps the name
    `<server>_<tool>` to the pair `(server, tool)`, so that your code can later send the call to the right server.
  language: python
  starter: |
    def merge(servers):
        table = {}
        for server, tools in servers.items():
            for tool in tools:
                table[tool] = (server, tool)
        return table

    table = merge({"mail": ["search", "send"], "wiki": ["search"]})
    for name in sorted(table):
        print(name, "->", table[name])
  expectedOutput: |
    mail_search -> ('mail', 'search')
    mail_send -> ('mail', 'send')
    wiki_search -> ('wiki', 'search')
  hint: "Only the key of the dictionary has to change. The value keeps the original tool name, because the server does not know your prefix."
  solution: |
    def merge(servers):
        table = {}
        for server, tools in servers.items():
            for tool in tools:
                table[f"{server}_{tool}"] = (server, tool)
        return table

    table = merge({"mail": ["search", "send"], "wiki": ["search"]})
    for name in sorted(table):
        print(name, "->", table[name])
---

## Why it matters

You wrote a good tool for your company's ticket system. It works in your agent. Now a colleague wants it in her editor,
and another team wants it in their chat application. Without a standard, each of them writes the connection again. Ten
applications and ten systems need up to a hundred connections.

The **Model Context Protocol (MCP)** is an open standard for this connection. Write one server for the ticket system, and
every application that speaks MCP can use it: ten plus ten pieces of work, not ten times ten.

> This lesson describes the specification revision **2026-07-28**, the current one when the lesson was written. This
> revision changed the start of a connection: earlier ones (2025-11-25 and before) begin with an `initialize` handshake, and
> this one does not. You will still meet servers of both kinds, and SDKs hide most of the difference. Check
> modelcontextprotocol.io before you build.

## The simple explanation

Three roles take part:

* The **host** is the application with the model, for example a chat program, an editor or your agent.
* A **client** is the part inside the host that talks to one server.
* A **server** offers something: a file system, a database, a ticket system.

```text
 +------------- host (your agent) -------------+
 |  model <-> agent loop                       |
 |               |             |               |
 |          [client 1]    [client 2]           |
 +---------------|-------------|---------------+
                 | stdio       | Streamable HTTP
                 v             v
          ticket server    wiki server
          (local process)  (remote service)
```

A server can offer three kinds of things. The difference is **who decides** to use them:

| kind | who decides | example | methods |
|---|---|---|---|
| **tool** | the model | `create_ticket` | `tools/list`, `tools/call` |
| **resource** | the application | `ticket://42` as text | `resources/list`, `resources/read` |
| **prompt** | the user | "Write a weekly report" | `prompts/list`, `prompts/get` |

The messages are **JSON-RPC 2.0**. A request has an `id`, a `method` and `params`. The reply has the same `id` and either a
`result` or an `error`. A message without an `id` is a *notification*, and nobody answers it.

There are two standard transports. With **stdio**, the host starts the server as a local process, and every line on
standard input and output is one message. With **Streamable HTTP**, the server is a web service.

In revision 2026-07-28 the protocol is **stateless**. Every request carries its protocol version and the client's
abilities in a field called `_meta`. A client may call `server/discover` first to learn the supported versions and features,
but it does not have to.

There are two kinds of failure, and they go to different readers:

* A **protocol error** says that the request itself is wrong: unknown method, unknown tool, missing field. It is a JSON-RPC
  `error`, and mostly a programmer has to repair it.
* A **tool error** says that the tool ran into a problem: no such city, date in the past. It is a normal `result` with
  `isError: true`, and the **model** can read it and try again.

## Real-world analogy

Before USB, a printer, a mouse and a camera each had their own plug, and each computer needed the right socket. USB did
not make printers better. It fixed the shape of the plug and the way in which a device says "I am a printer, and this is
what I can do".

MCP does this for agents. But a standard plug says nothing about trust. You would not put a USB stick from the street
into your work computer, and you should not connect an unknown server to an agent that can read your mail.

## Code example

This is a small server and client in one program, without a network. The messages have the shape of the specification, with a
few optional fields left out.

```python
import json

VERSION = "2026-07-28"
PRE = "io.modelcontextprotocol/"
TICKETS = {"42": "Printer on floor 2 is broken"}

TOOLS = [{
    "name": "get_ticket",
    "description": "Read one support ticket by its number. Changes nothing.",
    "inputSchema": {"type": "object", "properties": {"number": {"type": "string"}}, "required": ["number"]},
}]

def tool_text(text, is_error=False):
    return {"resultType": "complete", "content": [{"type": "text", "text": text}], "isError": is_error}

def server(line):
    """One line in, one line out - or None for a notification."""
    msg = json.loads(line)
    if "id" not in msg:
        return None
    def fail(code, text, **extra):
        return json.dumps({"jsonrpc": "2.0", "id": msg["id"], "error": {"code": code, "message": text, **extra}})
    params = msg.get("params", {})
    meta = params.get("_meta", {})
    if PRE + "protocolVersion" not in meta or PRE + "clientCapabilities" not in meta:
        return fail(-32602, "missing _meta fields")
    if meta[PRE + "protocolVersion"] != VERSION:
        return fail(-32022, "Unsupported protocol version",
                    data={"supported": [VERSION], "requested": meta[PRE + "protocolVersion"]})
    if msg["method"] == "tools/list":
        result = {"resultType": "complete", "tools": TOOLS, "ttlMs": 60000, "cacheScope": "public"}
    elif msg["method"] == "tools/call":
        if params["name"] != "get_ticket":
            return fail(-32602, f"Unknown tool: {params['name']}")
        number = params.get("arguments", {}).get("number")
        if number in TICKETS:
            result = tool_text(TICKETS[number])
        else:                                                   # the model can repair this one
            result = tool_text(f"No ticket {number}. Known numbers: {', '.join(TICKETS)}", is_error=True)
    else:
        return fail(-32601, f"Method not found: {msg['method']}")
    return json.dumps({"jsonrpc": "2.0", "id": msg["id"], "result": result})

class Client:
    def __init__(self, send, version=VERSION):
        self.send, self.next_id = send, 0
        self.meta = {PRE + "protocolVersion": version, PRE + "clientCapabilities": {}}

    def request(self, method, **params):
        self.next_id += 1
        line = json.dumps({"jsonrpc": "2.0", "id": self.next_id, "method": method, "params": {**params, "_meta": self.meta}})
        reply = json.loads(self.send(line))
        assert reply["id"] == self.next_id
        return reply

client = Client(server)
tools = client.request("tools/list")["result"]["tools"]
print("tools:", [t["name"] for t in tools])
for_model = [{"name": t["name"], "description": t["description"], "input_schema": t["inputSchema"]} for t in tools]
print("for the model:", list(for_model[0]))

for name, args in [("get_ticket", {"number": "42"}), ("get_ticket", {"number": "7"}), ("drop_table", {})]:
    reply = client.request("tools/call", name=name, arguments=args)
    if "error" in reply:
        print("protocol error:", reply["error"]["message"])
    else:
        r = reply["result"]
        print("tool error:" if r["isError"] else "ok:", r["content"][0]["text"])

print("old client:", Client(server, version="2024-11-05").request("tools/list")["error"])
```

You will normally use an SDK. This is a complete server with the official Python SDK, version 2 (`pip install "mcp[cli]"`):

```python norun
from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

mcp = MCPServer("tickets")
TICKETS = {"42": "Printer on floor 2 is broken"}

@mcp.tool()
def get_ticket(number: str) -> str:
    """Read one support ticket by its number. Changes nothing."""
    if number not in TICKETS:
        raise ToolError(f"No ticket {number}. Known numbers: {', '.join(TICKETS)}")
    return TICKETS[number]

@mcp.resource("ticket://{number}")
def ticket(number: str) -> str:
    """The text of one ticket."""
    return TICKETS[number]

@mcp.prompt()
def weekly_report(team: str) -> str:
    """Ask for a weekly report about one team."""
    return f"Write a short weekly report about the open tickets of team {team}."

if __name__ == "__main__":
    mcp.run(transport="stdio")
```

The SDK builds the JSON Schema from the type hints and takes the description from the docstring. Examples on the web that
import `FastMCP` from the `mcp` package were written for version 1 of the SDK.

## Step-by-step walkthrough

1. `server` first checks if the message has an `id`. Without one it must stay silent.
2. It then checks `_meta`. Two fields are required in each request: the protocol version and the client's capabilities. An
   unknown version gets the code `-32022` and a list of supported versions, so the client can choose another one.
3. `tools/list` returns the definitions. `ttlMs` and `cacheScope` tell the client how long, and for whom, it may cache the list.
4. The client changes `inputSchema` into `input_schema`, the name that the Anthropic API uses. This small **adapter** is all that connects MCP
   with the tools of your agent loop.
5. Ticket 42 is found. Ticket 7 gives a tool error with a hint, which goes to the model like every other tool result.
6. `drop_table` does not exist. This is a protocol error, and the client should log it.
7. The old client gets a clear answer about versions. It does not get a strange failure three steps later.

## Another worked example

The first server offered only tools. This one shows the other two kinds: a **resource** that the application reads by its
URI, and a **prompt** that the user picks. To keep it short, the handler receives the method and parameters directly and
leaves out the `_meta` checks and caching fields you saw above.

```python
TICKETS = {"42": "Printer on floor 2 is broken", "43": "VPN drops every hour"}

def handle(method, params):
    if method == "resources/list":
        return {"resources": [{"uri": f"ticket://{n}", "name": f"Ticket {n}"} for n in TICKETS]}
    if method == "resources/read":
        uri = params["uri"]
        number = uri.removeprefix("ticket://")
        if number not in TICKETS:
            return {"error": {"code": -32602, "message": f"Resource not found: {uri}"}}
        return {"contents": [{"uri": uri, "mimeType": "text/plain", "text": TICKETS[number]}]}
    if method == "prompts/get" and params["name"] == "weekly_report":
        team = params["arguments"]["team"]
        text = f"Write a short weekly report about the open tickets of team {team}."
        return {"messages": [{"role": "user", "content": {"type": "text", "text": text}}]}
    return {"error": {"code": -32601, "message": f"Method not found: {method}"}}

for item in handle("resources/list", {})["resources"]:
    print(item["uri"])
print(handle("resources/read", {"uri": "ticket://43"})["contents"][0]["text"])
print(handle("resources/read", {"uri": "ticket://7"})["error"]["message"])
prompt = handle("prompts/get", {"name": "weekly_report", "arguments": {"team": "network"}})
print(prompt["messages"][0]["content"]["text"])
```

What is new here:

* A resource is addressed by a **URI**, not by a tool name and arguments. The application decides which one to read.
* A missing resource is a protocol error. There is no model in the middle that could repair the request.
* A prompt returns **messages** that are ready to put into the conversation. The user chose it, and filled in `team`.
* The output is `ticket://42`, `ticket://43`, then `VPN drops every hour`, then `Resource not found: ticket://7`, and
  last the sentence asking for a weekly report about team network.

## Security duties

* **Validate all input** in the server. The caller is a model, and its input may come from an attacker's text.
* **Do not trust descriptions.** The descriptions and annotations of a server go into your prompt. Connect only servers you trust,
  show the user which tools exist, and ask before actions that change something.
* **Give each server its own narrow access.** A read-only database user is better than a rule in a description.
* **HTTP servers** must check the `Origin` header. A server on your own computer should listen only on localhost, and a
  remote one needs authorization.

## Common mistakes

* **Printing to standard output in a stdio server.** Use `logging`, which writes to standard error.
* **Returning exceptions as protocol errors.** The model then never learns what it did wrong.
* **Turning each endpoint of an API into a tool.** The rules from *Designing Tools* apply here as well.
* **Keeping hidden state between calls.** The protocol is stateless. If a tool starts something, return an id, and let the next call
  send this id as an argument.
* **Ignoring name collisions.** Two servers may both offer `search`. Add a prefix in the host.

## Try it yourself

Three short drills.

1. **An unknown method.** In the first example, call `client.request("tickets/delete")`. *Expected:* a reply with an
   `error` whose message is `Method not found: tickets/delete`.
2. **A silent notification.** Call `server(json.dumps({"jsonrpc": "2.0", "method": "notifications/cancelled"}))` and print
   the result. *Expected:* `None`.
3. **Add a ticket.** In the second example, add ticket `44` to `TICKETS`. *Expected:* `resources/list` now prints three
   URIs, without any change to `handle`.

When a host cannot talk to your server, first log every line that goes in and out to standard error.

## Mini assignment

Add a second tool `close_ticket(number)` to the runnable server. It returns "closed", or a tool error if the ticket does not
exist. Extend the client so that it asks "Allow close_ticket for 42?" with a function `approve(name, args)` before it sends the
request. Let the function return `False` once. What should the model be told when a person says no?

## Summary

* MCP connects hosts and servers through one protocol, so an integration is written once.
* Tools are for the model, resources for the application, prompts for the user.
* Messages are JSON-RPC over stdio or HTTP. Since revision 2026-07-28 every request carries its version, and there is no
  handshake.
* Broken requests give protocol errors. Problems inside a tool give a result with `isError: true`.
* A standard connection is not a trusted one. Validate, limit access and ask before risky actions.
