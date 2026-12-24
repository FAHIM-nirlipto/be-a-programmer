---
id: ba-requirements
title: "Good Requirements"
module: ba-requirements
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ba-stakeholders-elicitation]
objectives:
  - "Tell business, stakeholder, functional, non-functional and transition requirements apart and link them."
  - "Rewrite a vague sentence as a requirement that a tester can check."
  - "Turn quality wishes such as fast or available into numbers, and show what the numbers mean in practice."
  - "Choose what belongs in a BRD and what belongs in an SRS."
challenges: [ba-requirements-ch-average-hides, ba-requirements-ch-review-srs]
quiz:
  - type: choice
    question: "\"Status calls in admission month fall from 210 to at most 60.\" Which level is this?"
    options:
      - "Functional requirement"
      - "Transition requirement"
      - "Business requirement"
      - "Non-functional requirement"
    answer: 2
    explanation: "It describes an outcome the organisation wants and how success is measured. It says nothing about what the system does."
  - type: choice
    question: "Which requirement can a tester check without asking a question?"
    options:
      - "When a parent submits a form, the system shall show a reference number of 8 digits on the confirmation page."
      - "The system shall confirm forms quickly and in a user-friendly way."
      - "Forms should normally be confirmed if possible."
      - "The confirmation should look professional, similar to a bank's."
    answer: 0
    explanation: "It names the trigger, the action and a visible result. Quickly, user-friendly, normally, if possible and professional mean something different to every reader."
  - type: choice
    question: "\"The 1,200 paper forms from last year shall be entered into the system before go-live.\" What kind of requirement is it?"
    options:
      - "Business requirement"
      - "Non-functional requirement"
      - "Stakeholder requirement"
      - "Transition requirement"
    answer: 3
    explanation: "It is needed to move from the current state to the future state and loses its meaning once the change is complete. Data migration and training are typical examples."
  - type: output
    question: "What does this print?"
    code: |
      text = "The page shall load fast and be easy to use."
      vague = ["fast", "easy", "modern"]
      print([word for word in vague if word in text])
    answer: "['fast', 'easy']"
    explanation: "Both words appear in the sentence, modern does not. A list like this is a cheap first review of any requirements document."
  - type: choice
    question: "What is wrong with: \"The system shall store the birth date in a DATE column of the table applicant\"?"
    options:
      - "Nothing, details make a requirement better"
      - "It decides the design instead of saying what is needed"
      - "It is not measurable"
      - "It should be a business requirement"
    answer: 1
    explanation: "The need is that the applicant's birth date is recorded and must be a valid date in the past. How it is stored is for the designers, unless there is a real constraint."
  - type: output
    question: "What does this print?"
    code: |
      minutes_in_30_days = 30 * 24 * 60
      availability = 0.99
      print(round(minutes_in_30_days * (1 - availability)))
    answer: "432"
    explanation: "30 days have 43,200 minutes and 1% of them is 432, a little more than 7 hours. \"99% available\" sounds strict until you calculate what it allows."
  - type: choice
    question: "What is the main reason to give every requirement a source?"
    options:
      - "It makes the document look complete"
      - "The source can be blamed when something goes wrong"
      - "You know whom to ask when it is unclear or two requirements conflict"
      - "Developers need the source to choose a programming language"
    answer: 2
    explanation: "Requirements get questioned months later. With a source and a reason, you can clarify, change or drop one in a day instead of guessing."
exercise:
  prompt: |
    The review helper should list the vague words in a requirement, but it misses words that are written with a capital letter.
    Change one line so that the program prints `['fast', 'user-friendly']`.
  language: python
  starter: |
    def vague_words(requirement):
        vague = ["fast", "easy", "user-friendly", "flexible"]
        text = requirement
        return [word for word in vague if word in text]

    print(vague_words("Fast and User-Friendly search for all staff"))
  expectedOutput: "['fast', 'user-friendly']"
  hint: "Compare everything in small letters: a text has the method lower()."
  solution: |
    def vague_words(requirement):
        vague = ["fast", "easy", "user-friendly", "flexible"]
        text = requirement.lower()
        return [word for word in vague if word in text]

    print(vague_words("Fast and User-Friendly search for all staff"))
---

## Why it matters

"The system shall notify the parents." Everybody in the meeting nods. The developer builds an e-mail. The head teacher
expected an SMS. The tester checks that *something* is sent. The clerk assumed that a notification also goes out when a form is
rejected. Four people agreed on one sentence and carried four different pictures home.

A requirement is a promise that will be read by people who were not in the room, perhaps a year later. If two careful readers
can understand it differently, they will, and the difference shows up when it is most expensive: after it has been built.

