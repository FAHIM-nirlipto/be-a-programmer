---
id: pm-people-conflict
title: "Leading People Without Authority"
module: pm-people-conflict
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [pm-communication-reporting]
objectives:
  - "Get cooperation from people whose boss you are not."
  - "Delegate a result with the right amount of freedom."
  - "Use a RACI matrix to find work without an owner, or with two."
  - "Give feedback that can be used, and settle a conflict about the matter."
challenges: [pm-people-conflict-ch-double-booked, pm-people-conflict-ch-first-sentence]
quiz:
  - type: choice
    question: "What does the A in RACI mean?"
    options:
      - "Assistant: helps with the work"
      - "Available: can be asked at any time"
      - "Accountable: answers for the result, exactly one person per task"
      - "Absent: does not need to be informed"
    answer: 2
    explanation: "R does the work, A answers for the result, C is asked beforehand, I is informed afterwards. With two As, each waits for the other."
  - type: output
    question: "What does this print?"
    code: |
      letters = ["R", "A", "A", "I"]
      print(letters.count("A") == 1)
    answer: "False"
    explanation: "There are two As, so the comparison with 1 is false. This task has two people who answer for it, and in practice often nobody."
  - type: choice
    question: "Which sentence is useful feedback?"
    options:
      - "You are unreliable"
      - "In yesterday's review you interrupted the supervisor three times; after that she said nothing more, and we still do not know what she needs"
      - "Everybody says that you should change your behaviour"
      - "Your presentation was good, but next time please make it better"
    answer: 1
    explanation: "It names the situation, an observable behaviour and its effect. The person can do something with it. The other sentences judge, hide behind others or stay vague."
  - type: choice
    question: "A developer has been noticeably slower for two weeks. What do you do first?"
    options:
      - "Report it to the line manager, because you are not the boss"
      - "Ask in the team meeting why the work takes so long"
      - "Give the difficult tasks to somebody else without a comment"
      - "Talk in private, describe what you have noticed and ask what is going on"
    answer: 3
    explanation: "You know the effect but not the reason: illness, an unclear task, a second project. A private question costs ten minutes and saves the person from being embarrassed."
  - type: output
    question: "What does this print?"
    code: |
      shares = {"Clinic app": 60, "Shop": 50, "Support": 20}
      print(sum(shares.values()) - 100)
    answer: "30"
    explanation: "60 + 50 + 20 = 130. The person is booked for 30% more than a full working week. This is not a problem of motivation."
  - type: choice
    question: "Two team members argue about the technical solution, and both have good reasons. What is usually the best start?"
    options:
      - "Decide at once, so that the work can go on"
      - "Wait until they have calmed down and the problem has solved itself"
      - "Find the middle between both solutions"
      - "Let both explain what they want to achieve and then agree on the criteria before talking about solutions"
    answer: 3
    explanation: "People argue about positions, but behind them stand interests. Common criteria turn a fight between two people into a question that can be tested. The middle of two technical solutions is often the worst of both."
  - type: choice
    question: "You delegate the preparation of the training to Nadia. Which wording works best?"
    options:
      - "Please take care of the training somehow, I trust you completely"
      - "By 12 May I need a plan with which all 80 supervisors are trained before launch; you decide on the groups and the content, and rooms over 20,000 taka you clear with me"
      - "Write a list with 80 names, sort it by shift, print it, and then come to me for the next step"
      - "Could somebody look at the training if there is time?"
    answer: 1
    explanation: "Result, date, freedom and its limit are clear. The first is a wish, the third gives steps instead of a result, and the last reaches nobody."
exercise:
  prompt: >
    The program checks whether each task has exactly one accountable person (A). It reports "ok" as soon as there is at least one, so tasks with
    two bosses slip through. Correct the condition.
  language: python
  starter: |
    tasks = {
        "payment page": ["R", "A", "I"],
        "courier": ["A", "A", "R"],
        "tests": ["R", "C"],
    }
    for task, letters in tasks.items():
        if letters.count("A") >= 1:
            print(task, "ok")
        else:
            print(task, "check")
  expectedOutput: |
    payment page ok
    courier check
    tests check
  hint: "Exactly one means neither zero nor two. Which comparison says that?"
  solution: |
    tasks = {
        "payment page": ["R", "A", "I"],
        "courier": ["A", "A", "R"],
        "tests": ["R", "C"],
    }
    for task, letters in tasks.items():
        if letters.count("A") == 1:
            print(task, "ok")
        else:
            print(task, "check")
---

## Why it matters

As a project manager you are often responsible for a result produced by people you cannot hire, pay or dismiss. The developer reports to the head of engineering, the accountant to the finance
director, and the doctor to nobody at all. If they do not want to, or are not allowed to, or have not understood, your plan is only paper.

