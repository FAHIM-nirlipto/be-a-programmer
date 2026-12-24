---
id: ai-evaluation
title: Evaluating LLM Applications
module: ai-evaluation
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [ai-rag]
objectives:
  - Build a small evaluation set with questions, expected answers and expected sources.
  - Compute exact match and token-level F1 with answer normalisation.
  - Measure retrieval separately from generation (hit rate / recall@k).
  - Know when to use human review or an LLM-as-judge, and their pitfalls.
challenges: [ai-evaluation-ch-exact-match-f1]
projects: [ai-document-qa, ai-local-rag]
quiz:
  - type: choice
    question: Why do you need an evaluation set before changing your prompt or model?
    options:
      - "To make the demo look good"
      - "To measure whether a change improves or breaks answers on representative questions, instead of guessing from one example"
      - "Because the API requires it"
      - "To train the model"
    answer: 1
    explanation: An eval set turns "it seems better" into a number you can compare across versions.
  - type: output
    question: What does this print?
    code: |
      pred = "the capital is dhaka".split()
      gold = "dhaka".split()
      common = len(set(pred) & set(gold))
      precision = common / len(pred)
      recall = common / len(gold)
      print(precision, recall)
    answer: "0.25 1.0"
    explanation: One of the four predicted tokens is correct (precision 0.25) and the only gold token was found (recall 1.0).
  - type: choice
    question: Your RAG system answers badly. Which measurement tells you whether the problem is retrieval?
    options:
      - "The length of the answers"
      - "Whether the expected source chunk appears in the top-k retrieved chunks (hit rate / recall@k)"
      - "The temperature setting"
      - "The number of users"
    answer: 1
    explanation: If the right chunk was never retrieved, no prompt can fix the answer. Measure retrieval on its own.
  - type: choice
    question: What is a known weakness of using an LLM as a judge?
    options:
      - "It is always slower than humans"
      - "It can be biased - for example preferring longer answers or its own style - so it must be checked against human labels"
      - "It cannot read JSON"
      - "It only works in English"
    answer: 1
    explanation: LLM judges are useful at scale but need calibration against a human-labelled sample and clear rubrics.
  - type: output
    question: What does this print?
    code: |
      old = {"q1": True, "q2": False, "q3": True}
      new = {"q1": False, "q2": True, "q3": True}
      broken = [q for q in old if old[q] and not new[q]]
      print(sum(old.values()), sum(new.values()), broken)
    answer: "2 2 ['q1']"
    explanation: The totals are equal, yet one question that used to work is now broken. Compare case by case.
  - type: choice
    question: A new prompt raises the overall score but all your "should refuse" cases get worse. What should you do?
    options:
      - "Ship it, the average went up"
      - "Treat it as a regression, inspect the failing cases and fix them before release"
      - "Delete the refusal cases from the eval set"
      - "Raise the temperature and run again"
    answer: 1
    explanation: An average can hide a serious loss in one category. Refusal failures often mean the system now invents answers.
exercise:
  prompt: >
    Complete `normalize(text)` - lowercase, replace every character that is not a letter, digit or space with a space,
    drop the words "a", "an" and "the", and join the remaining words with single spaces. The program prints the
    exact-match result for three prediction/gold pairs.
  language: python
  starter: |
    def normalize(text):
        # TODO
        return text

    pairs = [("The answer is: Dhaka!", "answer is dhaka"),
             ("20 days.", "20 days"),
             ("Sylhet", "Dhaka")]
    for pred, gold in pairs:
        print(normalize(pred) == normalize(gold))
  expectedOutput: |
    True
    True
    False
  hint: "Build a new string with ch if ch.isalnum() or ch == ' ' else ' ', then split, filter and join."
  solution: |
    def normalize(text):
        cleaned = "".join(ch if ch.isalnum() or ch == " " else " " for ch in text.lower())
        words = [w for w in cleaned.split() if w not in ("a", "an", "the")]
        return " ".join(words)

    pairs = [("The answer is: Dhaka!", "answer is dhaka"),
             ("20 days.", "20 days"),
             ("Sylhet", "Dhaka")]
    for pred, gold in pairs:
        print(normalize(pred) == normalize(gold))
---

## Why it matters

