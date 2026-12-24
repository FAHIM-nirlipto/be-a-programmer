---
id: ba-api-integration
title: "APIs and Integration for Analysts"
module: ba-api-integration
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ba-reporting-dashboards]
objectives:
  - "Read a JSON document and an API description without being a developer."
  - "Write a field mapping with source, target, rule, unit and the gaps that need a decision."
  - "Specify what happens for each kind of error, including the case that no answer comes."
  - "Ask the right questions about timing, volume, responsibility and reconciliation."
challenges: [ba-api-integration-ch-lost-zero, ba-api-integration-ch-reconcile]
quiz:
  - type: choice
    question: "In JSON, a delivery note is `\"note\": null`. What does that say?"
    options:
      - "The field exists and has no value"
      - "The note consists of the word null"
      - "The document is damaged"
      - "The note is the number 0"
    answer: 0
    explanation: "null means \"no value\". A missing field and an empty text \"\" are two further cases, and a specification should say what each of them means."
  - type: choice
    question: "What belongs into a field mapping besides source field and target field?"
    options:
      - "The colour of the field on the screen"
      - "The rule for the conversion, the unit, whether it is mandatory, and what happens when it is empty"
      - "The name of the developer who writes the code"
      - "The SQL statement that reads the field"
    answer: 1
    explanation: "Two fields with the same name can still differ in unit, format and meaning. The rule column is where the analysis happens."
  - type: choice
    question: "The courier answers with status 422 and the text \"phone must have 11 digits\". What should the shop's system do?"
    options:
      - "Send the same request again every minute until it works"
      - "Ignore the answer, because the parcel will arrive anyway"
      - "Stop sending, and show the order with the reason to a person who can correct the number"
      - "Delete the order"
    answer: 2
    explanation: "Codes from 400 to 499 usually mean that something about the request is wrong. The same request will fail again. Somebody has to correct the data."
  - type: output
    question: "The shop stores 850.50 taka, the courier expects paisa as a whole number. What does this print?"
    code: |
      total_taka = 850.50
      print(round(total_taka * 100))
    answer: "85050"
    explanation: "One taka is 100 paisa. Units are the most expensive line in a mapping: without the conversion the courier would collect 8.50 taka."
  - type: choice
    question: "A request to book a parcel gets no answer within 30 seconds. What do you know?"
    options:
      - "The parcel was not booked"
      - "The parcel was booked, only the answer is late"
      - "The courier's system is down"
      - "Nothing certain: it may have been booked or not"
    answer: 3
    explanation: "Either the request or the answer got lost. So ask for the state with the same reference number instead of booking a second time."
  - type: output
    question: "What does this print?"
    code: |
      import json
      data = json.loads('{"phone": "01700000000", "qty": 5}')
      print(data["phone"], int(data["phone"]), data["qty"] + 1)
    answer: "01700000000 1700000000 6"
    explanation: "Quotation marks make a text, and a text keeps its leading zero. As a number the zero is gone. A phone number is not a quantity: nobody calculates with it."
  - type: choice
    question: "What is a reconciliation in an integration?"
    options:
      - "A meeting in which two teams settle a conflict"
      - "A regular comparison of both systems that finds records missing or different on one side"
      - "A second server that takes over when the first one fails"
      - "A test that is run once before the start"
    answer: 1
    explanation: "Even with good error handling something gets lost sooner or later. A daily comparison finds it before the customer does."
exercise:
  prompt: |
    The courier calculates the price from the total weight in kilograms. The program adds up the weight of each item but ignores how many pieces were ordered: five pen packs weigh as much as one. Repair the calculation so that it prints
    `weight: 0.6 kg`.
  language: python
  starter: |
    import json

    order = json.loads("""{
        "items": [
            {"name": "SQL Pocket Reference", "qty": 1, "grams": 300},
            {"name": "Gel Pen Pack",         "qty": 5, "grams": 60}
        ]
    }""")

    grams = sum(item["grams"] for item in order["items"])
    print("weight:", grams / 1000, "kg")
  expectedOutput: "weight: 0.6 kg"
  hint: "Each item has two numbers that belong together: item[\"qty\"] and item[\"grams\"]."
  solution: |
    import json

    order = json.loads("""{
        "items": [
            {"name": "SQL Pocket Reference", "qty": 1, "grams": 300},
            {"name": "Gel Pen Pack",         "qty": 5, "grams": 60}
        ]
    }""")

    grams = sum(item["qty"] * item["grams"] for item in order["items"])
    print("weight:", grams / 1000, "kg")
---

## Why it matters

Padma Bazar, a fictional online shop, wants to send its parcels with the fictional Titas Courier. The requirement is one sentence: "The shop shall transfer orders to the courier automatically." Both sides have developers, both have a system, the work is planned for two weeks.

On the first day the courier's drivers collect 10.50 taka at the door for goods that cost 1,050. The shop sent taka, the courier read paisa. Two parcels are travelling to the same customer, because the first booking got no answer and was repeated. And for eleven orders nothing happened at all, but nobody noticed until
the customers called.