New project managers often react in one of two ways. Some behave as if they were the boss, and are quietly ignored. Others apologise for every request and do the rest themselves at night.
Both fail. There is a third way, and it can be learned: clarity, reliability and honest interest.

## The simple explanation

**Where influence comes from, if not from a title.** People follow you when they know *why* something matters, when you keep your own promises, when you clear away obstacles for them, and when you do
not shine with their work. This is an account you pay into for weeks before you may withdraw anything.

**Motivation.** Research on motivation (the *self-determination theory* of Edward Deci and Richard Ryan) names three basic needs: **autonomy** (I have a say), **competence** (I can do it and get better)
and **relatedness** (I belong). You can hardly give anyone motivation, but you can very easily destroy it: with control over every step, with goals nobody can reach, with praise for the
wrong person.

**Delegation** means handing over a result, not a list of movements. Agree on how much freedom comes with it:

| Level | You say | Fits when |
|---|---|---|
| 1 | "Do it like this, and here is why" | The person is new, or a mistake would be dangerous |
| 2 | "Bring me a proposal, we decide together" | The person knows the subject, but not all the consequences |
| 3 | "Decide, and tell me afterwards" | The person is experienced, and a mistake can be corrected |
| 4 | "It is yours" | You only want to know if a limit is reached |

**RACI** answers the question "Who actually does this?" for each task: **R**esponsible does the work, **A**ccountable answers for the result (exactly one), **C**onsulted is asked beforehand, **I**nformed is told
afterwards.

**Feedback** is most useful in the form *situation, behaviour, impact* (SBI, from the Center for Creative Leadership): when was it, what did I see, what did it cause? Then ask a question and listen.

**Conflict** is normal where people care. You have five basic ways to react:

| Way | Good for | The price |
|---|---|---|
| **Collaborate** - find a solution that meets both interests | Important matters, and you will go on working together | Time |
| **Compromise** - each gives up something | Time is short, both sides are equally strong | Nobody is really happy |
| **Accommodate** - give way | It matters far more to the other person | If you always do it, you will be overlooked |
| **Direct** - decide by authority | Danger, law, emergency | Resistance later |
| **Avoid** - leave it for now | People are too angry, or it is trivial | The problem grows if it is important |

## Real-world analogy

A cricket captain in a neighbourhood team pays nobody. The best bowler comes because he likes to play, not because he has to. If the captain shouts at him after a bad over, he will be ill next Friday.

What does the captain do instead? He says clearly who bowls when, and why. He protects the youngest player at the boundary from the grumbling of the others. If two want to open the batting, he does not ask who is
louder, but what the team needs against this opponent. And when they win, he mentions the names of the others first.

## Visual explanation

A conversation about a conflict, from the surface to the point where a solution becomes possible:

```text
        ARIF (developer)                 TAREQ (tester)
 says   "Release on Thursday!"           "Not before Sunday!"      POSITION
          |                                 |                      (they collide)
 why?   The shop loses orders            Last time a payment       INTEREST
        every day without the fix        bug reached customers     (they fit)
          |                                 |
          +---------------+-----------------+
                          v
        CRITERIA  fix is live soon  AND  payments are safe
                          v
        SOLUTION  Thursday for 10% of customers, both watch the
                  payments; everybody on Sunday if there is no error
```

## Code example

Nodi Soft (fictional) is building a new checkout for an online shop. After three tasks were left lying around, the project manager writes down with the team who is what. A small check finds the gaps:

```python
tasks = {
    "Text for the payment page": {"Shila": "R", "Owner": "A", "Arif": "I"},
    "Choose the courier":        {"Shila": "A", "Owner": "A", "Nadia": "R"},
    "Test the checkout":         {"Tareq": "C", "Arif": "A"},
    "Answer customer questions": {"Nadia": "AR", "Shila": "I"},
}

for task, people in tasks.items():
    letters = "".join(people.values())
    problems = []
    if letters.count("A") != 1:
        problems.append(f"{letters.count('A')} accountable")
    if "R" not in letters:
        problems.append("nobody does the work")
    print(f"{task:27}", ", ".join(problems) or "ok")
```

It prints:

```text
Text for the payment page   ok
Choose the courier          2 accountable
Test the checkout           nobody does the work
Answer customer questions   ok
```

## Step-by-step walkthrough

