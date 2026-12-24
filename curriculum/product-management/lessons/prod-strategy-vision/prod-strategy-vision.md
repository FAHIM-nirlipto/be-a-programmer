---
id: prod-strategy-vision
title: "Vision and Strategy"
module: prod-strategy-vision
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [prod-market-competition]
objectives:
  - Explain the difference between vision, strategy, goals and roadmap.
  - Write a strategy with a diagnosis, a choice and a few actions that support each other.
  - Recognise a wish list that calls itself a strategy.
  - Use a strategy to say no to a good idea in a way people accept.
challenges: [prod-strategy-vision-ch-strategy-filter, prod-strategy-vision-ch-read-strategy-page]
quiz:
  - type: choice
    question: Which sentence is a vision?
    options:
      - "\"In the second quarter we release credit books and a reorder button.\""
      - "\"Every small shop can keep its shelves full without borrowing at a high price.\""
      - "\"We will win small shops, not households, because our depots are already next to them.\""
      - "\"Weekly reorders rise from 30% to 45% by June.\""
    answer: 1
    explanation: A vision describes a better future for the customer and holds for years. The others are a roadmap item, a strategy and a goal.
  - type: choice
    question: "A company writes, \"Our strategy is to be number one in quality, price and service for all customers.\" What is missing?"
    options:
      - "A choice, because nobody would ever choose the opposite"
      - "A larger number, such as number one in three countries"
      - "A list of features for each customer group"
      - "A release date"
    answer: 0
    explanation: A quick test is to turn the sentence around. If the opposite is silly ("bad quality for a high price"), the sentence contains no choice. It is a wish.
  - type: output
    question: What does this print?
    code: |
      our_customer = "small shops"
      idea = {"name": "gift wrapping", "customer": "households"}
      if idea["customer"] == our_customer:
          print("discuss", idea["name"])
      else:
          print("not now:", idea["name"])
    answer: "not now: gift wrapping"
    explanation: The idea serves households, and the strategy chose small shops. The idea may still be good. It is just not for this team this year.
  - type: choice
    question: What belongs in the diagnosis part of a strategy?
    options:
      - "The features that the team wants to build"
      - "The launch plan and the budget"
      - "The one or two facts that explain why winning is hard right now"
      - "The values of the company"
    answer: 2
    explanation: The diagnosis names the real obstacle, for example "shops run out of stock on Thursdays because orders close on Tuesday". Without it, actions are only activity.
  - type: output
    question: What does this print?
    code: |
      hours = {"reorder button": 60, "recipe videos": 90, "credit book": 50}
      strategic = ["reorder button", "credit book"]
      on_strategy = sum(hours[name] for name in strategic)
      print(on_strategy, "of", sum(hours.values()))
    answer: "110 of 200"
    explanation: 60 + 50 = 110 hours support the strategy, and the videos took the other 90. The calendar shows the real strategy of a team better than its slides do.
  - type: choice
    question: Two actions belong to a coherent strategy when ...
    options:
      - "they are finished in the same quarter"
      - "they have the same size"
      - "different departments have asked for them"
      - "one makes the other work better, and both attack the same obstacle"
    answer: 3
    explanation: Coherent means that the actions support each other. A cheap delivery and a premium gift service in the same small team pull in opposite directions, even if both finish on time.
  - type: choice
    question: Your strategy excludes restaurants. A restaurant chain offers a large contract, but it needs night delivery and invoices in a special format. What is the best first step?
    options:
      - "Sign it. Money is always strategic."
      - "Refuse at once. A strategy must never change."
      - "Show what the contract would take away from the current bets, and decide openly whether the strategy should change"
      - "Accept it quietly and hide the extra work inside the current sprint"
    answer: 2
    explanation: A strategy is a choice you can change on purpose. The danger is changing it by accident, one exception at a time.
exercise:
  prompt: >
    The team decided that a request must match the customer **and** one of the two bets. The program checks only the
    customer, so "loyalty points" gets in. Change the condition in the `if` line. The correct output is
    `now: reorder button` and then `later: loyalty points`.
  language: python
  starter: |
    customer = "small shops"
    bets = ["faster restock", "credit book"]
    requests = [
        ("reorder button", "small shops", "faster restock"),
        ("loyalty points", "small shops", "loyalty"),
    ]
    for name, who, bet in requests:
        if who == customer:
            print("now:", name)
        else:
            print("later:", name)
  expectedOutput: |
    now: reorder button
    later: loyalty points
  hint: Keep the first test, write the word and after it, and then ask whether bet is in the list bets.
  solution: |
    customer = "small shops"
    bets = ["faster restock", "credit book"]
    requests = [
        ("reorder button", "small shops", "faster restock"),
        ("loyalty points", "small shops", "loyalty"),
    ]
    for name, who, bet in requests:
        if who == customer and bet in bets:
            print("now:", name)
        else:
            print("later:", name)
---

## Why it matters

