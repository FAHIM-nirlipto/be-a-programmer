---
id: ba-stakeholders-elicitation
title: "Stakeholders and Elicitation"
module: ba-stakeholders-elicitation
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ba-problem-analysis]
objectives:
  - "Find the stakeholders of a change, including the quiet ones, and plan how to work with each group."
  - "Prepare and run an interview with open questions, and write notes that separate fact, opinion and idea."
  - "Choose between interview, workshop, observation, document analysis and data for a given question."
  - "Handle contradicting answers and conflicts without picking a side too early."
challenges: [ba-stakeholders-elicitation-ch-raci-check, ba-stakeholders-elicitation-ch-check-the-claim]
quiz:
  - type: choice
    question: "A clinic plans online booking. Which stakeholder is most often forgotten?"
    options:
      - "The clinic owner who pays for it"
      - "The doctor who sees the patients"
      - "The receptionist who must handle phone and online bookings at the same time"
      - "The software company that builds it"
    answer: 2
    explanation: "The people whose daily work changes most are easily overlooked, because they were not in the first meeting. They also know the exceptions."
  - type: choice
    question: "Which is the best opening question for an interview about returns in a shop?"
    options:
      - "Do you agree that the return process is too slow?"
      - "Please walk me through the last return you handled, from the beginning."
      - "Would you like a button that approves returns automatically?"
      - "How many returns are there: ten, twenty or thirty?"
    answer: 1
    explanation: "It is open and about a real event. The first question suggests the answer, the third sells a solution, and the fourth limits the answer to three numbers."
  - type: choice
    question: "Staff say every form is checked twice. On the floor you see that it is checked once. What do you do?"
    options:
      - "Write \"checked twice\", because that is the official answer"
      - "Write \"checked once\" and tell the manager that the staff did not say the truth"
      - "Ignore it, because it is only a detail"
      - "Note both, and ask calmly in which cases the second check happens"
    answer: 3
    explanation: "Described work and real work often differ for good reasons, such as busy hours. Both facts matter, and a neutral question keeps the trust you need."
  - type: output
    question: "What does this print?"
    code: |
      people = {"owner": 5, "receptionist": 2, "doctor": 4}
      strong = [name for name, power in people.items() if power >= 4]
      print(strong)
    answer: "['owner', 'doctor']"
    explanation: "The list keeps only names with power 4 or more, in the original order. The receptionist is not in it, which does not mean she may be left out of the interviews."
  - type: choice
    question: "In a RACI matrix, what does A stand for, and how many should a task have?"
    options:
      - "Accountable; exactly one per task"
      - "Assistant; as many as needed"
      - "Approver of the budget; at least two"
      - "Available; one per department"
    answer: 0
    explanation: "The accountable person answers for the result. With two of them, each can believe that the other one decides; with none, nobody does."
  - type: choice
    question: "Five departments disagree about the steps of one process. Which technique fits best?"
    options:
      - "A questionnaire with 40 questions"
      - "Reading last year's annual report"
      - "A facilitated workshop where they build the process on one wall together"
      - "Five separate interviews, after which the analyst decides who is right"
    answer: 2
    explanation: "The disagreement is between people, so bring them together around one shared picture. Interviews beforehand help you prepare, but the group has to resolve the difference itself."
  - type: output
    question: "What does this print?"
    code: |
      emails = ["a@example.org", None, "c@example.org", None]
      known = len([e for e in emails if e is not None])
      print(known, "of", len(emails))
    answer: "2 of 4"
    explanation: "Two of the four entries are None, which means unknown. A claim such as \"we have an e-mail for everybody\" can be checked with one small count."
exercise:
  prompt: |
    The function turns a stakeholder's power and interest (1 to 5) into a way of working. A value of 3 or more counts as high.
    High power with **low** interest means *keep satisfied*; low power with **high** interest means *keep informed*. Two answers
    are swapped. Repair the function so that the program prints `keep satisfied` for a bank director with power 5 and interest 2.
  language: python
  starter: |
    def way_of_working(power, interest):
        if power >= 3 and interest >= 3:
            return "manage closely"
        if power >= 3:
            return "keep informed"
        if interest >= 3:
            return "keep satisfied"
        return "monitor"

    print(way_of_working(5, 2))
  expectedOutput: "keep satisfied"
  hint: "The second if is reached only when power is high and interest is low. Which text belongs there?"
  solution: |
    def way_of_working(power, interest):
        if power >= 3 and interest >= 3:
            return "manage closely"
        if power >= 3:
            return "keep satisfied"
        if interest >= 3:
            return "keep informed"
        return "monitor"

    print(way_of_working(5, 2))
---

## Why it matters

