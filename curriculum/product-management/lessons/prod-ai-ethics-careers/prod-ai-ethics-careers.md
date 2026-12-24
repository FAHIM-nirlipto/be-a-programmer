---
id: prod-ai-ethics-careers
title: "AI Products, Ethics and Careers"
module: prod-ai-ethics-careers
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [prod-pricing-launch]
objectives:
  - Define "good enough" for a product whose answers are sometimes wrong.
  - Decide with costs when a machine may act alone and when a person takes over.
  - Recognise deceptive patterns and unnecessary data, and suggest a fair alternative.
  - Prepare a portfolio case and the first 30 days in a product role.
challenges: [prod-ai-ethics-careers-ch-threshold, prod-ai-ethics-careers-ch-cancel-flow]
quiz:
  - type: choice
    question: What is the most important difference between an AI feature and a normal feature for a PM?
    options:
      - "It needs no requirements, because the model learns them by itself"
      - "It is always more expensive than a normal feature, so it needs the approval of the management"
      - "It is correct only in some of the cases, so we must plan for the wrong answers"
      - "It can be tested only by the engineers who trained the model"
    answer: 2
    explanation: A button works or is broken. A model is right in, say, 92 of 100 cases, and nobody knows beforehand which 8 are wrong. What happens in these 8 cases is a product decision.
  - type: output
    question: An assistant answered 200 test questions. What does this print?
    code: |
      right, wrong = 184, 16
      print(f"{right / (right + wrong):.0%}")
    answer: "92%"
    explanation: 184 of 200 is 92%. The number alone does not decide anything. Ask next which 16 answers were wrong and what each one would have caused.
  - type: choice
    question: An assistant is right in 90% of all cases. For questions in Banglish (Bangla in Latin letters) it is right in only 60%. What should the PM do?
    options:
      - "Hand questions in Banglish to a person until the model is better, and show the numbers for each group in every report"
      - "Release it, because 90% is a very good average for an assistant"
      - "Ask parents politely to write in Bangla letters only"
      - "Remove the questions in Banglish from the test, because they distort the result and make the assistant look worse than it is"
    answer: 0
    explanation: An average hides who pays for the errors. Many parents write Banglish, and they would get a bad answer in 4 of 10 cases. Removing them from the test makes the report better and the product worse.
  - type: output
    question: A wrong answer costs 300 taka, and an answer from a person costs 15 taka. What does this print for 100 questions, when the machine answers 80 of them and makes 2 mistakes?
    code: |
      by_person, mistakes = 20, 2
      print(by_person * 15 + mistakes * 300)
    answer: "900"
    explanation: 20 x 15 = 300 taka for people and 2 x 300 = 600 for mistakes. If people answered everything, it would cost 1,500. Now the discussion is about numbers and not about "AI yes or no".
  - type: choice
    question: Which screen is a deceptive pattern?
    options:
      - "\"Your free month ends on Friday. After that it costs 200 taka. Continue or cancel?\""
      - "\"We could not find this number. Please check it.\""
      - "\"Delete your account? You can export your data first.\""
      - "A cart that already contains a 50 taka insurance, mentioned only in small grey letters"
    answer: 3
    explanation: Something was put into the cart without a question, and the notice is designed to be overlooked. The other three tell people what will happen and leave the choice to them.
  - type: choice
    question: A form for a waiting list asks for the national ID number, "because we may need it later". What do you say?
    options:
      - "Fine, storage is cheap, and we can delete the data at any time"
      - "Leave it out. We ask when we have a purpose for it, and what we do not have cannot be stolen"
      - "Keep it, but make the field optional and do not explain it"
      - "Ask for a photo of the card instead, because it is easier for people"
    answer: 1
    explanation: Data without a purpose is a risk without a benefit. It also costs trust and lengthens the form. If the need appears later, ask then, and say what it is for.
  - type: choice
    question: You are applying for your first PM job and have never had the title. What convinces most?
    options:
      - "A list of all product books and courses you have finished"
      - "A sentence saying that you have been passionate about products since childhood"
      - "One case in which you found a problem, tested an idea and can show what changed, including what went wrong"
      - "A detailed and beautiful redesign of a famous app, made in your free time and without talking to any user"
    answer: 2
    explanation: The case shows how you think. It can come from your current job, a student club or a shop in your family. A redesign without users shows taste, but no evidence.
