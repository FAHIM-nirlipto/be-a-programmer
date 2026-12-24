---
id: ba-problem-analysis
title: "Problem and Root Cause Analysis"
module: ba-problem-analysis
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ba-intro]
objectives:
  - "Write a problem statement that contains no cause, no blame and no solution."
  - "Use a fishbone diagram to collect possible causes and five whys to follow one of them with evidence."
  - "Rank causes with a Pareto analysis, by count and by cost."
  - "Compare the current and the future state in a gap analysis."
challenges: [ba-problem-analysis-ch-pareto, ba-problem-analysis-ch-weak-link]
quiz:
  - type: choice
    question: "Which one is a good problem statement?"
    options:
      - "The cutting team is careless, so orders are late."
      - "We need a planning system to stop late orders."
      - "In the last quarter 80 of 200 orders left the factory after the agreed date."
      - "Orders are always late and everybody is angry."
    answer: 2
    explanation: "It states what happens, how much and when, and it leaves cause, blame and solution open. The others accuse a team, choose a solution or give no fact."
  - type: choice
    question: "What is the job of a fishbone diagram?"
    options:
      - "To collect many possible causes in groups before you pick one to investigate"
      - "To prove which cause is the real one"
      - "To show the order of the steps in a process"
      - "To calculate the cost of every cause"
    answer: 0
    explanation: "A fishbone (Ishikawa) diagram organises ideas about causes. Each bone is a hypothesis until evidence confirms it."
  - type: output
    question: "What does this print?"
    code: |
      causes = [("late fabric", 50), ("slow approval", 30), ("rework", 20)]
      running = 0
      for name, count in causes:
          running += count
          print(name, running)
    answer: |
      late fabric 50
      slow approval 80
      rework 100
    explanation: "running is a cumulative sum: 50, then 50 + 30, then 80 + 20. The first two causes together explain 80 of the 100 cases."
  - type: choice
    question: "A five-whys chain ends with \"because the operator made a mistake\". What is the best next step?"
    options:
      - "Stop: human error is the root cause"
      - "Send the operator to a training and close the case"
      - "Delete the chain and draw a flowchart"
      - "Ask why the way of working allowed the mistake to happen and to stay unnoticed"
    answer: 3
    explanation: "People make mistakes in every process. A cause you can act on is usually in the process: an unclear form, a missing check, a target that rewards speed."
  - type: choice
    question: "Cause A happens 40 times and costs 1,000 taka each time. Cause B happens 5 times and costs 60,000 taka each time. What follows?"
    options:
      - "A comes first, because a Pareto chart must always count cases"
      - "B comes first by cost, although A is more frequent; show both rankings"
      - "Both are equal, because 40 and 5 are both small"
      - "Neither matters until there are 100 cases"
    answer: 1
    explanation: "A costs 40,000 and B costs 300,000 taka. Which measure you rank by changes the answer, so choose the measure that matches the goal and say which one you used."
  - type: output
    question: "What does this print?"
    code: |
      patients = [30, 10]
      average_wait = [60, 20]
      total = patients[0] * average_wait[0] + patients[1] * average_wait[1]
      print(total / sum(patients))
    answer: "50.0"
    explanation: "30 patients wait 60 minutes and 10 wait 20: 2,000 minutes over 40 patients is 50.0. The simple average of 60 and 20 would be 40, which ignores that most people come in the busy group."
  - type: choice
    question: "Late orders and overtime both went up in the same month. What can you conclude?"
    options:
      - "Overtime causes late orders, because tired people are slow"
      - "Late orders cause overtime, because people try to catch up"
      - "They move together; you need more evidence to know what causes what"
      - "The numbers must be wrong"
    answer: 2
    explanation: "Both stories are plausible, and a third factor such as late fabric could drive both. Look at the order of events and at single cases before you call something a cause."
exercise:
  prompt: |
    The factory shipped 124 of its last 200 orders on time. The target is 90%. The program should tell the manager how many
    **more orders** must be on time, a number everybody can picture. At the moment it prints a confusing decimal. Change the
    calculation so that it prints `56 more orders on time`.
  language: python
  starter: |
    orders = 200
    on_time = 124
    target_percent = 90

    gap = target_percent / 100 - on_time / orders
    print(gap, "more orders on time")
  expectedOutput: "56 more orders on time"
  hint: "How many orders are 90% of 200? Use orders * target_percent // 100 to stay with whole numbers, then subtract the orders that are on time today."
  solution: |
    orders = 200
    on_time = 124
    target_percent = 90

    needed = orders * target_percent // 100
    gap = needed - on_time
    print(gap, "more orders on time")
