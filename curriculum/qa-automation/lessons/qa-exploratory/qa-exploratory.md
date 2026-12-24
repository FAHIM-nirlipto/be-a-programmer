---
id: qa-exploratory
title: "Exploratory Testing: Charters, Sessions and Useful Notes"
module: qa-exploratory
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [qa-sdlc-stlc]
objectives:
  - Explain how exploratory testing differs from scripted testing and from random clicking.
  - Write a charter that gives a session a clear mission without prescribing the steps.
  - Run a time-boxed session with heuristics, and take notes that another person can use.
  - Report the result of a session in a short debrief, including what was not tested.
challenges: [qa-exploratory-ch-session-metrics, qa-exploratory-ch-best-charter]
quiz:
  - type: choice
    question: What makes testing exploratory?
    options:
      - "The tester has no plan and clicks around"
      - "Learning, designing tests and running them happen together, and each result influences the next test"
      - "It is done only by users after the release"
      - "It is always done without notes to save time"
    answer: 1
    explanation: The tester thinks while testing. A mission, a time limit and notes keep it disciplined, and that is the difference from random clicking.
  - type: choice
    question: Which charter is the most useful?
    options:
      - "Test the student portal"
      - "Click Login, type 01700000000, click OK, check the message"
      - "Explore the coupon field with expired, repeated and pasted codes to discover wrong totals"
      - "Find ten bugs before lunch"
    answer: 2
    explanation: It names an area, the resources and the kind of information wanted. The first is too wide, the second is a scripted test case, and the fourth is a target, not a mission.
  - type: output
    question: A session had 90 minutes. What does this report print?
    code: |
      minutes = {"testing": 54, "bugs": 27, "setup": 9}
      total = sum(minutes.values())
      print([round(m * 100 / total) for m in minutes.values()])
    answer: "[60, 30, 10]"
    explanation: The total is 90 minutes. 54 of 90 is 60 percent, 27 is 30 percent and 9 is 10 percent.
  - type: choice
    question: During a session about coupons you notice that the profile photo is shown upside down. What do you do?
    options:
      - "Change to the profile page and test it for the rest of the session"
      - "Ignore it, because it is outside the charter"
      - "Write a short note, continue with the coupons, and suggest a new charter in the debrief"
      - "Stop the session and start again tomorrow"
    answer: 2
    explanation: The note protects the discovery and the mission. Short detours are allowed, but an interesting new area deserves its own session.
  - type: choice
    question: Which note helps most three days later?
    options:
      - "Coupon broken!!!"
      - "14:20 EID20 applied, then quantity 2 to 1 - discount stays 200, expected 100. Again with 3 to 1: same"
      - "Tested many things with coupons, mostly fine"
      - "Something strange happened after lunch"
    answer: 1
    explanation: It has the time, the action, the result, the expectation and a repetition. A developer or a colleague can continue from there.
  - type: output
    question: This picks boundary values for a text field with a limit. What does it print?
    code: |
      limit = 20
      ideas = [0, 1, limit - 1, limit, limit + 1]
      print([n for n in ideas if n > limit])
    answer: "[21]"
    explanation: Only 21 is above the limit. It is the input that the field should refuse, and therefore the one that deserves the closest look.
  - type: choice
    question: Your session found no bug. What is the right thing to report?
    options:
      - "Nothing, because the session was a waste"
      - "That the feature has no bugs"
      - "What was covered, what was not, what still worries you, and which session you suggest next"
      - "A small bug that you invent, so that the time looks useful"
    answer: 2
    explanation: No bug found is information about the covered area only. The gaps and doubts help the team to decide what to do next.
