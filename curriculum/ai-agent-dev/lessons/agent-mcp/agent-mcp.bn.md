---
title: "Model Context Protocol"
objectives:
  - host, client ও server কী, এবং MCP কোন সমস্যা সমাধান করে তা ব্যাখ্যা করা।
  - কে ব্যবহার করার সিদ্ধান্ত নেয় তা দিয়ে tool, resource ও prompt আলাদা করে চেনা।
  - একটি tool আবিষ্কার ও কল করার JSON-RPC message পড়া ও লেখা।
  - protocol error ও tool error সঠিক জায়গায় রিপোর্ট করা, এবং প্রধান security দায়িত্বগুলোর নাম বলা।
quiz:
  - question: MCP-র কোন feature টি ব্যবহারকারীর বেছে নেওয়ার জন্য, যেমন একটি menu থেকে?
    options:
      - "Prompt"
      - "Tool"
      - "Resource"
      - "Notification"
    explanation: Prompt হলো ব্যবহারকারীর বেছে নেওয়া template। Tool কল করে মডেল, আর resource লোড করে application।
  - question: id ছাড়া message হলো notification এবং এর কোনো উত্তর যায় না। এটি কী প্রিন্ট করে?
    explanation: পরীক্ষাটি হলো id key টি আছে কি না। 0 সংখ্যাটি একটি বৈধ id, তাই `if m.get("id")` ধরনের পরীক্ষা প্রথম রিকোয়েস্টটিকে ভুল করে উপেক্ষা করত।
  - question: একটি tool চলল, কিন্তু যে শহরের কথা জিজ্ঞেস করা হয়েছিল তা নেই। MCP অনুযায়ী server-এর কীভাবে এটি জানানো উচিত?
    options:
      - "-32601 code সহ JSON-RPC error হিসেবে, যাতে host সমস্যাটি log করতে পারে"
      - "সংযোগ বন্ধ করে"
      - "`isError` true সেট করা ও একটি সাহায্যকারী টেক্সটসহ স্বাভাবিক result হিসেবে"
      - "কোনো উত্তর না পাঠিয়ে"
    explanation: মডেল এই সমস্যায় সাড়া দিতে পারে, তাই এটি tool result-এ থাকা উচিত। JSON-RPC error হলো রিকোয়েস্টের নিজের সমস্যার জন্য, যেমন অজানা method।
  - question: আপনার stdio server `print()` দিয়ে "server started" প্রিন্ট করে, আর কোনো host এটি ব্যবহার করতে পারে না। কেন?
    options:
      - "নিরাপত্তার কারণে host শুধু নীরব প্রোগ্রাম অনুমোদন করে"
      - "standard output দিয়ে protocol চলে, তাই তাতে অন্য যেকোনো টেক্সট message ভেঙে দেয়"
      - "JSON-RPC-র জন্য print() ফাংশন খুব ধীর, তাই host প্রথম উত্তরের অপেক্ষা ছেড়ে দেয়"
      - "টেক্সটটি prompt হিসেবে পাঠাতে হবে"
    explanation: stdio transport-এ standard output-এর প্রতিটি লাইন একটি বৈধ MCP message হতে হবে। log লিখুন standard error-এ।
  - question: একটি host প্রতিটি tool নামের আগে server-এর নাম যোগ করে। এটি কী প্রিন্ট করে?
    explanation: দুই server-এরই search নামে tool আছে, কিন্তু prefix সহ তিনটি নামই আলাদা। dictionary ঢোকানোর ক্রম রাখে, তাই shop_search আগে আসে।
  - question: ব্যবহারকারী একটি নির্দিষ্ট প্রজেক্ট খুললে application কোম্পানির handbook কথোপকথনে জুড়ে দেবে। MCP-র কোন feature সবচেয়ে মানানসই?
    options:
      - "Tool, কারণ প্রতিটি ডেটা মডেলকেই আনতে হবে"
      - "Prompt, কারণ ব্যবহারকারী handbook পড়েন"
      - "Resource, কারণ কখন লোড হবে তা application ঠিক করে"
      - "Notification, কারণ কোনো উত্তর লাগে না"
    explanation: Resource হলো এমন ডেটা যা application নিজে লোড করতে বেছে নেয়। Tool বেছে নেয় মডেল, আর prompt হলো ব্যবহারকারীর বেছে নেওয়া template।
