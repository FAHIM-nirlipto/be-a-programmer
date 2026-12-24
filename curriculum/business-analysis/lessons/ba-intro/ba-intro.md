---
id: ba-intro
title: "What a Business Analyst Does"
module: ba-intro
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: []
objectives:
  - "Explain business analysis with six words: need, change, solution, stakeholder, value and context."
  - "Tell a stated solution apart from the need behind it, and ask the questions that uncover the need."
  - "Describe how a business analyst works next to a project manager and a product owner."
  - "Write a one-page need statement with a baseline, a target and what is still unknown."
challenges: [ba-intro-ch-value-check, ba-intro-ch-hidden-need]
quiz:
  - type: choice
    question: "A sales director says: \"We need a dashboard with twelve charts.\" What has the director given you?"
    options:
      - "A business need, because a director said it"
      - "A complete requirement that can go to the developers"
      - "A proposed solution; the need behind it is still unknown"
      - "A constraint that nobody may question"
    answer: 2
    explanation: "A dashboard is something to build, so it is a solution. The need is the problem or opportunity behind it, for example a decision that is made too late today."
  - type: choice
    question: "Which question is most likely to uncover the need?"
    options:
      - "What happens today when you do not have this, and who notices?"
      - "Which colour should the main button have?"
      - "Can you confirm that you want a mobile app?"
      - "How many developers does your department want?"
    answer: 0
    explanation: "Asking about today's consequences moves the talk from the wished-for thing to the problem. The other questions already accept the solution."
  - type: choice
    question: "Who is accountable, in Scrum, for maximizing the value of the product?"
    options:
      - "The business analyst"
      - "The Product Owner"
      - "The project manager"
      - "The most senior developer"
    answer: 1
    explanation: "The Scrum Guide gives this accountability to the Product Owner. An analyst can do much of the investigation that supports it, but the Product Owner remains accountable."
  - type: output
    question: "A support desk removed 60 of its 240 monthly calls. What does this print?"
    code: |
      before = 240
      after = 180
      change = (before - after) / before * 100
      print(f"{change:.0f}% fewer calls")
    answer: "25% fewer calls"
    explanation: "The difference is 60 calls and 60 / 240 is 0.25. A percentage change is always measured against the starting value."
  - type: choice
    question: "Which sentence is a usable target for a change?"
    options:
      - "Parents should be much happier with admission."
      - "The new system must be modern and digital."
      - "We will launch the admission portal in October."
      - "Status calls fall from 210 to at most 60 in the next admission month."
    answer: 3
    explanation: "It names the measure, the starting value, the target and the period. A launch date tells you when something is delivered, not whether it helped."
  - type: output
    question: "What does this print?"
    code: |
      request = {"solution": "chatbot", "need": None}
      if request["need"] is None:
          print("ask why before writing requirements")
      else:
          print("ready to analyse", request["solution"])
    answer: "ask why before writing requirements"
    explanation: "The need is unknown (None), so the first branch runs. This is the habit to build: a named solution without a need is a signal to ask, not to write."
  - type: choice
    question: "The analysis shows that a change in a paper form solves 80% of the problem without new software. What should the analyst do?"
    options:
      - "Hide it, because the project budget is for software"
      - "Recommend it with its limits, next to the software option"
      - "Change the form at once without telling anyone"
      - "Write software requirements for the remaining 20% only"
    answer: 1
    explanation: "Business analysis recommends solutions that deliver value, and a solution can be a process or a rule. The decision makers should see both options with their costs and limits."
exercise:
  prompt: |
    The function should estimate how many staff hours an idea frees each month. Only a **share** of the calls
    disappears, and the answer must be in **hours**, not minutes. Repair the one line inside the function. For 210
    calls, a share of 0.5 and 4 minutes per call the program must print `7.0 hours a month`.
  language: python
  starter: |
    def hours_saved(calls, share_removed, minutes_per_call):
        return calls * minutes_per_call

    print(hours_saved(210, 0.5, 4), "hours a month")
  expectedOutput: "7.0 hours a month"
  hint: "First find how many calls disappear: calls * share_removed. Multiply by the minutes, then divide by 60."
  solution: |
    def hours_saved(calls, share_removed, minutes_per_call):
        return calls * share_removed * minutes_per_call / 60

    print(hours_saved(210, 0.5, 4), "hours a month")
---

## Why it matters

Shapla Model School receives so many phone calls in admission month that the head teacher asks a software company for
"a mobile app". The company builds the app. It has photos, a notice board and a map. The phone keeps ringing, because
parents were calling to ask one thing: *"Did you receive my form?"* The app does not answer that.