## The simple explanation

The BABOK Guide calls a **requirement** a usable representation of a need, and sorts requirements into levels. Each level
answers another question:

| Level | Question | Example from the school admission |
|---|---|---|
| **Business** | Why do we change, and how do we measure success? | Status calls fall from 210 to at most 60 in admission month. |
| **Stakeholder** | What does this group need, to get there? | Parents need to know that their form has arrived. |
| **Solution, functional** | What must the solution do? | After a form is saved, the system shall send an SMS with the reference number to the phone number on the form. |
| **Solution, non-functional** | How well must it do it? | 95% of these SMS messages shall be handed to the mobile operator within 60 seconds. |
| **Transition** | What do we need only for the move? | The two clerks shall complete a two-hour training before go-live. |

Non-functional requirements are also called quality requirements: speed, availability, security, usability, support for
languages, legal rules about data. They are forgotten most often, because users take them for granted until they are missing.

**A good requirement is:**

* **necessary** - remove it, and a goal can no longer be reached
* **clear** - one meaning, with defined words
* **testable** - somebody can say pass or fail
* **complete** - including what happens when it does not work
* **consistent** - it does not contradict another one, and
* **free of design** - it says what, and leaves how open, unless there is a real constraint.

A sentence pattern helps: **When** *trigger*, **the** *system or role* **shall** *action* *object* *limit*. One requirement per
sentence. Give each one an ID, a source, a reason and a priority.

**Where do they live?** A **BRD** (business requirements document) explains the why and the what for the business: goals, scope,
stakeholders, business and stakeholder requirements. An **SRS** (software requirements specification) describes the solution
precisely for those who build and test it. Names and templates differ between companies, and agile teams often keep the same
content in a backlog. Ask what the reader has to decide, then choose the document.

## Real-world analogy

You ask a tailor for "a nice, comfortable panjabi, not too long". He nods. You will be unhappy, and he will be right that you
never said it. Now he takes his tape: chest 40, length 42, cotton, two pockets, ready on Thursday for the wedding on Friday.
Every number can be checked, and you still have not told him which needle to use.

Notice the levels: "look good at the wedding" is the goal, "comfortable in the heat" is your need, "cotton, length 42" are the
testable requirements. And if you tell him the goal, he may say: "For an evening wedding, take a darker colour." That is why the
why belongs in the document too.

## Visual explanation

```text
 BUSINESS        BR-1  status calls 210 -> max. 60
                   |
 STAKEHOLDER     ST-1  parents know that the form arrived
                   |
                   +------------------+---------------------------+
                   |                  |                           |
 FUNCTIONAL      FR-1 send SMS      FR-2 wrong number:          FR-3 status page
                 after saving       show it to the clerk        by reference number
                   |                                              |
 QUALITY         NF-1 95% within 60 s                           NF-2 usable on a
                                                                small, slow phone
 TRANSITION      TR-1 train two clerks before go-live
```

Read it **upwards** to ask "why do we need this?" and **downwards** to ask "is this enough?". A box without a line to the top is
a candidate for removal. A goal without boxes below it will not be reached.

## Code example

The first review of a document can be done by a machine: find the words that mean something different to everybody, and the
sentences that contain two requirements.

```python
import re

requirements = {
    "FR-1": "The system shall send an SMS with the reference number after the form is saved.",
    "FR-2": "The system should be user-friendly and load fast.",
    "FR-3": "The clerk shall correct the phone number and print the list and archive the form.",
    "FR-4": "Large files shall be rejected if possible.",
}
vague = ["user-friendly", "fast", "easy", "modern", "large", "if possible", "etc", "normally"]

for number, text in requirements.items():
    words = [v for v in vague if re.search(rf"\b{re.escape(v)}\b", text.lower())]
    problems = [f"vague: {', '.join(words)}"] if words else []
    if text.count(" and ") >= 2:
        problems.append("more than one requirement?")
    if " shall " not in text:
        problems.append("no 'shall'")
    print(number, "|", "; ".join(problems) or "ok")
```

## Step-by-step walkthrough

1. `requirements` is the document: an ID and a sentence for each entry. `vague` is your team's own word list. It grows with every
   misunderstanding.
2. `re.search(rf"\b...\b", ...)` looks for whole words, so `fast` is not found inside `breakfast`.
3. Counting `" and "` is a rough hint, not proof. The program prints a question mark, because a person has to decide.
4. The result: `FR-1 | ok`, `FR-2` has two vague words and no *shall*, `FR-3` probably hides three requirements, `FR-4` contains
   `large` and `if possible`.

