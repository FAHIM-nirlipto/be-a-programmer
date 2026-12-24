---
id: prod-ux-prototyping
title: "UX, Prototypes and Usability Tests"
module: prod-ux-prototyping
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [prod-prd-stories]
objectives:
  - Draw a user flow and choose a prototype that is just good enough for the question.
  - Write test tasks that do not give the answer away.
  - Run a usability test with five people and stay quiet at the right moments.
  - Turn observations into a ranked list of problems and a clear decision.
challenges: [prod-ux-prototyping-ch-problem-ranking, prod-ux-prototyping-ch-test-script]
quiz:
  - type: choice
    question: You want to know whether patients understand the order of the booking steps. Which prototype do you need?
    options:
      - "A finished design in the final colours, with animations and real photos"
      - "Paper sketches or simple grey screens that can be clicked through"
      - "A working app with a database for a small group"
      - "A written description of each screen"
    answer: 1
    explanation: The question is about order and words, and grey boxes can answer it. A finished design costs more, and people then talk about colours instead of the way through.
  - type: choice
    question: Which task is best for a usability test of a booking app?
    options:
      - "\"Tap 'Book', then choose the skin doctor and confirm.\""
      - "\"Please look around in the app and tell us what you think of it.\""
      - "\"Would you use this app to book an appointment for your family?\""
      - "\"Your son has had a rash since yesterday. Get him an appointment for tomorrow.\""
    answer: 3
    explanation: It gives a situation and a goal, but no words from the screen and no path. The first task reads the solution aloud. The other two collect opinions and no behaviour.
  - type: output
    question: If one person finds a certain kind of problem with a chance of 31%, how many percent do five people find together? What does this print?
    code: |
      chance = 0.31
      missed_by_all = (1 - chance) ** 5
      print(f"{1 - missed_by_all:.0%}")
    answer: "84%"
    explanation: Each person misses it with 69%. All five miss it with 0.69 to the power of 5, about 16%. The 31% is an average that Jakob Nielsen and Thomas Landauer found in their projects. Your product can be different.
  - type: choice
    question: A participant stares at the screen and asks, "Do I have to press here?" What do you say?
    options:
      - "\"Yes, exactly, just press there.\""
      - "\"No, look a little further up.\""
      - "\"What would you do if I were not here?\""
      - "\"Do not worry, most people have trouble with this screen.\""
    answer: 2
    explanation: At home, nobody will answer. If you help too early, the problem disappears from your notes and stays in the product. Give the question back kindly, wait, and help only when the person is really stuck.
  - type: output
    question: Five people did a task. What does this print?
    code: |
      results = ["ok", "help", "ok", "gave up", "ok"]
      alone = results.count("ok")
      print(f"{alone} of {len(results)}")
    answer: "3 of 5"
    explanation: Only success without help counts, because users at home have no helper. With such small groups, write "3 of 5" and not "60%", which sounds like a large study.
  - type: choice
    question: Four of five people failed at the same step. The design lead says, "Five people prove nothing." What is a fair answer?
    options:
      - "\"For percentages we need more people. To see that this step has a problem, and why, five are enough.\""
      - "\"True, so let us ignore the test, release the design as it is, and wait for the numbers that come in after the release.\""
      - "\"Five is a scientific sample, so 80% of all our users will fail here.\""
      - "\"Then we repeat the same test, without changes, with a hundred people.\""
    answer: 0
    explanation: A usability test finds problems and their reasons. It does not measure how common they are among all users. Correct the step, test again with new people, and measure the rate later with real data.
  - type: choice
    question: A light grey text on white looks elegant, but its contrast ratio is 2.5 to 1. What does WCAG 2.2 ask for normal text on level AA?
    options:
      - "Any contrast, as long as the font is large and modern"
      - "At least 4.5 to 1"
      - "At least 2 to 1"
      - "Only black on white is allowed"
    answer: 1
    explanation: Light grey is hard to read for older people, in sunlight and on cheap screens. Accessibility is not a special wish. It makes the product usable for people who would otherwise silently leave.
exercise:
  prompt: >
    The program should count for each task how many people finished it **without help**. At the moment "help" counts as a
    success, so everything looks fine. Change the line with the `if`. The correct output is `book: 2 of 5` and then
    `cancel: 4 of 5`.
  language: python
  starter: |
    results = {
        "book": ["ok", "help", "gave up", "help", "ok"],
        "cancel": ["ok", "ok", "help", "ok", "ok"],
    }
    for task, answers in results.items():
        alone = 0
        for answer in answers:
            if answer != "gave up":
                alone += 1
        print(f"{task}: {alone} of {len(answers)}")
  expectedOutput: |
    book: 2 of 5
    cancel: 4 of 5
  hint: Which single value means that the person did it alone? Compare with this value and not with the opposite.
  solution: |
    results = {
        "book": ["ok", "help", "gave up", "help", "ok"],
        "cancel": ["ok", "ok", "help", "ok", "ok"],
    }
    for task, answers in results.items():
        alone = 0
        for answer in answers:
            if answer == "ok":
                alone += 1
        print(f"{task}: {alone} of {len(answers)}")
