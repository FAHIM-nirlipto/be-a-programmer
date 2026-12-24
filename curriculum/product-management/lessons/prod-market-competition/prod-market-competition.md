---
id: prod-market-competition
title: "Market and Competitors"
module: prod-market-competition
order: 1
difficulty: beginner
minutes: 45
language: python
prerequisites: [prod-personas-jobs]
objectives:
  - Estimate a market from the bottom up, with assumptions that can be checked one by one.
  - Find the assumption that changes the result most, and test it first.
  - List the real alternatives of a customer, including doing nothing.
  - Write a positioning statement that names who the product is for and who it is not for.
challenges: [prod-market-competition-ch-bottom-up-sizing, prod-market-competition-ch-one-percent-pitch]
quiz:
  - type: choice
    question: Which estimate is built from the bottom up?
    options:
      - "\"The health sector is worth thousands of crores, and we will take a small part of it.\""
      - "\"Digital services are growing fast, so our market will double.\""
      - "\"Our biggest rival is rich, so the market must be large.\""
      - "\"960 clinics take serials by phone, one in four would pay, and each pays 18,000 taka a year.\""
    answer: 3
    explanation: It multiplies a countable number of customers, a share and a price. Each of the three can be checked separately. The other sentences give you nothing to check.
  - type: output
    question: A market is filtered step by step. What does this print?
    code: |
      clinics = 1000
      for share in [0.5, 0.5, 0.2]:
          clinics = clinics * share
      print(int(clinics))
    answer: "50"
    explanation: Every share applies to what is LEFT, not to the first number - 1000, 500, 250, 50. Three friendly-looking filters leave only one clinic in twenty.
  - type: choice
    question: A small clinic keeps its appointments in a paper register. You sell booking software. What is your most important competitor in this clinic?
    options:
      - "The paper register and the assistant who knows it by heart"
      - "The best-known international hospital system"
      - "Any company that has more engineers than you"
      - "Nobody, because the clinic has no software"
    answer: 0
    explanation: The clinic already "hired" the register for this job. It is cheap, it works without electricity and everybody knows it. If your product is not clearly better than that, the other rivals do not matter.
  - type: output
    question: Which number does this print?
    code: |
      visits = 2 * 4 * 40        # people x visits per week x weeks
      clinics_seen = visits // 4 # a clinic needs four visits
      customers = clinics_seen // 4
      print(customers)
    answer: "20"
    explanation: 320 visits reach 80 clinics, and one in four signs - 20 customers. The capacity of your own team often limits the first year more than the size of the market.
  - type: choice
    question: You change one assumption at a time. The number of clinics moves the result by 5%, the price by 30% and the share of clinics that will pay by 60%. What should you research first?
    options:
      - "The number of clinics, because it is the easiest to find"
      - "The share of clinics that will pay"
      - "All three with equal effort"
      - "None of them, because an estimate is never exact"
    answer: 1
    explanation: Put research time where a wrong guess hurts most. An exact count of clinics makes the result look scientific, but it hardly changes it.
  - type: choice
    question: Which positioning sentence helps a team the most?
    options:
      - "\"The best app for everyone.\""
      - "\"A modern, innovative and user-friendly health platform.\""
      - "\"For clinics with two to five doctors that lose patients on a busy phone line. Not for hospitals with their own IT team.\""
      - "\"Cheaper than all other systems, with more features.\""
    answer: 2
    explanation: It names who, which problem and who is excluded. Every developer and salesperson can use it to say no. The others could be written on any product in the world.
  - type: choice
    question: Your rival releases a video-call feature. What is the best first reaction?
    options:
      - "Copy it quickly so that customers do not compare"
      - "Ignore it, because rivals should never influence you"
      - "Ask your customers which problem they would solve with it, and compare that with your strategy"
      - "Lower the price"
    answer: 2
    explanation: A rival's release is information and not an instruction. They may be wrong, or they may serve different customers. Learn about the need behind it before you spend anything.
exercise:
  prompt: >
    New interviews show that only half of the remaining clinics have an assistant who may use a smartphone at work. Add
    this as one more filter at the end of the list, with the label `assistant may use a phone` and the share `0.50`. The
    program should then print `480 clinics, 8640000 taka a year`.
  language: python
  starter: |
    clinics = 2400
    filters = [
        ("two or more doctors", 0.50),
        ("take serials by phone", 0.80),
    ]
    for label, share in filters:
        clinics = clinics * share
    price_per_year = 1500 * 12
    print(f"{clinics:.0f} clinics, {clinics * price_per_year:.0f} taka a year")
  expectedOutput: "480 clinics, 8640000 taka a year"
  hint: Copy one of the lines inside the square brackets, change the label and the share, and keep the comma at the end of the line.
  solution: |
    clinics = 2400
    filters = [
        ("two or more doctors", 0.50),
        ("take serials by phone", 0.80),
        ("assistant may use a phone", 0.50),
    ]
    for label, share in filters:
        clinics = clinics * share
    price_per_year = 1500 * 12
    print(f"{clinics:.0f} clinics, {clinics * price_per_year:.0f} taka a year")
