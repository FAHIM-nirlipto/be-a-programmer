---
id: prod-personas-jobs
title: "Personas, Jobs and Journeys"
module: prod-personas-jobs
order: 1
difficulty: beginner
minutes: 45
language: sql
prerequisites: [prod-user-research]
objectives:
  - Group users by behaviour and goal instead of age, city or income.
  - Write a short persona that rests on research and helps the team decide.
  - Describe a job with the pattern "When ..., I want to ..., so I can ...".
  - Draw a journey map and use it to find the step worth improving.
challenges: [prod-personas-jobs-ch-buying-behaviour, prod-personas-jobs-ch-journey-pain]
quiz:
  - type: choice
    question: Which line belongs in a useful persona for a clinic booking product?
    options:
      - "Books for three family members and needs to know who has an appointment on which day"
      - "Is 34 years old, likes tea and has two cats"
      - "Is a premium-segment urban female"
      - "Loves technology and always wants the newest features"
    answer: 0
    explanation: It describes a behaviour and a need, and it changes a design decision - one account must hold several patients. The other lines could be true and the product would stay exactly the same.
  - type: choice
    question: Which sentence is a job, written without a solution inside?
    options:
      - "I want a push notification when my form is accepted."
      - "When I have sent my child's admission form, I want to be sure it arrived, so I can stop worrying and apply to the next school."
      - "Parents aged 30 to 45 need a better dashboard."
      - "As an admin I can export the list as a spreadsheet."
    answer: 1
    explanation: It names the situation, the motivation and the result the person hopes for. A notification, a paper slip or a phone call could all do this job.
  - type: output
    question: What does this print?
    code: |
      steps = {"find doctor": 4, "get a serial": 25, "travel": 40, "wait": 55}
      we_control = ["find doctor", "get a serial", "wait"]
      worst = max(we_control, key=lambda s: steps[s])
      print(worst, steps[worst])
    answer: "wait 55"
    explanation: Only the steps the clinic can influence are compared. Waiting takes 55 minutes and is the largest of the three. Travel is long as well, but the product cannot make the road shorter.
  - type: choice
    question: A stationery shop finds that many people buy ten notebooks at once in January. Which competitor serves the same job, "be ready for the school year in one trip"?
    options:
      - "A shop that sells one luxury notebook"
      - "A bookshop near the school that sells a ready-made class pack"
      - "A website about the history of paper"
      - "A supplier of office printers"
    answer: 1
    explanation: Competitors are all the things people could use for the same job, not only the products that look similar. The class pack finishes the job in one trip.
  - type: output
    question: What does this print?
    code: |
      orders = [4, 2, 1, 1, 1, 2, 1, 1, 1, 0]
      came_back = sum(1 for n in orders if n >= 2)
      print(came_back, "of", len(orders))
    answer: "3 of 10"
    explanation: The customers with 4, 2 and 2 orders came back. One rule about behaviour separated them from the rest, and no age or city was needed.
  - type: choice
    question: Your team invented a persona in a one-hour meeting without speaking to any user. What is the honest way to use it?
    options:
      - "Print it and put it on the wall as the target user"
      - "Delete it, because personas never help"
      - "Mark it as an assumption and list what the first interviews must confirm or change"
      - "Give it a photo and a name so that people remember it"
    answer: 2
    explanation: A guess is allowed as a starting point if everybody knows it is a guess. The danger is a beautiful poster that people quote as if it were research.
  - type: choice
    question: In a journey map, which row most often reveals a problem that no single department can see?
    options:
      - "The logo and the brand colours"
      - "The hand-overs, where the user moves from one channel or department to another"
      - "The list of features in the next release"
      - "The names of the project members"
    answer: 1
    explanation: Every department looks after its own step. The gaps between the steps - from website to phone, from reception to doctor - belong to nobody, and that is where users get lost.
exercise:
  prompt: >
    The card below holds one result from research. The program prints a feature wish, but the team wants a job story. Change
    the last line so it prints exactly:
    `When a buyer calls about an order, I want to see its real status, so I can answer without calling the factory.`
    Use the three parts of the card inside the curly brackets.
  language: python
  starter: |
    card = {
        "situation": "a buyer calls about an order",
        "motivation": "see its real status",
        "result": "answer without calling the factory",
        "feature": "a dashboard",
    }
    print(f"I want {card['feature']}.")
  expectedOutput: "When a buyer calls about an order, I want to see its real status, so I can answer without calling the factory."
  hint: "Start the text with When {card['situation']}, and continue with I want to {card['motivation']}, then add the result after so I can. Do not forget the commas and the full stop."
  solution: |
    card = {
        "situation": "a buyer calls about an order",
        "motivation": "see its real status",
        "result": "answer without calling the factory",
        "feature": "a dashboard",
    }
    print(f"When {card['situation']}, I want to {card['motivation']}, so I can {card['result']}.")