exercise:
  prompt: >
    The assistant may answer alone only if it is sure enough. At the moment the condition is the wrong way round, and it answers
    exactly when it is **not** sure. Correct the line with the `if`. The correct output is `alone: 3` and then
    `to a person: 2`.
  language: python
  starter: |
    confidence = [0.95, 0.55, 0.88, 0.80, 0.40]
    limit = 0.80

    alone, person = 0, 0
    for value in confidence:
        if value < limit:
            alone += 1
        else:
            person += 1

    print("alone:", alone)
    print("to a person:", person)
  expectedOutput: |
    alone: 3
    to a person: 2
  hint: Being sure enough means that the value reaches the limit or lies above it. A value of exactly 0.80 is sure enough.
  solution: |
    confidence = [0.95, 0.55, 0.88, 0.80, 0.40]
    limit = 0.80

    alone, person = 0, 0
    for value in confidence:
        if value >= limit:
            alone += 1
        else:
            person += 1

    print("alone:", alone)
    print("to a person:", person)
---

## Why it matters

Three questions meet in this last lesson, because in practice they meet as well.

Your director says, "We need AI in the product." What does "ready" mean for a feature that is sometimes wrong? A test shows
that a confusing cancel button keeps 5% more customers. Do you release it? And a friend asks, "How do I get into this job?"
The answer to the third question has a lot to do with the first two. Companies look for people who can judge when nobody
has the full answer, and whom others trust.

## The simple explanation

**AI products.** Normal software follows rules. A model gives the *probably* right answer. So the work of a PM changes in
four places:

1. **Is it needed?** If a simple rule or a good search solves the problem, take that. It is cheaper and easier to explain.
2. **Define good enough** with an **evaluation set**: 100 to 300 real, anonymous examples with the right answer, collected
   before the release. Every new version has to pass it.
3. **Plan the wrong answers.** Which error is harmless, and which one is expensive? When does a person take over? How does the
   user notice and correct it?
4. **Keep watching.** Questions change, and a model that was good in March can be worse in November.

The US standards institute NIST has published a framework for the risks of AI. Version 1.0 names four activities: *govern*
(who is responsible?), *map* (where could it do harm?), *measure* (how often, how badly?) and *manage* (what do we do
about it?). These four questions are also useful for a small team.

**Ethics.** The designer Harry Brignull introduced the term *dark patterns* in 2010. Today he calls them **deceptive
patterns**. These are screens that lead people to do something they did not want. A simple test: *would people be angry if
they understood what we just did?* Next to it stands **privacy**: collect only what has a purpose, say what it is for, and
delete it when the purpose is over. What the law requires differs from country to country and changes, so ask a lawyer and
not a blog.

**Careers.** Few people start as a product manager. They come from support, testing, development, design, analysis or sales
and take over product work step by step.

## Real-world analogy

A new assistant starts in a pharmacy. He is fast and friendly, and he is right most of the time. The owner does not ask, "Is he
perfect?" She decides what he may do alone.

He may sell soap and plasters at once. For headache tablets he follows a short list of questions. For antibiotics he always calls
her, even when he is sure, because one mistake there is worse than a hundred correct sales. In the evening she looks at a few
of his sales, and each month he may do a little more.

And there is something she forbids although it would bring money: telling an old man that he needs the expensive vitamins. He
would buy them, once. His whole street would then go to another pharmacy.

This is the whole lesson: limits by risk, a person nearby, regular checks, and no profit from people's trust.

## Visual explanation

```text
  question from a parent
          |
          v
  is it a forbidden topic?  -- yes: money back, complaint, health ----------> PERSON
          | no
          v
  how sure is the model?   -- under 0.80 -----------------------------------> PERSON
          | 0.80 or more                                                        |
          v                                                                     |
  answer, with source: "From the notice of 2 November. Not right? Ask a person."|
          |                                                                     |
          v                                                                     v
  sample of 20 answers a week is checked  <------ corrected answers go into the evaluation set
```

