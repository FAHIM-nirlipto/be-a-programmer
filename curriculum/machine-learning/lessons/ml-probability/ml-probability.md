---
id: ml-probability
title: "Probability: Chance, Simulation and Bayes' Rule"
module: ml-probability
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [ml-linear-algebra]
objectives:
  - Compute simple probabilities by counting outcomes.
  - Estimate a probability with a seeded random simulation and compare it with the exact answer.
  - Explain conditional probability and independence with everyday examples.
  - Apply Bayes' rule to update a belief after seeing evidence.
challenges: [ml-probability-ch-predict-bayes]
quiz:
  - type: choice
    question: A fair six-sided die is rolled once. What is P(roll is even)?
    options: ["1/6", "1/3", "1/2", "2/3"]
    answer: 2
    explanation: Three of the six equally likely outcomes (2, 4, 6) are even, so 3/6 = 1/2.
  - type: output
    question: What does this print?
    code: |
      outcomes = [(a, b) for a in range(1, 7) for b in range(1, 7)]
      doubles = [o for o in outcomes if o[0] == o[1]]
      print(len(outcomes), len(doubles), round(len(doubles) / len(outcomes), 3))
    answer: "36 6 0.167"
    explanation: Two dice give 6 x 6 = 36 equally likely pairs; 6 of them are doubles, so P = 6/36.
  - type: choice
    question: Why do we call random.seed(42) before a simulation in a lesson or experiment?
    options:
      - "It makes the numbers more random"
      - "It makes the sequence of random numbers repeat exactly, so results are reproducible"
      - "It speeds up the random generator"
      - "42 is the only valid seed"
    answer: 1
    explanation: A seed fixes the starting point of the pseudo-random generator. Same seed, same numbers, same result every run.
  - type: choice
    question: "1% of emails are spam. A filter flags 90% of spam and 5% of normal mail. An email is flagged. Is it probably spam?"
    options:
      - "Yes, about 90% likely"
      - "Yes, about 95% likely"
      - "No - only about 15% likely, because normal mail is so much more common"
      - "Exactly 50%"
    answer: 2
    explanation: "Per 10,000 emails: 90 flagged spam vs 0.05 * 9,900 = 495 flagged normal. 90 / 585 is about 0.15. The base rate matters."
  - type: output
    question: What does this print?
    code: |
      p_rain = 0.3
      print(round(1 - p_rain, 2), round(p_rain * p_rain, 2))
    answer: "0.7 0.09"
    explanation: The complement of rain is 1 - 0.3 = 0.7. Assuming the two days are independent, rain on both has probability 0.3 * 0.3 = 0.09.
  - type: choice
    question: A fair coin landed heads five times in a row. What is the probability of heads on the next toss?
    options:
      - "Less than 0.5, because tails is due"
      - "Exactly 0.5, because the tosses are independent"
      - "More than 0.5, because heads is on a streak"
      - "1/64"
    answer: 1
    explanation: A coin has no memory. 1/64 is the chance of six heads in a row judged before the first toss, not the chance of the sixth after five already happened.
exercise:
  prompt: >
    Estimate the probability that the **sum of two dice is 7** by simulation. Call `random.seed(42)`, roll two dice
    10,000 times with `random.randint(1, 6)` (first die, then second die in each trial), and print
    `simulated X` with the frequency rounded to 3 decimals, then `exact Y` with 6/36 rounded to 3 decimals.
    The starter rolls one die and doubles it, which can never give 7.
  language: python
  starter: |
    import random

    random.seed(42)
    n = 10000
    hits = 0
    for _ in range(n):
        if random.randint(1, 6) * 2 == 7:
            hits += 1
    print("simulated", round(hits / n, 3))
    print("exact", round(6 / 36, 3))
  expectedOutput: |
    simulated 0.17
    exact 0.167
  hint: Call random.randint(1, 6) twice inside the loop and add the two results.
  solution: |
    import random

    random.seed(42)
    n = 10000
    hits = 0
    for _ in range(n):
        if random.randint(1, 6) + random.randint(1, 6) == 7:
            hits += 1
    print("simulated", round(hits / n, 3))
    print("exact", round(6 / 36, 3))
