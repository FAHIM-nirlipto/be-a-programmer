---
id: ba-process-bpmn
title: "Process Modelling with BPMN"
module: ba-process-bpmn
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ba-business-rules]
objectives:
  - "Read and draw a process with the core BPMN symbols: events, tasks, gateways, flows, pools and lanes."
  - "Model the as-is process from interviews and observation, including exceptions."
  - "Measure working time, waiting time and handovers, and find waste."
  - "Design a to-be process and explain what each change is expected to improve."
challenges: [ba-process-bpmn-ch-waiting-orders, ba-process-bpmn-ch-gateway-trap]
quiz:
  - type: choice
    question: "Which gateway do you use when exactly one of several paths is taken?"
    options:
      - "Parallel gateway (+)"
      - "Exclusive gateway (X)"
      - "Inclusive gateway (O)"
      - "No gateway, two arrows are enough"
    answer: 1
    explanation: "The exclusive gateway routes the flow to exactly one branch. The parallel gateway starts all branches, and the inclusive one starts one or more."
  - type: choice
    question: "What does a parallel gateway do where two branches come together again?"
    options:
      - "It continues as soon as the first branch arrives"
      - "It chooses the faster branch and cancels the other one"
      - "It ends the process"
      - "It waits until all incoming branches have arrived"
    answer: 3
    explanation: "Merging with a parallel gateway means waiting for all incoming branches. If one of them can never arrive, the process stands still forever."
  - type: choice
    question: "The customer and the shop are two pools. How do you show that the customer sends a parcel to the shop?"
    options:
      - "With a message flow, a dashed arrow between the pools"
      - "With a sequence flow, a solid arrow between the pools"
      - "With a parallel gateway on the border"
      - "By putting the customer into a lane of the shop"
    answer: 0
    explanation: "Sequence flow stays inside one pool. Whatever goes between independent participants, such as a message, a parcel or a payment, is shown as message flow."
  - type: output
    question: "What does this print?"
    code: |
      work = 30
      wait = 570
      print(f"{work / (work + wait):.0%}")
    answer: "5%"
    explanation: "The lead time is 600 minutes and somebody works on the case for 30 of them. The other 95% is waiting, and that is where improvement usually starts."
  - type: choice
    question: "Why model the as-is process before the to-be process?"
    options:
      - "BPMN does not allow a to-be model without an as-is model"
      - "It keeps the developers busy during the analysis"
      - "You see exceptions, hidden rules and the baseline that you want to improve"
      - "The as-is process must be automated first"
    answer: 2
    explanation: "Without the as-is you lose steps that somebody depends on, and later you cannot show an improvement. Keep it as detailed as the decision needs, not more."
  - type: output
    question: "Two tasks run in parallel, then both must be finished. What does this print?"
    code: |
      pick_goods = 3
      print_invoice = 1
      print(max(pick_goods, print_invoice), pick_goods + print_invoice)
    answer: "3 4"
    explanation: "In parallel the slower task decides: 3 hours. One after the other they would take 4 hours. Speeding up the invoice changes nothing in the parallel version."
  - type: choice
    question: "A process says: \"Wait for the parcel.\" What is the most important missing question?"
    options:
      - "What colour should the task have?"
      - "Which database stores the parcel?"
      - "Can the task be moved to another lane?"
      - "What happens if the parcel never arrives, and after how many days?"
    answer: 3
    explanation: "Every wait needs a way out. In BPMN you can attach a timer event to the waiting activity and draw the exception path from there."
exercise:
  prompt: |
    After an order is paid, the warehouse picks the goods (3 hours) and at the same time the office prints the invoice (1 hour). The parcel
    leaves when **both** are finished. The program adds the times, as if the tasks ran one after the other. Repair the function so that it
    prints `ready after 3 hours`.
  language: python
  starter: |
    def parallel_time(branches):
        return sum(branches)

    print("ready after", parallel_time([3, 1]), "hours")
  expectedOutput: "ready after 3 hours"
  hint: "A parallel gateway waits for all branches. Which branch arrives last?"
  solution: |
    def parallel_time(branches):
        return max(branches)

    print("ready after", parallel_time([3, 1]), "hours")
---

## Why it matters

Padma Bazar (a fictional online shop) promises a refund "within a few days". On average it takes almost a week. Support says: "We answer within
minutes." The warehouse says: "We inspect the same day." Finance says: "We pay at once." All three tell the truth.

Nobody is responsible for the time **between** them. A parcel lies in a corner, an e-mail waits for the manager, a list is printed on Thursday. In a
text this waiting is invisible, because every department describes its own work. A process model puts all of them on one page, and suddenly everybody
points at the same arrow.

