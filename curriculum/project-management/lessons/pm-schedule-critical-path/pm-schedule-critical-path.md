---
id: pm-schedule-critical-path
title: "Schedule and Critical Path"
module: pm-schedule-critical-path
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [pm-estimation]
objectives:
  - "Put work packages in order through real dependencies."
  - "Calculate the earliest and latest dates and the float of each task."
  - "Find the critical path and say which delay will move the end date."
  - "Shorten a schedule deliberately, and know when extra people bring nothing."
challenges: [pm-schedule-critical-path-ch-early-launch, pm-schedule-critical-path-ch-which-delay]
quiz:
  - type: choice
    question: "What is the critical path?"
    options:
      - "The tasks with the highest risk"
      - "The tasks that cost the most money"
      - "The longest chain of dependent tasks, which determines the shortest possible duration of the project"
      - "The shortest way from the start to the end"
    answer: 2
    explanation: "All chains must be finished, so the longest one sets the end date. 'Critical' refers to the date here, not to difficulty or price."
  - type: output
    question: "What does this print?"
    code: |
      photos_ready = 9
      shop_ready = 18
      start_loading = max(photos_ready, shop_ready)
      print(start_loading)
    answer: "18"
    explanation: "Loading the products needs both. It can begin only when the later of the two is ready, so max is the right function."
  - type: choice
    question: "A task has 6 days of total float. It becomes 4 days longer, and everything else goes to plan. What happens to the end date?"
    options:
      - "It stays the same, and 2 days of float are left"
      - "It moves by 4 days"
      - "It moves by 2 days"
      - "It comes 2 days earlier"
    answer: 0
    explanation: "Total float is the time a task can slip without moving the end of the project. 6 - 4 = 2 days remain."
  - type: choice
    question: "You shorten a task on the critical path by 8 days, but the project becomes only 6 days shorter. Why?"
    options:
      - "The program calculated incorrectly"
      - "Two days are always lost on meetings"
      - "The task was not on the critical path"
      - "Another chain is now the longest one and determines the end"
    answer: 3
    explanation: "As soon as the critical path becomes shorter than another chain, that chain takes over. Check again after each change."
  - type: output
    question: "What does this print?"
    code: |
      latest_finish = 21
      earliest_finish = 15
      total_float = latest_finish - earliest_finish
      print("critical" if total_float == 0 else f"float {total_float}")
    answer: "float 6"
    explanation: "21 - 15 = 6, which is not 0, so the text with the float is printed."
  - type: choice
    question: "Which dependency is a real one, and not only a habit?"
    options:
      - "The logo must be finished before the database is designed, because we always did it that way"
      - "The payment test needs the signed contract, because the bank gives access only after signing"
      - "Rahim's tasks come before Karim's, because the list is alphabetical"
      - "The training comes after the holiday, because the calendar looks tidier"
    answer: 1
    explanation: "The bank's rule cannot be avoided. The others are preferences. They make the plan longer without a reason."
  - type: choice
    question: "Your developer is planned for two tasks in the same week, 5 days each. Neither depends on the other. What does the pure critical path calculation overlook?"
    options:
      - "Nothing, because the tasks have no dependency"
      - "That one person cannot do both at the same time"
      - "That tasks may not be longer than 5 days"
      - "That both tasks need a milestone"
    answer: 1
    explanation: "The calculation knows only dependencies. Limited people must be added: move one task or find another person."
exercise:
  prompt: >
    Testing the orders needs two things: the finished shop (after 21 days) and the signed payment contract (after 15 days). Both run at
    the same time. The program adds the two and gets a launch that is much too late. Change the line that calculates `start_test`
    so that testing begins as soon as both are ready.
  language: python
  starter: |
    shop_ready = 3 + 5 + 10 + 3
    contract_ready = 15

    start_test = shop_ready + contract_ready
    launch = start_test + 4 + 1
    print("launch after day", launch)
  expectedOutput: "launch after day 26"
  hint: "Two friends come to the station by different trains. When can you leave together? Python has a function for the larger of two values."
  solution: |
    shop_ready = 3 + 5 + 10 + 3
    contract_ready = 15

    start_test = max(shop_ready, contract_ready)
    launch = start_test + 4 + 1
    print("launch after day", launch)
---

## Why it matters