---

## Why it matters

You and your team know your product too well. You know that the small arrow opens the menu, because you put it there. For a
new user it is a small arrow. This gap is invisible from the inside, and no meeting can show it to you.

Now compare the prices. To move a button on paper takes one minute. To move it in a finished app costs a designer, an
engineer, a tester and a release. A test with five people and a paper prototype fits into one afternoon. Many teams still
skip it because they are "in a hurry", and then they build the wrong screen very fast.

## The simple explanation

**UX** (user experience) is everything a person lives through while using your product, including the waiting, the wording and
the feeling afterwards. **UI** (user interface) is the part one can see and touch. A PM does not have to draw beautifully,
but should be able to do four things:

1. **Draw the flow.** Which steps lead from the wish to the result, and what happens if something goes wrong?
2. **Choose a prototype.** It is a question you can click on. Make it as cheap as the question allows:

   | Prototype | Good for | Costs |
   |---|---|---|
   | Paper sketch | Order of steps, missing steps | Minutes |
   | Grey clickable screens (wireframe) | Words, navigation, where people get lost | Hours |
   | Realistic clickable design | Trust, details, last check before building | Days |
   | A person behind the curtain | Whether people want an "intelligent" service at all | Hours, plus work by hand |

3. **Test it.** Five people from the target group, one at a time, with realistic tasks. You watch and stay quiet. People
   *think aloud*: they say what they expect and what confuses them.
4. **Decide.** Rank the problems, correct the worst ones and test again with new people.

Why five? Jakob Nielsen and Thomas Landauer found that one person showed on average 31% of the usability problems in their
projects. Then five people show about 84%. Nielsen's advice is therefore three small rounds with five people each and
corrections in between, instead of one large round with fifteen.

## Real-world analogy

A mother-in-law gives you her recipe for beef tehari. She has cooked it for forty years. The paper says, "Add the spices, then
cook until it is done." To her, this is complete.

You stand in the kitchen. Which spices? How long is "done"? If she stands beside you and says "no, now the onions!", the
tehari will be excellent, and she will still believe that her recipe is clear. But if she sits quietly in the corner and
writes down each moment when you hesitate, she can improve the paper. The next person will then cook it alone.

A usability test is that quiet corner. It does not test the cook. It tests the recipe.

## Visual explanation

```text
  FLOW: book an appointment (Kakoli Clinic, first draft)

  [need a doctor] -> [choose department] -> [choose doctor] -> [day and time] -> [name, phone] -> [done]
                             |                                       |                 |
                     "Which department                     no free time?         wrong number?
                      is a rash?"                          -> next free day      -> can correct it
                             |
                     4 of 5 people stopped here

  THE LOOP

     question -> cheapest prototype -> 5 people -> ranked problems -> change -+
        ^                                                                     |
        +---------------------------- new people -----------------------------+
```

And here is a **test script**. It fits on one page, so that every participant hears the same thing:

```text
USABILITY TEST  booking, round 1        45 minutes per person, 5 parents, own phone

WELCOME   "We are testing the app and not you. If something is unclear, that helps us.
           Please say aloud what you are thinking. You can stop at any time.
           May I record the screen and your voice? Only our team will see it."
WARM-UP   "When did you last take somebody to a doctor? How did you get the appointment?"
TASK 1    "Your son has had a rash since yesterday. Get him an appointment for tomorrow."
TASK 2    "Your sister cannot come tomorrow. Tell the clinic."
TASK 3    "You want to know what the visit will cost. Find out."
SILENCE   Wait at least 10 seconds before you help. Then: "What are you looking for?"
END       "What was the most difficult moment?"  Do not ask: "Did you like it?"
```

## Code example

After five sessions the clinic has 11 notes. Each note says who had the problem and how bad it was on Jakob Nielsen's
scale: 1 cosmetic, 2 minor, 3 major, 4 catastrophe (0 means "not a problem"). The program makes a ranking.

```python
notes = [
    # person, problem, severity 0-4
    ("Asha", "does not know the department", 4), ("Bilkis", "does not know the department", 3),
    ("Chitra", "does not know the department", 4), ("Emon", "does not know the department", 4),
    ("Asha", "looks for the price in vain", 3), ("Dipu", "looks for the price in vain", 2),
    ("Bilkis", "date shown as 03/04", 3), ("Chitra", "date shown as 03/04", 3),
    ("Emon", "date shown as 03/04", 3), ("Dipu", "logo looks old", 1),
    ("Asha", "does not know the department", 3),
]

people, worst = {}, {}
for person, problem, severity in notes:
    people.setdefault(problem, set()).add(person)       # a set counts each person once
    worst[problem] = max(worst.get(problem, 0), severity)

ranking = sorted(worst, key=lambda p: (-worst[p], -len(people[p])))
for problem in ranking:
    action = "fix before we build" if worst[problem] >= 3 else "fix if there is time"
    print(f"severity {worst[problem]}, {len(people[problem])} of 5: {problem} -> {action}")
```

It prints:

```text
severity 4, 4 of 5: does not know the department -> fix before we build
severity 3, 3 of 5: date shown as 03/04 -> fix before we build
severity 3, 2 of 5: looks for the price in vain -> fix before we build
severity 1, 1 of 5: logo looks old -> fix if there is time
```

## Step-by-step walkthrough

1. A note is an **observation**, "looks for the price in vain", and not an opinion such as "the menu is bad". Write down what
   you saw and the words people used.
2. Asha had trouble with the department twice. The set `people[problem]` stores her once, so the count means persons.
3. The ranking looks at severity first and then at the number of people. One person who books for the wrong child is more
   serious than five people who do not like the logo.
4. The first problem is not a problem of the button. People think "rash", and the app asks for "Dermatology". The new draft
   starts with the question "What is wrong?" and suggests the department.
5. "03/04" can mean 3 April or 4 March. "Friday, 3 April" costs nothing and removes the mistake.
6. The number of persons is written as "4 of 5". Five people are enough to see a problem, but not to calculate a percentage
   for all patients.

After the change, a second round with five *new* people followed. Four of them booked alone. The fifth found the next
problem.

## Another worked example

Some problems do not appear in a test, because the five participants had good eyes and sat in a bright office. Text that is
too pale is the most common one. **WCAG 2.2**, the accessibility guidelines of the W3C, ask for a contrast of at least
4.5 to 1 for normal text (level AA). The formula is part of the standard, so a program can check the colours.

```python
def brightness(color):                       # "relative luminance" in the standard
    parts = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [p / 12.92 if p <= 0.04045 else ((p + 0.055) / 1.055) ** 2.4 for p in parts]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]

def contrast(one, two):
    light, dark = sorted([brightness(one), brightness(two)], reverse=True)
    return (light + 0.05) / (dark + 0.05)

texts = [("appointment time", "#111827"), ("cancel until", "#9CA3AF"), ("link to the map", "#0369A1")]
for name, color in texts:
    ratio = contrast(color, "#FFFFFF")
    print(f"{name:<17}{color}  {ratio:4.1f} : 1  {'ok' if ratio >= 4.5 else 'TOO PALE'}")
```

```text
appointment time #111827  17.7 : 1  ok
cancel until     #9CA3AF   2.5 : 1  TOO PALE
link to the map  #0369A1   5.9 : 1  ok
```

What is new here:

* You do not need to understand the formula. It compares how much light the two colours give and returns a number between 1
  and 21.
* The pale text was the one that says how long a patient can cancel. Exactly the sentence that causes trouble was hardly
  readable.
* Some rules can be checked by a machine at any time. Whether a sentence is *understood*, only people can show.
* Other cheap checks: use the app with one thumb, with letters twice as large, in sunlight, with a slow connection, and
  without colour ("tap the red field" does not help a person who cannot see red).

## Common mistakes

* **Asking for opinions.** "Do you like it?" gets a friendly yes. Give a task and watch.
* **Tasks that contain the words on the screen.** Then you are testing whether people can read.
* **Helping too early.** Ten seconds of silence feel endless to you. For the participant they are normal.
* **Testing colleagues.** They know the words of your company. Look for people who have never seen the product.
* **Defending the design.** If you explain why it is like this, the participant becomes polite, and you learn nothing more.
* **A prototype that is too beautiful.** People hesitate to criticise something that looks finished, and you hesitate to
  throw it away.
* **Forgetting consent.** Ask before you record, say what you keep and for how long, and use made-up patient data in the
  prototype.

## Try it yourself

1. **Rewrite the task.** "Click on 'My wallet' and then on 'History' to see your last payment." *Expected:* something like
   "You are not sure whether you paid the electricity bill yesterday. Find out."
2. **Calculate.** A rarer problem is met by only 10% of the people. With which chance does a round of five find it? Change
   `chance` in the third quiz question to 0.10. *Expected:* 41%. A small round misses many rare problems, which is one more
   reason to repeat it.
3. **Give a severity.** (a) The word "Submit" is not translated. (b) After payment, the app shows a white page, and people pay
   again. (c) Two people needed a moment to find the search field. *Expected:* about 1-2, 4 and 2. Two numbers may differ by
   one between colleagues, so let two people rate separately and then talk.

If your list of problems is empty after five people, look at your tasks first. Perfect products are rare, and tasks that are
too easy are common.

## Mini assignment

Take story S1 from your PRD and test it this week:

* draw the flow with at least two cases that go wrong;
* draw the screens on paper, one sheet per screen, about five sheets;
* write a script with three tasks, without any word that is on your screens;
* test with three people who do not know the project. You are the computer and change the sheets;
* write the notes as `person | what I saw | severity` and let the program rank them.

Finish with one page: the three worst problems, what you will change, and what you still do not know. Then throw the paper
prototype away without regret. It has done its job.

## Summary

* A **prototype** is a question you can click on. Choose the cheapest one that can answer it.
* Good tasks give a situation and a goal, and never the path.
* Stay quiet, give questions back, and count only success without help.
* Five people per round find many problems. They do not give you percentages.
* Rank by **severity**, then by number of people. Change, and test again with new people.
* Next you will check with real numbers whether the finished product is used: **metrics, funnels and cohorts**.
