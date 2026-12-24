---
id: pm-charter-stakeholders
title: "Charter and Stakeholders"
module: pm-charter-stakeholders
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [pm-lifecycles]
objectives:
  - "Write a one-page charter with a measurable goal, limits and clear authority."
  - "Recognise a weak goal and turn it into one that can be checked."
  - "Build a stakeholder register and sort people by power and interest."
  - "Plan how to win over a stakeholder who is against the project."
challenges: [pm-charter-stakeholders-ch-grid-bug, pm-charter-stakeholders-ch-weak-charter]
quiz:
  - type: choice
    question: "What does a project charter do?"
    options:
      - "It lists every task with its start and end date"
      - "It officially starts the project and gives the project manager authority to use people and money within limits"
      - "It describes every screen of the future system"
      - "It replaces the contract with the supplier"
    answer: 1
    explanation: "The charter authorises the project. Tasks belong in the schedule, screens in the requirements, and legal terms in the contract."
  - type: choice
    question: "Which goal can be checked at the end of the project?"
    options:
      - "Make admission modern and user-friendly"
      - "Improve the parents' experience significantly"
      - "Use the latest technology for admission"
      - "For the January admission, at least 80% of applications arrive online, and none is entered twice"
    answer: 3
    explanation: "It has a measure, a target and a time. With the other three, two people could look at the same result and disagree honestly."
  - type: choice
    question: "The chairman of a company has a lot of power and little interest in your project. What fits best?"
    options:
      - "Keep him satisfied: short, rare, reliable information and no surprises"
      - "Invite him to the daily team meeting"
      - "Leave him out, since he does not care"
      - "Send him the full technical documentation each week"
    answer: 0
    explanation: "He can stop the project with one phone call, but he does not want details. Brief him in a few lines and involve him when his decision is needed."
  - type: output
    question: "What does this print?"
    code: |
      power = 2
      interest = 5
      if power >= 4 and interest >= 4:
          print("manage closely")
      elif power >= 4:
          print("keep satisfied")
      elif interest >= 4:
          print("keep informed")
      else:
          print("monitor")
    answer: "keep informed"
    explanation: "Power is below 4, so the first two conditions are False. Interest is 5, so the third branch runs."
  - type: choice
    question: "The charter says 'Sponsor: the management team'. What is the problem?"
    options:
      - "None, because more sponsors mean more support"
      - "A management team is not allowed to read charters"
      - "When a decision is needed, nobody in particular has to make it"
      - "The project manager should be the sponsor"
    answer: 2
    explanation: "Shared responsibility for decisions often means none. Name one person. That person may of course ask the others."
  - type: output
    question: "What does this print?"
    code: |
      people = [("Guard", 1), ("Principal", 5), ("Teacher", 2)]
      people.sort(key=lambda p: p[1], reverse=True)
      print(people[0][0])
    answer: "Principal"
    explanation: "The list is sorted by the number, largest first. The first entry is ('Principal', 5), and its first part is the name."
  - type: choice
    question: "The office clerk who has kept the admission register for 20 years speaks badly about the new system. What is a good first step?"
    options:
      - "Ask the principal to forbid the criticism"
      - "Talk to him, find out what he is afraid of losing, and use what he knows about the special cases"
      - "Avoid him until the system is running"
      - "Describe him as a problem in the weekly report to everyone"
    answer: 1
    explanation: "Resistance often contains information: a real risk, a forgotten rule, or fear for one's position. You can only react to it once you have heard it."
exercise:
  prompt: >
    The program sorts stakeholders by power and interest (1 = low, 5 = high). At the moment only a 5 counts as high,
    so the accountant, who approves every payment, ends up under "keep informed". Change ONE number so that 4 and 5 both count
    as high.
  language: python
  starter: |
    HIGH = 5

    people = [("Principal", 5, 5), ("Accountant", 4, 5), ("Parents", 2, 5)]

    for name, power, interest in people:
        if power >= HIGH and interest >= HIGH:
            action = "manage closely"
        elif power >= HIGH:
            action = "keep satisfied"
        elif interest >= HIGH:
            action = "keep informed"
        else:
            action = "monitor"
        print(name, "->", action)
  expectedOutput: |
    Principal -> manage closely
    Accountant -> manage closely
    Parents -> keep informed
  hint: "The limit is written once, at the top, so that you only have to change it in one place."
  solution: |
    HIGH = 4

    people = [("Principal", 5, 5), ("Accountant", 4, 5), ("Parents", 2, 5)]

    for name, power, interest in people:
        if power >= HIGH and interest >= HIGH:
            action = "manage closely"
        elif power >= HIGH:
            action = "keep satisfied"
        elif interest >= HIGH:
            action = "keep informed"
        else:
            action = "monitor"
        print(name, "->", action)