A team without a strategy still has a plan. It is written by whoever shouted last. On Monday the biggest customer wants a
report, on Tuesday a rival releases a chat, on Wednesday the founder reads an article about AI. Each decision looks sensible
by itself. After a year the product does twelve things for five kinds of people, and none of them well.

A strategy is a decision made once, calmly, so that a hundred small decisions become easy. It is also the document that
allows you to say "no" without making it personal.

## The simple explanation

Four words are often mixed up. They answer different questions and live for different lengths of time:

| Word | Question | Lives for | Example (invented wholesale app **Jhuri**) |
|---|---|---|---|
| **Vision** | What will be better for the customer one day? | Many years | "Every small shop keeps its shelves full without expensive loans." |
| **Strategy** | Which customers and problem do we choose, and why can we win there? | One to three years | "Win small shops near our depots with next-morning restock." |
| **Goal** | How will we see progress? | A quarter or a year | "Shops that reorder weekly rise from 30% to 45%." |
| **Roadmap** | What do we work on first? | Weeks to months | "Now: reorder last list. Next: credit book." |

A good strategy has three parts. Richard Rumelt, who wrote a well-known book about strategy, calls them the diagnosis, the
guiding policy and coherent actions. In simple words:

1. **What is really in the way?** One honest look at the situation, with facts.
2. **What do we choose?** Which customer, which problem, which way to win, and what we therefore will *not* do.
3. **What do we do about it?** Three or four actions that support each other.

A strategy also needs a **reason to win**: something you have or can build that others cannot copy quickly. It might be
depots in the right streets, trust with shopkeepers, or data that improves with every order. "Our people work hard" is not
a reason. Everyone else's people do too.

Two quick tests catch most weak strategies:

* **The opposite test.** Turn the sentence around. "We focus on small shops, not households" has a sensible opposite, and
  some rival has chosen it. "We focus on quality" has none.
* **The no test.** Name three good ideas that this strategy rejects. If you cannot, it rejects nothing.

## Real-world analogy

A cricket captain with a weak pace attack and three good spinners looks at a dry pitch. That is the *diagnosis*. She decides
to win the match in the middle overs with spin, and accepts that she will give away some runs at the start. That is the
*choice*, including its price. Then she places the fielders close, brings the spinners on early and asks the keeper to stand
up to the stumps. These *actions* belong together. Each makes the others stronger.

A captain who says "our strategy is to bowl well, bat well and field well" has said nothing. The vision is the trophy. The
scoreboard is the goal. The strategy is the plan that fits *this* team on *this* pitch.

## Visual explanation

```text
  VISION      Every small shop keeps its shelves full without expensive loans
     |
  DIAGNOSIS   Shops run out of rice and oil before the weekend.
     |        Wholesalers deliver after two days and want cash.
     |
  CHOICE      Small shops within 5 km of a depot. Next-morning restock.
     |        NOT: households, gifts, other cities this year.
     |
     +----------------+-----------------+------------------+
     v                v                 v                  v
  reorder list     night packing     7-day credit      depot number 3
  in two taps      at the depot      for loyal shops   in the same area
     |                |                 |                  |
     +------- each action makes the next one work better --+
```

## Code example

A strategy is useful only if it changes what you do on a normal Tuesday. Here is Jhuri's request list, checked against the
two choices: *for whom* and *which bet*.

```python
customer = "small shops"
bets = ["next-morning restock", "credit for shops"]

requests = [
    ("Reorder last week's list", "small shops", "next-morning restock"),
    ("Gift wrapping", "households", "gifts"),
    ("Loyalty points", "small shops", "loyalty"),
    ("Reminder before credit is due", "small shops", "credit for shops"),
    ("Recipe videos", "households", "content"),
]

counts = {"now": 0, "not now": 0, "no": 0}
for name, who, bet in requests:
    if who != customer:
        answer, reason = "no", "serves " + who
    elif bet not in bets:
        answer, reason = "not now", "right customer, but outside our two bets"
    else:
        answer, reason = "now", "supports " + bet
    counts[answer] += 1
    print(f"{answer:<8}{name} - {reason}")
print(counts)
```

It prints:

```text
now     Reorder last week's list - supports next-morning restock
no      Gift wrapping - serves households
not now Loyalty points - right customer, but outside our two bets
now     Reminder before credit is due - supports credit for shops
no      Recipe videos - serves households
{'now': 2, 'not now': 1, 'no': 2}
```

## Step-by-step walkthrough

1. The first two lines *are* the strategy, made so short that a program can use them. If you cannot shorten yours this far,
   it is not clear yet.
2. The first question is about the customer. If an idea serves somebody else, its quality is not important here.
3. The second question is about the bets. "Loyalty points" is for the right customer and may be a fine idea. It gets "not
   now", because two bets with full attention are better than five without.
4. Every answer has a **reason**. This is what you send to the person who asked: not "rejected", but "we have chosen
   next-morning restock and credit for this year, and this supports neither. Here is what would change our mind."
