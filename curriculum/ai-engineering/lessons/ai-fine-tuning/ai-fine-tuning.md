---
id: ai-fine-tuning
title: "Fine-Tuning: When to Tune, Clean Data, LoRA and a Fair Test"
module: ai-fine-tuning
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [ai-rag]
objectives:
  - Decide between a better prompt, retrieval and fine-tuning for a concrete problem.
  - Prepare training examples - valid, consistent, without duplicates, and split without leakage.
  - Explain how LoRA works and calculate how many weights it trains.
  - Compare the tuned model with the prompted model, per category and on tasks you did not tune for, before shipping.
challenges: [ai-fine-tuning-ch-clean-examples, ai-fine-tuning-ch-choose-approach]
projects: []
quiz:
  - type: choice
    question: Your assistant must answer questions about prices that change every week. What should you try first?
    options:
      - "Fine-tune a model on the price list every week"
      - "Train a model from scratch"
      - "Raise the temperature"
      - "Retrieve the current price list and put the relevant lines in the prompt"
    answer: 3
    explanation: Fine-tuning teaches behaviour, not a reliable, up-to-date store of facts. Changing facts belong in retrieval or a database.
  - type: choice
    question: What does LoRA train?
    options:
      - "All weights of the model, but more slowly"
      - "Only the tokenizer"
      - "Two small matrices next to selected weight matrices, while the original weights stay frozen"
      - "A second complete model that checks the first"
    answer: 2
    explanation: The product of the two small matrices is added to the frozen matrix's output. Only the small matrices change, so memory and file size shrink a lot.
  - type: output
    question: LoRA parameters for one matrix with 1024 inputs, 4096 outputs and rank 8. What does this print?
    code: |
      d_in, d_out, r = 1024, 4096, 8
      print(r * d_in + d_out * r)
    answer: "40960"
    explanation: A is 8 x 1024 = 8,192 numbers and B is 4096 x 8 = 32,768. The full matrix has 4,194,304, so LoRA trains about 1% of it.
  - type: choice
    question: Ten messages from the same customer are in the dataset, some in training and some in the test set. Why is that a problem?
    options:
      - "Their messages resemble each other, so the test score measures recognition instead of the ability to handle new customers"
      - "The customer could complain"
      - "The file becomes too large"
      - "It is not a problem as long as the rows are different"
    answer: 0
    explanation: Related rows leak information. Split by customer, conversation or document so everything related stays on one side.
  - type: output
    question: Splitting by customer. What does this print?
    code: |
      rows = [("c1", "late parcel"), ("c1", "still late"), ("c2", "refund")]
      held_out = {"c1"}
      print([text for customer, text in rows if customer not in held_out])
    answer: "['refund']"
    explanation: Both messages of c1 go to the test set together, so only the message of c2 is left for training.
  - type: choice
    question: The tuned model scores 80% and the prompted model 70%, but on the category "other" the tuned model fell from 50% to 0%. What do you do?
    options:
      - "Ship it, because the average is higher"
      - "Look at the failing category, add or correct examples for it, tune again, and keep the prompted model running until then"
      - "Delete the category from the test set"
      - "Increase the rank until the training loss is zero"
    answer: 1
    explanation: An average can hide a category that no longer works. The usual cause is too few or unclear examples of it.
  - type: choice
    question: Training loss keeps falling, but the loss on held-out examples has started to rise. What does this mean?
    options:
      - "Training is going well, so add more epochs"
      - "The learning rate is zero"
      - "The model is memorising the training examples; stop earlier or get more varied data"
      - "The held-out examples are wrong"
    answer: 2
    explanation: It is ordinary overfitting. Small fine-tuning sets are memorised quickly, often within a few epochs.
exercise:
  prompt: >
    Complete `lora_params` so it returns the number of trainable weights for one matrix: A has `r` rows and `d_in`
    columns, B has `d_out` rows and `r` columns. The program should print `rank 4: 8192`, `rank 8: 16384` and
    `rank 16: 32768`.
  language: python
  starter: |
    def lora_params(d_in, d_out, r):
        # TODO: count the numbers in A plus the numbers in B
        return d_in * d_out


    for r in (4, 8, 16):
        print(f"rank {r}: {lora_params(1024, 1024, r)}")
  expectedOutput: |
    rank 4: 8192
    rank 8: 16384
    rank 16: 32768
  hint: The number of cells in a matrix is rows times columns. Add the cells of A and B.
  solution: |
    def lora_params(d_in, d_out, r):
        return r * d_in + d_out * r


    for r in (4, 8, 16):
        print(f"rank {r}: {lora_params(1024, 1024, r)}")