exercise:
  prompt: >
    A session should take 90 minutes. Turn the note lines into a debrief summary. Every line has the form
    `KIND text`, where KIND is `T` (test idea tried), `B` (bug) or `Q` (question). The starter counts all lines as tests.
    Print the three counts, and then each question on its own line.
  language: python
  starter: |
    notes = [
        "T expired coupon",
        "B discount stays after removing an item",
        "T coupon in lower case",
        "Q may two coupons be combined?",
        "T coupon with a space at the end",
        "Q who may create coupons?",
    ]

    tests = len(notes)
    print(f"tests {tests}")
  expectedOutput: |
    tests 3, bugs 1, questions 2
    ? may two coupons be combined?
    ? who may create coupons?
  hint: "note[0] is the kind and note[2:] is the text. Count with sum(1 for n in notes if n[0] == \"T\")."
  solution: |
    notes = [
        "T expired coupon",
        "B discount stays after removing an item",
        "T coupon in lower case",
        "Q may two coupons be combined?",
        "T coupon with a space at the end",
        "Q who may create coupons?",
    ]

    def count(kind):
        return sum(1 for note in notes if note[0] == kind)

    print(f"tests {count('T')}, bugs {count('B')}, questions {count('Q')}")
    for note in notes:
        if note[0] == "Q":
            print("?", note[2:])
---

## Why it matters

You have learned to write good test cases. They answer the questions that somebody had *before* the software was
ready. But the most annoying bugs often hide behind questions that nobody asked. What happens if I open the payment
page in two tabs? If I press Back after paying? If my name is one letter long?

A script does not wonder about anything. A person does. **Exploratory testing** uses this: you learn the product,
invent tests and run them at the same time. It is also the fastest way to give an answer when a feature arrives on
Thursday afternoon and nobody has written test cases.

It has a bad reputation in some teams: "You are only clicking around." This is true if there is no mission, no time
limit and no notes. In this lesson you learn the small amount of structure that turns clicking into testing which you
can explain to a manager.

## The simple explanation

| | Scripted testing | Exploratory testing | Random clicking |
|---|---|---|---|
| Next step comes from | the document | the last result | mood |
| Good at | repeating the same check | finding the unexpected | nothing reliable |
| What is written before | steps and expected results | a mission | nothing |
| What is written during | passed or failed | notes, bugs, questions | nothing |

The two serious columns help each other. Regression checks are scripted, and later automated. New and risky features
are explored. A good discovery from exploring often becomes a new scripted test.

The structure we use is called **session-based test management**. It was developed by the brothers James and Jonathan
Bach at Hewlett-Packard and published in 2000. It has four parts:

1. **Charter**: the mission in one sentence.
2. **Session**: an uninterrupted block of time, usually one to two hours, for one charter.
3. **Session sheet**: notes, bugs and open questions, written while testing.
4. **Debrief**: a short conversation about the result.

A simple template helps with the charter:

> **Explore** *area* **with** *resources* **to discover** *information*

"Explore the coupon field with expired, repeated and pasted codes to discover wrong totals." It gives a direction, but
no steps.

And where do test ideas come from? From **heuristics**: rules of thumb that are often useful and never guaranteed.

| Heuristic | Ask yourself |
|---|---|
| Nothing, one, many | an empty cart, one item, 500 items? |
| Boundaries | just below, exactly at, just above the limit? |
| Interrupt | Back, reload, double click, connection lost, session expired? |
| Order | the steps in another order, or one of them twice? |
| Real data | Bangla letters, spaces around the text, `+880` before the number? |
| Consistency | does the list show the same total as the invoice and the SMS? |

## Real-world analogy

You move to a new area of Dhaka. A **script** is the route to your office that a colleague wrote down: left, right,
second gate. Useful every day, but you learn nothing except this route.

**Exploring** is the Friday afternoon on which you decide: "I want to find out where one can buy medicine at night."
You have a mission and two hours, but no fixed path. A lighted street attracts you, you ask a shopkeeper, you mark the
pharmacies on a map. You also see a nice tea stall, note it, and go on. In the evening you can tell your family which
streets you know, and also: "I have not been on the other side of the railway."

This last sentence is what separates an explorer from a person who went for a walk.

