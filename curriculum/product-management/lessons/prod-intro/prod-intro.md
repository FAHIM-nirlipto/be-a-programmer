---
id: prod-intro
title: "What a Product Manager Does"
module: prod-intro
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: []
objectives:
  - Explain what a product manager is responsible for and what belongs to other roles.
  - Tell the difference between output (what was shipped) and outcome (what changed for people).
  - Check an idea against four risks - value, usability, feasibility and viability.
  - Turn a feature request into a problem statement with evidence and a target number.
challenges: [prod-intro-ch-outcome-scorecard, prod-intro-ch-loan-calculator-request]
quiz:
  - type: choice
    question: A wallet team writes in its monthly report, "We released 14 features." What does this sentence prove?
    options:
      - "Customers are getting more value than last month"
      - "The team produced output, but nothing is known yet about the outcome"
      - "The product manager reached the monthly goal"
      - "The team is working on the right problem"
    answer: 1
    explanation: A count of releases measures output. To know the outcome you need a change in what users do or in what the business gets, such as more transfers that finish without a call to support.
  - type: choice
    question: Parents understand the new admission form in a test, and the engineers can build it in two weeks. But the school's contract forbids collecting admission fees through a third party. Which risk has been missed?
    options: ["Value", "Usability", "Feasibility", "Viability"]
    answer: 3
    explanation: Viability asks whether the solution works for the business - contracts, law, cost, sales and support. People can want it, use it and build it, and it still cannot be launched.
  - type: output
    question: What does this small scorecard print?
    code: |
      before = 40
      after = 50
      target = 60
      print("shipped:", True)
      print("improved:", after > before)
      print("target met:", after >= target)
    answer: |
      shipped: True
      improved: True
      target met: False
    explanation: The feature shipped and the number moved from 40 to 50, but the promised 60 was not reached. All three facts belong in an honest report.
  - type: choice
    question: A sales manager says, "Add an export button by Friday, a big client wants it." What is the most useful first reply from a product manager?
    options:
      - "\"Yes, I will put it at the top of the list.\""
      - "\"No, the roadmap is already full.\""
      - "\"What does the client do with the data after exporting it, and what happens today without the button?\""
      - "\"Please write a full specification and send it to engineering.\""
    answer: 2
    explanation: The request is a solution. Asking about the work behind it reveals the problem, which may need a button, a scheduled e-mail, or nothing new at all. A quick yes or no skips that step.
  - type: choice
    question: Which sentence is a problem statement rather than a solution?
    options:
      - "\"We need a chatbot on the clinic website.\""
      - "\"Patients who book by phone wait on the line because one person handles all calls between 9 and 11, and some of them give up.\""
      - "\"The clinic should move its bookings to a mobile app.\""
      - "\"Our competitor has online booking, so we must have it too.\""
    answer: 1
    explanation: It names who is affected, what happens, when and why. It leaves room for several solutions. The others already choose a solution.
  - type: output
    question: What does this print?
    code: |
      risks = {"value": "tested", "usability": "tested", "feasibility": "unknown", "viability": "unknown"}
      open_risks = [name for name, state in risks.items() if state == "unknown"]
      print(len(open_risks), open_risks[0])
    answer: "2 feasibility"
    explanation: Two risks are still unknown, and the first of them in the dictionary order is feasibility. The team should talk to engineering before it promises anything.
  - type: choice
    question: In a typical product team, who has the final say on HOW a feature is built in code?
    options:
      - "The product manager, who owns the product"
      - "The engineers, usually led by a tech lead"
      - "The project manager, who owns the schedule"
      - "The customer who asked for it"
    answer: 1
    explanation: The product manager brings the problem, the evidence and the target. Engineers own the technical solution, and they often find a cheaper way to solve the problem.
exercise:
  prompt: >
    You do not need to be a programmer for this one. The scorecard counts a release as a success when the number simply
    went up. The team agreed on a stricter rule: a release is a success only when `after` reached the `target`. Change
    one line so the program prints `1 of 3 releases met the target`.
  language: python
  starter: |
    # name, before, after, target
    releases = [
        ("Save a receiver", 2.1, 2.6, 2.5),
        ("Bill reminder", 0.8, 0.9, 1.2),
        ("QR on home screen", 1.0, 1.1, 1.5),
    ]
    success = 0
    for name, before, after, target in releases:
        if after > before:
            success += 1
    print(success, "of", len(releases), "releases met the target")
  expectedOutput: "1 of 3 releases met the target"
  hint: The line that starts with `if` holds the rule. Compare after with target, and let "exactly equal" count as reached (use >=).
  solution: |
    # name, before, after, target
    releases = [
        ("Save a receiver", 2.1, 2.6, 2.5),
        ("Bill reminder", 0.8, 0.9, 1.2),
        ("QR on home screen", 1.0, 1.1, 1.5),
    ]
    success = 0
    for name, before, after, target in releases:
        if after >= target:
            success += 1
    print(success, "of", len(releases), "releases met the target")