---

## Why it matters

"Let us train our own model" is one of the most expensive sentences in an AI project. Sometimes it is right. A small tuned
model can label a million messages quickly and cheaply, in exactly the format you need. Often it is wrong: the team
spends a month collecting data for something that one better prompt or a search step would have solved. As an AI engineer you
must know which case you are in, how to prepare data that teaches the right thing, and how to prove that the result is
better than what you had.

## The simple explanation

**Fine-tuning** continues the training of an existing model on your own examples. Each example shows an input and the
answer you want. The weights move a little, so the behaviour becomes a habit instead of an instruction in the prompt.

| Problem | First choice |
|---|---|
| The instructions are vague, the format is sometimes wrong | better prompt, examples, structured output |
| The model lacks facts, or the facts change | retrieval (RAG) or a database |
| It knows enough but is inconsistent in a narrow task, tone or format, even with a good prompt | fine-tuning |
| A long prompt works, but is too slow or expensive at high volume | fine-tuning a smaller model |

Work from top to bottom. The rows can be combined: a tuned model can still read retrieved documents.

**Data** decides the outcome. A few hundred careful examples usually teach more than thousands of careless ones. Good
examples are correct, agree with each other, look like real inputs (spelling mistakes included) and cover the rare cases.

**Full fine-tuning** changes every weight and needs a lot of memory. **LoRA** (low-rank adaptation) freezes the model and
adds two small matrices, `A` and `B`, next to selected weight matrices `W`:

```text
 output = W x  +  (alpha / r) * B (A x)

 W : d_out x d_in   frozen            A : r x d_in    trained
 r : the rank, for example 8          B : d_out x r   trained
```

`A` squeezes the input down to `r` numbers and `B` expands them again. `alpha` sets how strongly the change counts. The
result, the **adapter**, is a small file. You can keep several adapters for one base model, or merge one into the
weights.

Tuning can happen on your own GPU with an open model, or through a provider that offers it. Which models can be tuned, and
at what price, changes often. Check the provider's current documentation before you plan with it.

## Real-world analogy

A new colleague joins the support desk. A better prompt is a clear task sheet. Retrieval is the shelf with the current
handbook. Fine-tuning is a month beside an experienced colleague: afterwards the tone and the routine sit deep and need no
task sheet. But if the experienced colleague was careless, the bad habits are learned as well. And nobody would teach the
weekly price list that way. That is what the shelf is for.

## Visual explanation

```text
 1 baseline     best prompt (+ retrieval)  --> score on the test set      <- the number to beat
                                                     |
 2 data         collect -> clean -> split by customer/document
                                      |                \
 3 tune         LoRA on TRAIN, watch VALIDATION         \--> TEST: untouched until the end
                                      |
 4 compare      same test set: total + each category + unrelated tasks
                                      |
 5 decide       better and nothing important broken?  -- no --> back to 2 (usually the data)
                                      | yes
                small share of traffic first, old version ready to return
```

## Code example

Most of the work is step 2. This program checks raw examples and splits the good ones.

