---
id: ai-tool-calling
title: "Tool Calling: Letting a Model Use Your Functions"
module: ai-tool-calling
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ai-prompting]
objectives:
  - Explain the tool-calling round trip between your application and the model.
  - Describe a tool with a JSON Schema - name, description and typed parameters.
  - Dispatch a tool call safely - validate the name and arguments before executing.
  - Return tool results and errors to the model so it can continue.
challenges: [ai-tool-calling-ch-dispatch-json]
projects: [ai-tool-agent, ai-coding-assistant]
quiz:
  - type: choice
    question: When a model "calls a tool", who actually executes the function?
    options:
      - "The model runs the Python code itself"
      - "Your application - the model only returns the tool name and arguments as structured data"
      - "The model provider's servers always run it"
      - "The user's browser"
    answer: 1
    explanation: The model proposes a call; your code decides whether to run it, runs it, and sends the result back.
  - type: choice
    question: Why does each tool need a good description and typed parameters?
    options:
      - "For documentation only - the model ignores them"
      - "The model reads them to decide when to use the tool and how to fill the arguments"
      - "To make the JSON shorter"
      - "Because Python requires type hints"
    answer: 1
    explanation: The schema is part of the prompt. Vague descriptions lead to wrong or missing tool calls.
  - type: output
    question: What does this print?
    code: |
      import json
      call = json.loads('{"name": "add", "arguments": {"a": 2, "b": 5}}')
      tools = {"add": lambda a, b: a + b}
      print(tools[call["name"]](**call["arguments"]))
    answer: "7"
    explanation: The arguments dictionary is unpacked into keyword arguments, so add(a=2, b=5) returns 7.
  - type: choice
    question: The model calls `delete_user` with an id the current user does not own. What should your dispatcher do?
    options:
      - "Run it - the model decided"
      - "Refuse, return an error result to the model, and enforce permissions in code"
      - "Ask the model whether it is sure"
      - "Crash the application"
    answer: 1
    explanation: Authorisation is enforced by your code, never delegated to the model. Return a clear error so the conversation can continue.
  - type: output
    question: What does this print?
    code: |
      def check(value):
          return type(value) is int

      print(isinstance(True, int), check(True), check(7))
    answer: "True False True"
    explanation: bool is a subclass of int, so isinstance accepts True. Comparing the exact type rejects it.
  - type: choice
    question: A tool needs to know which user is asking. Where should that value come from?
    options:
      - "From an argument that the model fills in"
      - "From the authenticated session in your code"
      - "From the text of the user's message"
      - "From the tool description"
    answer: 1
    explanation: Anything the model fills in can be wrong or manipulated. Identity must come from your own authentication.
exercise:
  prompt: >
    Complete `dispatch(raw)` so it parses the JSON tool call, looks the tool up in `TOOLS` and returns its result.
    If the tool name is unknown, return the string `error: unknown tool <name>`. The program prints two results.
  language: python
  starter: |
    import json

    def get_time(city):
        return {"dhaka": "14:05", "london": "08:05"}.get(city.lower(), "unknown city")

    TOOLS = {"get_time": get_time}

    def dispatch(raw):
        # TODO: json.loads, look up the tool, call it with the arguments
        return None

    print(dispatch('{"name": "get_time", "arguments": {"city": "Dhaka"}}'))
    print(dispatch('{"name": "send_email", "arguments": {}}'))
  expectedOutput: |
    14:05
    error: unknown tool send_email
  hint: "call = json.loads(raw); fn = TOOLS.get(call['name']); if fn is None return the error; else return fn(**call['arguments'])."
  solution: |
    import json

    def get_time(city):
        return {"dhaka": "14:05", "london": "08:05"}.get(city.lower(), "unknown city")

    TOOLS = {"get_time": get_time}

    def dispatch(raw):
        call = json.loads(raw)
        fn = TOOLS.get(call["name"])
        if fn is None:
            return f"error: unknown tool {call['name']}"
        return fn(**call.get("arguments", {}))

    print(dispatch('{"name": "get_time", "arguments": {"city": "Dhaka"}}'))
    print(dispatch('{"name": "send_email", "arguments": {}}'))
---

## Why it matters

A language model on its own can only produce text. It cannot check today's exchange rate, look up an order in your
database, or create a calendar event - and when it tries to answer such questions from memory, it hallucinates.
**Tool calling** (also called *function calling*) lets the model ask *your code* to do those things and then use
the real results. It is the bridge between a chatbot and a product, and it is the foundation of every AI agent.

