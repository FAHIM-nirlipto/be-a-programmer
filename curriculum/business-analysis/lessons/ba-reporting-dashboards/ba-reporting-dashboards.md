---
id: ba-reporting-dashboards
title: "KPIs, Reports and Dashboards"
module: ba-reporting-dashboards
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ba-sql-analysis]
objectives:
  - "Define a KPI so precisely that two people calculate the same value."
  - "Choose a chart by the question and recognise a chart that misleads."
  - "Tell a real change from the usual ups and downs before anybody acts."
  - "Specify a dashboard that starts from decisions, not from available data."
challenges: [ba-reporting-dashboards-ch-network-rate, ba-reporting-dashboards-ch-cut-axis]
quiz:
  - type: choice
    question: "What makes a metric a KPI?"
    options:
      - "It is shown in large digits at the top of a dashboard"
      - "It can be calculated automatically every day"
      - "It shows whether an important goal is being reached, and somebody acts on it"
      - "It is a percentage and not an absolute number"
    answer: 2
    explanation: "KPI stands for key performance indicator. The word \"key\" is the point: linked to a goal, few in number, with an owner who reacts."
  - type: choice
    question: "\"On-time rate = parcels delivered on time / parcels delivered.\" Which parcels does this definition hide?"
    options:
      - "Parcels that are overdue and have not arrived at all"
      - "Parcels that arrived one day late"
      - "Parcels that arrived too early"
      - "Parcels that were delivered on a holiday"
    answer: 0
    explanation: "A lost parcel is never delivered, so it never enters the denominator. The worse the losses, the better the rate looks. Divide by the parcels that were due."
  - type: choice
    question: "You want to show how the monthly number of complaints developed over two years. Which chart fits?"
    options:
      - "A pie chart with 24 slices"
      - "A bar chart sorted by the number of complaints"
      - "A table with red and green cells"
      - "A line chart with time from left to right"
    answer: 3
    explanation: "Development over time is a line. Sorting by size would destroy the order of the months, and nobody can compare 24 slices."
  - type: output
    question: "A bar chart has an axis that starts at 80. What does this print?"
    code: |
      start = 80
      before, after = 84, 88
      print((after - start) / (before - start), round(after / before, 2))
    answer: "2.0 1.05"
    explanation: "The second bar is drawn twice as long, but the value is only about 5% larger. The reader sees the length, not the small numbers at the edge."
  - type: choice
    question: "The on-time rate was between 92.4% and 93.8% in the last eight weeks. This week it is 92.6%, last week it was 93.3%. What do you report?"
    options:
      - "\"The rate has collapsed by 0.7 points\", and you ask for an urgent meeting"
      - "\"Within the usual range\", and you keep watching"
      - "Nothing, because a KPI must only be reported once a month"
      - "The average of both weeks, so that the decline disappears"
    answer: 1
    explanation: "Every process has ups and downs. Whoever reacts to each of them keeps the team busy with explanations of coincidence."
  - type: output
    question: "What does this print?"
    code: |
      small = 5 / 10
      large = 900 / 1000
      print(f"{(small + large) / 2:.0%} {(5 + 900) / (10 + 1000):.0%}")
    answer: "70% 90%"
    explanation: "The average of the two rates gives 10 cases the same weight as 1,000. Add up numerators and denominators first, then divide."
  - type: choice
    question: "What do you clarify first when somebody asks for a dashboard?"
    options:
      - "Which decisions the reader makes with it, and how often"
      - "Which colours the company uses"
      - "Which tables exist in the database"
      - "How many charts fit on one screen"
    answer: 0
    explanation: "Decision and rhythm determine the content. A dashboard built from the available tables shows what is easy to show."
exercise:
  prompt: |
    1,000 parcels were due in Sylhet. 800 have been delivered, 640 of them on time. The other 200 are overdue and still missing. The program hides them, because it divides by the delivered parcels. The new definition is: on time divided by
    **due**. Change the calculation so that it prints `Sylhet: 64% on time`.
  language: python
  starter: |
    due = 1000
    delivered = 800
    on_time = 640

    rate = on_time / delivered
    print(f"Sylhet: {rate:.0%} on time")
  expectedOutput: "Sylhet: 64% on time"
  hint: "Only the number under the division line changes."
  solution: |
    due = 1000
    delivered = 800
    on_time = 640

    rate = on_time / due
    print(f"Sylhet: {rate:.0%} on time")
---

## Why it matters

Titas Courier, a fictional parcel service, has a dashboard with 34 charts. In the middle, in large green digits: "On time: 93%". At the same time the phones in Sylhet do not stop ringing. Customers ask for parcels that should have arrived two weeks ago.