5. The program cannot decide whether the strategy is right. It checks only whether you follow it. A person must test the
   strategy itself, with customers and numbers.
6. The last line counts the answers: two "now", one "not now" and two "no". Three of five ideas do not start this year.
   For a small team that is a healthy result. If every answer were "now", the strategy would not be choosing anything.

## Another worked example

How did Jhuri choose small shops in the first place? The team compared three customer groups after research and gave each a
score from 1 to 5. Then they tested the choice: does the winner change if one criterion becomes more important?

```python
# pain, can we reach them, can we win (1 = weak, 5 = strong)
groups = {
    "households": (2, 3, 1),
    "small shops": (4, 4, 4),
    "restaurants": (5, 2, 3),
}
for weight in [1, 2, 3, 4]:
    totals = {}
    for name, (pain, reach, win) in groups.items():
        totals[name] = pain * weight + reach + win
    best = max(totals.values())
    winners = [name for name, total in totals.items() if total == best]
    print(f"pain counts x{weight}: {totals} -> {' and '.join(winners)}")
```

```text
pain counts x1: {'households': 6, 'small shops': 12, 'restaurants': 10} -> small shops
pain counts x2: {'households': 8, 'small shops': 16, 'restaurants': 15} -> small shops
pain counts x3: {'households': 10, 'small shops': 20, 'restaurants': 20} -> small shops and restaurants
pain counts x4: {'households': 12, 'small shops': 24, 'restaurants': 25} -> restaurants
```

What is new here:

* Small shops stay in front until pain counts three times as much as the other criteria. The choice is fairly stable.
* Restaurants have the strongest pain, but the team can hardly reach them. A loud need is not enough if you cannot serve it.
* The scores do not make the decision. They show where people disagree. If two colleagues give "can we win" a 2 and a 5,
  that conversation is worth more than the total.

The result is a **strategy on one page**:

| Part | Filled in |
|---|---|
| Diagnosis | 14 of 18 shops we visited were out of rice or oil on Friday. Wholesalers need two days and cash. |
| Choice | Small grocery shops within 5 km of our two depots |
| Way to win | Order until 9 p.m., delivery before 8 a.m. |
| Reason to win | Our depots stand empty at night, and rivals deliver from outside the city |
| We will not do | Households, gifts, a third city, a marketplace for other sellers |
| Actions | Reorder list, night packing, 7-day credit, a third depot in the same area |
| We are wrong if | After three months fewer than 4 in 10 shops order every week |

The last row is rare in real companies and very valuable. It says in advance which fact would make you change your mind.

## Common mistakes

* **A goal dressed as a strategy.** "Grow 40%" tells nobody what to do differently tomorrow.
* **A list of everything.** Twelve "strategic priorities" mean that no priority exists.
* **Copying the leader.** The market leader's strategy fits their size and their money. Yours must fit your depots.
* **Fluff.** "We leverage synergies to empower stakeholders." Read it to a shopkeeper. If she laughs, write it again.
* **No price.** Every real choice costs something. If nobody is a little unhappy, you probably have not chosen.
* **Keeping it secret.** If only the managers have seen the strategy, support, sales and engineers will choose by instinct.
  One page that everybody has read beats forty slides that nobody can find.

## Try it yourself

1. **The opposite test.** Which of these is a choice? (a) "We put customers first." (b) "We sell only through shops, never
   online." (c) "We innovate." *Expected:* only b. Its opposite is a sensible plan that other companies follow.
2. **Three times no.** Use Jhuri's page. Name three *good* ideas it rejects this year. *Expected:* for example a home
   delivery app, festival gift boxes, and opening in Chattogram.
3. **Change the facts.** In the second program raise "can we reach them" for restaurants from 2 to 4. What wins at weight 1
   and at weight 2? *Expected:* small shops and restaurants are equal at weight 1 (12 each), and restaurants win at weight 2
   (17 against 16).

Drill 3 shows why a strategy has a date on it. When an important fact changes, the choice may change too.

## Mini assignment

Choose a small business or a student project you know. Write its strategy on one page with the seven rows of the table above.
Then test it:

* turn the "choice" row into its opposite, and name somebody who follows the opposite;
* list three requests this business has received, and answer each with "now", "not now" or "no" and one sentence of reason;
* show the page to one person for one minute, take it away, and ask what the business will *not* do. If they cannot say,
  shorten it.

## Summary

* **Vision** is the better future, **strategy** is the choice, **goals** show progress, and the **roadmap** gives the order.
* A strategy needs a diagnosis, a choice with a price, and actions that support each other.
* Write down why you can win, what you will not do, and which fact would prove you wrong.
* Use the opposite test and the no test on every strategy, first of all on your own.
* Answer requests with a reason from the strategy, not with your personal taste.
* Next you will turn the strategy into numbers a team can follow: **goals and OKRs**.