exercise:
  prompt: >
    একটি agent দুটি MCP server ব্যবহার করে, এবং দুটিতেই `search` নামে tool আছে। `merge(servers)` লিখুন। এটি এমন একটি dictionary রিটার্ন
    করবে যা `<server>_<tool>` নামকে `(server, tool)` জোড়ায় ম্যাপ করে, যাতে পরে আপনার কোড কলটি সঠিক server-এ পাঠাতে পারে।
  hint: "শুধু dictionary-র key বদলাতে হবে। value-তে মূল tool নামটি থাকে, কারণ server আপনার prefix চেনে না।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনি কোম্পানির ticket system-এর জন্য একটি ভালো tool লিখলেন। আপনার agent-এ এটি কাজ করে। এখন একজন সহকর্মী তার editor-এ এটি চান, আর অন্য
একটি টিম চায় তাদের chat application-এ। কোনো standard না থাকলে প্রত্যেকে সংযোগটি নতুন করে লেখে। দশটি application আর দশটি system-এর জন্য
একশোটি পর্যন্ত সংযোগ লাগে।

**Model Context Protocol (MCP)** এই সংযোগের একটি open standard। ticket system-এর জন্য একটি server লিখুন, আর MCP বোঝে এমন প্রতিটি
application সেটি ব্যবহার করতে পারবে: দশ যোগ দশ পরিমাণ কাজ, দশ গুণ দশ নয়।

> এই লেসনটি specification revision **2026-07-28** বর্ণনা করে, যা লেসনটি লেখার সময়কার বর্তমান সংস্করণ। এই revision-এ সংযোগ শুরুর পদ্ধতি
> বদলেছে: আগেরগুলো (2025-11-25 ও তার আগে) একটি `initialize` handshake দিয়ে শুরু হয়, আর এটি তা করে না। দুই ধরনের server-ই এখনও দেখবেন,
> আর SDK গুলো পার্থক্যের বেশিরভাগটাই আড়াল করে। বানানোর আগে modelcontextprotocol.io দেখে নিন।

## সহজ ব্যাখ্যা

তিনটি ভূমিকা অংশ নেয়:

* **host** হলো মডেলসহ application, যেমন একটি chat প্রোগ্রাম, একটি editor বা আপনার agent।
* **client** হলো host-এর ভেতরের সেই অংশ যা একটি server-এর সাথে কথা বলে।
* **server** কিছু একটা দেয়: একটি file system, একটি database, একটি ticket system।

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

একটি server তিন ধরনের জিনিস দিতে পারে। পার্থক্য হলো **কে** সেগুলো ব্যবহার করার সিদ্ধান্ত নেয়:

| ধরন | কে ঠিক করে | উদাহরণ | method |
|---|---|---|---|
| **tool** | মডেল | `create_ticket` | `tools/list`, `tools/call` |
| **resource** | application | টেক্সট হিসেবে `ticket://42` | `resources/list`, `resources/read` |
| **prompt** | ব্যবহারকারী | "Write a weekly report" | `prompts/list`, `prompts/get` |

message গুলো **JSON-RPC 2.0**। একটি রিকোয়েস্টে থাকে `id`, `method` ও `params`। উত্তরে থাকে একই `id` এবং `result` অথবা `error`। `id` ছাড়া
message হলো *notification*, আর কেউ এর উত্তর দেয় না।

দুটি standard transport আছে। **stdio**-তে host server টিকে একটি লোকাল process হিসেবে চালু করে, আর standard input ও output-এর প্রতিটি লাইন
একটি message। **Streamable HTTP**-তে server হলো একটি web service।

revision 2026-07-28-এ protocol টি **stateless**। প্রতিটি রিকোয়েস্ট `_meta` নামের একটি ফিল্ডে তার protocol version ও client-এর সক্ষমতা বহন
করে। সমর্থিত version ও feature জানতে client আগে `server/discover` কল করতে পারে, তবে বাধ্যতামূলক নয়।

ব্যর্থতা দুই ধরনের, আর সেগুলো যায় ভিন্ন পাঠকের কাছে:

* **Protocol error** বলে রিকোয়েস্টটিই ভুল: অজানা method, অজানা tool, অনুপস্থিত ফিল্ড। এটি একটি JSON-RPC `error`, আর মূলত প্রোগ্রামারকেই ঠিক
  করতে হয়।