1. Each task has a small table: person and letter. `"AR"` means that one person does the work and answers for it. That is allowed, and in small teams it is normal.
2. `"".join(...)` strings the letters together, for example `RAI`. That way they are easy to count.
3. "Choose the courier" has two As. Shila thought that the owner decides. The owner was waiting for Shila's decision. This had been lying around for two weeks.
4. "Test the checkout" has an accountable developer and a tester who is only consulted. Everybody assumed that Tareq was testing. He had never been asked.
5. The program finds the gap but not the solution. It comes from a conversation of five minutes: "Tareq, can you take this on? What would have to move for that?"

The most valuable part of a RACI is not the finished table but the moment when two people say at the same time: "I thought you were doing that."

## Another worked example

The argument about the release has become loud in the team chat. Arif writes: "Testing blocks everything AGAIN." Tareq stops answering. The project manager does not write a clever message in the chat. She calls each of them
for ten minutes, and then all three sit down together:

```text
PM     I would like a release you can both stand behind. First, I only
       want to understand. Arif, what happens if we wait until Sunday?
ARIF   About 40 customers a day cannot pay. Support gets the calls.
PM     Tareq, please say in your words what matters to Arif.
TAREQ  Every day costs orders. I do understand that.
PM     And what are you afraid of if it goes out on Thursday?
TAREQ  In March customers were charged twice. I had said that we needed
       one more day, and afterwards everybody asked ME why.
ARIF   ... I did not know that you had to take that.
PM     So we need two things: the fix soon, and no double payments.
       How would we notice a double payment within an hour?
ARIF   I can compare orders and payments every ten minutes.
TAREQ  Then Thursday for a tenth of the customers is fine for me. Two
       hours before that I need the final version, not two minutes.
PM     I will write that down: version at 10:00, start at 12:00, both of
       you watch until 14:00. If there is one double payment, Tareq
       switches it off without asking. Agreed?
```

Later she speaks to Arif alone: "In the chat yesterday you wrote that testing blocks everything again. After that Tareq did not answer for three hours, and we lost the afternoon. What was going on?"

What is new here:

* First alone, then together, and never in the group chat. In front of an audience, nobody gives way.
* Each repeats what the other needs. This sounds artificial, but it is the moment when the volume drops.
* The real reason lay in March and had nothing to do with Thursday. Without the question about the fear, it would have remained hidden.
* The agreement contains times, a stop rule and a person who may use it. "We will watch out" would have led to the next argument.
* The feedback names situation, behaviour and impact, and ends with a question. The word "always" does not appear.

## Common mistakes

* **Going to the boss first.** If you escalate before you have spoken to the person, you win once and lose for months. Exceptions are harassment, danger and fraud: they must be reported at once.
* **Praise in general, criticism in public.** Do it the other way round: name exactly what was good, in front of others if the person likes that, and criticise in private.
* **Taking overload for laziness.** Someone who works on three projects cannot give 100% to each. Look at the bookings before you look at the character.
* **Delegating and then controlling every hour.** That is worse than not delegating. Agree on two points in time when you will look at it together.
* **RACI with twelve letters per row.** If everybody is consulted, nothing gets decided. Ask with each C: would we really wait for this answer?
* **Treating silence as agreement.** In many teams people do not contradict the older or higher-ranking person in front of others. Ask privately, or ask: "What could go wrong with this?"

## Try it yourself

1. **Close the gaps.** In the code example, make Shila `"C"` for the courier and Tareq `"R"` for testing. *Expected:* all four tasks print `ok`.
2. **Repair the feedback.** "You are always late, it is annoying." *Expected:* situation, behaviour, impact and a question, for example "On Sunday and Tuesday you joined the Daily ten minutes late. We explained
   the blocked account twice. What is making it difficult?"
3. **Choose the way.** (a) A cable is burning in the server room, and two people discuss who may switch off the power. (b) Two designers want different shades of blue, the launch is in four months. (c) Development and
   finance have to agree on a refund rule that will apply for years. *Expected:* (a) direct, (b) avoid for now or let one of them decide, (c) collaborate.

In drill 2, check whether a camera could have recorded your behaviour sentence. If not, it is still a judgement.

## Mini assignment

Take the project from your earlier assignments. Create a RACI table with eight tasks and at least five people, and check it with the program. Then choose the task you find hardest to let go of, and write the delegation in four
sentences: result, date, freedom, limit. Finally, think of a real conflict you have seen. Write down each side's position, the interest you suspect behind it, and one question that would have helped to
find out. Leave out the real names.

## Summary

* Influence without a title comes from clear reasons, kept promises and removed obstacles.
* Delegate results with a date, a level of freedom and a limit.
* RACI: exactly one A and at least one R per task. Its value lies in the conversation about it.
* Feedback: situation, behaviour, impact, question. In private and soon.
* In a conflict, look for the interests behind the positions, agree on criteria, and only then talk about solutions.
* Next: quality, changes and suppliers, the points where agreements are put to the test.