---

## Why it matters

"Everybody knows what this project is about." If you hear that sentence, ask three people separately. The principal will say
"no more queues at the gate", the accountant "no more missing fees", and the IT teacher "finally a proper database". Each of
them will judge the result by a different goal, and two of them will be disappointed.

A **charter** makes the differences visible on day one, when they cost a conversation. A **stakeholder map** shows whose
conversation you must not forget. Together they take a day or two. Without them, the same arguments arrive in month four,
with a deadline attached.

## The simple explanation

A **project charter** is a short document that officially starts a project. It says why the project exists, what must be
true at the end, which limits apply, and who has the authority to do what. The **sponsor** signs it: the person who provides
the money and wants the result.

One page is usually enough. It answers these questions:

* **Why?** The problem or chance, in two or three sentences.
* **What is success?** Goals that can be measured, with a number and a date.
* **What is in, and what is out?** Only the big blocks. The details follow in the scope.
* **Which limits?** Budget, dates that cannot move, rules.
* **Which big risks and assumptions** do we already know?
* **Who decides what?** The sponsor, the project manager, and the limit up to which the project manager decides alone.

A good goal can be checked by someone who was not there. "Better service" cannot. "On an admission day, a parent waits at
most 10 minutes" can.

A **stakeholder** is anyone who can affect the project, is affected by it, or believes they are. That includes the people who
use the result, pay for it, approve it, lose something through it, or can stop it. You collect them in a **stakeholder
register** and ask two things about each: how much **power** do they have over the project, and how much **interest**?

| | Low interest | High interest |
|---|---|---|
| **High power** | Keep satisfied | Manage closely |
| **Low power** | Monitor | Keep informed |

## Real-world analogy

Before a family opens a restaurant together, somebody should write down on one page: what kind of restaurant, how much money,
who signs the lease, and up to what amount the cook may shop without asking. It feels unnecessary among relatives. It is
much more unpleasant to discuss it for the first time after the cook has bought an oven for three lakh taka.

The stakeholder map is the list of people you talk to before you open: the landlord, the neighbours who will smell the
kitchen, and the grandmother. She has no share in the business, but nobody does anything against her will.

## Visual explanation

The power and interest grid for a school admission project:

```text
 POWER
  high |  KEEP SATISFIED         |  MANAGE CLOSELY
       |  chairman of the board  |  principal (sponsor)
       |                         |  accountant
       |-------------------------+--------------------------
       |  MONITOR                |  KEEP INFORMED
       |  neighbouring school    |  parents, class teachers
  low  |                         |  office clerk (*)
       +-----------------------------------------------------
          low                                 high   INTEREST

 (*) little formal power, but he knows every special case
```

A position in the grid is an estimate, not a verdict. People move: the chairman becomes very interested on the day a
newspaper calls.

## Code example

With six stakeholders you do not need a program. With forty in a city-wide project, a small one keeps the list honest.
The scores from 1 to 5 come from you and your team.

```python
HIGH = 4

# name, power, interest
stakeholders = [
    ("Principal (sponsor)", 5, 5),
    ("Chairman of the board", 5, 2),
    ("Accountant", 4, 5),
    ("Office clerk", 2, 5),
    ("Parents", 2, 5),
    ("Neighbouring school", 1, 2),
]

def action(power, interest):
    if power >= HIGH and interest >= HIGH:
        return "manage closely"
    if power >= HIGH:
        return "keep satisfied"
    if interest >= HIGH:
        return "keep informed"
    return "monitor"

stakeholders.sort(key=lambda s: s[1] + s[2], reverse=True)
for name, power, interest in stakeholders:
    print(f"{name:22} {action(power, interest)}")
```

It prints:

```text
Principal (sponsor)    manage closely
Accountant             manage closely
Chairman of the board  keep satisfied
Office clerk           keep informed
Parents                keep informed
Neighbouring school    monitor
```

## Step-by-step walkthrough

1. `HIGH = 4` is the border between low and high. It is written once, so the whole team uses the same rule.
2. Each line of the list holds a name and two scores. Discuss the scores with one or two people who know the organisation, and
   keep the list private. Nobody likes to read that they have "low power".
3. `action` checks the strictest case first: both values high. Only then does it look at the single ones. If neither is
   high, the last line returns "monitor".