## Visual explanation

```text
                       CHARTER  "Explore ... with ... to discover ..."
                          |
                          v
   +------------------ SESSION (90 minutes) -------------------+
   |                                                           |
   |     learn  ----->  idea for a test  ----->  try it        |
   |       ^                                        |          |
   |       |                                        v          |
   |       +---- what does this tell me? <---- observe, note   |
   |                                                           |
   +-----------------------------------------------------------+
                          |
                          v
     SESSION SHEET   notes | bugs | questions | not covered
                          |
                          v
       DEBRIEF  ---->  bug reports, new charters, new scripted tests
```

## Code example

This is a complete session sheet. It is a plain text file, because then everybody can read, search and compare it.
The student portal and its coupon are known to you from the earlier lessons.

```text
CHARTER    Explore the coupon field of the course checkout
           with expired, repeated and pasted codes and changing carts
           to discover wrong totals.
TESTER     Nadia            START  2026-03-11 14:00      LENGTH  90 min
BUILD      portal 2.8.0-rc1, Chrome, test account student07

NOTES
14:05  EID20 on a course of 500 taka: total 400. Correct.
14:09  eid20 in lower case works. " EID20" with a space in front: "unknown code".  -> Q1
14:16  Applied EID20 twice with a quick double click: total 320!                   -> B1
14:20  Again, slowly: second click is refused. So only the double click fails.
14:31  Coupon on 2 courses (1000 -> 800), one removed: total 300, expected 400.   -> B2
14:48  Expired coupon: clear message, total unchanged. Correct.
15:02  Coupon applied, waited until logged out, logged in: coupon gone, total 500. -> Q2
15:20  Bangla digits in the code: "unknown code", no crash.

BUGS       B1 double click applies the coupon twice (blocks release, reported)
           B2 discount is not recalculated when a course is removed (reported)
QUESTIONS  Q1 should spaces around a code be ignored?
           Q2 should the coupon survive a new login?
NOT DONE   payment by mobile wallet, coupons with a fixed amount
TIME       testing 60 min, bug investigation 20 min, setup 10 min
```

## Step-by-step walkthrough

1. The **charter** names one area. "Test the checkout" would need several sessions.
2. **Build, browser and account** stand at the top. Without them no finding can be repeated.
3. Notes have the time and the *fact*: the input, what came out, what was expected. "Correct" is also noted, because
   the debrief needs to know what was covered.
4. At 14:16 there is a surprise, and at 14:20 the tester changes **one thing**: the speed. This is exploring. The next
   test comes from the last result.
5. At 14:31 the heuristic "order" was at work: first the coupon, then change the cart. Nobody had written that test
   case, since each function alone works well.
6. `Q1` and `Q2` are not bugs. The requirement is silent, so somebody must decide. Good questions are a result too.
7. `NOT DONE` is honest and important. Otherwise the team believes that fixed-amount coupons are fine.
8. The last line shows where the time went. If setup takes half of the session week after week, the team needs better
   test data, not faster testers.

In the **debrief** you talk for about ten minutes with the test lead. The word **PROOF** helps you to remember what
belongs in it: **P**ast (what happened), **R**esults (what was achieved), **O**bstacles (what got in the way),
**O**utlook (what is left) and **F**eelings (how do you feel about it?). The last point is meant seriously. "It all
passed, but I have a bad feeling about the rounding" has saved many a release.

## Another worked example

After two weeks the team has a folder full of sheets. A small program shows where testing time went and which areas are
still weak. The lead uses it to choose the next charters.