Both are true. The rate counts only parcels that **were delivered**. A parcel that is lying lost in a warehouse does not appear in it. The more parcels get lost, the less they disturb the green number.

Nobody wanted to deceive anybody. Somebody chose a definition that was easy to calculate, and nobody asked what it leaves out. Reports direct attention: what is on the screen gets repaired, what is missing gets forgotten. This is why an analyst treats a KPI like a requirement.

## The simple explanation

A **metric** is anything you measure. A **KPI** (key performance indicator) is one of the few metrics that show whether an important goal is being reached. Three questions separate them: Which goal does it belong to? Who is responsible? What do we do when it gets worse?

Some KPIs look **back** (lagging): complaints last month, revenue. Others look **ahead** (leading): parcels that are still in the warehouse at 6 p.m. and will be late tomorrow. A good set has both.

Each KPI gets a **definition card**. Then nobody has to argue later:

```text
KPI CARD 03   On-time rate                              Owner: Head of Operations
Goal              Customers can rely on the promised day.
Formula           parcels delivered by the promised date / parcels with a promised date in the week
Counts            every parcel that was due, also lost ones and those still under way
Does not count    parcels that the customer stopped before the first delivery attempt
Date              promised date given at the time of the order, not a corrected date
Source, rhythm    table parcels, every Monday 7 a.m. for the past week
Target            95%; below 90% the branch manager reports the cause and the measure by Wednesday
Can be cheated    by promising longer times. So watch with it: average promised days (card 04)
```

A **report** answers questions in detail, at a fixed time, often for reading and archiving. A **dashboard** shows the current state at a glance, for somebody who decides regularly. A one-time question needs neither, only an answer.

The chart follows from the question:

| Question | Chart |
|---|---|
| How does it develop over time? | Line, time from left to right |
| Which one is larger? | Bars, sorted, axis from zero |
| How are the values spread? | Histogram |
| Is there a connection between two values? | Scatter plot |
| What is the exact value? | Table or one large number |

## Real-world analogy

The dashboard of a car has a speedometer, a fuel gauge and a few warning lamps. The car measures hundreds of things: the pressure in the cylinders, the temperature of the exhaust. You do not see any of that, because you would not drive differently.

You see the fuel gauge because you will turn right at the next filling station if it is low. That is the test for each chart: *What will the reader do differently when it moves?* All other values belong in the workshop, where somebody can look them up if necessary.

## Visual explanation

The same two numbers, drawn twice. In July 91% of the parcels were on time, in August 94%.

```text
 A  Axis starts at 90                               B  Axis starts at 0

 July    |#####                      91%            July    |##############################   91%
 August  |####################       94%            August  |###############################  94%
         +----+----+----+----+                              +-------+-------+-------+-------+
         90   91   92   93   94                             0       25      50      75     100

 Headline: "On time rate explodes!"                 Headline: "On time rate up 3 points"
```

The numbers in A are correct, and the reader still goes home with a wrong idea. The length of a **bar** stands for the value, so its axis must begin at zero. A **line** chart may start higher, because it shows direction and not length. Then write the start clearly on the axis.

## Code example

What does the definition do to the number? Three branches, one week: parcels that were due, delivered, and on time.

```python
# branch: (due, delivered, on time)
week = {
    "Dhaka": (9200, 9000, 8550),
    "Sylhet": (1000, 800, 640),
    "Khulna": (300, 200, 130),
}

for branch, (due, delivered, on_time) in week.items():
    print(f"{branch:<7} of delivered {on_time / delivered:.1%}   of due {on_time / due:.1%}")

total_due = sum(due for due, _, _ in week.values())
total_delivered = sum(delivered for _, delivered, _ in week.values())
total_on_time = sum(on_time for _, _, on_time in week.values())
average = sum(on_time / delivered for _, delivered, on_time in week.values()) / len(week)

print(f"average of the three rates: {average:.1%}")
print(f"all delivered parcels:      {total_on_time / total_delivered:.1%}")
print(f"all due parcels:            {total_on_time / total_due:.1%}")
```

## Step-by-step walkthrough

1. Each branch has three numbers. The gap between *due* and *delivered* is what was hidden so far: 500 parcels in one week.
2. For Sylhet the rate falls from 80.0% to 64.0%, for Khulna from 65.0% to 43.3%. Now the phone calls make sense.
3. `average` adds up the three rates and divides by three: `80.0%`. Khulna with 300 parcels weighs as much as Dhaka with 9,200. That number describes no customer.
4. `93.2%` is the green number from the dashboard: calculated correctly, defined badly.
5. `88.8%` follows the KPI card. It is worse, and it is the first one that a customer would recognise.

Notice what happens to the total: Dhaka is so large that it covers the problems of the two small branches. So show the total **and** the branches. A single number for everything rarely tells anybody where to go tomorrow.