---

## Why it matters

Jamuna Stitch, a fictional garments factory, ships too many orders late. The production head blames the machines and wants
new ones for 60 lakh taka. The sales head blames production. The owner is ready to sign, because a machine is something you
can see.

Then somebody looks at the last 80 late orders. Six of them had anything to do with a machine. In thirty-four, the fabric
arrived late, before a single machine was switched on. The new machines would have waited for fabric too, only faster.

Fixing the first visible cause is expensive, because the problem comes back and now the money is gone. Root cause analysis
is a set of simple tools that slows you down for two days to save you from that.

## The simple explanation

A **symptom** is what hurts. A **cause** makes the symptom happen. A **root cause** is a cause at the bottom of the chain:
you find no deeper one that you could usefully act on, and removing it keeps the problem from returning. Most real problems
have several.

**1. State the problem without explaining it.** What happens, where, since when, how much? Leave out the cause, the guilty
person and the solution.

| Weak | Better |
|---|---|
| Our old machines make orders late. | From April to June, 80 of 200 orders left after the agreed date, on average 6 days late. |
| Parents do not read the notice. | 45 of 300 admission forms arrived without a birth certificate. |

**2. Collect possible causes with a fishbone diagram.** Write the problem at the head of the fish and groups of causes on the
bones. For a factory, people, machine, material, method, measurement and environment are common groups; for an office, use
people, process, rules, system and suppliers. Invite the people who do the work. Every entry is a **hypothesis**.

**3. Rank with Pareto.** Count how often each cause occurs and sort. Often a few causes explain most of the cases. "80/20"
is a rule of thumb, not a law: look at your own numbers.

**4. Follow the big ones with five whys.** Ask why, and ask **how you know**. Five is not a magic number; stop when you reach
something the organisation can change.

**5. Describe the gap.** A gap analysis puts the current state beside the desired future state and names what is missing.
That is the bridge from "why does it hurt" to "what should change".

## Real-world analogy

Water drips from your ceiling. You put a bucket under it: that treats the symptom. You paint over the stain: that hides it.
You climb up and find a cracked pipe: that is a cause. You repair the pipe, and two months later it cracks again, because
the pressure valve is broken. Now you are at a cause worth fixing.

The bucket was not stupid. While you search, somebody must keep the floor dry. Good analysts do both: a quick **containment**
for today, clearly labelled as temporary, and a real correction for the root.

## Visual explanation

```text
   MATERIAL                 METHOD                   PEOPLE
   fabric arrives late      sample approval by       new operators in
   wrong colour delivered   e-mail, no deadline      the sewing line
          \                       \                       \
           \                       \                       \
 ===========+=======================+=======================+=====>  80 of 200 orders
           /                       /                       /         left late (Apr-Jun)
          /                       /                       /
   power cuts               date promised without     breakdown, no
   heavy rain, bad road     asking production         spare needle bars
   ENVIRONMENT              PLANNING                  MACHINE
```

Read it from right to left: the head is the fact, the bones are ideas. A cause that people mention twice in different groups
deserves an early look.

## Code example

The merchandiser went through all 80 late orders and wrote down one main cause for each. The program sorts the causes and
adds a running total, which is all a Pareto analysis is.

```python
late_orders = {
    "Machine breakdown": 6,
    "Fabric arrived late": 34,
    "Rework after inspection": 10,
    "Sample approval slow": 22,
    "Power cut": 5,
    "Other": 3,
}

total = sum(late_orders.values())
ranked = sorted(late_orders.items(), key=lambda pair: pair[1], reverse=True)

running = 0
for cause, count in ranked:
    running += count
    bar = "#" * (count // 2)
    print(f"{cause:<24}{count:>3}{running / total:>7.0%}  {bar}")
```

## Step-by-step walkthrough

1. `late_orders` holds each cause with its number of cases, in no special order.
2. `sorted(..., reverse=True)` puts the biggest first. `key=lambda pair: pair[1]` means "sort by the second part, the count".
3. `running` collects the total so far. `running / total` printed with `:.0%` is the **cumulative share**.
4. The output starts with `Fabric arrived late` at `42%`, then `Sample approval slow` at `70%` and `Rework after inspection`
   at `82%`. Three of six causes explain about four fifths of the late orders. `Machine breakdown` is fourth.

The top cause is still only a label. Now follow it down with five whys, and write the evidence next to every step:

| Why? | Answer | How do we know? |
|---|---|---|
| Why did the order leave late? | Cutting started 7 days late. | Cutting register, 34 orders |
| Why did cutting start late? | The fabric was not there. | Goods-received notes |
| Why was the fabric not there? | It was ordered 9 days after the buyer confirmed. | Purchase order dates, 29 of 34 |
| Why was it ordered late? | Purchasing waits for a signed cost sheet. | Interview with purchasing, two cases checked |
| Why does the cost sheet take 9 days? | One director signs, and he travels every second week. | His calendar; sheets signed in batches |

The factory can change that: a second person may sign sheets below an agreed amount. It costs almost nothing. It would also
have stayed invisible if the owner had asked "who is slow?" instead of "why does this take nine days?".

## Another worked example

Surma Clinic, also fictional, says: "Patients wait 49 minutes on average. We need another doctor." The analyst splits the
average by arrival time before accepting that.

```python
groups = [
    ("09:00-11:00", 30, 70),
    ("11:00-14:00", 10, 20),
    ("14:00-17:00", 10, 15),
]

patients = sum(count for _, count, _ in groups)
minutes = sum(count * wait for _, count, wait in groups)
print("average wait:", minutes / patients, "minutes")

for period, count, wait in groups:
    print(period, "has", f"{count * wait / minutes:.0%}", "of all waiting time")
```

It prints `average wait: 49.0 minutes`, and then shows that the first two hours carry `86%` of all waiting. The phone clerk
explains why: she tells everybody "come at nine". Now the gap can be written down:

| Topic | Current state | Future state | Gap to close |
|---|---|---|---|
| Arrival | Everybody is told 9:00 | Patients get a time slot | A slot list and a rule for walk-ins |
| Waiting | 49 minutes on average | At most 25 minutes | 24 minutes |
| Information | Nobody measures waiting | Weekly number per period | Note arrival and call time |

What is new here:

* **Splitting an average** (stratification) can show the cause at once. An average of 49 hid a group with 70 and one with 15.
* **The average is weighted.** Each group counts with its number of patients; the plain average of 70, 20 and 15 would be 35.
* **The gap table names what is missing, not a product.** A slot list can be a paper sheet in the first week.
* **The extra doctor is not refuted, only postponed.** If the slots work and people still wait, the clinic has better numbers
  for that decision.

## Common mistakes

* **Putting the solution into the problem.** "The problem is that we have no ERP" leaves only one answer.
* **Stopping at a person.** "Rahim forgot" is where the interesting question starts: why could a forgotten step stay unnoticed?
* **Five whys from a meeting-room chair.** Without evidence for each step you get a neat story, and a different team would write
  a different one. Check at least a few real cases per step.
* **Following only one chain.** A problem with three big causes needs three chains.
* **A huge "Other" bar.** If "Other" is among the largest, your categories do not fit. Look inside it.
* **Ranking by the wrong measure.** Ten small delays may matter less than one lost buyer. Rank by days or taka as well.
* **Confusing "together" with "because".** Two lines that rise together are a reason to look, not a proof.

## Try it yourself

1. **Clean the statement.** Rewrite "The lazy delivery boys lose parcels because we have no app". Invent plausible numbers.
   *Expected:* one sentence with an amount, a place or group and a period, and without *lazy*, *because* and *app*.
2. **Rank by days.** In the code example replace the counts by days lost: breakdown 90, fabric 170, rework 40, approval 66,
   power cut 10, other 4, and use `count // 10` for the bar. *Expected:* `Machine breakdown` is now second, with a running
   total of `68%`.
3. **Ask one level deeper.** Continue: "Forms arrive without a birth certificate - why? Parents did not know it was needed -
   why? ..." *Expected:* at least two more answers, each with a note on how you would check it, ending at something the school
   can change.

If two people get different chains in drill 3, that is normal. The evidence column decides, not the louder voice.

## Mini assignment

Pick a repeated problem you can observe for a week: late meetings, a long canteen queue, wrong deliveries. Produce four
things on two pages: a problem statement with a number; a fishbone with at least eight possible causes in four groups; a
tally of at least 20 cases, sorted as a Pareto list with a running percentage (use the program above); and one five-whys chain
for the biggest cause with an evidence column. Finish with a gap table of three rows.

Before you show it, look for the words *because*, *need* and any person's name in your problem statement. None of them
belongs there.

## Summary

* A problem statement says what, where, when and how much, without cause, blame or solution.
* A fishbone collects hypotheses, Pareto ranks them, and five whys follows one chain down with evidence at each step.
* A useful root cause is something the organisation can change, rarely "human error".
* The measure you rank by, and the groups you split by, can change the conclusion. Say which ones you used.
* A gap analysis compares the current and the future state and names what is missing.
* Next you will meet the people who know the answers: **stakeholders and elicitation**.