```python
sessions = [
    {"area": "coupon",  "test": 60, "bug": 20, "setup": 10, "bugs": 2, "open": 2},
    {"area": "coupon",  "test": 75, "bug": 10, "setup": 5,  "bugs": 1, "open": 0},
    {"area": "payment", "test": 20, "bug": 30, "setup": 40, "bugs": 4, "open": 3},
    {"area": "profile", "test": 80, "bug": 5,  "setup": 5,  "bugs": 0, "open": 1},
]

areas = {}
for s in sessions:
    a = areas.setdefault(s["area"], {"test": 0, "total": 0, "bugs": 0, "open": 0})
    a["test"] += s["test"]
    a["total"] += s["test"] + s["bug"] + s["setup"]
    a["bugs"] += s["bugs"]
    a["open"] += s["open"]

for name, a in areas.items():
    share = round(a["test"] * 100 / a["total"])
    advice = "explore again" if share < 50 or a["open"] >= 3 else "ok for now"
    print(f"{name:8} {share:3}% testing, {a['bugs']} bugs, {a['open']} questions: {advice}")
```

What is new here:

* The output is `coupon    75% testing, 3 bugs, 2 questions: ok for now`, then
  `payment   22% testing, 4 bugs, 3 questions: explore again`, and
  `profile   89% testing, 0 bugs, 1 questions: ok for now`.
* The payment session had 90 minutes, but only 20 of them were real testing. Four bugs in 20 minutes suggest that more
  are waiting there. "We had a session on payment" would have hidden that.
* The numbers start a conversation. They do not judge people. If you reward testers for bugs per session, you will
  soon receive many tiny bugs and no difficult ones.
* The limits 50 and 3 are our own choice for this example. Every team sets its own.

## Common mistakes

* **A charter as large as the product.** If you cannot say after 90 minutes what is covered, it was too wide.
* **A charter that is a script.** "Click A, then B" leaves nothing to explore.
* **Writing the notes afterwards.** After an hour you no longer remember which click came first. Write one line per
  test, or record the screen in addition.
* **Being pulled away.** Chat messages and meetings destroy a session. Mark the time in the calendar.
* **Investigating one bug for an hour.** Collect enough for a good report, then return to the mission.
* **Only the friendly path.** If all your notes say "Correct", choose a rougher heuristic: interrupt, repeat, reverse.
* **Exploring instead of regression checks.** Nobody can remember 200 checks before each release. Write those down.

## Try it yourself

Three drills: two on paper, one in the Playground.

1. **Repair the charters.** (a) "Test search", (b) "Check that the button is blue". Rewrite both with the template.
   *Expected:* for example, "Explore the course search with Bangla words, single letters and very long texts to
   discover missing or slow results". For (b): a single fixed check is a scripted test case, not a charter.
2. **Ideas from heuristics.** For a field "number of tickets (1 to 8)", find one idea for each of the six heuristics.
   *Expected:* for example, empty; 0, 1, 8 and 9; double click on "Buy"; choose the seats first and then reduce the
   number; "৩" as input; compare the number in the e-mail with that on the page.
3. **Change the numbers.** In the worked example, a second payment session is held: 80 minutes testing, 5 bug, 5 setup,
   1 bug, no open question. *Expected:* `payment   56% testing, 5 bugs, 3 questions: explore again`. The time is now
   fine, but the three questions still need an answer.

Set a timer when you practise. A session without an end is not a session.

## Mini assignment

Choose a website that you use often and hold one real session of 45 minutes. Only use it as a normal visitor would:
no attacks, no mass requests and no false orders. Write the charter first, and then fill in a sheet as above with at
least ten notes, using at least four of the heuristics. Then do a debrief with a friend, along the five letters of
PROOF, in at most five minutes. Finally, write two new charters which you would do next, and one scripted test case
that this session gave you.

## Summary

* Exploratory testing means learning, designing and testing at the same time; the last result suggests the next test.
* A charter gives the mission: explore *area* with *resources* to discover *information*.
* A session has a fixed length and no interruptions. Notes are written during it, with facts and times.
* Heuristics such as "nothing, one, many" and "interrupt" give ideas when your own run out.
* Report bugs, questions and also what you did *not* test. PROOF helps in the debrief.
* Next: below the user interface. In **API testing** you talk to the server directly.