LLM applications fail quietly. A prompt tweak that fixes one complaint can break ten other questions nobody
re-tested. A "better" model may cite sources less often. Without measurement, every change is a guess and every
demo is cherry-picked. **Evaluation** is what separates an AI prototype from an AI product: a fixed set of test
questions, automatic scores, and a habit of running them on every change - the same discipline as unit tests, adapted
to probabilistic outputs.

## The simple explanation

An **evaluation set** (eval set) is a list of cases, each with an input and what a good output looks like:

```text
 id   question                                  expected answer        expected source
 q01  How many days of annual leave do I get?   20 working days        handbook.md#0
 q02  Who approves overtime?                    the line manager       handbook.md#3
 q03  What is the canteen's opening time?       (not in documents)     -
```

Start with 20-50 realistic questions written with people who know the domain, including tricky ones and questions
the system should refuse or answer with "I don't know".

Then score outputs. For short factual answers, two classic metrics:

* **Exact match (EM)** - after **normalisation** (lowercase, remove punctuation and articles, collapse spaces),
  is the prediction identical to the gold answer? Strict and easy to read.
* **Token F1** - treat both answers as bags of words. **Precision** = shared tokens / predicted tokens (how much of
  what you said was right); **recall** = shared tokens / gold tokens (how much of the right answer you said).
  **F1** = `2 * P * R / (P + R)` - partial credit for partially right answers.

For RAG, measure **retrieval** separately: **hit rate @k** (did the expected source appear in the top k?) tells you
whether a bad answer is a search problem or a generation problem.

For open-ended answers (summaries, explanations) word overlap is weak. Use a **rubric** scored by humans or by an
**LLM-as-judge** ("Does the answer state the number of days? Does it cite a source? Does it invent anything?"),
and check the judge against a human-labelled sample.

## Real-world analogy

A school does not decide a new teaching method works because one student liked it. It gives the same exam to
classes before and after, with a marking scheme. Exact match is a multiple-choice exam: right or wrong. F1 is a
short-answer exam with partial marks. An LLM judge is a teaching assistant marking essays with a rubric - fast, but
the head teacher spot-checks the marks.

## Code example

A small but complete evaluation harness for a question-answering system.

```python
from collections import Counter

def normalize(text):
    cleaned = "".join(ch if ch.isalnum() or ch == " " else " " for ch in text.lower())
    return [w for w in cleaned.split() if w not in ("a", "an", "the")]

def exact_match(pred, gold):
    return int(normalize(pred) == normalize(gold))

def f1(pred, gold):
    p, g = normalize(pred), normalize(gold)
    if not p and not g:
        return 1.0
    common = sum((Counter(p) & Counter(g)).values())
    if common == 0:
        return 0.0
    precision, recall = common / len(p), common / len(g)
    return 2 * precision * recall / (precision + recall)

eval_set = [
    {"q": "Annual leave days?", "gold": "20 working days", "source": "handbook#0"},
    {"q": "Who approves overtime?", "gold": "the line manager", "source": "handbook#3"},
    {"q": "Laptop replacement cycle?", "gold": "every 4 years", "source": "it#1"},
]
# outputs captured from one version of the system
system_outputs = [
    {"answer": "20 working days.", "retrieved": ["handbook#0", "handbook#1"]},
    {"answer": "Overtime is approved by HR.", "retrieved": ["handbook#5", "it#0"]},
    {"answer": "Laptops are replaced every 4 years", "retrieved": ["it#1"]},
]

em_total = f1_total = hits = 0
for case, out in zip(eval_set, system_outputs):
    em, score = exact_match(out["answer"], case["gold"]), f1(out["answer"], case["gold"])
    hit = case["source"] in out["retrieved"][:2]
    em_total, f1_total, hits = em_total + em, f1_total + score, hits + hit
    print(f"{case['q']:28s} EM={em} F1={score:.2f} hit@2={hit}")

n = len(eval_set)
print(f"MEAN EM={em_total / n:.2f} F1={f1_total / n:.2f} hit@2={hits / n:.2f}")
```

## Step-by-step walkthrough

