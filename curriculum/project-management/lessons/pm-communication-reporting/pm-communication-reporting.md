---
id: pm-communication-reporting
title: "Communication and Status Reports"
module: pm-communication-reporting
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [pm-kanban-flow]
objectives:
  - "Decide who needs which information, how often and through which channel."
  - "Run meetings that end with decisions, names and dates."
  - "Write a one-page status report with RAG colours that follow agreed rules."
  - "Escalate early, calmly and with a clear request, also in a remote team."
challenges: [pm-communication-reporting-ch-monday-numbers, pm-communication-reporting-ch-watermelon]
quiz:
  - type: choice
    question: "What does a sponsor need first in a status report?"
    options:
      - "A list of all tasks completed this week"
      - "Whether the goal is at risk, and which decision is needed from them"
      - "The number of hours each person has worked"
      - "A description of the technology used"
    answer: 1
    explanation: "The sponsor removes obstacles and decides. Everything else can be read further down or on request."
  - type: output
    question: "What does this print?"
    code: |
      people = 12
      print(people * (people - 1) // 2)
    answer: "66"
    explanation: "12 x 11 / 2 = 66 possible conversations between two people. With 5 people there are only 10, so groups need rules as they grow."
  - type: choice
    question: "What is a 'watermelon' report?"
    options:
      - "Green on the outside, red on the inside: the colour hides a known problem"
      - "A report that is far too long"
      - "A report that only shows money"
      - "A report with all three colours"
    answer: 0
    explanation: "The top line says green, while the text or the team tells something else. It usually appears where bad news is punished."
  - type: choice
    question: "Which entry belongs in the minutes of a meeting?"
    options:
      - "The training was discussed at length, and there were different opinions"
      - "Somebody should talk to the supplier soon"
      - "Salma orders 20 tablets by 12 May; approved by Mr Karim, limit 4 lakh taka"
      - "Everybody agreed that quality is important"
    answer: 2
    explanation: "An action has a name, a result and a date, and a decision says who made it. The other sentences cannot be checked next week."
  - type: output
    question: "What does this print?"
    code: |
      days_late = 4
      if days_late > 10:
          print("RED")
      elif days_late > 3:
          print("AMBER")
      else:
          print("GREEN")
    answer: "AMBER"
    explanation: "4 is not greater than 10, but greater than 3. The rule decides here and not the mood on Thursday evening."
  - type: choice
    question: "When should you escalate a problem?"
    options:
      - "When everybody is angry enough"
      - "Always at once, so that nobody can blame you"
      - "Only when the deadline has passed and the damage is certain"
      - "When it threatens a goal and you cannot solve it in time with your own authority"
    answer: 3
    explanation: "Escalation passes a decision to the level that can make it. Too early you annoy people, and too late nothing is left to decide."
  - type: choice
    question: "Your team works in Dhaka, Khulna and Berlin. What helps most against misunderstandings?"
    options:
      - "One additional video call per day with all participants"
      - "Decisions in writing in one place everybody can find, plus a few fixed hours for conversations"
      - "Everybody works at the same time of day as Berlin"
      - "Only emails, because then everything is documented"
    answer: 1
    explanation: "What is written in one place works for every time zone. Conversation is still needed for difficult subjects, so agree on common hours."
exercise:
  prompt: >
    A project manager has agreed on rules with the sponsor: more than 10 working days late is RED, more than 3 is AMBER, everything else is
    GREEN. The program checks in the wrong order, so a delay of 15 days is only shown as AMBER. Repair the function.
  language: python
  starter: |
    def colour(days_late):
        if days_late > 3:
            return "AMBER"
        elif days_late > 10:
            return "RED"
        else:
            return "GREEN"

    print("report:", colour(15))
    print("screens:", colour(4))
    print("scanners:", colour(3))
  expectedOutput: |
    report: RED
    screens: AMBER
    scanners: GREEN
  hint: "The first condition that is true wins. 15 is also greater than 3."
  solution: |
    def colour(days_late):
        if days_late > 10:
            return "RED"
        elif days_late > 3:
            return "AMBER"
        else:
            return "GREEN"

    print("report:", colour(15))
    print("screens:", colour(4))
    print("scanners:", colour(3))
---

## Why it matters

A project manager spends a large part of the week talking, writing and listening. It is easy to mistake this for the work *around* the work. In truth it is the work: a delay that you
know about and the sponsor does not is not under control. It is only hidden.

Bad communication rarely looks like silence. It looks like forty emails a day, a weekly meeting with fourteen people and a report with eleven pages that nobody opens. Good
communication brings the right person one clear piece of information, early enough to do something with it.

## The simple explanation

Before you write anything, ask three questions: **Who** needs it? **What should they do** with it? **By when**? If the second answer is "nothing", perhaps nobody needs it.

The answers make a **communication plan**. For the order tracking of Padma Knit (fictional), it fits on half a page:

| Who | Needs | How | When |
|---|---|---|---|
| Sponsor (factory director) | Risk to the goal, decisions | One page + 15 minutes of conversation | Monday, 10:00 |
| Line supervisors | What will change for them, and when | Short talk in the hall, in Bangla, with the device in hand | Two weeks before each launch |
| Development team | Priorities, answers | Board, chat, Daily | Daily |
| Foreign buyer | Date and format of the report | Email, in English | First working day of the month |

**Meetings** cost working time: eight people for one hour are a full working day. Each meeting therefore needs a purpose, and there are only a few good ones: decide, solve, plan, learn. Pure
information can usually be sent in writing. Whoever invites says what will be different afterwards: "At 10:30 we will have decided which report format we use."

**RAG status** stands for red, amber, green. It lets a reader see within three seconds where to look:

* **GREEN**: within the agreed limits. No help needed.
* **AMBER**: outside a small limit, or a decision is open. We have a plan, and here it is.
* **RED**: the goal is in danger. We need a decision or help from you.

The colour is useful only if the limits were agreed **before** the project got into trouble. Otherwise each colour is a negotiation about courage.

**Escalation** means giving a decision to the level that can make it. It is not a complaint. Good sponsors prefer to hear about a problem with two options than about a surprise with
none.

## Real-world analogy

Think of a bus driver on the road from Dhaka to Rangpur. The passengers do not want to know the oil pressure. They want to hear: "Traffic jam at the bridge, we will arrive about 40 minutes later. The stop
for food stays." The owner of the bus needs something else: "The brake makes a noise. Do I drive on slowly, or do you send another bus to Bogura?"

The same trip, two messages. And if the driver says nothing until the bus is standing at the roadside, nobody cares that he had noticed the noise in Tangail.

## Visual explanation

A status report on one page. Read it from top to bottom, and stop as soon as you know enough:

```text
 +---------------------------------------------------------------+
 | ORDER TRACKING, PADMA KNIT        week 12        overall: RED  |  3 seconds
 +---------------------------------------------------------------+
 | NEEDED FROM YOU: decision on the report format by Thursday     |  10 seconds
 +---------------------------------------------------------------+
 | Scanners       GREEN   installed, 3 of 120 replaced            |
 | Screens        AMBER   4 days late, back on plan in week 14    |  1 minute
 | Buyer report   RED     12 days late, see options below         |
 | Training       AMBER   room for 80 people still open           |
 +---------------------------------------------------------------+
 | Next two weeks / top 3 risks / budget in one line              |  if interested
 +---------------------------------------------------------------+
```

## Code example

The project manager and the director agreed on the limits in the first week. A small program applies them to every part in the same way, week after week:

```python
def colour(days_late, cost_over, decision_open):
    if days_late > 10 or cost_over > 10:
        return "RED"
    if days_late > 3 or cost_over > 5 or decision_open:
        return "AMBER"
    return "GREEN"

# part, forecast delay in working days, cost over plan in %, open decision?
parts = [
    ("Scanners",      0, 2, False),
    ("Screens",       4, 3, False),
    ("Buyer report", 12, 0, False),
    ("Training",      0, 0, True),
]

everyone = []
for name, late, over, decision in parts:
    result = colour(late, over, decision)
    everyone.append(result)
    print(f"{name:14} {result}")

for level in ["RED", "AMBER", "GREEN"]:
    if level in everyone:
        print("PROJECT        " + level)
        break
```

It prints:

```text
Scanners       GREEN
Screens        AMBER
Buyer report   RED
Training       AMBER
PROJECT        RED
```

## Step-by-step walkthrough

1. The function first tests for red. The order matters: 12 days late is also "more than 3", but it should not end up as amber.
2. `days_late` is the delay in the **forecast**, not the delay so far. A report should look ahead.
3. "Training" is on time and costs nothing extra, and is amber all the same: nobody has approved a room. An open decision is the cheapest warning there is.
4. The project takes the worst colour of its parts. This is strict, and here it is right, since the buyer's inspection depends on the report. If a part is unimportant, agree
   on another rule, but do it beforehand.
5. The program knows only numbers. If the team says "The numbers are fine, but the supplier has stopped answering", change the colour by hand and write down the reason. You may be
   more pessimistic than the rule, never more optimistic.

## Another worked example

The report for the foreign buyer is 12 days late, because the buyer has sent two different formats. The project manager's first draft to the director:

```text
Subject: Problem
Dear Sir, unfortunately there are some difficulties with the report. The
buyer is not cooperating, and the team is working very hard. We hope to
find a solution soon. I will keep you informed.
```

She reads it once more through his eyes: What is late? How bad is it? What should he do? Then she deletes everything and writes:

```text
Subject: Decision needed by Thursday: report format for the inspection

The buyer report is 12 working days late. If this continues, it will not
be ready for the inspection in week 22, and that date cannot move.

Reason: the buyer's quality team and sales team want different formats.
Both have confirmed theirs in writing. I called both on Sunday and
Tuesday; neither can decide for the other.

Options
  1. You call the buyer's regional manager and get one format by
     Thursday. Then we make it, with two days to spare.
  2. We build both formats: 3 more weeks, about 2.5 lakh taka,
     and the screens for line 4 come later.
I recommend 1. A page with the differences is attached. May I call you
tomorrow at 9:30?
```

What is new here:

* The subject line contains the request and the date. Someone who reads only this line already knows what to do.
* The effect on the **goal** stands before the reason. The reason is free of blame: two teams, two formats.
* It shows what has already been tried. This answers the question "Have you talked to them?" before it is asked.
* There are two options with a price, and a recommendation. The director can say "1" from his car.
* The call goes to a person with more influence on the buyer. That is exactly what escalation is for.

After the conversation, one line enters the **decision log**, where a remote developer or a new colleague can find it: `7 May - Buyer report uses the format of the quality team -
decided by the buyer's regional manager with Mr Karim - reason: the inspection uses it`.

## Common mistakes

* **The colour of hope.** "Amber looks bad, let us write green, we will catch up." If the rule says amber, write amber. A sponsor who learns that your green is reliable will also trust your red.
* **Activity instead of result.** "Had many meetings, tested a lot" says nothing. "3 of 5 screens accepted by the supervisors" does.
* **Everybody in every meeting.** Invite those who decide or contribute. Send the result to the others.
* **A meeting without an ending.** Take the last five minutes to read out the decisions and actions with name and date.
* **Bad news by email only.** Call first, then write. A red report should never be the first time the sponsor hears of it.
* **Decisions in private chats.** After two weeks nobody finds them, and people in other places never saw them. Copy them into the shared log.
* **Forgetting quiet people at a distance.** In a video call with a group in one room, those outside hardly get a word in. Ask them first, or let everybody write for two minutes before the discussion.

## Try it yourself

1. **A decision arrives.** In the code example, set the buyer report to 2 days late and training to `False`. *Expected:* scanners, report and training are GREEN, screens stay AMBER, and the
   project is AMBER.
2. **Shorten it.** Turn "The team made good progress on the screens, although there were some problems with the tablets" into a status line. *Expected:* a number, an effect and a next step, for
   example "4 of 6 screens accepted; 2 wait for new tablets, expected Tuesday; no effect on the launch".
3. **Meeting or message?** (a) announce new office hours, (b) choose one of three suppliers, (c) find out why tests keep failing. *Expected:* (a) a message, (b) a short meeting with those who
   decide, with the comparison sent beforehand, (c) a working session with the two or three people involved.

In drill 2, check whether a stranger could tell from your line if something has to be done.

## Mini assignment

Take your project from the earlier assignments and write three things. First, a communication plan with at least five rows, including one group that will be affected but has no power. Second,
a status report on one page in the week when something has gone wrong, with RAG limits you have defined. Third, the escalation message for the red point, at most twelve lines, with two options and a
request. Give the message to someone who does not know the project for 30 seconds, then take it away and ask: "What do I want from you?" If the answer is wrong, rewrite the first two
lines.

## Summary

* Ask who needs what, what for and by when. The communication plan is the answer in a table.
* Meetings are for deciding, solving, planning and learning. They end with names and dates.
* RAG colours follow limits agreed beforehand. You may be more pessimistic than the rule, but not more optimistic.
* Escalation: effect on the goal, reason without blame, what was tried, options with a price, recommendation, date.
* Decisions belong in one place that everybody can find, especially in remote teams.
* Next: what you do when people do not work together although all the information is there.