Two tasks are late. One by five days, the other by two. Which one do you worry about? Most people say: the one with five days. It is quite
possible that this delay changes nothing at all, while the two days move the opening of the shop.

If you do not know which tasks determine the end date, you treat all of them as equally urgent. You chase people who have time, and overlook the
one task that is really dangerous. The **critical path** shows you where your attention belongs, and it is simple arithmetic: adding,
taking the larger number, subtracting.

## The simple explanation

A schedule needs three ingredients: the work packages from the WBS, a duration for each, and the **dependencies**: what must be finished
before something else can begin?

Mind the difference between **effort** and **duration**. Signing a contract may be two hours of effort and still take three weeks, because it lies on
somebody's desk. The schedule needs the duration.

The most common dependency is *finish-to-start*: B begins when A is finished. There are others, such as *start-to-start* (B may begin once A has
begun), and sometimes a waiting time in between, called **lag**: concrete has to dry.

From this, four dates per task can be calculated:

* **Earliest start and earliest finish** - going forward from the beginning. If a task needs several others, the **latest** of them counts.
* **Latest finish and latest start** - going backward from the end: how late may this be without moving the project's end?

The difference is the **total float** (also called slack): the time a task can slip without moving the end. The chain of tasks
with the smallest float, usually 0, is the **critical path**. It is the longest chain through the project, and its length is the shortest
possible duration.

A **Gantt chart** shows the same thing as bars on a calendar. A **milestone** is a point with no duration, such as "contract signed".

## Real-world analogy

You are cooking for guests. The biryani takes two hours, the salad ten minutes, and the drinks have to cool for an hour. The guests eat when
**everything** is ready, so the biryani decides. If you cut the salad five minutes later, nobody notices. If you put the rice on 20 minutes late, everybody
eats 20 minutes late.

Help is only useful in the right place, too. A second person for the salad does not bring dinner forward by a minute. And if you
buy the biryani ready-made, the drinks suddenly become the thing everyone waits for.

## Visual explanation

The relaunch of the fictional online shop Rongin Bazar, as a Gantt chart. One character is one day, `#` is critical, `=` has float, `.` is the float:

```text
 day                 0    5    10   15   20   25
                     |    |    |    |    |    |
 Product list        ###
 Photos                 ======.........
 Shop design            #####
 Build shop                  ##########
 Payment contract    ===============......
 Load products                         ###
 Test orders                              ####
 Launch                                       #

 critical path: Product list > Shop design > Build shop >
                Load products > Test orders > Launch  = 26 days
```

## Code example

The program goes through the list twice: forward for the earliest dates, backward for the latest ones. The tasks are listed so that
everything a task needs stands above it.

```python
# task: (duration in days, tasks that must be finished before)
tasks = {
    "Product list":     (3, []),
    "Photos":           (6, ["Product list"]),
    "Shop design":      (5, ["Product list"]),
    "Build shop":       (10, ["Shop design"]),
    "Payment contract": (15, []),
    "Load products":    (3, ["Photos", "Build shop"]),
    "Test orders":      (4, ["Load products", "Payment contract"]),
    "Launch":           (1, ["Test orders"]),
}

# forward: how early can each task finish?
early = {}
for name, (days, needs) in tasks.items():
    start = max([early[n] for n in needs], default=0)
    early[name] = start + days
end = max(early.values())

# backward: how late may each task finish?
late = {name: end for name in tasks}
for name in reversed(list(tasks)):
    days, needs = tasks[name]
    for n in needs:
        late[n] = min(late[n], late[name] - days)

print("Project duration:", end, "days")
for name, (days, needs) in tasks.items():
    slack = late[name] - early[name]
    mark = "CRITICAL" if slack == 0 else f"float {slack}"
    print(f"{name:17} day {early[name] - days:2} to {early[name]:2}  {mark}")
```

It prints:

```text
Project duration: 26 days
Product list      day  0 to  3  CRITICAL
Photos            day  3 to  9  float 9
Shop design       day  3 to  8  CRITICAL
Build shop        day  8 to 18  CRITICAL
Payment contract  day  0 to 15  float 6
Load products     day 18 to 21  CRITICAL
Test orders       day 21 to 25  CRITICAL
Launch            day 25 to 26  CRITICAL
```

## Step-by-step walkthrough