* **Tool error** বলে tool টি একটি সমস্যায় পড়েছে: এমন শহর নেই, তারিখ অতীতে। এটি `isError: true` সহ একটি স্বাভাবিক `result`, আর **মডেল** এটি পড়ে
  আবার চেষ্টা করতে পারে।

## বাস্তব জীবনের উপমা

USB-র আগে printer, mouse আর camera-র প্রতিটির নিজস্ব plug ছিল, আর প্রতিটি কম্পিউটারে সঠিক socket লাগত। USB printer-কে ভালো করেনি। এটি ঠিক করে
দিয়েছে plug-এর আকার এবং একটি যন্ত্র কীভাবে বলে "আমি একটি printer, আর আমি এই কাজ পারি"।

MCP agent-এর জন্য একই কাজ করে। কিন্তু standard plug বিশ্বাস সম্পর্কে কিছু বলে না। রাস্তা থেকে কুড়িয়ে পাওয়া USB stick আপনি কাজের কম্পিউটারে
ঢোকাবেন না, আর আপনার mail পড়তে পারে এমন agent-এ অচেনা server-ও যুক্ত করা উচিত নয়।

## কোড উদাহরণ

এটি নেটওয়ার্ক ছাড়া একটি প্রোগ্রামের ভেতরে ছোট একটি server ও client। message গুলোর আকৃতি specification অনুযায়ী, কয়েকটি optional ফিল্ড বাদ
দেওয়া হয়েছে।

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

সাধারণত আপনি SDK ব্যবহার করবেন। এটি official Python SDK, version 2 দিয়ে (`pip install "mcp[cli]"`) একটি সম্পূর্ণ server:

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

SDK টি type hint থেকে JSON Schema বানায় এবং docstring থেকে description নেয়। ওয়েবে যেসব উদাহরণ `mcp` প্যাকেজ থেকে `FastMCP` import করে সেগুলো
SDK-র version 1-এর জন্য লেখা।

## ধাপে ধাপে বিশ্লেষণ

1. `server` আগে দেখে message-এ `id` আছে কি না। না থাকলে তাকে চুপ থাকতে হবে।
2. তারপর `_meta` যাচাই করে। প্রতিটি রিকোয়েস্টে দুটি ফিল্ড আবশ্যক: protocol version ও client-এর capabilities। অজানা version পেলে code `-32022`
   এবং সমর্থিত version-এর তালিকা দেয়, যাতে client অন্য একটি বেছে নিতে পারে।
3. `tools/list` সংজ্ঞাগুলো রিটার্ন করে। `ttlMs` ও `cacheScope` client-কে জানায় সে কতক্ষণ এবং কার জন্য তালিকাটি cache করতে পারে।
4. client `inputSchema`-কে `input_schema`-তে বদলায়, যে নামটি Anthropic API ব্যবহার করে। MCP-কে আপনার agent loop-এর tool-এর সাথে যুক্ত করতে এই
   ছোট **adapter**-টুকুই লাগে।
5. Ticket 42 পাওয়া যায়। Ticket 7 একটি ইঙ্গিতসহ tool error দেয়, যা অন্য যেকোনো tool result-এর মতো মডেলের কাছে যায়।
6. `drop_table` নেই। এটি একটি protocol error, আর client-এর এটি log করা উচিত।
7. পুরোনো client version সম্পর্কে পরিষ্কার উত্তর পায়। তিন ধাপ পরে কোনো অদ্ভুত ব্যর্থতা পায় না।

## আরেকটি উদাহরণ

প্রথম server টি শুধু tool দিত। এটি অন্য দুই ধরন দেখায়: একটি **resource** যা application তার URI দিয়ে পড়ে, আর একটি **prompt** যা ব্যবহারকারী
বেছে নেন। ছোট রাখতে handler টি সরাসরি method ও parameter পায় এবং উপরে দেখা `_meta` যাচাই ও cache ফিল্ডগুলো বাদ দেয়।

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

এখানে নতুন যা আছে:

* একটি resource-কে চেনা হয় **URI** দিয়ে, tool নাম ও argument দিয়ে নয়। কোনটি পড়বে তা application ঠিক করে।
* অনুপস্থিত resource একটি protocol error। মাঝখানে এমন কোনো মডেল নেই যে রিকোয়েস্টটি ঠিক করতে পারে।
* একটি prompt রিটার্ন করে কথোপকথনে বসানোর জন্য প্রস্তুত **messages**। ব্যবহারকারী এটি বেছে নিয়ে `team` পূরণ করেছেন।
* আউটপুট: `ticket://42`, `ticket://43`, তারপর `VPN drops every hour`, তারপর `Resource not found: ticket://7`, আর শেষে network টিমের সাপ্তাহিক
  রিপোর্ট চাওয়া বাক্যটি।