---

## Why it matters

Machine-learning models almost never say "this email *is* spam". They say "this email is spam with probability
0.93". Classifiers output probabilities, Naive Bayes is built directly on Bayes' rule, train/test splits and
random forests rely on random sampling, and every evaluation number you report is an estimate with some chance
in it. Understanding probability lets you read model outputs correctly and avoid the classic trap of ignoring how
rare an event is.

## The simple explanation

A **probability** is a number between 0 (impossible) and 1 (certain) that says how likely an event is. When all
outcomes are equally likely you can count:

`P(event) = number of outcomes in the event / total number of outcomes`

Rolling a die: P(6) = 1/6. Rolling two dice gives 36 equally likely pairs; six of them add up to 7, so
P(sum = 7) = 6/36 ≈ 0.167.

A few rules cover most needs:

* **Complement:** `P(not A) = 1 - P(A)`.
* **And, for independent events:** `P(A and B) = P(A) * P(B)`. Two coin flips do not influence each other, so
  P(two heads) = 0.5 * 0.5 = 0.25.
* **Conditional probability** `P(A | B)` - "the probability of A *given that* B happened" - is
  `P(A and B) / P(B)`. You restrict your attention to the cases where B is true.
* **Bayes' rule** flips a conditional around:
  `P(A | B) = P(B | A) * P(A) / P(B)`.
  In words: how likely is the cause (spam) given the evidence (the word "free"), using how likely the evidence is
  for that cause and how common the cause is to begin with (the **prior** or **base rate**).

When counting is hard, you can **simulate**: let the computer play the game thousands of times and measure the
frequency. With more trials the frequency gets closer to the true probability (the *law of large numbers*). Use
`random.seed(...)` so the simulation gives the same result each time you run it.

## Real-world analogy

A smoke alarm beeps. Is the kitchen on fire? The alarm almost always beeps during a real fire (high
`P(beep | fire)`), but it also beeps when you burn toast, and burnt toast is far more common than fires. So
`P(fire | beep)` is low - you check the toaster first. Bayes' rule is the formal version of that common sense:
strong evidence still has to compete with how rare the event is.

## Visual explanation

```text
 10,000 emails, 2% spam.  "free" appears in 60% of spam and 4% of normal mail.

          spam: 200                         normal: 9,800
   +----------------------+      +-----------------------------------+
   | has "free":   120    |      | has "free":   392                 |
   | no  "free":    80    |      | no  "free": 9,408                 |
   +----------------------+      +-----------------------------------+

   emails with "free" = 120 + 392 = 512
   P(spam | "free")   = 120 / 512 = 0.234     (not 0.60!)
```

## Code example

```python
import random

# 1) Exact probability by counting all outcomes
outcomes = [(a, b) for a in range(1, 7) for b in range(1, 7)]
at_least_one_six = [o for o in outcomes if 6 in o]
print("P(at least one six) exact:", round(len(at_least_one_six) / len(outcomes), 4))

# 2) The same probability by simulation
random.seed(7)
trials = 20000
hits = sum(1 for _ in range(trials) if 6 in (random.randint(1, 6), random.randint(1, 6)))
print("P(at least one six) simulated:", round(hits / trials, 4))

# 3) Bayes' rule for a word-based spam filter
p_spam = 0.02                 # prior: 2% of mail is spam
p_free_given_spam = 0.60      # "free" appears in 60% of spam
p_free_given_ham = 0.04       # ... and in 4% of normal mail

p_free = p_free_given_spam * p_spam + p_free_given_ham * (1 - p_spam)
p_spam_given_free = p_free_given_spam * p_spam / p_free
print("P(free) =", round(p_free, 4))
print("P(spam | free) =", round(p_spam_given_free, 3))
```

## Step-by-step walkthrough

1. The list comprehension builds all 36 ordered pairs. 11 of them contain a six, so the exact answer is
   11/36 ≈ 0.3056. Counting works whenever outcomes are equally likely and few enough to list.
