---
id: ai-embeddings
title: "Embeddings: Meaning as Vectors"
module: ai-embeddings
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [ai-neural-networks]
objectives:
  - Explain what an embedding is and why similar meanings get nearby vectors.
  - Compute the dot product, vector length and cosine similarity by hand and in code.
  - Choose between cosine similarity and Euclidean distance.
  - Know the practical rules - same model for documents and queries, fixed dimensions, normalisation.
challenges: [ai-embeddings-ch-cosine-similarity]
projects: [ai-document-qa, ai-local-rag]
quiz:
  - type: choice
    question: What is an embedding?
    options:
      - "A compressed zip file of a document"
      - "A list of numbers (a vector) that represents the meaning of a piece of text, image or audio"
      - "The prompt sent to a language model"
      - "A database index on a text column"
    answer: 1
    explanation: An embedding model maps input to a fixed-length vector so that similar meanings land close together.
  - type: output
    question: What does this print?
    code: |
      a = [1, 2, 0]
      b = [2, 1, 3]
      print(sum(x * y for x, y in zip(a, b)))
    answer: "4"
    explanation: "1*2 + 2*1 + 0*3 = 2 + 2 + 0 = 4. That is the dot product."
  - type: choice
    question: Two vectors point in exactly the same direction but one is twice as long. What is their cosine similarity?
    options: ["0", "0.5", "1", "2"]
    answer: 2
    explanation: Cosine similarity only looks at the angle, not the length, so parallel vectors score 1.
  - type: choice
    question: You embedded your documents with model A. Which model must you use to embed user questions?
    options:
      - "Any model with more dimensions"
      - "The same model A"
      - "A chat model such as Llama"
      - "It does not matter"
    answer: 1
    explanation: Vectors from different models live in different spaces; comparing them is meaningless even if the dimensions match.
  - type: output
    question: What does this print?
    code: |
      import math
      v = [3, 4]
      print(math.sqrt(sum(x * x for x in v)))
    answer: "5.0"
    explanation: The length (L2 norm) of [3, 4] is sqrt(9 + 16) = 5.0.
  - type: output
    question: What does this print?
    code: |
      import math
      a, b = [1, 0], [5, 0]
      dot = sum(x * y for x, y in zip(a, b))
      cos = dot / (math.hypot(*a) * math.hypot(*b))
      print(dot, cos, math.dist(a, b))
    answer: "5 1.0 4.0"
    explanation: "The vectors point the same way, so cosine is 1.0, although the dot product is 5 and the Euclidean distance is 4.0. Cosine ignores length."
  - type: choice
    question: A support search returns a top result with cosine 0.41 for a question your documents do not cover. What should the system do?
    options:
      - "Show it as the answer, because it ranked first"
      - "Apply a tested threshold and say that no good match was found"
      - "Multiply the score by 2"
      - "Switch to a different embedding model for this one query"
    answer: 1
    explanation: "Ranking always produces a first result, even when nothing is relevant. A threshold chosen on your own data lets the system admit that."
exercise:
  prompt: >
    Complete `cosine(a, b)` and print the similarity between "cat" and "kitten", then between "cat" and "car",
    each rounded to 3 decimals. Return 0.0 when either vector has zero length.
  language: python
  starter: |
    import math

    def cosine(a, b):
        # TODO: dot product divided by the product of the two lengths
        return 0.0

    cat = [0.9, 0.8, 0.1]
    kitten = [0.85, 0.9, 0.05]
    car = [0.1, 0.2, 0.95]
    print(round(cosine(cat, kitten), 3))
    print(round(cosine(cat, car), 3))
  expectedOutput: |
    0.995
    0.293
  hint: "dot = sum(x*y for x, y in zip(a, b)); length of a = math.sqrt(sum(x*x for x in a))."
  solution: |
    import math

    def cosine(a, b):
        dot = sum(x * y for x, y in zip(a, b))
        na = math.sqrt(sum(x * x for x in a))
        nb = math.sqrt(sum(x * x for x in b))
        if na == 0 or nb == 0:
            return 0.0
        return dot / (na * nb)

    cat = [0.9, 0.8, 0.1]
    kitten = [0.85, 0.9, 0.05]
    car = [0.1, 0.2, 0.95]
    print(round(cosine(cat, kitten), 3))
    print(round(cosine(cat, car), 3))