1. `normalize` returns a list of tokens so that "20 working days." and "20 working days" compare equal.
2. `exact_match` is 1 only when the token lists are identical.
3. `f1` uses `Counter` intersection so repeated words are counted correctly (two "days" in the prediction can only
   match as many "days" as the gold has). The two edge cases - both empty, nothing in common - are handled first.
4. The eval set stores the expected **source** as well as the answer.
5. For each case we compute EM, F1 and whether the right source was in the top 2 retrieved chunks.
6. Case 2 shows why retrieval metrics matter: the answer is wrong *and* the right chunk was never retrieved, so
   fixing the prompt would not help - fix the search.
7. Case 3 gets EM 0 but a high F1: the answer is correct but wordier. That is why you look at more than one metric.

## Another worked example

A new prompt scores higher than the old one. Should you release it? This gate compares two runs category by
category and lists exactly which questions changed.

```python
baseline = {
    "q01": ("factual", True), "q02": ("factual", False), "q03": ("factual", True),
    "q04": ("factual", False), "q05": ("refusal", True), "q06": ("refusal", True),
}
candidate = {
    "q01": ("factual", True), "q02": ("factual", True), "q03": ("factual", True),
    "q04": ("factual", True), "q05": ("refusal", False), "q06": ("refusal", True),
}

def rate(run, category=None):
    results = [ok for cat, ok in run.values() if category in (None, cat)]
    return sum(results) / len(results)

print(f"overall: {rate(baseline):.2f} -> {rate(candidate):.2f}")
blocked = False
for category in ("factual", "refusal"):
    before, after = rate(baseline, category), rate(candidate, category)
    print(f"{category}: {before:.2f} -> {after:.2f}")
    if after < before:
        blocked = True

broken = [qid for qid in baseline if baseline[qid][1] and not candidate[qid][1]]
fixed = [qid for qid in baseline if not baseline[qid][1] and candidate[qid][1]]
print("fixed:", fixed)
print("broken:", broken)
print("release:", "BLOCKED" if blocked else "OK")
```

What is new here:

* Results are stored per question id with a **category**, so the same run can be summarised in different ways.
* The overall score rises (`0.67 -> 0.83`) and factual answers go from `0.50` to `1.00`.
* The refusal category falls from `1.00` to `0.50`, so the program prints `release: BLOCKED` even though the
  average improved.
* The `fixed` and `broken` lists (`['q02', 'q04']` and `['q05']`) tell you which outputs to read next.
* With only two refusal cases one failure is a 50-point drop; a real eval set needs more cases per category.

## Common mistakes

* **Evaluating on the examples you used to write the prompt.** Keep some cases aside, or you only measure memory.
* **Comparing raw strings.** Without normalisation, "Dhaka." and "dhaka" count as different.
* **A single average number.** Break results down by category (factual, refusal, multi-hop) - an average can hide
  a category that got much worse.
* **Not storing outputs.** Save every run's outputs with the prompt and model version so you can diff regressions.
* **Ignoring non-determinism.** With temperature above 0, run each case several times or evaluate at temperature 0.
* **Trusting an LLM judge blindly.** Validate it against human labels on a sample first.

## Try it yourself

Three short drills on the release gate.

1. **Repair it.** Set `q05` to `True` in `candidate`.
   *Expected:* overall `0.67 -> 1.00`, an empty `broken` list and `release: OK`.
2. **A minimum bar.** With the original data, also block when the candidate's overall score is below `0.9`.
   *Expected:* `release: BLOCKED` for two separate reasons.
3. **Show the sizes.** Print how many cases each category has.
   *Expected:* `factual` 4 and `refusal` 2.

Always look at the number of cases behind a percentage before you trust it.

## Mini assignment

Add three cases to `eval_set`: one the system should answer "I don't know" to, one with a numeric answer written
two ways ("4" vs "four"), and one with a long gold answer. Decide how each should be scored - would you add a rule to
`normalize`, accept the F1, or need a rubric? Write the reasoning in comments next to each case.

## Summary

* An eval set of realistic questions with expected answers and sources is your regression test suite.
* Exact match is strict; token F1 gives partial credit; both need normalisation.
* Measure retrieval (hit rate @k) separately from answer quality to find where failures come from.
* Use rubrics, human review and calibrated LLM judges for open-ended outputs.
* Next: keeping these systems safe from misuse - **AI safety**.