1. Each task has its duration and a list of what it needs. An empty list means: can begin at once.
2. Forward: `max` takes the latest finish of all the tasks needed. "Load products" waits for the photos (9) and for the shop (18), so it begins after day 18.
   `default=0` applies if nothing is needed.
3. `end` is the largest of all the earliest finishes, 26 days.
4. Backward: at first every task may finish on day 26. Then each task tells the ones before it: "I must begin on day X, so be
   ready by then." `min` keeps the strictest demand.
5. The difference is the float. "Photos" could finish on day 18 instead of 9.
6. Be careful with float: it belongs to the chain, not to one person. If the first task uses it up, the next ones have none.

The days are working days, counted from 0. For real dates you add the calendar: weekends, holidays, exam weeks. A scheduling tool does
that for you, but it follows the same rules.

## Another worked example

On day 5 the bank calls: the payment contract will take 24 days instead of 15. The project manager calculates again. Testing can only begin
on day 24, and the launch moves from day 26 to **29**. The contract is now the critical task. Three proposals are on the table:

| Proposal | New end | Assessment |
|---|---|---|
| A second developer, so "Build shop" takes 6 days instead of 10 | 29 | Costs money, brings nothing. That chain is no longer the longest |
| Split the test: 3 days without payment, 1 day with payment | 26 | The first part does not need the contract. A small risk: payment errors appear late |
| Launch with cash on delivery, add payment by card later | 26 | Works, but it changes the scope, so the sponsor must decide |

She recommends the second proposal and keeps the third as a reserve in case the bank needs even longer.

What is new here:

* The critical path **moves**. Yesterday the contract had 6 days of float, today it determines everything. Calculate again after every important change.
* Putting in more people or money to shorten a task is called **crashing**. It works only on the critical path, and only as long as another chain does not
  become longer.
* Doing work in parallel that was planned one after the other is called **fast tracking**. It costs no money, but it increases the risk of doing things twice.
* The best solution came from a question about the dependency: "Does the **whole** test really need the contract?" No. Only one day of it did.

## Common mistakes

* **Using the most delayed task as the most important one.** First look at the float, then at the days of delay.
* **Dates without dependencies.** A list with a start and an end date per line is only a drawing. If one thing moves, nothing else moves with it.
* **Forgetting waiting times.** Approval, delivery, the bank, the printer. They have hardly any effort but a long duration.
* **The same person twice.** The calculation does not know that Sumi does both the design and the photos. Check the workload separately.
* **Announcing the float as free time.** "You have nine days" becomes nine days. Say the date you want and keep an eye on the reserve.
* **Watching only the critical path.** A chain with one day of float will be critical tomorrow.
* **Making the plan fit the wish.** If the calculation says 26 days, shortening the bars in the chart changes the picture and not the work.

## Try it yourself

1. **The bank.** Set "Payment contract" to 24 days. *Expected:* 29 days. Critical are only Payment contract, Test orders and Launch.
2. **Too much of a good thing.** Set the contract back to 15 and "Build shop" to 2 days. *Expected:* 20 days, so 6 days are saved
   and not 8. Now the contract is critical.
3. **A new task.** Between "Test orders" and "Launch" the staff need 2 days of training that requires the finished test. Add the line in the right
   place and change what "Launch" needs. *Expected:* 28 days, and the training is critical.

Before each run, write down what you expect. If you are wrong, you learn more than if you are right.

## Mini assignment

Plan an event with 8 to 12 tasks: a wedding reception, a programming contest at your university, or the move of an office. Write down duration and
dependencies, and ask for each dependency: "Is that really necessary, or only habit?" Let the program calculate. Then answer in writing: Which
chain is critical? Which task outside it has the least float? What would you do if the critical path had to be three days shorter, and what would it
cost? Draw a simple Gantt chart by hand or with characters, like the one above.

## Summary

* A schedule is made of durations and dependencies. Duration is not the same as effort.
* Forward with `max` gives the earliest dates, backward with `min` the latest. The difference is the float.
* The critical path is the longest chain. A delay on it moves the end date unless you make up for it.
* Crashing helps only on the critical path, fast tracking increases the risk. Often it is best to question a dependency.
* After each change, calculate again, because the critical path moves.
* Next you will add money to the plan and measure whether the project gets enough for it.