---

## Why it matters

Computers are excellent with numbers and clumsy with meaning. The word "doctor" and the word "physician" share no
letters, so a classic keyword search treats them as unrelated. **Embeddings** fix this: they turn text into
vectors of numbers where *similar meaning means nearby vectors*. Semantic search, recommendation, clustering,
duplicate detection and - most importantly for you - **retrieval-augmented generation (RAG)** all stand on this
one idea. If you understand cosine similarity, you understand the core of every vector database.

## The simple explanation

An **embedding model** is a neural network trained so that its output vector captures meaning. You give it a
sentence and get back, for example, 384 or 768 floating-point numbers. Each position is a learned feature; no
single number means "animal" on its own, but together they place the sentence in a *semantic space*.

To compare two embeddings we measure how much they point the same way.

* **Dot product** - multiply matching positions and add: `a . b = a1*b1 + a2*b2 + ...`
* **Length** (L2 norm) - `|a| = sqrt(a1^2 + a2^2 + ...)`
* **Cosine similarity** - `cos(a, b) = (a . b) / (|a| * |b|)`

Cosine ranges from -1 (opposite) through 0 (unrelated) to 1 (same direction). Because it divides by the lengths,
it ignores how *long* the vectors are and compares only their *direction* - which is what carries meaning for
most text embedding models.

```text
          ^ feature 2
          |      kitten
          |    / cat        small angle -> cosine near 1
          |   //
          |  //
          | //_____________ car   large angle -> cosine near 0
          +-------------------------> feature 1
```

**Euclidean distance** (`sqrt(sum((a_i - b_i)^2))`) measures the straight-line gap instead. If all vectors are
**normalised** to length 1, cosine similarity and Euclidean distance give the same ranking, and cosine becomes a
plain dot product - which is why many systems normalise once at insert time and then use the fast dot product.

## Real-world analogy

Think of describing a flat for rent with sliders: price, distance to the office, size, noise. Every flat becomes
a point on a multi-dimensional map. Two flats with similar slider positions are similar even if their adverts use
completely different words. An embedding model is a machine that sets hundreds of such sliders automatically for
any sentence, and cosine similarity is the tape measure.

## Code example

Real embeddings come from a model (for example `nomic-embed-text` in Ollama), but the maths is identical with toy
vectors. Here each vector has three made-up features: *animal-ness*, *pet-ness* and *vehicle-ness*.

```python
import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def norm(a):
    return math.sqrt(dot(a, a))

def cosine(a, b):
    if norm(a) == 0 or norm(b) == 0:
        return 0.0
    return dot(a, b) / (norm(a) * norm(b))

vectors = {
    "dog":     [0.9, 0.9, 0.0],
    "wolf":    [0.95, 0.2, 0.0],
    "bicycle": [0.0, 0.1, 0.9],
    "puppy":   [0.8, 0.95, 0.05],
}

query = vectors["dog"]
ranked = sorted(vectors.items(), key=lambda kv: cosine(query, kv[1]), reverse=True)
for word, vec in ranked:
    print(f"{word:8s} {cosine(query, vec):.3f}")
```

## Step-by-step walkthrough

1. `dot(a, b)` pairs up positions with `zip` and sums their products.
2. `norm(a)` is the square root of the dot product of a vector with itself - Pythagoras in many dimensions.
3. `cosine` divides the dot product by both lengths. The zero check prevents a `ZeroDivisionError` for an empty
   or all-zero vector - a real situation when a document is blank.
4. We rank every word by its similarity to `dog`. `dog` itself scores exactly 1.0, `puppy` is very close,
   `wolf` is related (animal) but less pet-like, and `bicycle` is far away.
5. This sort is precisely what a vector database does - only it does it over millions of vectors using clever
   indexes instead of checking every one.

## Another worked example