A PM also keeps this list at hand, with an honest version for each trick:

| Deceptive pattern | How it looks | Honest version |
|---|---|---|
| Hidden costs | The delivery fee appears only on the last page | Full price from the first page on |
| Hard to cancel | Joining takes one tap, leaving needs a phone call | Leaving takes as many steps as joining |
| Confirmshaming | "No, I do not care about my child's future" | "No, thanks" |
| Fake scarcity | "Only 2 left!" for a file that can be downloaded for ever | The real stock, or nothing |
| Fake social proof | Invented reviews or visitor numbers | Real ones, or none |
| Preselection | A paid option is already ticked | Empty box, clear price |

## Code example

BhortiDesk tests an assistant that answers questions from parents by SMS. A wrong answer can mean a missed deadline. The team
estimates the damage at 300 taka on average, and an answer from a person costs 15 taka. The program tries different limits on
twelve examples from the evaluation set.

```python
examples = [
    # confidence of the model, was the answer right?
    (0.99, True), (0.97, True), (0.95, True), (0.93, True), (0.90, True), (0.86, True),
    (0.84, True), (0.78, False), (0.74, True), (0.66, True), (0.58, False), (0.41, False),
]
person_cost, mistake_cost = 15, 300

for limit in [0.0, 0.6, 0.8, 0.95]:
    alone = [right for confidence, right in examples if confidence >= limit]
    mistakes = alone.count(False)
    by_person = len(examples) - len(alone)
    cost = by_person * person_cost + mistakes * mistake_cost
    print(f"limit {limit:.2f}: alone {len(alone):>2}, mistakes {mistakes}, cost {cost:>3} taka")

print("only people:", len(examples) * person_cost, "taka")
```

It prints:

```text
limit 0.00: alone 12, mistakes 3, cost 900 taka
limit 0.60: alone 10, mistakes 1, cost 330 taka
limit 0.80: alone  7, mistakes 0, cost  75 taka
limit 0.95: alone  3, mistakes 0, cost 135 taka
only people: 180 taka
```

## Step-by-step walkthrough

1. Each example has the confidence of the model and the verdict of a person. Somebody has to read the answers. There is no way
   around this work, and it is the most valuable data you will have.
2. The model alone is right in 9 of 12 cases, 75%. Without a limit it would cost 900 taka, five times as much as people alone.
3. With a limit of 0.80, seven questions are answered at once and without a mistake. Five go to a person. The model did not get
   better. The *product* did.
4. A limit of 0.95 is too careful. People answer questions the model knew.
5. The costs carry the decision. If a mistake were a small matter of 5 taka, the lowest limit would win. Therefore discuss
   the costs with support and with the schools before anybody talks about the model.
6. Twelve examples are enough to understand the method and far too few to decide. Use at least a hundred, with difficult ones.
7. Confidence is not truth. Some models are very sure and wrong. That is why a sample is checked every week.

## Another worked example

The team extended the evaluation set to 200 questions. The result was 90%, and everybody was happy. Then somebody asked
for *whom* it is 90%.

```python
results = {
    # way of writing: (right answers, all answers)
    "Bangla letters": (114, 120),
    "English": (39, 40),
    "Banglish": (27, 40),
}
minimum = 0.85

right = sum(r for r, _ in results.values())
total = sum(t for _, t in results.values())
print(f"all together: {right / total:.0%}")

for group, (r, t) in results.items():
    share = r / t
    decision = "may answer alone" if share >= minimum else "always to a person"
    print(f"{group:<15}{share:>4.0%} of {t:>3}  -> {decision}")
```

```text
all together: 90%
Bangla letters  95% of 120  -> may answer alone
English         98% of  40  -> may answer alone
Banglish        68% of  40  -> always to a person
```

What is new here:

* The average is good because the largest group is good. Parents who write Banglish get a wrong answer in almost one of three
  cases, and nobody would have noticed.
* The rule "every group needs at least 85%" was fixed before the numbers were known, as with an A/B test.
* The product can be released today, for two groups. The third group does not get a worse service but a person.
* The question "for whom?" is worth asking about every number: phones, regions, age, disability.

The **one-page decision** for the release looked like this:

```text
MAY DO ALONE    Dates, documents, form number. Only with a source from the school.
NEVER ALONE     Complaints, refunds, illness, anything about a rejected child.
PEOPLE KNOW IT  "This answer was written by a program." and "Ask a person" in every SMS.
DATA            Names and numbers are removed before a question enters the evaluation set.
RESPONSIBLE     Lamia. She may switch it off without asking.
CHECK           20 answers every Sunday. Below 85% in any group: back to people.
```

## Common mistakes

* **AI as a goal.** "Use AI" is a solution without a problem. Start with the parent who waits two days for an answer.
* **The demo effect.** Five good answers in the meeting prove nothing. Ask for the evaluation set.
* **Saying "the AI did it".** The company is responsible for what its product tells people.
* **"Everybody does it."** A dark pattern copied from a large competitor is still a dark pattern, and small companies lose trust
  faster.
* **Measuring only the gain.** Confusing screens improve this month's number. Look at complaints, returns and
  recommendations three months later.
* **Waiting for the title.** Product work can start in your current job, with one problem and five conversations.
* **Hiding failures in interviews.** "We stopped it after the test, and this is what we learned" is one of the strongest
  sentences you can say.

## Try it yourself

1. **Change the costs.** In the first program, set `mistake_cost` to 5. Which limit is the cheapest now, and why? *Expected:* the
   limit 0.00 with 15 taka. If mistakes are almost free, a person is not worth the money.
2. **Find the pattern.** An online shop shows "17 people are looking at this shirt" and invents the number. What is it, and what
   is the honest version? *Expected:* fake social proof. Show the
   real number, or nothing.
3. **Translate your experience.** "I worked in customer support for two years." Write it as product work in two sentences.
   *Expected:* something like "I grouped 300 calls and found that a third were about one unclear sentence. We changed it, and
   these calls fell from 100 to 30 a month."

If you have no number for drill 3, write what you *would* have measured. And then measure it this month.

## Mini assignment

This is the last assignment of the track, and it becomes your portfolio. Put your work from the last lessons together into **one
product case** of three to five pages:

| Page | Content | From the lesson |
|---|---|---|
| 1 | Problem, with quotes from interviews and one number | Research, jobs and journeys |
| 2 | Options, the choice and what you decided against | Strategy, prioritisation, roadmaps |
| 3 | PRD in short, prototype, what the test changed | PRD, UX |
| 4 | Metrics, result or test plan, unit economics | Metrics, experiments, pricing |
| 5 | What went wrong, and what you would do differently | All of them |

Use invented names for real people and companies unless they have agreed. Then tell the case to a friend in five minutes, and let
the friend ask "Why?" five times.

And for the day you get the job, a plan for the **first 30 days**:

* **Week 1, listen:** talk to every person in the team. "What should not change? What bothers you most?"
* **Week 2, watch:** join five support calls and two customer visits. Use the product yourself like a new customer.
* **Week 3, understand:** draw the funnel and learn how each number is made. Find the last three launches and their reviews.
* **Week 4, deliver something small:** one annoying problem, solved together with the team. Then present what you learned and
  what you still do not understand.

## Summary

* An AI feature is sometimes wrong. Define good enough with an **evaluation set**, and plan the wrong answers.
* Costs decide where the limit lies and when a **person** takes over. Look at each group and not only at the average.
* **Deceptive patterns** win a number and lose people. Ask whether they would be angry if they understood it.
* Collect only data that has a purpose, and ask a lawyer about the law.
* Your way into the job is a case that shows how you think, with evidence and with an honest mistake.
* You now have the whole path: find a problem, choose, build, measure, launch and learn. Take a small, real problem near you and
  walk it once from beginning to end.
