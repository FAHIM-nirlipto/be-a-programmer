---
id: agent-tools
title: Designing Tools
module: agent-tools
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [agent-structured-output]
objectives:
  - Write a tool name, description and schema that tell the model when to use the tool and when not to.
  - Return errors that help the model to correct its next call.
  - Keep results small, and say when something was left out.
  - Choose how many tools an agent needs and how much each one should do.
challenges: [agent-tools-ch-helpful-errors, agent-tools-ch-review-definitions]
projects: [agent-research-assistant, agent-mcp-server]
quiz:
  - type: choice
    question: Who reads the description of a tool while the agent is running?
    options:
      - "The model, to decide whether to call the tool and with which arguments"
      - "Only the developers who maintain the code, because the model sees just the tool's name"
      - "The Python interpreter"
      - "Nobody; only the name matters"
    answer: 0
    explanation: The description is part of the prompt. It is the only documentation the model has, so it deserves as much care as the system prompt.
  - type: choice
    question: A call fails because the date has the wrong format. Which result helps the agent most?
    options:
      - "Error 400"
      - "An empty string"
      - "due_date '3/4/26' is not valid. Use YYYY-MM-DD, for example 2026-04-03."
      - "Something went wrong while the request was processed. Please try again later or contact the administrator."
    answer: 2
    explanation: It names the argument, repeats the wrong value and shows the correct format. The model can repair the call in one step.
  - type: output
    question: What does this print?
    code: |
      rows = [f"order {n}" for n in range(1, 251)]
      limit = 3
      page = rows[:limit]
      print(page, f"showing {len(page)} of {len(rows)}")
    answer: |
      ['order 1', 'order 2', 'order 3'] showing 3 of 250
    explanation: The result is short, and it says openly that 247 rows were left out. Without the second part the model would believe that only three orders exist.
  - type: choice
    question: Your agent always calls `get_user`, then `get_user_orders`, then `get_order_items` to answer one common question. What is a good change?
    options:
      - "Increase the step limit"
      - "Rename the tools to step1, step2 and step3"
      - "Remove the descriptions to save tokens"
      - "Offer one tool that returns a user's recent orders with their items"
    answer: 3
    explanation: If calls always happen together, the order is known, and your code can do it in one call. The agent saves two model calls and has fewer chances to make a mistake.
  - type: output
    question: A changing tool may receive the same call twice. What does this print?
    code: |
      done = set()
      def cancel(order_id):
          if order_id in done:
              return f"{order_id} was already cancelled"
          done.add(order_id)
          return f"{order_id} cancelled"

      print(cancel(7))
      print(cancel(7))
    answer: |
      7 cancelled
      7 was already cancelled
    explanation: The second call changes nothing and says so. The model learns that the goal is already reached, so it does not try something more drastic.
  - type: choice
    question: A tool `get_invoice` takes an invoice id chosen by the model. The logged-in customer is known to your program. Where should the check "does this invoice belong to this customer" happen?
    options:
      - "In the system prompt, by asking the model to use only the right ids"
      - "Inside the tool, using the customer id that your code holds"
      - "Nowhere, because the schema already says the id is an integer"
      - "In a parameter customer_id that the model fills in"
    answer: 1
    explanation: A schema checks the type, not the ownership. The model may send a valid id of another customer, so the tool itself must check against what your code knows.
exercise:
  prompt: >
    `list_files` returns every file name, and that can fill the whole context. Return at most `limit` names, followed by one more line
    `... <n> more, use a narrower pattern` when names were left out. Return `no files match <pattern>` when there is no match.
  language: python
  starter: |
    FILES = ["app.py", "test_app.py", "test_db.py", "test_api.py", "readme.md"]

    def list_files(pattern, limit=2):
        matches = [f for f in FILES if pattern in f]
        return "\n".join(matches)

    print(list_files("test"))
    print(list_files("app"))
    print(list_files("java"))
  expectedOutput: |
    test_app.py
    test_db.py
    ... 1 more, use a narrower pattern
    app.py
    test_app.py
    no files match java
  hint: "Handle the empty case first. Then build the lines from matches[:limit] and append one more line if len(matches) > limit."
  solution: |
    FILES = ["app.py", "test_app.py", "test_db.py", "test_api.py", "readme.md"]

    def list_files(pattern, limit=2):
        matches = [f for f in FILES if pattern in f]
        if not matches:
            return f"no files match {pattern}"
        lines = matches[:limit]
        if len(matches) > limit:
            lines.append(f"... {len(matches) - limit} more, use a narrower pattern")
        return "\n".join(lines)

    print(list_files("test"))
    print(list_files("app"))
    print(list_files("java"))
---

## Why it matters