Nobody in this story was lazy. The developers built what was ordered and the head teacher ordered what sounded modern.
What was missing was somebody who asked **what is the problem, for whom, and how will we know it is solved?** That work
is business analysis. It is cheap compared with building the wrong thing, and you can do it with a notebook and good
questions.

## The simple explanation

A **business analyst (BA)** helps an organisation change something for a good reason. The BA finds out what is really
needed, describes it so that others can act on it, and recommends a solution that is worth its cost.

The profession's guide, the BABOK Guide from IIBA, builds everything on six connected ideas:

| Idea | Question to ask | At Shapla Model School |
|---|---|---|
| **Need** | Which problem or opportunity is there? | Parents do not know whether their form arrived |
| **Change** | What will be different? | The school confirms every form |
| **Solution** | What could satisfy the need? | An SMS, a status page, a stamped receipt |
| **Stakeholder** | Who affects this or is affected? | Parents, office clerk, head teacher |
| **Value** | What is it worth, and to whom? | Fewer calls, less worry, free staff hours |
| **Context** | What surrounds it? | One month a year, many parents without a smartphone |

If one of the six changes, look at the others again. Learning that many parents have no smartphone (context) removes
the app from the list of good solutions, although the need stays the same.

**Need and solution are easy to confuse.** People come to you with solutions, because that is how we all think: "I need
an app", "add an export button". Thank them, write it down, and then walk backwards with three questions:

1. What happens today without it? Tell me about the last time.
2. Who is affected, how often, and what does it cost them?
3. If we had it, what would you do differently the next morning?

**A BA works next to other roles.** Titles differ between companies, and one person may carry two of them:

| Role | Main question | Typical results |
|---|---|---|
| Business analyst | What is needed, and does this solve it? | Need statement, requirements, process and data models |
| Project manager | How do we deliver it with this time, money and team? | Schedule, budget, risk register, status report |
| Product owner | What should the team do next to create the most value? | Product goal, ordered product backlog |

In Scrum there is no separate "business analyst" accountability; people with analysis skills are part of the team. The
work does not disappear just because the title does.

## Real-world analogy

You go to a doctor and say, "Give me an antibiotic." A careless doctor writes the prescription. A good doctor asks where
it hurts, since when, and what you already took, does a test, and only then recommends something. Sometimes the answer
is an antibiotic; sometimes it is rest and water.

You brought a *solution*. The doctor looked for the *need*, checked it with *evidence*, and considered your *context*
(allergies, other medicine). A BA does the same for an organisation, with the same respect: the patient is not stupid,
the patient simply described the problem in the form of a cure.

## Visual explanation

```text
   What people say                 What the BA looks for              What the BA hands over

 "We need an app!"  ---why?--->  NEED: parents cannot see    --->  need statement
                                 whether the form arrived           |  baseline: 210 calls
                                        |                           |  target:   60 calls
                                        v                           v
                                 OPTIONS: SMS / status page   --->  recommendation
                                 / receipt / do nothing             + requirements
                                        |
                                        v
                                 CHANGE is live  ------------->  measure again: did it help?
                                        ^                                  |
                                        +---------- no: learn, adjust <----+
```

The arrow at the bottom matters most. The job does not end when the software is delivered; it ends when the value is
visible, or when you know why it is not.

## Code example

The clerk kept a tally of admission calls for one month. Four lines of arithmetic turn that tally into an argument. You
do not need to be a programmer: read it like a small calculation sheet and change the numbers.

```python
calls = {
    "Did you receive my form?": 210,
    "When is the result published?": 90,
    "How do I pay the fee?": 40,
    "Other": 60,
}
minutes_per_call = 4

total = sum(calls.values())
print("calls in the month:", total)
print(f"staff time: {total * minutes_per_call / 60:.1f} hours")

for reason, count in calls.items():
    share = count / total * 100
    print(f"{share:5.1f}%  {reason}")

# What if a confirmation SMS removes 80% of the first kind of call?
removed = calls["Did you receive my form?"] * 0.80
print(f"possible saving: {removed * minutes_per_call / 60:.1f} hours")
```

## Step-by-step walkthrough

1. `calls` is a list of reasons with a number next to each: the tally sheet. The numbers came from the clerk, so note
   the **source** and the period; next month somebody will ask.
2. `sum(calls.values())` adds the numbers: `400` calls. At 4 minutes each that is `26.7 hours`, more than three working
   days for one person.
3. The loop prints each reason as a share of all calls. One question causes `52.5%` of them. That is the need, visible
   in one number.
4. The last two lines are a **what-if**. The 80% is an assumption, not a fact, and must be labelled as one. The result
   is `11.2 hours`.

Now the BA can write a page that everybody can discuss:

```text
NEED STATEMENT                                   Shapla Model School, admission
Problem    Parents cannot find out whether their form arrived. They phone.
Affected   About 400 families; one office clerk; the head teacher.
Evidence   210 of 400 calls in admission month (clerk's tally, 4 min per call).
Goal       Status calls fall from 210 to at most 60 in the next admission month.
Not in it  The admission rules, online payment.
Options    A) SMS after each form   B) status page   C) stamped receipt   D) do nothing
Unknown    How many forms carry a wrong phone number?
```

Notice what is **not** there: no screens, no database, no app. Also notice option D. Doing nothing is a real option with
a real cost, and comparing with it keeps everybody honest.

## Another worked example

Meghna Wallet, a fictional mobile wallet company, asks for "a chatbot, because our competitor has one". The analyst,
Rumana, asks the three questions before writing anything.

```text
Rumana:   Tell me about the last customer you wanted the chatbot for.
Manager:  A shopkeeper sent 5,000 taka to a wrong number. He waited 40 minutes on the hotline.
Rumana:   What did he need from us in that moment?
Manager:  To stop the money. Every minute counts, the receiver can cash out.
Rumana:   How often does this happen?
Manager:  I would guess... often.
Rumana:   May I look at last month's hotline records before we decide?

Records:  3,000 hotline contacts, 900 about a wrong number. Average wait 25 minutes.
          In 600 of the 900 cases the money was cashed out before an agent answered.
```

What is new here:

* **The need moved.** It is not "customers want to chat"; it is "a customer who made a mistake cannot stop the money in
  time". A chatbot that politely says "please wait" would not help.
* **"Often" became a number.** 900 of 3,000 is 30% of the contacts, and in 600 of 900 cases (67%) help came too late.
  Rumana asked permission to look; she did not tell the manager that he was guessing.
* **New options appear** once the need is clear: show the receiver's name before sending, a short cancel window, or a
  "wrong number" choice at the start of the hotline. The first one prevents the mistake.
* **The competitor is context, not a need.** It is worth knowing, but it does not say what our customers lack.

## Common mistakes

* **Writing down the wish as the requirement.** If your note says "wants an app" and nothing else, the analysis has not
  started. Ask what happens today.
* **Interrogating instead of asking.** Five hard "why?" questions in a row feel like an accusation. "Help me understand
  the last time this happened" gets a better answer.
* **Treating a guess as evidence.** "Everybody complains" may mean three loud people. Ask for a count, a period and a
  source, or mark it as unknown.
* **Counting delivery as value.** "The portal went live" is an output. "Status calls fell to 55" is an outcome.
* **Acting as a wall.** Passing messages between users and developers makes the BA a slow postman. Bring them together,
  and use your skill to make the talk clear.
* **Believing that every answer is software.** A changed form, a new rule or a short training can be the best solution.

## Try it yourself

Take paper or a text file. Each task needs about ten minutes.

1. **Sort the sentences.** Mark each one N (need) or S (solution): "We want a barcode scanner", "Stock numbers are wrong
   every Friday", "Add a filter", "Customers leave because they cannot see the delivery date". *Expected:* S, N, S, N.
2. **Find the number.** A clinic says "patients wait forever". Write three facts you would collect to turn this into a
   baseline. *Expected:* a waiting time with start and end point, the number of patients, and the days or hours when it
   happens (or equally measurable facts).
3. **Change the what-if.** Run the code example with `0.50` instead of `0.80`. *Expected:* `possible saving: 7.0 hours`;
   in one sentence, say whether you would still recommend the SMS.

If a task feels easy, compare your answer with a colleague's. The differences between two readers are exactly what a BA
gets paid to find.

## Mini assignment

Choose one annoying thing at your workplace, college or local shop that people already have a "solution" for ("we need a
new system"). Talk to **two** people who live with the problem and ask them about the last time it happened. Then write a
need statement with the same fields as the example: problem, affected, evidence, goal, not in it, options, unknown.

Check yourself: the problem line names no technology; the goal has a measure, a baseline, a target and a period; there
are at least three options including "do nothing"; and everything you only assume stands under *Unknown*.

## Summary

* Business analysis enables change by defining needs and recommending solutions that bring value to stakeholders.
* Need, change, solution, stakeholder, value and context belong together; when one moves, check the others.
* People bring solutions. Ask about the last time, the cost and the next morning to find the need.
* The project manager organises delivery, the product owner orders the work for value, and the BA makes the need and the
  solution clear; one person can carry more than one role.
* A target needs a measure, a baseline, a value and a period. Measure again after the change.
* Next you will look underneath the problem and search for its **root cause**.