A clean result does **not** mean the requirement is good. `FR-1` passes, and still leaves three questions open. A person finds
them by asking about time, failure and exceptions:

```text
FR-1  Confirm a received form                       Priority: must
Text     When a clerk or parent saves a form, the system shall send one SMS with the
         8-digit reference number to the phone number on the form.
Failure  If the operator refuses the message, the form shall appear in the clerk's list
         "SMS not delivered".
Limits   One SMS per form, also when the form is saved again.
Quality  See NF-1 (95% within 60 seconds).
Why      BR-1: parents call because they do not know whether the form arrived.
Source   Interview Mrs. Begum (office), 12 March; call tally of admission month
Check    Save a form with a test number; read the SMS; compare the number.
```

## Another worked example

Quality wishes need numbers, and numbers need a translation back into daily life. The head teacher says the page must be
"always available". The hosting company offers three levels. What do they mean?

```python
minutes_per_month = 30 * 24 * 60

for availability in (99.0, 99.5, 99.9):
    down = minutes_per_month * (100 - availability) / 100
    print(f"{availability}% available -> up to {down:.0f} minutes down in 30 days")

# Only the hours that matter: admission week, 7 days, 8:00 to 22:00
window = 7 * 14 * 60
print(f"admission week at 99.5%: {window * 0.5 / 100:.0f} minutes")
```

What is new here:

* **A percentage hides a duration.** 99% allows 432 minutes of downtime in 30 days, 99.5% allows 216 and 99.9% allows 43. Now the
  head teacher can answer the real question: what happens if the page is down for three hours?
* **The time window belongs in the requirement.** Three hours at night in July hurt nobody. Three hours on the last admission
  evening are a disaster. In admission week, 99.5% allows only 29 minutes.
* **A better requirement appears:** "From the first to the last admission day, between 8:00 and 22:00, the status page shall be
  available at least 99.5% of the time, measured by one request per minute. Maintenance happens outside these hours."
* **Quality has a price.** Put the cost of each level beside its effect and let the accountable person choose. "Always" is not a
  number, and nobody sells it.

## Common mistakes

* **Vague adjectives.** Fast, simple, flexible, modern, secure. Ask: "How would we notice that it is not?"
* **Only the happy path.** Every "shall send" needs an answer to "and if that fails?".
* **Design in disguise.** "A blue button at the top right" hides the need: the clerk must be able to cancel. Keep the wish as a
  note for the designer.
* **Passive without an actor.** "The form is approved." By whom? Within which time? Can it be refused?
* **"The same as the old system."** Nobody knows everything the old system does. Write down what is needed, and use the old system
  as a source, not as a specification.
* **Numbers from the air.** "Within 0.1 seconds" without a reason costs money and starts arguments. Note where the number comes from.
* **Everything is a must.** If all 80 requirements have top priority, the first delay decides instead of you.

## Try it yourself

1. **Name the level.** B, S, F, N or T: "Clerks need to find a form in one step", "The system shall list forms by phone number",
   "Admission costs fall by 10%", "Old forms are scanned before go-live", "The list appears within 2 seconds for 95% of searches".
   *Expected:* S, F, B, T, N.
2. **Repair a sentence.** Rewrite "The system should handle large photos properly". *Expected:* a trigger, a limit such as 2 MB,
   allowed file types, and what the user sees when the photo is too large.
3. **Extend the checker.** Add a fifth requirement, "Reports are created normally at night.", to the code example. *Expected:*
   `FR-5 | vague: normally; no 'shall'`.

Read each of your requirements aloud and ask: "Could somebody build this in good faith and I would still say no?" If yes, it is
not finished.

## Mini assignment

Take the need statement from your first lesson assignment, or the school admission case. Write a small requirements package on two
pages: one business requirement with baseline and target, two stakeholder requirements, five functional requirements in the detailed
form shown above for at least two of them, three non-functional requirements with numbers and a reason for each number, and one
transition requirement. Draw the lines between the levels.

Give it to two people separately. Ask each one: "What would you test?" Every difference between their answers marks a sentence that you
should rewrite.

## Summary

* A requirement is a usable representation of a need. Business, stakeholder, solution and transition requirements answer different
  questions and should be linked.
* Write one testable statement per sentence: when, who, shall, what, with which limit, and what happens on failure.
* Quality requirements need a number, a way to measure, a time window and a reason.
* A word checker finds vague words; only people find missing cases.
* A BRD explains goals and needs, an SRS describes the solution precisely, and the names vary between companies.
* Next you will write requirements in the small format of agile teams: **user stories and acceptance criteria**.