Every developer did what was agreed. Nobody had agreed on units, repeats and errors. Between two systems there is no colleague who says, "That looks odd." The specification has to say it, and this is work for an analyst.

## The simple explanation

An **API** (application programming interface) is an agreed way in which one program asks another for something. With a web API one side sends a **request** to an address, the **endpoint**. The other side sends a **response** with a **status code** and usually some data.

The data often comes as **JSON**, a text format with few rules:

* `{ }` holds an **object**: pairs of name and value, for example `"city": "Dhaka"`.
* `[ ]` holds a **list**: several values of the same kind, for example the items of an order.
* Values are text in quotation marks, numbers, `true`, `false`, `null` (no value), or again an object or list.

Status codes come in groups. You need only a few:

| Code | Meaning | Who has to act? |
|---|---|---|
| 200, 201 | Done; something new was created | Nobody |
| 400, 422 | The request is wrong in form or content | The sender: correct the data |
| 401, 403 | Not logged in; not allowed | The sender: check access |
| 404 | This thing does not exist here | The sender: check the number |
| 409 | Conflict with the current state, for example "exists already" | The sender: look first |
| 429 | Too many requests | The sender: wait, then repeat |
| 500, 503 | Error on the other side; not available at the moment | The receiver; the sender repeats later |

An **integration** is more than one call. Systems can ask at once (**request and response**), be told when something happens (**webhook**), or exchange a file every night (**batch**). Ask how fresh the data must be. "Real time" is expensive, and often "every hour" is enough.

## Real-world analogy

You order curtains by phone from a tailor in another town. You say "120". You mean centimetres, he writes down inches. The line breaks off before he confirms. Has he noted the order? If you simply call again and order, two pairs of curtains may arrive.

An experienced customer agrees on it beforehand: "Everything in centimetres. My order number is 58. If the line breaks off, I will ask about number 58. And on Friday we compare our lists." That is a complete interface specification: unit, reference number, behaviour without an answer, reconciliation.

## Visual explanation

```text
 SHOP (Padma Bazar)                                             COURIER (Titas)
   |                                                               |
   |  POST /parcels                       reference: PB-8          |
   |-------------------------------------------------------------->|
   |                                                               |  checks the data,
   |  201 Created                         tracking: TC-55012       |  books the parcel
   |<--------------------------------------------------------------|
   |                                                               |
   |      ... two days later, the courier reports by itself ...    |
   |                                                               |
   |  webhook: PB-8 is DELIVERED                                   |
   |<--------------------------------------------------------------|
   |  200 OK                                                       |
   |-------------------------------------------------------------->|
```

The heart of the specification is the **field mapping**:

```text
FIELD MAPPING  Shop order -> Courier parcel                                         version 0.3
Source (shop)        Target (courier)     Must?  Rule                                         Open question
id                   reference            yes    "PB-" + id; never used twice                 -
customer.name        receiver_name        yes    unchanged, at most 60 characters             longer names?
customer.phone       receiver_phone       yes    text; replace the leading 0 with +880        landline numbers?
customer.city        district             yes    look up in the table "city -> district"      who maintains it?
items[].grams, qty   weight_kg            yes    sum of grams x qty, divided by 1000          item without weight?
total_taka, paid     cod_amount_paisa     yes    paid: 0; otherwise total_taka x 100          -
note                 instruction          no     null -> leave the field out                  -
(missing)            pickup_time          yes    the shop has no such field                   DECISION: fixed 5 p.m.?
```

The last column is the valuable one. Look at the last line as well: the target demands something that the source does not know. You find such gaps only when you go through the list from **both** sides.

## Code example

You can try a mapping before anybody builds the interface. This program turns one order of the shop into the parcel that the courier expects.

```python
import json

order = json.loads("""{
    "id": 8,
    "customer": {"name": "Arif Chowdhury", "phone": "01700000000", "city": "Dhaka"},
    "items": [
        {"name": "SQL Pocket Reference", "qty": 1, "grams": 300},
        {"name": "Gel Pen Pack", "qty": 5, "grams": 60}
    ],
    "total_taka": 1050.50,
    "paid": false,
    "note": null
}""")

parcel = {
    "reference": f"PB-{order['id']}",
    "receiver_name": order["customer"]["name"],
    "receiver_phone": "+880" + order["customer"]["phone"][1:],
    "district": order["customer"]["city"],
    "weight_kg": sum(i["qty"] * i["grams"] for i in order["items"]) / 1000,
    "cod_amount_paisa": 0 if order["paid"] else round(order["total_taka"] * 100),
}
if order["note"] is not None:
    parcel["instruction"] = order["note"]

print(json.dumps(parcel, indent=2))
```

## Step-by-step walkthrough