## Security দায়িত্ব

* server-এ **সব input validate করুন।** কলকারী একটি মডেল, আর তার input কোনো আক্রমণকারীর টেক্সট থেকে আসতে পারে।
* **description বিশ্বাস করবেন না।** একটি server-এর description ও annotation আপনার prompt-এ ঢোকে। শুধু বিশ্বস্ত server যুক্ত করুন, ব্যবহারকারীকে
  দেখান কোন tool আছে, আর কিছু বদলায় এমন অ্যাকশনের আগে জিজ্ঞেস করুন।
* **প্রতিটি server-কে নিজস্ব সংকীর্ণ access দিন।** description-এ একটি নিয়মের চেয়ে read-only database user ভালো।
* **HTTP server-কে** `Origin` header যাচাই করতে হবে। আপনার নিজের কম্পিউটারের server শুধু localhost-এ listen করা উচিত, আর remote server-এর
  authorization দরকার।

## সাধারণ ভুলগুলো

* **stdio server-এ standard output-এ প্রিন্ট করা।** `logging` ব্যবহার করুন, যা standard error-এ লেখে।
* **exception-কে protocol error হিসেবে রিটার্ন করা।** তাহলে মডেল কখনো জানে না সে কী ভুল করেছে।
* **API-র প্রতিটি endpoint-কে tool বানানো।** *Tool ডিজাইন করা* লেসনের নিয়মগুলো এখানেও খাটে।
* **কলের মাঝে লুকানো state রাখা।** protocol টি stateless। কোনো tool কিছু শুরু করলে একটি id রিটার্ন করুন, আর পরের কল সেই id argument হিসেবে
  পাঠাক।
* **নামের সংঘর্ষ উপেক্ষা করা।** দুটি server-ই `search` দিতে পারে। host-এ একটি prefix যোগ করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **অজানা method।** প্রথম উদাহরণে `client.request("tickets/delete")` কল করুন। *প্রত্যাশিত:* একটি `error`-ওয়ালা উত্তর, যার message
   `Method not found: tickets/delete`।
2. **নীরব notification।** `server(json.dumps({"jsonrpc": "2.0", "method": "notifications/cancelled"}))` কল করে ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `None`।
3. **একটি ticket যোগ করুন।** দ্বিতীয় উদাহরণে `TICKETS`-এ ticket `44` যোগ করুন। *প্রত্যাশিত:* `handle` না বদলেই `resources/list` এখন তিনটি URI
   প্রিন্ট করে।

কোনো host আপনার server-এর সাথে কথা বলতে না পারলে, প্রথমে ভেতরে-বাইরে যাওয়া প্রতিটি লাইন standard error-এ log করুন।

## ছোট অ্যাসাইনমেন্ট

চালানো যায় এমন server-এ দ্বিতীয় একটি tool `close_ticket(number)` যোগ করুন। এটি "closed" রিটার্ন করবে, অথবা ticket না থাকলে tool error।
client টি বাড়ান, যাতে রিকোয়েস্ট পাঠানোর আগে `approve(name, args)` ফাংশন দিয়ে জিজ্ঞেস করে "Allow close_ticket for 42?"। ফাংশনটি একবার `False`
রিটার্ন করুক। একজন মানুষ না বললে মডেলকে কী বলা উচিত?

## সারসংক্ষেপ

* MCP একটি protocol-এর মাধ্যমে host ও server যুক্ত করে, তাই একটি integration একবারই লিখতে হয়।
* Tool মডেলের জন্য, resource application-এর জন্য, prompt ব্যবহারকারীর জন্য।
* message গুলো stdio বা HTTP-র উপর JSON-RPC। revision 2026-07-28 থেকে প্রতিটি রিকোয়েস্ট তার version বহন করে, আর কোনো handshake নেই।
* ভাঙা রিকোয়েস্ট protocol error দেয়। tool-এর ভেতরের সমস্যা `isError: true` সহ result দেয়।
* standard সংযোগ মানেই বিশ্বস্ত সংযোগ নয়। validate করুন, access সীমিত করুন, আর ঝুঁকিপূর্ণ অ্যাকশনের আগে জিজ্ঞেস করুন।