---

## Why it matters

A team can work hard for six months, release on time, have almost no bugs, and still fail - because nobody needed what
it built. Good engineering cannot rescue a product that solves the wrong problem. Somebody has to keep asking: *who has
this problem, how do we know, and what will be different when we solve it?* Asking those questions, and leading the team
to good answers, is the job of a **product manager (PM)**.

This lesson is useful even if you never take that title. Developers, testers, designers and analysts who understand
product thinking ask better questions and waste less work.

## The simple explanation

A product manager is responsible for **what** the team builds next and **why**, and is judged by the result. The result
has a special name.

* **Output** is what the team produces: screens, features, releases, documents.
* **Outcome** is what changes for users or for the business because of it: fewer failed payments, more parents who
  finish the admission form, fewer calls to the clinic.

Output is easy to count, so weak teams report it. Outcome is what the money was spent for.

Before a team builds something, four questions must have an answer. The product coach Marty Cagan calls them the four
big risks:

| Risk | Question | Who leads the answer |
|---|---|---|
| **Value** | Will people buy it or choose to use it? | Product manager |
| **Usability** | Can they work out how to use it? | Product designer |
| **Feasibility** | Can we build it with our time, skills and technology? | Tech lead and engineers |
| **Viability** | Does it work for our business - law, cost, sales, support? | Product manager |

People often mix up three jobs. In small companies one person may do all of them, but the questions stay different:

| Role | Main question | Typical artifact |
|---|---|---|
| Product manager | Is this the right thing to build, and did it help? | Strategy, roadmap, success metrics |
| Project manager | Will this piece of work finish on time, in budget and in scope? | Plan, risk register, status report |
| Business analyst | What exactly does the organisation need, and which rules apply? | Requirements, process model, decision table |

One thing a PM usually does **not** have is authority over the team. Designers and engineers rarely report to the PM. You
lead with evidence, clear reasons and trust, not with orders.

## Real-world analogy

Think of a doctor in a small clinic. A patient walks in and says, "Give me an antibiotic." A poor doctor writes the
prescription, because that is what was asked. A good doctor asks where it hurts, since when, and what was already tried,
does a small test, chooses a treatment, and says, "Come back in five days. If the fever is not down, we change the plan."

A feature request is the patient asking for an antibiotic. The *output* is the number of prescriptions written. The
*outcome* is whether the patient got better. And the follow-up visit is the part that product teams forget most often.

## Visual explanation

The work is a loop. The team does not stop at "release".

```text
      +----------------------------------------------------------+
      |                                                          |
      v                                                          |
  1 PROBLEM  -->  2 OPTIONS  -->  3 TEST  -->  4 BUILD  -->  5 MEASURE
  who, what,      several        cheap check    smallest     did the number
  evidence        solutions      of 4 risks     useful       move? keep,
                                                version      change or remove

  a "feature factory" does only this:   request --> BUILD --> next request
```

## Code example

Nouka Pay is an invented mobile wallet. This short program is a **release scorecard**. For every release it keeps the
number the team hoped to move, its value before and after, and the target agreed *before* the work started.

```python
# release name, metric, before, after, target
releases = [
    ("Dark mode", "transfers per user per week", 2.1, 2.1, 2.3),
    ("Save a receiver", "transfers per user per week", 2.1, 2.6, 2.5),
    ("Home banner", "bill payments per user per month", 0.8, 0.6, 1.0),
]

met = 0
for name, metric, before, after, target in releases:
    change = (after - before) / before * 100
    if after >= target:
        verdict = "target met"
        met += 1
    elif after > before:
        verdict = "better, but short of the target"
    else:
        verdict = "no improvement"
    print(f"{name}: {before} -> {after} ({change:+.0f}%) - {verdict}")

print("Output:", len(releases), "releases")
print("Outcome:", met, "release(s) met the target")
```

It prints:

```text
Dark mode: 2.1 -> 2.1 (+0%) - no improvement
Save a receiver: 2.1 -> 2.6 (+24%) - target met
Home banner: 0.8 -> 0.6 (-25%) - no improvement
Output: 3 releases
Outcome: 1 release(s) met the target
```

## Step-by-step walkthrough

1. Each line inside `releases` is one release. The last number is the **target**. If you cannot fill it in before the
   work starts, you do not yet know why you are building the thing.
2. The `for` line takes the releases one by one and gives each part a readable name.
3. `change` is the difference compared with the starting value, in percent. From 2.1 to 2.6 is +24%.
4. The three branches give three honest verdicts. "Better, but short of the target" is a normal result and deserves a
   conversation, not a hidden slide.