```python
import json
from collections import Counter

RAW = """
{"customer": "c1", "input": "Card charged twice for one order", "output": "billing"}
{"customer": "c1", "input": "I was charged twice again!", "output": "billing"}
{"customer": "c2", "input": "Where is my parcel?", "output": "delivery"}
{"customer": "c3", "input": "where is my parcel?  ", "output": "returns"}
{"customer": "c4", "input": "The shirt is too small, can I send it back?", "output": "returns"}
{"customer": "c5", "input": "Rider never called me", "output": "Delivery"}
{"customer": "c6", "input": "", "output": "other"}
{"customer": "c7", "input": "bKash payment failed but money was cut", "output": "billing"}
{"customer": "c8", "input": "Do you have a shop in Khulna?", "output": "other"}
{"customer": "c9", "input": "Parcel left with the wrong neighbour", "output": "delivery"
""".strip().splitlines()

LABELS = {"billing", "delivery", "returns", "other"}

def load(lines):
    good, problems, seen = [], [], {}
    for number, line in enumerate(lines, start=1):
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            problems.append(f"line {number}: not valid JSON")
            continue
        key = " ".join(row["input"].lower().split())          # same text, ignoring case and spaces
        if not key:
            problems.append(f"line {number}: empty input")
        elif row["output"] not in LABELS:
            problems.append(f"line {number}: unknown label {row['output']!r}")
        elif key in seen and seen[key] != row["output"]:
            problems.append(f"line {number}: contradicts an earlier label ({seen[key]})")
        elif key in seen:
            problems.append(f"line {number}: duplicate")
        else:
            seen[key] = row["output"]
            good.append(row)
    return good, problems

def split_by_customer(rows, held_out):
    train = [r for r in rows if r["customer"] not in held_out]
    test = [r for r in rows if r["customer"] in held_out]
    return train, test

rows, problems = load(RAW)
print("\n".join(problems))
train, test = split_by_customer(rows, held_out={"c1", "c8"})
print("train", len(train), dict(Counter(r["output"] for r in train)))
print("test ", len(test), dict(Counter(r["output"] for r in test)))
```

How small is a LoRA adapter?

```python
def lora_params(d_in, d_out, r):
    return r * d_in + d_out * r            # A is r x d_in, B is d_out x r

d, layers, targets = 2048, 24, 2           # a small model: tune 2 square matrices per layer
full = d * d * targets * layers
for r in (4, 8, 16):
    lora = lora_params(d, d, r) * targets * layers
    print(f"r={r:<2}  trained {lora:>9,} of {full:,}  = {lora / full:.2%}")
```

The training itself is short with Hugging Face's `trl` and `peft`. It needs a GPU and downloads, so we did not run this
block; the names follow the official documentation of TRL 1.20 and PEFT 0.22 (December 2026).

```python norun
from datasets import Dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

SYSTEM = "Classify the customer message: billing, delivery, returns or other. Reply with the label only."

def to_chat(row):
    return {
        "prompt": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": row["input"]}],
        "completion": [{"role": "assistant", "content": row["output"]}],
    }

trainer = SFTTrainer(
    model="your-org/small-instruct-model",       # an open model whose licence allows your use
    args=SFTConfig(output_dir="ticket-adapter", num_train_epochs=3, learning_rate=1e-4,
                   eval_strategy="epoch"),
    train_dataset=Dataset.from_list([to_chat(r) for r in train_rows]),
    eval_dataset=Dataset.from_list([to_chat(r) for r in validation_rows]),
    peft_config=LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05, task_type="CAUSAL_LM"),
)
trainer.train()
trainer.save_model()                             # saves the adapter, not a copy of the whole model
```

## Step-by-step walkthrough

1. Each line is one JSON object (the **JSONL** format). A broken line is reported with its number instead of stopping the
   program: line 10 has no closing brace.
2. `key` ignores case and spaces. That is how line 4 is recognised as the same question as line 3, but with a different
   label. The program keeps the first one; in reality a person must decide which label is right.
3. `Delivery` with a capital letter is an unknown label. For the model, `delivery` and `Delivery` are two different
   answers, and it would learn to mix them.
4. Six of ten lines survive. That is normal for a first look at real data.
5. `split_by_customer` moves all messages of c1 to the test set. The output shows a new problem: the training set has no
   example of `other`. With so few rows you must collect more before you train.
6. The LoRA table prints `0.39%`, `0.78%` and `1.56%`. Doubling the rank doubles the adapter.
7. In the training block, `train_rows` and `validation_rows` are lists like `train` above.
   `prompt` and `completion` are separate, and TRL then computes the loss on the completion only. The system message
   must be exactly the one you use later in production.

## Another worked example

Now step 4 and step 5. The same ten test messages were answered by the prompted model and the tuned one. (The answers are
invented, to show the method.)