1. `json.loads` reads the text. Compare it with the picture of the rules: an object that contains an object (`customer`) and a list (`items`).
2. `order["customer"]["phone"]` goes in two steps, first into the customer, then to the phone. In the mapping you write this path as `customer.phone`.
3. `[1:]` means "from the second character". So `01700000000` becomes `+8801700000000`. If a number already starts with `+880`, the result is nonsense. That is a new line for the column "open question".
4. The weight is `0.6`: 300 grams plus five times 60, divided by 1,000. The amount is `105050` paisa, because this customer pays at the door ("COD", cash on delivery).
5. `note` is `null`, so the field `instruction` does not appear in the result at all. This is exactly what the mapping demands.

Show the result to the courier: "Would you accept this parcel?" A real example finds more misunderstandings than ten pages of description. Ask for a test system (often called *sandbox*) early, and collect three cases: a normal one, a complete one with every field, and an ugly one.

## Another worked example

Now the errors. The developers ask: "What shall we do if it does not work?" The answer "Show an error message" is not enough, because no user sits in front of this interface. A decision table does it, here as a program.

```python
def reaction(status):
    if status is None:
        return "UNKNOWN: ask for the reference, never book blindly"
    if status in (200, 201):
        return "DONE: store the tracking number"
    if status == 409:
        return "EXISTS: fetch the existing parcel and compare"
    if status == 429 or status >= 500:
        return "LATER: repeat after 1, 5 and 30 minutes, then call a person"
    if status in (401, 403):
        return "STOP: no access, inform IT at once"
    return "CORRECT: put the order on the support list with the reason"

for status in [201, 422, 503, 401, 409, None]:
    print(status, "->", reaction(status))
```

What is new here:

* **Six outcomes, not two.** "Works" and "does not work" is too rough. The question is always: who has to do something, the machine or a person?
* **Repeating helps only sometimes.** For 503 the same request can succeed in five minutes. For 422 it will fail for ever, until somebody corrects the phone number.
* **`None` stands for no answer.** Here the reference `PB-8` pays off. The shop asks for it, and the courier refuses a second booking with the same reference. A repeat then does no harm. Developers say the operation is **idempotent**.
* **Every automatic repeat needs an end.** After three attempts a person is told. Otherwise the order waits silently until the customer calls.

The last safety net is the **reconciliation**. Every evening both sides compare their lists: which references exist on only one side, and where do the amounts differ? It would have found the eleven forgotten orders on the first evening.

## Common mistakes

* **"The fields have the same name, so they fit."** `date` can be the order date or the delivery date, and `03/04/2025` two different days. Compare meaning, format and unit.
* **Leaving out the time zone.** An order at 2 a.m. in Dhaka is still an order of the day before for a server that counts in UTC. Agree on one clock and write it down.
* **Treating numbers and codes alike.** Phone numbers, postcodes and account numbers are texts. As numbers they lose their leading zeros.
* **Specifying only the good case.** Half of the work in an integration is timeouts, repeats, corrections and duplicates.
* **Nobody owns the interface.** Write down: who monitors it, who gets the message at night, who announces changes and how many weeks ahead?
* **Real customer data in the test.** Use invented people. Send only the fields that the receiver really needs, and never write passwords or access keys into the specification.
* **No volume.** "About how many per day" and "how many in the busiest hour before Eid" are two different numbers. Ask for both, and for the limit of the other side.

## Try it yourself

1. **Read JSON.** `{"doctor": {"name": "Selina"}, "slots": ["09:00", "09:30"], "fee": null}`. Is `slots` an object or a list? What is the path to the name? What does `fee` say? *Expected:* a list with two texts, `doctor.name`, no value is given, which is not the same as free of charge.
2. **Change the order.** In the first program set `"paid": true` and `"note": "Call before delivery"`. *Expected:* `"cod_amount_paisa": 0`, and at the end a new line `"instruction": "Call before delivery"`.
3. **Complete the mapping.** The courier needs `receiver_name` with at most 60 characters, and the shop allows 100. Write down two possible rules and name the disadvantage of each. *Expected:* for example "cut off after 60 characters" (the driver sees half a name) or "ask the customer to shorten it"
   (one more step while ordering).

In drill 3 neither rule is right or wrong. Somebody from the business has to choose. Your job is that the choice is made before the start.

## Mini assignment

Think of two systems that should talk to each other: a school's admission form and its accounting, a clinic and a laboratory, your calendar and a train booking. Write the interface on two pages: purpose in one sentence, a sequence diagram, one filled-in JSON example, a field mapping with at least eight lines, and a table with
five errors and the reaction to each.

Add a line each for: how often and how many, who monitors it, and how the lists are compared. Then give the mapping to somebody else and let them fill it in with an example of their own. Wherever they ask a question, a rule is missing.

## Summary

* An API is an agreement: endpoint, request, response and status code. JSON consists of objects, lists and simple values.
* A field mapping needs rule, unit, mandatory or not, and behaviour for empty values. Read it from both sides to find gaps.
* Repeat later (429, 5xx), have a person correct it (400, 422), or ask first (409, no answer). These are different reactions.
* A unique reference makes repeats harmless. A reconciliation finds what still gets lost.
* Volume, freshness, responsibility and changes belong into the specification, too.
* An integration costs money before it saves any. Next you will calculate whether it is worth it: **business case and solution options**.