5. The last two lines are the lesson in miniature: the team can truthfully say "three releases", and only one of them did
   what it was meant to do.
6. Be careful with the conclusion. A number that moved *after* a release did not always move *because of* it. A salary
   week or a festival can do the same. Later in this track you will learn experiments that separate the two.

What should Nouka Pay do next? Remove the banner, because it takes space and the number fell. Keep dark mode if users
like it, but stop claiming that it raises transfers. Study why saved receivers worked, because that is a clue about a
real need.

## Another worked example

Now a conversation instead of a program. BhortiDesk, another invented company, sells an online admission form to schools.
A head teacher phones: *"Parents keep calling us. Build a live chat."* The PM does not answer yes or no. She asks questions:

```text
PM:      What do the parents ask when they call?
Teacher: Mostly the same thing. "Did you receive my form?"
PM:      When do they ask it?
Teacher: The same evening, or the next day.
PM:      What do they see on the screen after they press Submit?
Teacher: I am not sure. I think it goes back to the first page.
```

With the call log from two schools she writes a one-page **problem brief**:

| Part | Filled in |
|---|---|
| Who | Parents who submit the form, mostly on a phone, often in the evening |
| Problem | After Submit they see the empty first page, so they do not know whether the form arrived |
| Evidence | 62 of 90 logged calls in one week asked "Did you receive my form?" |
| Target | "Did you receive it?" calls fall from 62 to under 20 per week at the same two schools |
| Options | (a) live chat, (b) confirmation page with a form number, (c) SMS with the form number |
| Not included | Questions about results and seat plans |

Then she checks the options against the four risks:

| Option | Value | Usability | Feasibility | Viability |
|---|---|---|---|---|
| Live chat | Answers the question, but only when someone is online | Easy | About 6 weeks | Schools must pay staff to answer in the evening |
| Confirmation page | Answers it at once | Test the wording with 5 parents | About 3 days | No extra cost |
| SMS | Also works after the page is closed | Easy | About 1 week | Cost per message, needs a budget |

What is new here:

* The head teacher was right about the pain and wrong about the cure. Both facts deserve respect.
* The first option to try is the confirmation page. It is not the most impressive, but it tests the main idea in days.
* The target uses the same two schools and the same way of counting, so before and after can be compared.
* "Not included" is written down. It protects the team from a project that grows every week.

## Common mistakes

* **Running a feature factory.** Requests go in, features come out, nobody looks back. Put a review date next to every
  release: "On 15 March we look at this number."
* **Choosing the target after the result.** If you look for a good number after the launch, you will always find one.
* **Being a messenger.** Copying what sales or the boss says into a ticket adds nothing. Ask for the problem behind it.
* **"The PM is the CEO of the product."** This idea leads to orders and arguments. You cannot order a designer to agree.
* **Testing only feasibility.** "Can we build it?" is the most comfortable question in a room of engineers. Most ideas die
  for another reason: people do not need them enough.
* **Confusing agreement with evidence.** Ten colleagues who like an idea are not ten customers who changed their habits.

## Try it yourself

Three short thinking drills. Write the answers on paper before you read the expected result.

1. **Output or outcome?** Sort these: (a) 5 new screens, (b) failed payments fell from 6% to 4%, (c) the API moved to a
   new server, (d) patients book in 2 minutes instead of 7. *Expected:* a and c are output; b and d are outcomes.
2. **Name the risk.** (a) "Shopkeepers tap the wrong button in every test." (b) "Our bank partner does not allow this."
   (c) "Nobody in ten interviews has had this problem." *Expected:* usability, viability, value.
3. **Rewrite the request.** Turn "We need a dashboard for the garment factory manager" into a problem statement.
   *Expected:* something like "The factory manager learns that an order is late only when the buyer calls, because three
   supervisors keep the numbers in separate notebooks." It names a person, a situation and a cause, and no dashboard.

If your third answer still contains a screen, a button or an app, you have written a solution. Try once more.

## Mini assignment

Choose an app you used today. Find one feature you never use and one you would miss. For each, write a problem brief with
the six parts from this lesson: who, problem, evidence, target, options and what is not included. You do not have the
company's data, so for *evidence* write down what you would look at and where you would find it. Then write two sentences:
which feature would you remove first, and which number would tell you that removing it was a mistake?

Keep this brief. By the end of the track it becomes the first page of your product case study.

## Summary

* A product manager decides, with the team, **what** to build and **why**, and is judged by the result.
* **Output** is what you ship. **Outcome** is what changes for people. Report both, but aim for the second.
* Check **value, usability, feasibility and viability** before spending engineering time.
* A request is usually a solution. Ask questions until you can write the problem without naming a feature.
* Agree on the target and the review date before the work starts.
* Next you will learn how to find real problems: **user research and interviews**.