When a definition changes, the line in the chart jumps. Recalculate the past with the new formula, or draw a mark: "New definition from 1 September". Otherwise somebody will look for the cause of a collapse that never took place.

## Another worked example

On Monday the rate is 92.5%, a week earlier it was 93.3%. The director writes: "What went wrong?" Before three people spend a day searching, compare the value with the usual ups and downs.

```python
last_weeks = [93.1, 92.4, 93.8, 92.9, 93.5, 92.6, 93.0, 93.3]
low, high = min(last_weeks), max(last_weeks)
print(f"usual range: {low} to {high}")

def judge(value):
    if value < low:
        return "below the usual range - look for the cause"
    if value > high:
        return "above the usual range - find out what helped"
    return "usual ups and downs - no action"

for value in [92.5, 90.9, 94.6]:
    print(value, "->", judge(value))
```

What is new here:

* **A value needs a comparison.** 92.5 alone is neither good nor bad. Target, last year and usual range are three possible yardsticks.
* **92.5 lies in the usual range.** It is lower than last week and still no news.
* **90.9 is a signal.** Here a day of searching is worth it. The same goes for 94.6: people like to forget to ask why something went *well*.
* **It is a rule of thumb.** Highest and lowest value of eight weeks are a rough limit, and with a new record you will be alarmed by chance now and then. Statisticians use control charts with calculated limits for this.

The page itself is specified like a requirement, before anybody opens a tool:

```text
DASHBOARD "Monday round"        Reader: head of operations and 3 branch managers, every Monday, 15 minutes
Decision                        Where do we send help this week?
1  Large number                 On-time rate of last week, target 95%, usual range (card 03)
2  Bars, sorted                 On-time rate per branch, with the number of due parcels next to it
3  Line, 26 weeks               On-time rate in total; mark for the change of definition
4  Table                        The 20 oldest overdue parcels with branch and last scan
Always visible                  data as of, source, link to the KPI card, name of the person to ask
Left out on purpose             revenue, staff costs, app downloads - no decision on Monday depends on them
```

## Common mistakes

* **Dividing by the convenient number.** Ask of every rate: who is missing from the denominator?
* **Averaging percentages.** Add up first, then divide.
* **Percentages without a base.** "Complaints up 100%" can mean from one to two. Write the number of cases next to it.
* **Rewarding a KPI without a counterweight.** Whoever is measured only by speed becomes careless. Give each important KPI a second one that would show the side effect.
* **Red and green as the only signal.** Some readers cannot tell the two apart. Add an arrow or a word.
* **A total that hides the groups.** Show where the problem is, not only that there is one.
* **Forty charts "just in case".** Ask after four weeks who has used which chart. Remove the others.
* **A dashboard as an answer to one question.** A one-time question gets a one-time answer. A dashboard has to be maintained for years.

## Try it yourself

1. **Find the gap.** "Satisfaction 4.8 of 5, asked after each completed purchase." *Expected:* everybody who gave up before paying is missing, and so are those who do not answer. A second measure such as "started but not completed purchases" belongs next to it.
2. **Change the numbers.** In the first program set Khulna to `(300, 300, 290)`. *Expected:* Khulna 96.7% in both columns, the average rises to `90.6%`, and all due parcels only to `90.3%`. Explain why the average jumps so far.
3. **Repair the headline.** "Complaints doubled in Khulna!" Last week there were 2 complaints for 300 parcels, this week 4 for 310. *Expected:* something like "Khulna: 4 complaints for 310 parcels (last week 2 for 300); too few cases for a trend, we keep watching".

In drill 2, compare the 300 parcels of Khulna with the 10,500 of the whole network. The average does not know this difference.

## Mini assignment

Choose something that you or your team wants to improve: answering customers, arriving on time, finishing homework. Write a KPI card with all lines from the example, including "does not count" and "can be cheated". Give the card and five invented records to two people. If they
calculate different values, improve the card, not the people.

Then sketch a dashboard on paper with at most four elements, for one named reader and one decision. Write under each element what the reader does when it gets worse. Cross out each element for which you cannot think of an answer. Finally, take a chart from
a newspaper or an advertisement and check the axis, base, period and headline.

## Summary

* A KPI is a metric with a goal, an owner and a reaction. Few are enough.
* The definition card settles formula, counted and uncounted cases, date, source and target. Look at the denominator first.
* Never average rates of groups of different size. Show the total and the groups.
* Bars start at zero. The question decides the chart, and the headline must not say more than the data.
* Compare a new value with the usual ups and downs before you raise the alarm.
* A dashboard starts with a reader and a decision. Next you will specify how systems exchange this data: **APIs and integration for analysts**.