Nodi Clinic, a fictional clinic in Khulna, wants online appointment booking. The owner and the software company agree on
everything in two meetings. On the first day the receptionist, Shirin, has a patient on the phone, a patient at the desk and
an online booking for the same 10:15 slot. Nobody had asked her. She could have told them in five minutes that she always
keeps two slots free for emergencies.

Requirements do not lie around waiting to be collected. They sit in people's heads, in habits, in old forms and in the
exceptions nobody mentions. Getting them out is called **elicitation**, and it begins with knowing whom to ask.

## The simple explanation

A **stakeholder** is a person or group with a relationship to the change, the need or the solution. To find them, ask five
questions: Who asked for this? Who pays or decides? Who will use it? Whose work changes because of it? Who can stop it (law,
security, a partner)? Then ask each of them: *"Who else should I talk to?"*

**Plan your attention** with two simple estimates, power (can this person change or stop it?) and interest (how much does it
touch them?). And write down who does what in a **RACI** matrix: **R**esponsible does the work, **A**ccountable answers for the
result (exactly one), **C**onsulted gives input before, **I**nformed hears about it after.

| Task | Owner | Doctor | Receptionist | Analyst |
|---|---|---|---|---|
| Decide the booking rules | A | C | C | R |
| Test the booking page | I | C | R | A |

**Choose the technique by the question you have:**

| Technique | Good for | Watch out |
|---|---|---|
| Interview | Details, opinions, sensitive topics | One person's view; what people *say* they do |
| Workshop | Agreement between groups, a shared process | The loudest voice; needs a goal and a facilitator |
| Observation | Real work, workarounds, exceptions | People behave differently when watched; explain why you are there |
| Document analysis | Forms, rules, contracts, old reports | Documents can be out of date |
| Survey | Many people, simple questions | Poor for "why"; who did not answer? |
| Data | Checking a claim | Shows what happened, not why |

Never rely on only one. An interview tells you what should happen, observation shows what does happen, and data tells you how
often.

**In an interview**, start with an open question about a real case, listen, and follow with "What happens if...?". Avoid
**leading questions** ("Wouldn't it be better if...?"). Close by repeating what you understood and by agreeing on the next step.

## Real-world analogy

A wedding cook who asks only the father of the bride gets a menu. A good cook also asks the grandmother (who cannot eat
chilli), the hall manager (the gas is turned off at 10 pm) and the person who will serve (there are 300 plates, not 400). Then
he visits the kitchen and sees that one stove is broken.

The father pays and decides, so his voice weighs most. But the wedding fails at the stove. Power tells you who decides; it
does not tell you who knows.

## Visual explanation

```text
  POWER
   high |  KEEP SATISFIED            |  MANAGE CLOSELY
        |  bank for card payments    |  clinic owner
        |  short, regular updates    |  senior doctor
        |                            |  decide together, meet weekly
        +----------------------------+-----------------------------
        |  MONITOR                   |  KEEP INFORMED
        |  neighbouring pharmacy     |  receptionist, patients
   low  |  check now and then        |  interview, observe, show early
        +----------------------------+-----------------------------
           low                          high                INTEREST
```

This map is a planning aid, not a ranking of people, and it changes over time. Keep it private: nobody enjoys finding their
name under "low power". Look twice at the lower right corner. Those people rarely sit in the meeting and usually know the most.

## Code example

A stakeholder list can live in a spreadsheet. This version sorts it into the map and also shows a gap that is easy to miss:
people with high interest whom nobody has spoken to yet.

```python
# name, power 1-5, interest 1-5, already interviewed?
stakeholders = [
    ("Clinic owner", 5, 5, True),
    ("Senior doctor", 4, 4, True),
    ("Receptionist Shirin", 2, 5, False),
    ("Patients", 2, 4, False),
    ("Payment bank", 4, 1, False),
    ("Pharmacy next door", 1, 2, False),
]

def way_of_working(power, interest):
    if power >= 3 and interest >= 3:
        return "manage closely"
    if power >= 3:
        return "keep satisfied"
    if interest >= 3:
        return "keep informed"
    return "monitor"

for name, power, interest, done in stakeholders:
    print(f"{name:<20} {way_of_working(power, interest)}")

to_ask = [name for name, _, interest, done in stakeholders if interest >= 3 and not done]
print("Talk to next:", ", ".join(to_ask))
```

## Step-by-step walkthrough

1. Each line holds a name, two estimates and whether you have spoken. The numbers are **your judgement**; write the reason
   beside them in your own notes.
2. `way_of_working` checks both high first, then only power, then only interest. The order replaces a drawing.
3. The last two lines ignore power on purpose. They print `Talk to next: Receptionist Shirin, Patients`, the two groups that
   nobody had invited to the first meetings.

So you interview Shirin. These are good notes: every line is marked as **F**act, **O**pinion or **I**dea, with a question to
follow up.