---

## Why it matters

After ten interviews you know a lot. The designer, the four developers and the support team were not in the room. If you
send them forty pages of notes, nobody reads them. If you say "our users are busy people who want simplicity", everybody
nods and imagines a different person.

Personas, jobs and journey maps are three small tools that carry research from the people who heard it to the people who
build. Used well, they settle arguments. Used badly, they become posters.

## The simple explanation

Each tool answers one question:

| Tool | Question | Size | Good for |
|---|---|---|---|
| **Persona** | Who are we building for, and how do they behave? | Half a page | Choosing between two designs |
| **Job** (job to be done) | What progress is the person trying to make? | One sentence | Seeing the need and the real competitors |
| **Journey map** | What happens to the person from start to end? | One table or wall | Finding the step that hurts |

**A persona** is a short description of a *type* of user, made from patterns in research. The useful parts are behaviour,
goal, obstacles and context, such as a shared phone, a weak connection or the need to ask a husband or a boss first. Age
and hobbies are decoration unless they change a decision.

**A job** describes the progress a person wants in a certain situation. The idea is that people "hire" a product to get
something done. A handy pattern is the **job story**:

> When *(situation)*, I want to *(motivation)*, so I can *(result I hope for)*.

A job usually lasts longer than any solution. "Be sure that the money arrived" was a job when people used money orders,
and it is still a job with mobile wallets.

**A journey map** lists the steps a person goes through, including the steps outside your product. For each step you write
what they do, what they feel or say, and where it goes wrong.

When people change from an old way to a new one, four forces pull at them. Ask about each of them in interviews:

```text
  towards the new way                     back to the old way
  -------------------                     -------------------
  PUSH     the old way hurts              HABIT    "I have always used my notebook"
  PULL     the new way looks better       ANXIETY  "What if the app loses my data?"

  People switch only when  PUSH + PULL  is stronger than  HABIT + ANXIETY
```

Product teams love to improve the pull. Often it is cheaper to reduce the anxiety.

## Real-world analogy

Think of a good tailor. He does not say, "You are 35 and live in Khulna, so here is your shirt." He asks what the shirt is
*for*. A job interview? A wedding in August? Eight hours at a sewing machine? The same customer needs three different
shirts for three different jobs. And a cook and a banker may both need the same thing: a shirt that stays cool.

Your age and address are on the form. The purpose is what decides the cloth.

## Visual explanation

One research project, three views:

```text
                    interviews + data
                           |
        +------------------+------------------+
        v                  v                  v
     PERSONA              JOB              JOURNEY
   "Runs three        "When a buyer      call -> look in
   buyers' orders     calls, I want      notebook -> phone
   from a phone"      the real status"   factory -> call back
        |                  |                  |
        +------------------+------------------+
                           v
          one decision: show the status per order,
          on a small screen, updated by the factory
```

## Code example

Before you invent groups, look at what people already do. The practice database `shop` belongs to a small online shop. This
query puts customers into groups by **behaviour**, and counts how many of each group live in Dhaka.

```sql dataset=shop
WITH customer_orders AS (
    SELECT c.id, c.city, COUNT(o.id) AS orders
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id AND o.status <> 'CANCELLED'
    GROUP BY c.id, c.city
)
SELECT CASE WHEN orders = 0 THEN 'never bought'
            WHEN orders = 1 THEN 'bought once'
            ELSE 'came back' END AS behaviour,
       COUNT(*) AS people,
       SUM(city = 'Dhaka') AS from_dhaka
FROM customer_orders
GROUP BY behaviour
ORDER BY people DESC;
```

| behaviour | people | from_dhaka |
|---|---|---|
| bought once | 6 | 2 |
| came back | 3 | 2 |
| never bought | 1 | 0 |

## Step-by-step walkthrough

You can read the query as four plain sentences:

1. `customer_orders` is a helper table: one line per customer, with the city and the number of orders that were not
   cancelled. `LEFT JOIN` keeps customers who have no order at all.
2. `CASE` gives every customer a label. This is the segmentation rule, and you can change it. Try `orders >= 3`.
3. `COUNT(*)` counts the people in each group. In SQLite `city = 'Dhaka'` is 1 when true and 0 when false, so `SUM` counts
   the people from Dhaka.