## The simple explanation

**BPMN** (Business Process Model and Notation) is a standard for process diagrams, published by the OMG. It has many symbols. With the following ones you
can draw most office processes:

| Symbol | Name | Meaning |
|---|---|---|
| thin circle / thick circle | Start event / end event | What starts the process; how it can end |
| rounded box | Task | Work done by one role: verb + object, "Inspect parcel" |
| diamond with X | Exclusive gateway | Exactly one path; write a question and label each answer |
| diamond with + | Parallel gateway | All paths at the same time; when merging, wait for all |
| solid arrow | Sequence flow | The order of steps inside one pool |
| dashed arrow | Message flow | Something passes between two pools |
| big frame | Pool | An independent participant: shop, customer, bank |
| band in the frame | Lane | A role or department inside the pool |
| clock on the edge of a task | Timer boundary event | "If this takes longer than..., go this way" |

There is also the **inclusive** gateway (O): one or more paths are taken, and the merge waits for all paths that were started. Beginners rarely need it.

**As-is** is the process as it really runs today, with its detours. **To-be** is the process you propose. Between the two stand numbers and reasons.

**Four questions find most of the missing parts:** What starts it? How can it end, also badly? What happens if the answer is no? What happens if nobody
answers?

**Waste** is everything that takes time or money without helping the customer: waiting, handing over, searching, copying, correcting mistakes, checking twice,
approving what is always approved.

## Real-world analogy

A relay race is not won by the fastest runner alone. The baton is lost at the handover. If you film only the runners, everyone looks great. You have to film
the exchange zones.

A process model is that second camera. Tasks are the runners, arrows between lanes are the exchanges. When a process is slow, look first at the arrows that
cross a lane, and only then at the boxes.

## Visual explanation

```text
 PADMA BAZAR: return of a product (as-is)                       (X) exclusive gateway
 CUSTOMER   sends request - - +             + - - sends parcel - - +         - - > message flow
 -----------------------------|-------------|----------------------|-------------------------------
 SUPPORT     (start)<- - - - -+             |                      |
                |                           |                      |
             [Read request]                 |                      |
 ---------------|---------------------------|----------------------|-------------------------------
 MANAGER        v                           |                      |
             [Approve return]-->(X) ok? --yes: "send it back"      |
                                 |no                               |
                                 v                                 |
                              (end: refused)                       v
 ------------------------------------------------------------------|-------------------------------
 WAREHOUSE                                                [Inspect parcel]-->(X) undamaged? --no--> ???
                                                                              |yes
 -----------------------------------------------------------------------------|-------------------
 FINANCE                                                                      v
                                                                        [Refund money]-->(end: refunded)
```

The three question marks are not a drawing mistake. When the analyst asked what happens to a damaged parcel, the warehouse said "Support does that", and support
said "The warehouse does that". Eleven parcels were lying on a shelf. A model that asks for an arrow at every answer finds such shelves.

## Code example

The picture shows the order. The numbers show the pain. The analyst followed 20 returns and wrote down typical times: how long a case **waits** before each step, and
how long somebody **works** on it.

```python
# lane, task, waiting before it (hours), work (minutes)
steps = [
    ("Support", "Read request", 10, 6),
    ("Manager", "Approve return", 30, 6),
    ("Warehouse", "Inspect parcel", 72, 30),
    ("Finance", "Refund money", 47, 18),
]

wait = sum(hours for _, _, hours, _ in steps)
work = sum(minutes for _, _, _, minutes in steps) / 60
lead = wait + work
print(f"lead time {lead:.0f} h, of which work {work:.0f} h ({work / lead:.1%})")

lanes = [lane for lane, *_ in steps]
handovers = sum(a != b for a, b in zip(lanes, lanes[1:]))
print("handovers between lanes:", handovers)

for lane, task, hours, _ in sorted(steps, key=lambda s: -s[2]):
    print(f"{hours:>3} h waiting before: {task} ({lane})")
```

## Step-by-step walkthrough

1. `steps` is the as-is process as a table. Waiting is in hours and work in minutes, because that is how people told it.
2. **Lead time** is everything from the request to the refund: `160 h`. Only `1 h` of it is work, `0.6%`. Faster typing will not help this customer.
3. `handovers` compares each lane with the next one. Four steps, three handovers: nobody sees the whole case.
4. The sorted list shows where to look. The longest wait, 72 hours, is before the inspection. It contains the transport by the customer, so ask which part of it you can
   influence. The next ones are the refund (47 h) and the approval (30 h).