4. `sort` puts the people with the highest sum at the top. That is where your time goes first.
5. `{name:22}` fills the name up to 22 characters, so that the second column stands straight.

The program cannot see one thing: the clerk. By the numbers he is only to be "kept informed". In reality he is the only
person who knows how the school handles a child whose birth certificate is missing. The grid is where your thinking
starts, and you may overrule it.

## Another worked example

Here is the finished charter for the project. Read it as the sponsor: could you sign it?

```text
PROJECT CHARTER                    Shapla Model School (fictional)
Project      Online admission for classes 6 to 9
Why          Last January, parents queued for up to four hours, and
             212 of 1,900 forms had to be typed in twice.
Goals        1. In the January admission, at least 80% of the
                applications arrive online.
             2. No form is typed in twice.
             3. A parent at the school desk waits at most 10 minutes.
In           Form, document upload, admission list, admit card, help desk
Out          Fee payment, class routine, website redesign
Limits       12,00,000 taka. Opens 1 January, date is printed.
Assumptions  The list of required documents is final by 15 October.
Main risks   Slow internet in the exam week; many parents have no email.
Authority    Sponsor: Principal Rehana Sultana. Decides on goals,
             budget and dates.
             Project manager: Tareq Aziz. Leads the team of 4, may
             spend up to 50,000 taka per case and swap items of equal
             size inside the scope.
Signed       R. Sultana, 12 September
```

The office clerk, Mr Mannan, is openly against it. The project manager compares where people stand with where the project needs
them:

| Stakeholder | Today | Needed | Next step |
|---|---|---|---|
| Principal | Leading | Leading | Meeting every second Thursday, 20 minutes |
| Accountant | Neutral | Supportive | Show the daily list she would receive |
| Mr Mannan | Resistant | Supportive | Ask for his special cases, let him test the desk screen |
| Parents | Unaware | Supportive | Notice in Bangla, phone number for help |

What is new here:

* The goals have numbers, and the numbers come from last year. Without the "before" figure (212 forms), nobody could prove an
  improvement.
* **Out** is as valuable as **In**. "Fee payment" is there because two people expected it.
* The authority has an amount. A project manager who must ask about every 5,000 taka is slow, and one without a limit is a risk
  for both sides.
* The register does not label Mr Mannan as "difficult". It names a gap between today and needed, plus a step. In the first
  talk he mentioned three rules that nobody had told the team, and since then he has been testing the desk screen.

## Common mistakes

* **A goal without a measure.** "User-friendly", "modern" and "fast" are wishes. Ask: "How would we notice?"
* **Two sponsors or none.** If nobody has to decide, you will wait. Name one person.
* **Writing the charter alone and mailing it.** The value lies in the conversation. Go through it with the sponsor line by line.
* **Listing only friendly people.** Those who lose something, such as a routine, influence or overtime pay, belong on the list too.
* **A register that is made once.** New people arrive, interest changes. Look at it every few weeks.
* **Confusing title and power.** The assistant who fills the director's calendar can speed up or slow down your project.

## Try it yourself

1. **Repair the goal.** Rewrite "Make the clinic's service faster" so that it can be checked. *Expected:* a measure, a target
   and a time, for example "From March, 9 of 10 patients see a doctor within 30 minutes of their appointment".
2. **Another border.** In the code example set `HIGH = 5`. Who moves? *Expected:* only the accountant, from "manage closely" to
   "keep informed", because her power is 4.
3. **Who is missing?** An online shop introduces a new delivery app for its riders. The list contains the owner, the developers and
   the customers. Name two missing stakeholders. *Expected:* the riders themselves, and for example the warehouse staff or the
   support team that answers "where is my parcel?".

If a goal still sounds nice but cannot fail, it is not a goal yet.

## Mini assignment

Write a one-page charter for a real or invented project, using the headings of the example: Why, Goals, In, Out, Limits,
Assumptions, Main risks, Authority. At least two goals need a number and a date, and "Out" needs at least three entries. Then list
eight stakeholders with power and interest from 1 to 5, and choose the most sceptical one. Write down what this person could lose
through the project and which question you would ask in your first conversation.

## Summary

* The charter officially starts the project: reason, measurable goals, limits and authority on about one page.
* A goal is good if an outsider could check it later. Measure the situation before you change it.
* One named sponsor decides. The project manager's authority has a limit in money and scope.
* Stakeholders are all who affect the project or are affected by it. Power and interest show where your attention goes first.
* Resistance is information. Ask what someone knows and what they fear to lose.
* Next you will turn the big blocks of the charter into a precise scope and a work breakdown structure.