---

## Why it matters

A real problem is not enough. If only forty people have it, or if they already solve it for free in a way that is good
enough, the product will not survive. Before a company puts a year of salaries into an idea, someone must answer three
plain questions: *How many customers could we reach? What do they use now? Why would they change to us?*

The answers will never be exact. Their value is that they are written down, so that a colleague can say "I do not believe
the third number" and you can go and check it.

## The simple explanation

**Market size** is usually described with three circles, from large to small:

* **TAM** (total addressable market): everyone who could use this kind of product, if nothing stood in the way.
* **SAM** (serviceable addressable market): the part your product, language, price and region really fit.
* **SOM** (serviceable obtainable market): the part you can realistically win in the next year or two with your team.

There are two ways to calculate. **Top-down** starts with a huge number from a report and takes a small slice: "one percent
of the health market". Nobody can check why it should be one percent. **Bottom-up** starts with customers you can count:

> customers you can reach × share that will pay × what each pays in a year

**Competitors** are everything a customer could use for the same job, not only products that look like yours:

| Kind | Example for a clinic booking tool |
|---|---|
| Direct | Another booking app for small clinics |
| Indirect | A full hospital system that includes bookings |
| Substitute | A paper register, a phone and an experienced assistant |
| Doing nothing | Patients come and wait in line, as always |

**Positioning** is the answer to "compared with what, and for whom, is this product the obvious choice?" It says who the
product is for, which alternative it replaces, and what it does clearly better.

## Real-world analogy

You want to open a tea stall near a bus stand. Top-down thinking says, "Bangladesh drinks an enormous amount of tea. If I
get a tiny slice, I am rich." Bottom-up thinking stands at the bus stand on a Tuesday and counts: 300 people pass in the
morning, about one in six stops for tea, a cup costs 10 taka, so that is around 500 taka per morning. Now you can decide.

Then you look at the competition. It is not only the other stall. It is also the flask that drivers bring from home, and
the bus that leaves in two minutes. If most people do not stop because they are in a hurry, a better tea will not help. A
faster tea will. That is positioning.

## Visual explanation

A bottom-up estimate is a row of filters. Each filter is one assumption that can be checked:

```text
  2,400  private clinics in the four target cities        TAM (for this plan)
    |    x 0.50  have two or more doctors
  1,200
    |    x 0.80  take serials by phone
    960                                                    SAM
    |    x 0.25  would pay for a tool
    240    ->  240 x 18,000 taka = 4,320,000 taka a year

    20  clinics our two salespeople can win in year one    SOM
         -> 20 x 18,000 taka = 360,000 taka
```

The last two lines often surprise a room. The market may be large enough, and still the first year depends on how many
clinics two people can visit.

## Code example

ClinicQ is an invented booking tool. All numbers below are assumptions for practice. The program shows the filters and then
checks them against the capacity of the team.

```python
clinics = 2400
price_per_year = 1500 * 12          # taka: monthly price x 12 months

filters = [
    ("have two or more doctors", 0.50),
    ("take serials by phone", 0.80),
    ("would pay for a tool", 0.25),
]
print(f"{clinics:>5.0f} clinics in the four cities")
for label, share in filters:
    clinics = clinics * share
    print(f"{clinics:>5.0f} {label}")
print(f"Reachable market: {clinics * price_per_year:,.0f} taka a year")

# What can our own team do in the first year?
visits = 2 * 4 * 40                 # salespeople x visits per week x weeks
seen = visits / 4                   # a clinic needs about four visits
won = seen * 0.25                   # one in four signs
print(f"First year: {won:.0f} clinics, {won * price_per_year:,.0f} taka")
```

It prints:

```text
 2400 clinics in the four cities
 1200 have two or more doctors
  960 take serials by phone
  240 would pay for a tool
Reachable market: 4,320,000 taka a year
First year: 20 clinics, 360,000 taka
```

## Step-by-step walkthrough

1. The first number should be countable: a directory, a register, or a walk through one district that you multiply
   carefully. Write the source next to it.
2. The price is written as `1500 * 12`, so that everybody sees the unit. Mixing monthly and yearly money is one of the most
   common errors in market estimates.
3. Each filter multiplies what is **left**. The order does not change the result, but it makes the story easy to follow.
4. The last filter, "would pay for a tool", is the weakest. In an early plan it is a guess, so mark it as one.
5. The second part starts from the team and not from the market. Two people, four visits a week, forty working weeks: 320
   visits. If a clinic needs four visits, they can work through 80 clinics, and 20 of them may sign.