2. The simulation rolls two dice 20,000 times. Because of `random.seed(7)` you get the same estimate every run,
   and it lands close to 0.3056. Change the seed and the estimate wobbles slightly - that wobble is sampling noise.
3. For the spam filter we know three numbers: the prior `P(spam)` and how often "free" appears in each class.
4. `P(free)` comes from the **law of total probability**: "free" can appear in spam or in normal mail, so we add
   both routes, each weighted by how common that class is.
5. Bayes' rule then gives `P(spam | free) ≈ 0.234`. Even though 60% of spam says "free", most emails containing
   "free" are still normal, because normal mail is 49 times more common. A Naive Bayes classifier combines many
   such word clues to push that probability up or down.

## Another worked example

The first example updated a belief with **one** clue. A real filter reads many words. We can apply Bayes' rule again
and again: the answer after one clue becomes the prior for the next. This is the heart of the **Naive Bayes**
classifier. It is "naive" because it assumes the words appear independently of each other.

```python
# word: (P(word | spam), P(word | normal))
word_odds = {
    "free":    (0.60, 0.04),
    "winner":  (0.30, 0.01),
    "meeting": (0.02, 0.20),
}

def update(prior, word):
    in_spam, in_ham = word_odds[word]
    evidence = in_spam * prior + in_ham * (1 - prior)
    return in_spam * prior / evidence

def classify(words, prior=0.02):
    belief = prior
    for word in words:
        if word not in word_odds:
            continue                          # an unknown word tells us nothing
        belief = update(belief, word)
        print(f"  after '{word}': {belief:.3f}")
    return "spam" if belief > 0.5 else "normal"

print(classify(["free", "winner"]))
print(classify(["free", "meeting", "tomorrow"]))
```

What is new here:

* The posterior of one step is fed in as the prior of the next step.
* For the first message the belief climbs from 2% to `0.234` after "free" and to `0.902` after "winner", so it
  prints `spam`. Two medium clues together make a strong one.
* For the second message "free" again gives `0.234`, but "meeting" is far more common in normal mail, so the belief
  falls to `0.030` and it prints `normal`. Evidence can push in both directions.
* "tomorrow" is not in the table and is skipped, so it prints no line of its own.

## Common mistakes

* **Confusing `P(A | B)` with `P(B | A)`.** "Most spam contains *free*" is not "most mail containing *free* is
  spam". This mix-up is called the *base-rate fallacy*.
* **Multiplying probabilities of events that are not independent.** P(rain today and rain tomorrow) is not
  P(rain)²; rainy days cluster.
* **Trusting a tiny simulation.** 20 trials can be far off. Use thousands, and report how the estimate varies.
* **Forgetting the seed.** Without `random.seed`, your notebook gives a different answer every run and nobody can
  reproduce your result.
* **Probabilities above 1.** If you add `P(A) + P(B)` for overlapping events you count the overlap twice. Use
  `P(A or B) = P(A) + P(B) - P(A and B)`.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Count it.** List all 36 rolls of two dice and print how many have a sum of 10 or more.
   *Expected:* `6`.
2. **At least one head.** Use the complement rule to print the probability of at least one head in 3 coin flips.
   *Expected:* `0.875`.
3. **A medical test.** 1% of people have a disease, the test finds 99% of the sick and wrongly flags 5% of the
   healthy. Print `P(sick | positive)` rounded to 3 decimals. *Expected:* `0.167`.

Before you run drill 3, write down your guess. The gap between the guess and the answer is the base-rate effect.

## Mini assignment

Using `datasets/ml/sms_spam.csv`, estimate the prior `P(spam)` by counting labels. Then pick a word such as
"WINNER" or "free" (lower-case the messages first) and compute `P(word | spam)` and `P(word | ham)` by counting.
Plug them into Bayes' rule and print `P(spam | word)`. Repeat for three words and decide which word is the
strongest spam clue.

## Summary

* Probability = favourable outcomes / all outcomes, when outcomes are equally likely.
* Simulation estimates probabilities you cannot easily count; seed it for reproducibility.
* `P(A | B)` restricts attention to cases where B happened.
* Bayes' rule updates a prior belief with evidence - and rare events stay fairly unlikely even after strong
  evidence.