## The simple explanation

You describe your functions to the model. When a request needs one, the model replies not with prose but with a
structured **tool call**: the tool's name and JSON arguments. Your application runs the function and sends the
**result** back as a new message. The model then writes the final answer using that result.

```text
  your app                                   model
     | -- user question + tool definitions -->  |
     | <-- tool_call: get_weather {"city":...} - |   (model decides a tool is needed)
     |  validate + execute get_weather()         |
     | -- tool result: "31C, humid" ----------->  |
     | <-- "It is 31C and humid in Dhaka." -----  |   (final answer, grounded in the result)
```

A tool definition is a **JSON Schema** description:

```json
{
  "type": "function",
  "function": {
    "name": "get_weather",
    "description": "Current weather for a city. Use for questions about temperature or rain right now.",
    "parameters": {
      "type": "object",
      "properties": {
        "city": {"type": "string", "description": "City name, e.g. Dhaka"},
        "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
      },
      "required": ["city"]
    }
  }
}
```

The model never executes anything. That is good news: **your code stays in control**. The dispatcher - the code
that turns a proposed call into a real function call - is where you validate names and argument types, enforce
permissions, add timeouts and log everything.

## Real-world analogy

Think of a hotel receptionist (the model) and the hotel's staff (your tools). A guest asks for a taxi. The
receptionist does not drive; she fills in a request slip - "taxi, 7 am, to the airport" - and hands it to the
transport desk. The desk checks the slip makes sense (a real time, a real destination, the guest is actually
staying here), books the taxi and reports back "booked, car number 12". The receptionist tells the guest. The slip
is the tool call; the checks are your validation.

## Code example

A complete dispatcher with a schema-driven argument check. The "model output" is simulated so the program runs
offline; with Ollama, the same JSON appears in `message.tool_calls` of the `/api/chat` response.

```python
import json

def get_weather(city, unit="celsius"):
    data = {"dhaka": 31, "sylhet": 24}
    temp = data.get(city.lower())
    if temp is None:
        return {"error": f"no data for {city}"}
    if unit == "fahrenheit":
        temp = round(temp * 9 / 5 + 32)
    return {"city": city, "temperature": temp, "unit": unit}

TOOLS = {
    "get_weather": {
        "fn": get_weather,
        "params": {"city": str, "unit": str},
        "required": ["city"],
    },
}

def dispatch(tool_call_json):
    try:
        call = json.loads(tool_call_json)
    except json.JSONDecodeError:
        return {"error": "tool call was not valid JSON"}
    spec = TOOLS.get(call.get("name"))
    if spec is None:
        return {"error": f"unknown tool {call.get('name')}"}
    args = call.get("arguments", {})
    for name in spec["required"]:
        if name not in args:
            return {"error": f"missing argument {name}"}
    for name, value in args.items():
        expected = spec["params"].get(name)
        if expected is None:
            return {"error": f"unexpected argument {name}"}
        if not isinstance(value, expected):
            return {"error": f"argument {name} must be {expected.__name__}"}
    return spec["fn"](**args)

simulated_model_calls = [
    '{"name": "get_weather", "arguments": {"city": "Dhaka"}}',
    '{"name": "get_weather", "arguments": {"city": "Sylhet", "unit": "fahrenheit"}}',
    '{"name": "get_weather", "arguments": {"town": "Dhaka"}}',
    '{"name": "book_flight", "arguments": {}}',
    '{"name": "get_weather", "arguments": {"city": 42}}',
]
for raw in simulated_model_calls:
    result = dispatch(raw)
    print(json.dumps(result))   # this string is what you send back as the tool message
```

## Step-by-step walkthrough

1. `get_weather` is an ordinary Python function. It returns a dictionary, including an `error` key for unknown
   cities, because the model can read and react to errors.
2. `TOOLS` is the registry: the callable, each allowed parameter with its Python type, and the required ones. In a
   real app you would generate the JSON Schema for the model from this same registry so they never drift apart.
3. `dispatch` parses the JSON defensively - models occasionally produce malformed arguments.
4. Unknown tool names are rejected. Never use `eval`, `getattr` on a module or anything that lets the model name an
   arbitrary function.
5. Required arguments must be present, unknown ones are refused, and every value is type-checked.
6. Only then is the function called with `**args`.
7. Every outcome, success or failure, is serialised back to JSON. You append it to the conversation as a message
   with role `tool`, and call the model again so it can answer or correct its call.

