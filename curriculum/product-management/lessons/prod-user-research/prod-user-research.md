---
id: prod-user-research
title: "User Research and Interviews"
module: prod-user-research
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [prod-intro]
objectives:
  - Choose a research method that fits the question you need to answer.
  - Write interview questions about past behaviour and avoid leading the person.
  - Explain what a small sample can and cannot tell you.
  - Turn raw notes into themes, an insight and a next decision.
challenges: [prod-user-research-ch-how-many-interviews, prod-user-research-ch-read-transcript]
quiz:
  - type: choice
    question: Which interview question is most likely to give you reliable information?
    options:
      - "\"Would you use an app that reminds you about your appointment?\""
      - "\"Do you agree that waiting at the clinic is frustrating?\""
      - "\"Tell me about the last time you went to a clinic. What happened from the moment you decided to go?\""
      - "\"How much would you pay each month for faster service?\""
    answer: 2
    explanation: It asks for one real event in the past and lets the person tell it. The others ask for a prediction, put an opinion in the person's mouth, or ask for a price nobody has had to pay.
  - type: choice
    question: You already know that 30% of parents leave the admission form on page 3. You want to understand why. Which method fits best?
    options:
      - "A survey with 2,000 parents asking them to rate the form from 1 to 5"
      - "Watching six to eight parents fill in page 3 and asking what they are thinking"
      - "Counting again next month to see whether 30% was correct"
      - "Asking the head teacher why parents leave"
    answer: 1
    explanation: The number tells you where and how many. Observation tells you why. A rating gives another number, and the head teacher can only guess.
  - type: output
    question: A problem affects half of the users. What is the chance that three interviews all miss it?
    code: |
      miss_once = 0.5
      miss_all = miss_once ** 3
      print(miss_all)
    answer: "0.125"
    explanation: Each interview misses the problem with a chance of 0.5, and 0.5 x 0.5 x 0.5 = 0.125. So three interviews find it at least once with a chance of 0.875.
  - type: output
    question: The same person complained four times. What does this print?
    code: |
      notes = ["P1", "P1", "P1", "P1", "P2"]
      print(len(notes), len(set(notes)))
    answer: "5 2"
    explanation: There are five notes but only two different people. set() keeps each name once. Report people, not notes, otherwise one talkative person looks like a crowd.
  - type: choice
    question: You interviewed only people who still use the app every week. Which conclusion is NOT supported?
    options:
      - "Some active users find the search confusing"
      - "Some active users share one phone in the family"
      - "People leave the app because of the price"
      - "Active users describe the app as a daily habit"
    answer: 2
    explanation: People who left were never in the room, so they cannot tell you why they left. This is survivorship bias. Interview people who stopped using the app as well.
  - type: choice
    question: Six of eight shopkeepers said they mistype phone numbers. What may you write in the report?
    options:
      - "\"75% of our shopkeepers mistype phone numbers.\""
      - "\"Six of the eight shopkeepers we spoke to had mistyped a number recently. We should check the transfer data to see how common it is.\""
      - "\"Most shopkeepers in Bangladesh mistype phone numbers.\""
      - "\"Eight interviews are too few, so we learned nothing.\""
    answer: 1
    explanation: Eight people chosen by you cannot give a percentage for everyone, but they do show that the problem is real and worth measuring. State the count and the next step.
  - type: choice
    question: Which of these is an insight, not just an observation?
    options:
      - "\"P4 wrote the number on her hand.\""
      - "\"Five people sent money twice this month.\""
      - "\"Shopkeepers check a transfer by phoning the receiver because the app's message looks the same for 'sent' and 'arrived', so they do not trust it.\""
      - "\"The screen has too many colours.\""
    answer: 2
    explanation: An insight connects behaviour with its reason and points to a decision. The first two are observations and the last one is an opinion.
exercise:
  prompt: >
    The program counts how often each problem was mentioned, so one talkative person makes a problem look common. Change
    it so that it counts **different people** per problem. You only need to change what is stored: use the person instead
    of a running number. The correct output is `wrong number: 3` and then `slow app: 1`.
  language: python
  starter: |
    notes = [("P1", "slow app"), ("P1", "slow app"), ("P1", "slow app"), ("P1", "slow app"),
             ("P1", "wrong number"), ("P2", "wrong number"), ("P3", "wrong number")]
    people = {}
    for number, (person, problem) in enumerate(notes):
        people.setdefault(problem, set()).add(number)
    for problem in sorted(people, key=lambda p: -len(people[p])):
        print(f"{problem}: {len(people[problem])}")
  expectedOutput: |
    wrong number: 3
    slow app: 1
  hint: The set keeps every different value once. At the moment you add the number of the note, which is always different. Add the person instead.
  solution: |
    notes = [("P1", "slow app"), ("P1", "slow app"), ("P1", "slow app"), ("P1", "slow app"),
             ("P1", "wrong number"), ("P2", "wrong number"), ("P3", "wrong number")]
    people = {}
    for number, (person, problem) in enumerate(notes):
        people.setdefault(problem, set()).add(person)
    for problem in sorted(people, key=lambda p: -len(people[p])):
        print(f"{problem}: {len(people[problem])}")