The first example ranked words against one query. Embeddings can also **classify** text with no training at all:
average the vectors of a few examples per label (a *centroid*), then give a new message the label of the nearest one,
or no label when nothing is close.

```python
import math

def normalise(v):
    length = math.sqrt(sum(x * x for x in v))
    return [x / length for x in v] if length else v

def similarity(a, b):                     # vectors are already length 1, so dot = cosine
    return sum(x * y for x, y in zip(a, b))

def centroid(vectors):
    return normalise([sum(col) / len(col) for col in zip(*vectors)])

# toy features: money-ness, login-ness, food-ness
examples = {
    "billing": [[0.9, 0.1, 0.0], [0.8, 0.0, 0.1]],
    "login":   [[0.1, 0.9, 0.0], [0.0, 0.8, 0.1]],
}
centres = {label: centroid([normalise(v) for v in vs]) for label, vs in examples.items()}

messages = {
    "I was charged twice": [0.95, 0.05, 0.0],
    "Password reset fails": [0.05, 0.9, 0.0],
    "The biryani was cold": [0.05, 0.0, 0.95],
}

for text, vector in messages.items():
    v = normalise(vector)
    label, score = max(((name, similarity(v, c)) for name, c in centres.items()), key=lambda p: p[1])
    print(f"{text:22} {label if score >= 0.7 else 'unknown':8} {score:.2f}")
```

What is new here:

* A **centroid** is the average of several embeddings, a single vector that stands for a whole label.
* Everything is **normalised once**, so `similarity` is a plain dot product. The centroid is normalised again because an
  average of unit vectors is usually shorter than 1.
* The **threshold** lets the system say "I do not know". The output lines are `I was charged twice    billing  1.00`,
  `Password reset fails   login    1.00` and `The biryani was cold   unknown  0.11`.
* Without the threshold the food complaint would be forced into one of the two labels.
* The value `0.7` suits this toy data only; with a real model you pick it by testing on labelled messages.

## Common mistakes

* **Mixing embedding models.** Vectors from `nomic-embed-text` and from another model cannot be compared, even if
  both have 768 dimensions. Re-embed everything when you change models.
* **Embedding huge documents in one go.** Models have an input limit and one vector for a 50-page PDF blurs all
  topics together. Split into chunks first (see the RAG lesson).
* **Treating the score as a probability.** A cosine of 0.82 does not mean "82% relevant". Scores are only
  meaningful relative to each other and to the specific model; pick thresholds by testing on your own data.
* **Forgetting to normalise** when your database uses dot-product similarity. Unnormalised long vectors win
  unfairly.
* **Expecting embeddings to understand negation or numbers well.** "Flights to Dhaka" and "flights not to Dhaka"
  often embed very closely. Combine with keyword filters when precision matters.

## Try it yourself

Three short drills. Work them out on paper.

1. **Dot and length.** For `a = [6, 8]` and `b = [8, 6]`, give the dot product and the length of `a`. *Expected:* `96`
   and `10.0`.
2. **Cosine.** Using the same vectors, what is the cosine similarity? *Expected:* `0.96`.
3. **Normalise.** Scale `[3, 4]` to length 1, then take its dot product with `[1, 0]`. *Expected:* `[0.6, 0.8]` and
   `0.6`.

Then change one number in `b` and predict whether the cosine rises or falls before you calculate it.

## Mini assignment

Add three more words to the `vectors` dictionary - one animal, one vehicle and one that is neither (for example
"banana" with a new fourth feature). You will need to give every vector a fourth number. Predict the ranking for
the query `bicycle` *before* running the code, then run it and compare. Finally normalise every vector to length 1
and confirm that ranking by plain `dot` gives the same order as ranking by `cosine`.

## Summary

* An embedding is a vector that represents meaning; similar meanings get nearby vectors.
* Cosine similarity = dot product divided by the product of the lengths; it compares direction, not size.
* For normalised vectors, cosine equals the dot product and ranks the same as Euclidean distance.
* Always embed queries and documents with the same model, and chunk long documents.
* Next: storing and searching millions of embeddings in a **vector database**.