4. The result shows that the four people from Dhaka are split evenly: two bought once and two came back. A persona called
   "The Dhaka customer" would hide the difference that matters.

Now each group gives you a different research question. *Came back:* what were you doing when you ordered again? *Bought
once:* what did you use the next time you needed something like this? Data finds the groups, and interviews explain them.

The sample has ten customers, so it is practice material and not proof. With real data you would use hundreds of customers
and a fixed period such as 90 days.

## Another worked example

SutaTrack is an invented product for garment factories in Gazipur. After nine interviews the team wrote this persona:

| Part | Filled in | Source |
|---|---|---|
| Name and role | Nadia, merchandiser, looks after three foreign buyers | 5 of 9 interviews |
| Goal | Tell a buyer the true status of an order within the hour | All 5 |
| Behaviour | Works on the phone while walking between floors, keeps a private notebook | Seen on 2 visits |
| Obstacles | The sewing floor reports numbers at the end of the day, by voice | All 5 |
| Anxiety | "If the system is wrong, the buyer blames me, not the system" | P2, P7 |
| Not true for her | She does not plan production and does not need charts | 4 of 5 |

And the journey for one job: *When a buyer asks about an order, I want to see its real status, so I can answer without
calling the factory.*

| Step | What Nadia does | What she says | Time | Problem |
|---|---|---|---|---|
| 1. Question | Reads the buyer's e-mail | "Again order 118" | 2 min | - |
| 2. Search | Looks in notebook and spreadsheet | "This is from Monday" | 10 min | Old data |
| 3. Hand-over | Phones the floor supervisor | "He is not picking up" | 45 min | Nobody owns this step |
| 4. Count | The supervisor counts by hand | "About 2,000, I think" | 20 min | Not exact |
| 5. Answer | Writes a careful reply | "I hope that is right" | 5 min | Risk for her name |

What is new here:

* The persona has a **source** column. A line without a source is a guess and must be marked as one.
* "Not true for her" is as valuable as the goals. It has just removed a page of charts from the plan.
* The longest step is a hand-over between two people. No screen inside the merchandiser's app can repair it alone. The
  supervisor needs an easy way to report, so he becomes the second persona.
* The anxiety line changes the design. Every number must show *who* reported it and *when*.

## Common mistakes

* **Demographic posters.** "Rahim, 28, likes cricket" does not help anyone to choose. Ask of every line: which decision
  would change if this were different?
* **Too many personas.** With nine of them, everyone finds one to support any idea. Choose one primary persona per product
  area, and name the people you are *not* serving now.
* **Hiding the solution in the job.** "I want to click a button to export" is a feature. Ask "so that you can do what?"
  until no screen is left.
* **Mapping only your own screens.** The journey begins before the app opens and ends after it closes.
* **Never updating.** Behaviour changes. Put a date on the persona and check it again after new research.
* **Stereotypes.** "Village users do not understand technology" is not a finding. Write what you saw: "Two of four asked a
  nephew to type the number."

## Try it yourself

1. **Keep or delete?** For a bill-payment product: (a) pays bills for his parents in another town, (b) wears glasses, (c)
   gets his salary on the 7th and pays everything on the 8th. *Expected:* keep a and c. Keep b only if it changes a
   decision, for example the text size.
2. **Write the job.** A student photographs every page of a friend's notes before an exam. *Expected:* something like "When
   the exam is close and I have missed classes, I want to get the full notes quickly, so I can study everything that may be
   asked." The camera is not in it.
3. **Change the rule.** In the query, let "came back" mean three or more orders and "bought once or twice" cover the
   others. *Expected:* never bought 1, bought once or twice 8, came back 1.

Notice in drill 3 how one small rule changes the story from "3 of 10 come back" to "1 of 10". Always print the definition
next to the number.

## Mini assignment

Use your notes from the previous lesson, or interview two new people. Produce one page with three parts:

* a persona of six lines with a *source* column, where at least one line is honestly marked "assumption";
* one job story, and three things that people "hire" for this job today, including a non-digital one;
* a journey map with at least five steps, where at least one happens outside any app.

Circle the step you would work on first and write one sentence that explains why, using the time, the number of people or
the cost of a mistake. If you cannot choose, you probably need one more interview.

## Summary

* Group users by behaviour and goal. Use age and city only when they change a decision.
* A **persona** is a pattern from research with sources, not an invented character.
* A **job** is the progress a person wants in a situation. It shows who your real competitors are.
* A **journey map** shows the whole path. Look carefully at the hand-overs.
* People switch when push and pull are stronger than habit and anxiety.
* Next you will look around these users: the **market and the competitors**.