Now ask **why** at the longest waits, as you learned in root cause analysis. Finance pays refunds on two fixed days. The manager approves by hand, and in the last three months he
approved 194 of 200 requests. A check that nearly always says yes is waste, unless the six refusals were very expensive. A rule can do it:

```text
TO-BE: what changes and why

Change                                          Removes                       Expected
1  Returns under 2,000 taka are approved by     30 h waiting, 1 handover      most cases: 0 h
   rule at once; others go to the manager       (6 refusals: 4,100 taka)
2  Refund on every working day                  two fixed payment days        47 h -> about 12 h
3  Timer on "Wait for parcel": reminder after   cases that stay open for      no case older than
   7 days, closed after 14 days                 ever                          14 days
4  Damaged parcel: warehouse takes a photo,     11 parcels without an         answer to the customer
   support decides within one day               owner                         within 1 day
```

Every line has a reason and an expected number. After three months somebody can check whether it came true.

## Another worked example

Gateways change how you calculate. With a **parallel** gateway the slowest branch decides. With an **exclusive** gateway each case takes only one branch, so an average needs the share of the
cases.

```python
# After payment: pick goods and print invoice in parallel
branches = {"pick goods": 3, "print invoice": 1}
print("parallel part:", max(branches.values()), "hours")

# Exclusive gateway "in stock?": share of the cases, hours
paths = {"yes": (0.70, 2), "no, order from supplier": (0.30, 26)}
average = sum(share * hours for share, hours in paths.values())
print(f"exclusive part: {average:.1f} hours on average")

for name, (share, hours) in paths.items():
    print(f"  {share:.0%} of the orders take {hours} h ({name})")
```

What is new here:

* **Parallel means maximum.** Printing the invoice in ten minutes instead of an hour does not make the parcel leave earlier. Improve the slowest branch.
* **Exclusive means weighted.** 0.70 x 2 + 0.30 x 26 = `9.2 hours`.
* **Nobody experiences the average.** No order takes 9.2 hours. Seven of ten take 2 hours, three take more than a day. Show both groups, or the reader will promise 9 hours to everyone.
* **The model tells you what to ask next.** If the shop marks items as out of stock on the product page, fewer cases reach the slow path at all.

## Common mistakes

* **Modelling the wish as the as-is.** "Officially it works like this" is a third model. Ask for the last real case and watch one.
* **A gateway without a question.** Every exclusive gateway needs a question, and every outgoing arrow an answer. All answers together must cover every case.
* **Splitting with X and merging with +.** The parallel merge waits for a branch that was never started. The process hangs.
* **Sequence flow between pools.** You cannot order the customer around with your own arrow. Send a message.
* **No exceptions.** If your diagram has only one end event, ask how the process can fail.
* **Everything on one page.** With more than about 15 tasks, nobody reads it. Fold details into a sub-process.
* **Automating waste.** An approval that nobody needs does not get better when it is digital. Remove first, then simplify, then automate.

## Try it yourself

1. **Name the symbol.** (a) "Is the invoice above 10,000 taka?" (b) the bank confirms a payment to the shop (c) two departments work at the same time (d) no answer after 3 days.
   *Expected:* exclusive gateway, message flow, parallel gateway, timer event.
2. **Change the process.** In the code example set the waiting before the approval to 0 and before the refund to 12. *Expected:* `lead time 95 h, of which work 1 h (1.1%)`.
3. **Find the missing path.** "A parent uploads a photo. The clerk checks it. If it is good, the card is printed." *Expected:* at least two questions: what happens if it is not good, and what if the parent
   does not send a new one?

After drill 2 the share of work is still tiny. That is normal in office processes. It shows how much room is left before anybody has to work faster.

## Mini assignment

Choose a process with at least three roles that you can observe: borrowing a book, getting a certificate, ordering lunch for the office. Talk to two of the roles and watch one real case. Draw the as-is with lanes, one start event,
at least two end events, two gateways and one timer (paper, a whiteboard or a free BPMN tool). Note waiting and work for every step, and calculate the lead time and the share of work with the program.

Then propose a to-be with at most four changes. For each one write what it removes and which number you expect. Show both to a person who does this work every day and ask: "What did I forget?" Add the answer to the model.

## Summary

* BPMN is a common language for processes: events, tasks, gateways, flows, pools and lanes.
* Exclusive takes one path, parallel takes all and waits for all. Sequence flow stays inside a pool; message flow connects pools.
* Model the real as-is, including the paths for "no", "damaged" and "nobody answers".
* Separate work from waiting. Most of the lead time usually sits on the arrows between lanes.
* A to-be needs a reason and an expected number for each change. Remove waste before you automate it.
* Next you will describe how people use a system, with **use cases and UML**.