6. Now there is a real discussion. If 360,000 taka does not pay two salaries, the company needs a cheaper way to sell, a
   higher price, or a different customer. Finding this out in a table is much cheaper than finding it out in December.

## Another worked example

Which guess is the dangerous one? Take a low and a high value for each assumption, change **one at a time**, and look at the
distance between the two results. This is called a sensitivity check.

```python
base = {"clinics": 960, "share that pays": 0.25, "price per year": 18000}
ranges = {
    "clinics": (900, 1000),
    "share that pays": (0.05, 0.35),
    "price per year": (12000, 24000),
}

def market(values):
    result = 1
    for number in values.values():
        result *= number
    return result

print(f"base case: {market(base):,.0f} taka")
for name, (low, high) in ranges.items():
    worst = market({**base, name: low})
    best = market({**base, name: high})
    print(f"{name}: {worst:,.0f} to {best:,.0f}, swing {best - worst:,.0f}")
```

```text
base case: 4,320,000 taka
clinics: 4,050,000 to 4,500,000, swing 450,000
share that pays: 864,000 to 6,048,000, swing 5,184,000
price per year: 2,880,000 to 5,760,000, swing 2,880,000
```

What is new here:

* `{**base, name: low}` means "a copy of the base case with one value replaced". Everything else stays the same, so the
  difference belongs to that one assumption.
* The number of clinics hardly matters. The share that pays matters more than ten times as much. So do not spend next week
  on a perfect list of clinics. Spend it asking ten clinic owners for a small paid trial.
* An honest slide shows the range: "between 0.9 and 6 million taka, mostly depending on how many will pay".

Then compare the alternatives through the eyes of the customer. These notes come from the invented team's clinic visits:

| What the owner cares about | Paper register | Big hospital system | Another app | ClinicQ (planned) |
|---|---|---|---|---|
| Works when the internet is down | Yes | Partly | No | Yes, last list is saved |
| Assistant learns it in | Known already | Weeks | A day | 15 minutes |
| Patient can book at night | No | Yes | Yes | Yes |
| Cost for the owner | Very low | High | Medium | Medium |

**Positioning statement:** *For clinics with two to five doctors whose phone line is busy every morning, ClinicQ is a
booking tool that lets patients take a serial at any hour. Unlike a paper register it works at night, and unlike hospital
systems the assistant learns it in fifteen minutes. It is not for hospitals with an IT department.*

## Common mistakes

* **"We need only 1% of the market."** One percent is not modest if you cannot name the first hundred customers. Ask who
  they are and how they will hear about you.
* **"We have no competitors."** Then what do people do today? If the answer is "nothing", perhaps the problem is not
  painful enough to pay for.
* **Comparing features and not jobs.** A table with fifty tick marks proves that you have a long list. Use four or five
  lines that customers mentioned.
* **Choosing the rows so that you win.** Include at least one line where you lose. In the table above it is the cost.
* **Mixing units.** Month and year, users and clinics, revenue and profit. Write the unit next to every number.
* **Treating an estimate as a fact.** After three meetings "about 240, a guess" becomes "240" in somebody's slide. Keep the
  assumptions on the same page as the result.

## Try it yourself

1. **Count from the bottom.** A tuition app: 5,000 students in the area, 40% take private lessons, 10% of those would pay
   200 taka a month. What is the market per year? *Expected:* 5,000 × 0.4 × 0.1 = 200 students, and 200 × 200 × 12 =
   480,000 taka.
2. **Four competitors.** For an app that splits shared house expenses, find one direct, one indirect, one substitute and
   "doing nothing". *Expected:* for example another splitting app, a banking app with shared notes, a paper list on the
   fridge, and "one friend always pays and forgets".
3. **Find the weak number.** Change the range of "price per year" in the second program to `(5000, 24000)`. Which
   assumption has the largest swing now? *Expected:* still the share that pays, 5,184,000 against 4,560,000 for the price.

If you do not know a number, write a range and not a guess that looks precise.

## Mini assignment

Choose a small business you can visit: a tailoring shop, a pharmacy, a coaching centre. Imagine one tool for it and write
one page:

* a bottom-up estimate for your own district with three or four filters, and a *source* or the word "guess" beside each;
* a sensitivity check that names your most dangerous assumption;
* a comparison table with at least three alternatives, one of them not digital, and one row where you lose;
* a positioning statement of two or three sentences, including who it is **not** for;
* the cheapest thing you could do this week to test the dangerous assumption.

## Summary

* Estimate from the bottom up: customers you can count × share × price per year. Write down every assumption.
* TAM, SAM and SOM are three circles. In the first year your own capacity often decides.
* Change one assumption at a time and research the one with the largest swing first.
* Competitors are all alternatives for the same job, including paper and doing nothing.
* Good positioning says for whom, instead of what, what is better and for whom not.
* Next you will use all of this to make a choice: **vision and strategy**.