```text
INTERVIEW  Shirin, reception, 30 min, at her desk             Goal: how is a slot given today?
Q: Walk me through the last booking you took.
F  Writes name and phone in the red book, one line per slot, 4 slots per hour.
F  Keeps the 10:15 and 16:15 slots empty for emergencies. Not written anywhere.
F  A patient under 18 needs a guardian's phone number.
O  "Half of the online patients will not come."               -> check: missed slots last month?
I  Send a reminder the evening before.
Seen while waiting: she turned one page back three times to look for free slots.
Open: Who may use an emergency slot? -> ask the senior doctor
Repeated back to her and confirmed. Next: she sees the first draft on Sunday.
```

The two reserved slots are a business rule that no document contains. You got it because you asked for a real case at the
place where it happens.

## Another worked example

People are not lying when they are wrong; they remember the normal case. At a school, the office says: "We can send the results
by e-mail, we have an address for every student." Before you write that into a requirement, check it with data.

```sql dataset=school
SELECT grade,
       COUNT(*)                 AS students,
       COUNT(email)             AS with_email,
       COUNT(*) - COUNT(email)  AS missing
FROM students
GROUP BY grade
ORDER BY grade;
```

What is new here:

* **Data tests a claim.** `COUNT(*)` counts all rows, `COUNT(email)` only those with a value. In total 7 of 20 students have
  no e-mail address.
* **The pattern explains the claim.** The missing ones are mainly in the lower grades: both students in grade 6 and one of two
  in grade 7 have none, while grades 11 and 12 are complete. The clerk works with the older students, so her answer was honest.
* **Bring it back as a question,** not as a victory: "I counted seven students without an address, mostly in the lower grades.
  How do you reach those families today?" You may hear about a phone list that nobody had mentioned.
* **The requirement changes.** "Send results by e-mail" becomes "inform every family", and now SMS and paper are options too.

**When people want different things**, look for the interest behind the position. The doctor says "at most 20 patients a day",
the owner says "at least 30". Asked why, the doctor needs ten minutes per consultation and the owner needs to cover the rent.
Now a third option exists: short follow-up visits in a separate hour. If no option fits both, write down the options with their
effects and let the **accountable** person decide. Note who decided, when and why.

## Common mistakes

* **Talking only to managers.** They describe the process as designed. Visit the desk where it runs.
* **Leading questions.** "You would like a mobile app, wouldn't you?" always gets a yes, and tells you nothing.
* **Mixing fact and opinion in the notes.** "Half will not come" becomes a requirement three weeks later, although nobody ever
  counted.
* **A workshop without a goal.** "Let us discuss booking" ends in a chat. "At 12:00 we have agreed on the rules for cancelling"
  does not.
* **Deciding the conflict yourself.** Your job is to make the options clear, not to win. The accountable person decides.
* **Promising in the interview.** "Yes, we will build that" is remembered. "I will write that down as an idea" is honest.
* **Forgetting to go back.** People who told you something and never heard from you again will not tell you more.

## Try it yourself

1. **Find the missing people.** A shop introduces cash on delivery. The list says owner, web developer, customer. Add four
   stakeholders. *Expected:* for example the rider who carries cash, the accountant, the warehouse and the courier company; each
   with the reason why their work changes.
2. **Repair the questions.** Rewrite as open questions: "Is the system slow?", "Do you want more reports?", "Don't you think the
   form is too long?" *Expected:* three questions that cannot be answered with yes or no, and at least one that starts with "Tell
   me about the last time...".
3. **Move the line.** In the code example change Shirin's interview flag to `True`. *Expected:* the last line is
   `Talk to next: Patients`. Then write down how you would reach patients: whom, where, with which technique.

Practise the opening question aloud. It feels strange once and natural after the third time.

## Mini assignment

Choose a change in a place you know: a college library, a mosque committee, a small shop. Make a list of at least eight
stakeholders with power and interest, a RACI matrix for three tasks (exactly one A per row), and an interview guide with a goal,
five open questions and a closing. Then really interview **one** person for 20 minutes. Write notes marked F, O and I, and check
**one** of the opinions with a count or an observation.

Finish with two sentences: what did you learn that you would never have guessed at your desk, and whom do you have to ask next?

## Summary

* Stakeholders are people or groups with a relationship to the change, the need or the solution; ask everyone who else to ask.
* Power and interest help you plan attention, and RACI makes clear who does, decides, advises and is informed.
* Pick techniques by the question, and combine them: what people say, what you see, what the data shows.
* Open questions about real cases bring out hidden rules. Mark notes as fact, opinion or idea, and confirm them.
* In a conflict, look for the interest behind the position, show the options, and let the accountable person decide.
* Next you will turn all these notes into **good requirements**.