When an agent fails, people often blame the model first. Look at the tools instead. A tool called `query` with the
description "Runs a query" forces the model to guess: a query on what, in which language, with which limits? A tool that
returns 4,000 rows pushes the actual question out of view. An error that says "failed" causes the same wrong call again.

You cannot retrain the model, but you can rewrite a tool in ten minutes. That is usually the cheapest improvement you
can make to an agent. The AI Engineer track shows how a tool call travels from the model to your code. This lesson is
about making the tool itself good.

## The simple explanation

A tool is a small user interface, and its user is a model. The model never sees your code. It sees five things:

```text
   name          search_orders            what is it?
   description   "Find orders by ..."     when do I use it, and when not?
   parameters    status, customer, limit  what may I send?
   --------------------------------------------------------- the model calls the tool
   result        3 rows, "3 of 57"        what did I learn, and what is missing?
   error         "status 'shiped' ..."    what should I change?
```

**Name.** Use a verb and an object: `search_orders`, `cancel_order`. When tools come from several systems, start with
the system: `shop_search_orders`, `mail_search_messages`.

**Description.** Write three or four sentences. Say what the tool does, when to use it, when to use *another* tool, and
what it does not return. Mention units, limits and side effects.

**Parameters.** Make wrong calls hard to express. Use an `enum` instead of free text, `due_date` instead of `date`, and
an example in each parameter description. Mark only what is really needed as required, and tell the model the default
values.

**Results.** Return what the next decision needs, and no more. Prefer readable values and stable ids. Limit the size,
and always say when you have cut something.

**Errors.** Never let an exception stop the agent. Return a message that answers three questions: what was wrong, what
is allowed, and what to try next.

### How many tools, and how large?

Do not turn every endpoint of your API into a tool. Start from the tasks. If three calls always follow each other, make
one tool. If a tool has a parameter that changes its whole meaning, make two tools. A small set of clearly different
tools works better than a large set of similar ones, because the model has to choose between them in every step.

Also keep reading and changing apart. A tool that only reads can run freely. A tool that changes something needs more
care: a clear name, an approval for risky actions, and safe behaviour when the same call arrives twice.

## Real-world analogy

Think of the controls in a rented car. You have never seen this car, and nobody explains it. If the lever for the wipers
has a small picture, and the car says "press the brake to start the engine", you manage. If the buttons are named A, B
and C, and the car only beeps when you do something wrong, you press buttons until something happens.

The driver is just as good in both cars. The difference is the labels and the messages.

## Code example

The same data is behind two tools here. The first is a thin wrapper. The second is designed for a model.

```python
import difflib

ORDERS = [{"id": 100 + n, "customer": "Rina" if n % 2 else "Karim",
           "status": ["open", "shipped", "returned"][n % 3], "internal_hash": "9f3c" * 8} for n in range(40)]
STATUSES = ["open", "shipped", "returned"]

def query(q):                                   # tool 1: a thin wrapper
    key, value = q.split("=")
    return [o for o in ORDERS if o[key] == value]

def search_orders(status, customer=None, limit=3):      # tool 2: designed for a model
    if status not in STATUSES:
        close = difflib.get_close_matches(str(status), STATUSES, n=1)
        hint = f" Did you mean '{close[0]}'?" if close else ""
        return f"Error: status '{status}' is unknown.{hint} Allowed: {', '.join(STATUSES)}."
    found = [o for o in ORDERS if o["status"] == status and customer in (None, o["customer"])]
    if not found:
        return f"No {status} orders for customer '{customer}'. Names must match exactly, for example 'Rina'."
    rows = [f"#{o['id']} {o['customer']}" for o in found[:limit]]
    more = "" if len(found) <= limit else " Add customer or raise limit to see more."
    return f"{', '.join(rows)} (showing {len(rows)} of {len(found)}).{more}"

print("tool 1 returns", len(str(query("status=open"))), "characters")
try:
    query("orders that are open")
except ValueError as e:
    print("tool 1 fails with:", e)

print("tool 2:", search_orders("shiped"))
print("tool 2:", search_orders("shipped"))
print("tool 2:", search_orders("shipped", customer="rina"))
print("tool 2:", search_orders("shipped", customer="Rina", limit=10))
```

This is the definition that the model would see for the second tool, written for the Anthropic API:

```python norun
search_orders_tool = {
    "name": "search_orders",
    "description": (
        "Find shop orders by status, newest system data. Use it to answer questions about which orders are open, "
        "shipped or returned. It returns order ids and customer names, at most `limit` rows, and the total number "
        "found. It does not return prices or addresses: call get_order with an id for those. It changes nothing."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "status": {"type": "string", "enum": ["open", "shipped", "returned"]},
            "customer": {"type": "string", "description": "Exact first name, for example Rina. Leave out for all."},
            "limit": {"type": "integer", "description": "Rows to return, 1 to 20. Default 3."},
        },
        "required": ["status"],
        "additionalProperties": False,
    },
}
```