---

## Why it matters

Every product decision rests on a belief about people: "parents want this", "shopkeepers would pay for that". If the
belief is wrong, the plan built on it is wrong too, and you find out after the launch, when changes are expensive. A few
honest conversations are the cheapest way to find out earlier.

But conversations can also mislead you. People are polite. They say "nice idea" and never open the app again. Research is
the skill of asking so that you hear what *is*, not what you hoped for.

## The simple explanation

Different questions need different methods:

| You want to know | Good method | What it gives | What it cannot give |
|---|---|---|---|
| What problems do people have? | Interviews, visiting their workplace | Stories, reasons, surprises | Percentages |
| Can they use our design? | Usability test, 5-8 people per user group | Where people get stuck | How many will buy |
| How many people do this? | Product data, SQL | Counts and trends | Reasons |
| How common is an opinion or habit? | Survey with a fair sample | Proportions | Things you forgot to ask |

Interviews and tests are **qualitative**: they answer *why* and *how*. Data and surveys are **quantitative**: they answer
*how many*. Good teams move between the two.

The most important rule for interviews: **ask about the past, not about the future.** People describe last Tuesday quite
well. They predict their own behaviour badly.

| Weak question | What goes wrong | Better question |
|---|---|---|
| "Would you use this feature?" | Politeness, a guess about the future | "When did this last happen? What did you do?" |
| "Don't you find the form too long?" | You gave the answer yourself | "Tell me how you filled in the form." |
| "How often do you save money?" | People describe the person they want to be | "What happened with your income last month?" |
| "Do you want speed or low cost?" | Two boxes, and the truth may be a third | "How did you choose the service you use now?" |

After an answer, the best tools are small: "What happened then?", "Why was that a problem?", "Can you show me?" and
silence. Count to three before you speak. The most useful sentence often arrives in the second second.

## Real-world analogy

A good interviewer works like someone who investigates a road accident. She does not ask the witness, "The bus was too
fast, wasn't it?" She asks, "Where were you standing? What did you see first? And then?" She speaks to several witnesses
from different corners of the road, because each saw only a part. She writes down what was *said* separately from what she
*thinks*. Only when the stories agree, or disagree in an interesting way, does she write a conclusion.

If she interviews only the friends of the driver, her notes will be neat, detailed and useless.

## Visual explanation

From conversations to a decision, one level at a time:

```text
   DECISION      "Test a big 'arrived' message this month"
      ^
   INSIGHT       behaviour + reason: they call the receiver because
      ^          "sent" and "arrived" look the same
   THEME         unclear status: 5 of 8 people
      ^
   NOTE          P3: "I phone my cousin every time, just to be sure"
      ^
   INTERVIEW     8 people, one guide, one event from last week each

   Climb step by step. Jumping from one NOTE to a DECISION is the classic mistake.
```

## Code example

You interviewed five users of the invented wallet Nouka Pay and gave each note a short tag. The program compares two ways
of counting.

```python
# (person, tag) - one line for every note
notes = [
    ("P1", "unclear status"), ("P1", "unclear status"), ("P1", "unclear status"),
    ("P1", "unclear status"), ("P2", "wrong number"), ("P3", "wrong number"),
    ("P4", "wrong number"), ("P4", "unclear status"), ("P5", "shares a phone"),
]

everyone = {person for person, tag in notes}
people = {}
mentions = {}
for person, tag in notes:
    mentions[tag] = mentions.get(tag, 0) + 1
    people.setdefault(tag, set()).add(person)

for tag in sorted(people, key=lambda t: -len(people[t])):
    print(f"{tag}: {len(people[tag])} of {len(everyone)} people, {mentions[tag]} mentions")
```

It prints:

```text
wrong number: 3 of 5 people, 3 mentions
unclear status: 2 of 5 people, 5 mentions
shares a phone: 1 of 5 people, 1 mentions
```

## Step-by-step walkthrough

1. Every note is a pair: who said it, and a tag of two or three words. Tags are written *after* the interviews, when you
   can see what repeats.
2. `everyone` collects each person once, because the braces make a **set**, a group without repeats.
3. `mentions` counts notes. `people` keeps a set of names for each tag.
4. Sorting by the number of people puts "wrong number" first. By mentions, "unclear status" would win with 5, but four of
   those five come from P1 alone.