## Another worked example

Now the tools touch private data and one of them changes it. A shop assistant may show order status and cancel
orders, but only for the signed-in user, and cancelling needs a human "yes".

```python
import json

ORDERS = {5521: {"owner": "rina", "status": "delivered"}, 7001: {"owner": "karim", "status": "packed"}}

def order_status(user, order_id):
    order = ORDERS.get(order_id)
    if order is None or order["owner"] != user:
        return {"error": "order not found"}
    return {"order_id": order_id, "status": order["status"]}

def cancel_order(user, order_id):
    result = order_status(user, order_id)
    if "error" in result:
        return result
    return {"order_id": order_id, "status": "cancelled"}

TOOLS = {"order_status": order_status, "cancel_order": cancel_order}
NEEDS_CONFIRMATION = {"cancel_order"}

def dispatch(user, call, confirmed=False):
    name, args = call["name"], call["arguments"]
    if name not in TOOLS:
        return {"error": f"unknown tool {name}"}
    if set(args) != {"order_id"} or type(args["order_id"]) is not int:
        return {"error": "arguments must be exactly {order_id: integer}"}
    if name in NEEDS_CONFIRMATION and not confirmed:
        return {"confirm": f"Cancel order {args['order_id']}?"}
    return TOOLS[name](user, **args)            # user comes from the session, never from the model

status = {"name": "order_status", "arguments": {"order_id": 7001}}
cancel = {"name": "cancel_order", "arguments": {"order_id": 5521}}
sneaky = {"name": "order_status", "arguments": {"order_id": 7001, "user": "karim"}}
for call, ok in ((status, False), (sneaky, False), (cancel, False), (cancel, True)):
    print(json.dumps(dispatch("rina", call, ok)))
```

What is new here:

* `user` is passed by your code, not by the model. The `sneaky` call tries to add `"user": "karim"` and is refused
  because the arguments must be exactly `order_id`.
* Rina asking about order 7001, which belongs to Karim, gets `order not found`. The same answer for "missing" and
  "not yours" does not reveal which orders exist.
* `cancel_order` returns `{"confirm": "Cancel order 5521?"}` first. Only the second call, with `confirmed=True` set
  by your user interface, reports `cancelled`.
* `type(...) is not int` also rejects `True`, which `isinstance` would accept.

## Common mistakes

* **Trusting arguments.** The model can produce wrong types, missing fields or values that came from a prompt
  injection. Validate as strictly as you would a public HTTP API.
* **Letting the model decide permissions.** Check in code that the current user may perform the action. For
  destructive actions (payments, deletes, emails) ask the human to confirm.
* **Raising exceptions instead of returning errors.** A crash ends the conversation; an error result lets the model
  retry with better arguments or explain the problem.
* **Vague tool descriptions.** "Gets data" tells the model nothing. Say what the tool does, when to use it and
  what each parameter means, with an example value.
* **Too many similar tools.** Twenty overlapping tools confuse the model. Fewer, well-named tools work better.
* **Forgetting timeouts and logging.** A tool that hangs freezes the assistant; unlogged calls are impossible to
  debug or audit.

## Try it yourself

Three short drills on the order assistant.

1. **The right owner.** Dispatch `status` as `"karim"`.
   *Expected:* `{"order_id": 7001, "status": "packed"}`.
2. **An invented tool.** Dispatch a call named `refund`.
   *Expected:* `{"error": "unknown tool refund"}`.
3. **Sloppy types.** Send `order_id` once as `"5521"` and once as `true`.
   *Expected:* both return the `arguments must be exactly` error.

Write the refused cases first; they are the ones that protect your users.

## Mini assignment

Add a `convert_currency(amount, from_code, to_code)` tool with a small fixed rates table. Register it with the
right parameter types (note: `amount` should accept both `int` and `float` - `isinstance` accepts a tuple of types,
but remember that `bool` is a subclass of `int` and should be rejected). Write five simulated tool-call strings that
exercise the happy path, an unknown currency, a string amount, a boolean amount and a missing argument, and check
every error message is helpful enough for a model to fix its call.

## Summary

* Tool calling lets a model request actions; your application validates, executes and returns the result.
* Tools are described with a name, a clear description and a JSON Schema for parameters.
* The dispatcher is a security boundary: whitelist names, validate arguments, enforce permissions in code.
* Return errors as data so the model can recover; log every call.
* Next: running this loop repeatedly until a task is done - **AI agents**.