```python
truth =  ["billing", "delivery", "returns", "other", "billing", "delivery", "returns", "delivery", "other", "billing"]
prompt = ["billing", "delivery", "delivery", "other", "billing", "returns", "returns", "delivery", "billing", "billing"]
tuned =  ["billing", "delivery", "returns", "delivery", "billing", "delivery", "returns", "delivery", "delivery", "billing"]

def accuracy(answers):
    return sum(a == t for a, t in zip(answers, truth)) / len(truth)

def recall(answers, label):
    mine = [a for a, t in zip(answers, truth) if t == label]
    return mine.count(label) / len(mine)

print(f"accuracy: prompt {accuracy(prompt):.0%}, tuned {accuracy(tuned):.0%}")
for label in sorted(set(truth)):
    print(f"{label:<9} prompt {recall(prompt, label):.0%}  tuned {recall(tuned, label):.0%}")

fixed = sum(p != t and q == t for p, q, t in zip(prompt, tuned, truth))
broken = sum(p == t and q != t for p, q, t in zip(prompt, tuned, truth))
print(f"fixed {fixed}, broken {broken}")

general = {"prompt": 0.92, "tuned": 0.81}          # score on a small set of unrelated tasks
worst = min(recall(tuned, label) for label in set(truth))
ship = accuracy(tuned) > accuracy(prompt) and worst >= 0.6 and general["prompt"] - general["tuned"] <= 0.05
print("ship the tuned model:", ship)
```

What is new here:

* The total improves from `70%` to `80%`. A slide with only this number would celebrate.
* Per category, `other` drops from `50%` to `0%`: the tuned model has forgotten that this answer exists. This is what a
  training set without `other` examples does.
* `fixed 2, broken 1` compares the two models message by message. Read the broken ones first.
* `general` checks tasks you did not tune for. Losing other abilities is called **catastrophic forgetting**.
* The rule for shipping was written as code before looking at the result, and it prints `False`. The limits 0.6 and 0.05
  are examples; your team has to choose them. And ten messages are far too few for a real decision.

## Common mistakes

* **Tuning without a baseline.** First write the best prompt you can and measure it. Often you are done.
* **Teaching facts.** The model learns to *sound* as if it knew them and may invent the rest.
* **Inconsistent labels.** If two people label the same message differently, the model learns the confusion. Write a short
  labelling guide first.
* **A random split of related rows.** Split by customer, conversation or document.
* **Another prompt format in production.** Use the same system message and chat template as in training.
* **Too many epochs.** Watch the validation loss and keep the best checkpoint.
* **Private data in the training set.** A model can repeat what it saw. Remove names, phone numbers and account numbers, and
  check that you may use the data at all.
* **Forgetting maintenance.** New categories or a new base model mean tuning and testing again. Store data, settings and
  scores together.

## Try it yourself

1. **A duplicate.** Call `load` with two lines whose inputs are `"Hello"` and `"hello "`, both labelled `other`.
   *Expected:* one good row and the problem `line 2: duplicate`.
2. **Another split.** Use `held_out={"c2", "c7"}`.
   *Expected:* the test set has 2 rows, one `delivery` and one `billing`, and the training set has 4.
3. **A looser rule.** In the second example, change `worst >= 0.6` to `worst >= 0` and `0.05` to `0.2`.
   *Expected:* `ship the tuned model: True`. The data did not change, only your standards did.

Write your shipping rule down before the first training run. Afterwards it is too tempting to adjust it.

## Mini assignment

Choose a narrow task from your own surroundings, for example sorting complaints at a school office. Write a one-page plan:
the best prompt as a baseline, why retrieval does or does not solve it, twenty training examples as JSONL, the rule for
splitting, and three conditions for shipping. Run your examples through `load`. Finish with an honest sentence: would you
fine-tune at all?

## Summary

* Try a better prompt first, then retrieval; tune for stable behaviour, format, tone or cost at high volume.
* Clean, consistent and correctly split examples matter more than the training settings.
* LoRA freezes the model and trains two small matrices per selected layer, often around 1% of their weights or less.
* Compare with the baseline in total, per category and on unrelated tasks, with a rule written in advance.
* Next: giving models more than text - **images, audio and documents**.