5. Neither number is a percentage of all users. They tell you which theme to study next.
6. Do not throw away the line with one person. "Shares a phone" may be rare in this group and still be a privacy problem
   for thousands of families. Rare and serious is a different category from rare and small.

The report line is then: *"Three of five people had sent money to a wrong number. Next: check in the data how many
transfers are followed by a complaint within a day."*

## Another worked example

"How many people should I interview?" There is no magic number, but a little arithmetic helps. If a problem affects a share
`p` of your users, one interview misses it with the chance `1 - p`. Then `n` interviews all miss it with the chance
`(1 - p)` multiplied by itself `n` times. The rest is your chance to hear about it at least once.

```python
sizes = [3, 5, 8, 12]
print("affects   " + "".join(f"n={n:<5}" for n in sizes))
for share in [0.30, 0.10, 0.05]:
    line = f"{share:>4.0%}      "
    for n in sizes:
        heard = 1 - (1 - share) ** n
        line += f"{heard:<7.0%}"
    print(line.rstrip())
```

```text
affects   n=3    n=5    n=8    n=12
 30%      66%    83%    94%    99%
 10%      27%    41%    57%    72%
  5%      14%    23%    34%    46%
```

What is new here:

* Five interviews have a good chance to reveal a problem that touches 30% of people. For a problem that touches 5%, even
  twelve interviews fail more often than they succeed.
* So a small sample is a good tool to **discover common problems** and a bad tool to **prove that a problem does not exist**.
* The calculation assumes that people were chosen fairly and that they speak openly. If you interview only your cousins,
  no value of `n` will help.
* Mixing groups changes the plan. Garment merchandisers and factory supervisors have different days, so take about five
  to eight people from *each* group instead of eight in total.

Here is a filled-in interview guide for the same topic:

| Part | Minutes | Questions |
|---|---|---|
| Welcome | 3 | "We want to learn how you work. There are no wrong answers. May I take notes? You can stop at any time." |
| Warm-up | 5 | "What did you do in the shop yesterday?" |
| The event | 20 | "Tell me about the last time you sent money for the shop. What happened first? And then? Show me, please." |
| The problem | 7 | "What was the hardest part? What did you do about it? What did it cost you?" |
| Close | 5 | "What did I forget to ask? Whom else should I talk to?" |

## Common mistakes

* **Pitching instead of asking.** As soon as you show your idea, people start to be kind to you. Keep the idea until the
  last five minutes, or leave it out.
* **Interviewing the easy people.** Colleagues, friends and your happiest customers are quick to reach and very different
  from the rest. Plan for new users, people who left, and people who use a notebook instead.
* **Confirmation bias.** You notice the two quotes that support your plan and forget the six that do not. Write down
  before you start: "I would change my mind if I heard ..."
* **Taking a solution as an answer.** "Add a big red button" is a clue. Ask, "What would the button help you to do?"
* **Turning eight people into a percentage.** Write "6 of 8 people", never "75% of users".
* **Forgetting consent and privacy.** Ask before you record, store as few personal details as possible, use P1 and P2
  instead of names, and be extra careful with health, money and children.

## Try it yourself

Three short drills. Say your question aloud before you write it down. Leading questions are easier to hear than to see.

1. **Repair a question.** Rewrite "Wouldn't it be great to see your child's results in an app?" *Expected:* something like
   "How did you learn about your child's last result? What did you do then?" It is about the past and holds no opinion.
2. **Choose the method.** (a) Why do patients miss appointments? (b) How many missed one in March? (c) Do they understand
   the new reminder text? *Expected:* (a) interviews, (b) clinic data, (c) a usability test.
3. **Do the arithmetic.** A problem affects 20% of users. What is the chance to hear it at least once in 5 interviews?
   Change the numbers in the second program. *Expected:* about 67%.

If your repaired question can be answered with "yes" or "no", open it once more with "Tell me about ..." or "How did ...".

## Mini assignment

Interview two people about one ordinary task: paying a bill, booking a doctor, or buying a bus ticket. Use the guide above
and change only the middle part. Take notes in their own words. Then write one page with:

* three notes, each with P1 or P2 in front;
* one theme that appeared with both people, or one clear contradiction;
* one insight in the form "They do ... because ...";
* one thing you believed before and now doubt;
* the next question you would check with data.

Afterwards, count how many of your questions were closed or leading. Be honest. Everybody has some, and the number falls
with practice.

## Summary

* Interviews and tests explain **why**. Data and surveys tell you **how many**. Use both.
* Ask about the last real event, not about a possible future. Then ask "what happened then?" and wait.
* Small samples discover common problems. They give no percentages and cannot prove that a problem is absent.
* Count people, not mentions, and keep rare but serious findings.
* Climb from note to theme to insight to decision.
* Next you will turn what you learned into something a team can use every day: **personas, jobs and journeys**.