Pass it in the `tools` list of `client.messages.create(...)`. Adding `"strict": True` to the definition asks the API to keep
the arguments inside this schema. Ollama and other providers use the same JSON Schema with slightly different names
around it.

## Step-by-step walkthrough

1. `query` returns every field of every open order, also the internal hash. The model pays for all these characters and
   needs almost none of them.
2. Its error comes from Python: "not enough values to unpack". This says nothing about orders, so the model cannot learn
   from it.
3. `search_orders("shiped")` finds the closest allowed word. The next call will be right.
4. A normal call returns three rows and the total. The model can now decide if three are enough.
5. The search for `rina` finds nothing. The message explains the probable reason. An empty list would look like "Rina
   has no orders", and the agent would tell the customer something false.
6. In the definition, the last sentences prevent two common mistakes: expecting a price, and being afraid that a search
   changes data.

## Another worked example

The first example only read data. This one **changes** something, so it needs more care. The program knows who is logged
in; the model supplies only the order id. The tool checks ownership, checks the state, and survives a repeated call.

```python
ORDERS = {101: {"owner": "rina", "status": "open"},
          102: {"owner": "rina", "status": "shipped"},
          103: {"owner": "karim", "status": "open"}}

def cancel_order(order_id, logged_in):      # logged_in comes from your code, never from the model
    order = ORDERS.get(order_id)
    if order is None or order["owner"] != logged_in:
        return f"Error: no order {order_id} for this customer. Use search_orders to find valid ids."
    if order["status"] == "cancelled":
        return f"Order {order_id} is already cancelled. Nothing changed."
    if order["status"] != "open":
        return (f"Error: order {order_id} is {order['status']} and cannot be cancelled. "
                "Offer the return process instead.")
    order["status"] = "cancelled"
    return f"Order {order_id} cancelled."

for order_id in (101, 101, 102, 103):
    print(cancel_order(order_id, logged_in="rina"))
```

What is new here:

* `logged_in` is not a tool parameter. The model cannot choose whose orders it touches.
* "Does not exist" and "belongs to someone else" give the **same** message, so the tool leaks nothing about other
  customers.
* The second call for 101 is safe: it reports that nothing changed. This property is called **idempotency**.
* The output is, line by line: `Order 101 cancelled.`, then `Order 101 is already cancelled. Nothing changed.`, then the
  error that order 102 is shipped, and last the error `no order 103 for this customer`.

## Common mistakes

* **Describing the code instead of the use.** "Calls OrderService.find" helps nobody who cannot open the class.
* **Two tools that sound the same.** If `find_order` and `search_orders` both exist, say in each one when the other is
  the better choice.
* **Returning an empty result for a failure.** "Nothing found" and "the search broke" must look different.
* **Trusting the schema for safety.** Check permissions and limits inside the tool. The model may send a valid id that
  belongs to another customer.
* **Putting user ids or keys in the parameters.** Your code knows who is logged in. The model should not be able to
  choose.
* **Never reading the transcripts.** Look at ten real runs. Every wrong call shows you a sentence that is missing in a
  description.

## Try it yourself

Three short drills.

1. **Ask for a missing status.** Call `search_orders("lost")` from the first example. *Expected:* an error that lists the
   three allowed statuses and has no "Did you mean" part.
2. **Cap the limit.** Change `search_orders` so that `limit` is never larger than 5, whatever the model sends. Call it
   with `limit=100` for `shipped`. *Expected:* five rows and `(showing 5 of 13)`.
3. **Add a state.** In `cancel_order`, add an order 104 with status `returned` that belongs to Rina and cancel it.
   *Expected:* an error that says order 104 is returned and cannot be cancelled.

After each change, read the message as if you had never seen the code: does it tell you what to do next?

## Mini assignment

Write the definition of a tool `book_room` for a small hotel: name, description, parameters and required list. Then write
five result messages: success, room not free, date in the past, unknown room type, and too many guests. Give only the
definition to a friend, and ask for two correct calls and one situation in which the tool should *not* be used. Improve
the sentences your friend misunderstood.

## Summary

* A tool is an interface for a model. Name, description, schema, results and errors are its complete manual.
* Say when to use the tool, when not to, and what it leaves out.
* Good errors name the wrong value, the allowed values and the next step.
* Keep results short, and always say what was cut.
* Design tools around tasks, keep reading and changing apart, and check permissions inside the tool.
