---
id: ml-recommenders
title: "Recommender Systems: Similarity, Taste and the Cold Start"
module: ml-recommenders
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-time-series]
objectives:
  - Explain the difference between popularity, content-based and collaborative filtering recommendations.
  - Build item-based collaborative filtering with cosine similarity on mean-centred ratings.
  - Handle new users, new items and thin evidence with sensible fallbacks.
  - Measure recommendations with a hit rate and compare them with a popularity baseline.
challenges: [ml-recommenders-ch-bought-together, ml-recommenders-ch-predict-weighted-score]
projects: []
quiz:
  - type: choice
    question: What does collaborative filtering use to recommend a book?
    options:
      - "The behaviour of many readers, for example who rated or bought which books"
      - "The words in the book's description"
      - "The price of the book"
      - "The opinion of an editor"
    answer: 0
    explanation: Collaborative filtering learns from patterns between people and items. Descriptions and prices belong to content-based methods.
  - type: choice
    question: Why subtract each reader's own average before comparing ratings?
    options:
      - "To make all numbers positive"
      - "To hide the readers' names"
      - "Because cosine similarity only accepts negative numbers"
      - "Because one reader's 4 may be enthusiastic and another reader's 4 may be lukewarm"
    answer: 3
    explanation: Some people give 5 stars to everything. Centring turns a rating into "better or worse than usual for this person".
  - type: output
    question: Which products come up most often together with tea? What does this print?
    code: |
      orders = [["tea", "milk"], ["tea", "milk", "sugar"], ["milk"], ["tea", "sugar", "milk"]]
      count = {}
      for order in orders:
          if "tea" in order:
              for item in order:
                  if item != "tea":
                      count[item] = count.get(item, 0) + 1
      print(count)
    answer: "{'milk': 3, 'sugar': 2}"
    explanation: Three orders contain tea. Milk is in all three and sugar in two. The order with only milk is skipped.
  - type: choice
    question: A new user has just registered and has no history. What is a reasonable first screen?
    options:
      - "An empty list, because there is no data"
      - "Recommendations of a random other user"
      - "Popular items, perhaps within a category the user picks in a short welcome question"
      - "The items with the fewest ratings"
    answer: 2
    explanation: This is the cold start. Popular items are a safe default, and one question about interests already gives a first signal.
  - type: output
    question: An average pulled towards 3 by two imaginary ratings. What does this print?
    code: |
      def damped(stars):
          return (sum(stars) + 3 * 2) / (len(stars) + 2)

      print(round(damped([5]), 2), round(damped([5, 4, 5, 5, 4, 5]), 2))
    answer: "3.67 4.25"
    explanation: One single 5 becomes 11/3 = 3.67, while six good ratings give 34/8 = 4.25. An item needs evidence to reach the top.
  - type: choice
    question: In a table of ratings, most cells are empty. What does an empty cell mean?
    options:
      - "The user hated the item, so it should count as 0 stars"
      - "Usually only that we do not know - the user may never have seen the item"
      - "The item was deleted"
      - "The user gave an average rating"
    answer: 1
    explanation: Treating "unknown" as 0 stars teaches the model that everybody hates almost everything. Leave the cell out, or fill it with the user's average.
  - type: choice
    question: An offline test hides one purchase per customer and checks whether it is in the top 5. The popularity list scores 0.30 and the new model 0.31. What is a fair summary?
    options:
      - "The model is clearly better and should replace the list"
      - "Offline tests are useless"
      - "The model barely beats a simple list, so check more customers and other qualities, such as variety, before paying for the extra complexity"
      - "The model must be retrained with random numbers"
    answer: 2
    explanation: Popularity is a strong baseline. A difference of 0.01 may be noise, and only an experiment with real users shows whether behaviour changes.
exercise:
  prompt: >
    The program ranks books by score but recommends things the reader **already owns**, and it also shows books with a
    negative score. Fix the filter so only unowned books with a score above 0 remain. The correct output is
    `['Clean Code', 'City of Rivers']`.
  language: python
  starter: |
    scores = {"SQL Basics": 1.8, "Clean Code": 1.4, "City of Rivers": 0.3, "Ghost Stories": -0.9}
    owned = {"SQL Basics"}

    candidates = [book for book in scores]
    candidates.sort(key=lambda book: -scores[book])
    print(candidates)
  expectedOutput: "['Clean Code', 'City of Rivers']"
  hint: Add an if with two conditions to the list comprehension - one about owned, one about the score.
  solution: |
    scores = {"SQL Basics": 1.8, "Clean Code": 1.4, "City of Rivers": 0.3, "Ghost Stories": -0.9}
    owned = {"SQL Basics"}

    candidates = [book for book in scores if book not in owned and scores[book] > 0]
    candidates.sort(key=lambda book: -scores[book])
    print(candidates)
---

## Why it matters

A shop with 20,000 products can show ten of them on a phone screen. Which ten? A video site, a news app, a job portal
and a food delivery service all face the same question. **Recommender systems** answer it by learning from what people
did before. You do not need deep learning to build a useful one: counting and one similarity formula go a long way. But
there are traps. A recommender can look clever in a demo and still suggest things people already own, ignore every new
product, or simply repeat the bestseller list.

## The simple explanation

There are three families, and real products mix them:

* **Popularity** - show everybody what most people like. Boring, but a strong baseline and the best answer when you know
  nothing.
* **Content-based** - recommend items that resemble what you liked, using their properties: author, subject, price.
* **Collaborative filtering** - use only behaviour: "people who liked A also liked B". It needs no descriptions and can
  find links nobody thought of.

The signals come in two kinds. **Explicit** feedback is a rating. **Implicit** feedback is an action such as a purchase,
a click or a video watched to the end. There is far more implicit feedback, but it is less clear: a purchase may have been
a gift.

**Item-based** collaborative filtering has three steps:

1. Write each rating as the difference from the reader's own average.
2. For every pair of items, compute the **cosine similarity** over the people who rated both.
3. Score an unseen item for a user: a weighted average of the user's own ratings, with the similarities as weights.

You could also compare **users** instead of items: find readers with a similar taste and look at what they liked. Shops
often prefer the item version. There are usually fewer items than customers, the similarities can be computed at night, and
the reason is easy to show: "because you bought *Python Basics*".

The **cold start** is the situation without history. A new user has no ratings, and a new item has none either. The
fallback is popularity for the user and content (same author, same category) for the item.

## Real-world analogy

A good bookseller remembers her customers. When you buy a programming book, she thinks of others who loved the same one
and what they took home next: that is collaborative filtering. When a book arrived this morning and nobody has read it, she
looks at the cover and the author: content-based. And when a stranger walks in, she points at the table near the door with
the books everybody is buying: popularity. She never suggests the book you bought last week.

## Visual explanation

```text
                 Python   SQL    Web    Poems   Tales
   Asha            5       5      4       1       ?
   Babul           4       5      ?       ?       1       ? = unknown, NOT zero
   Champa          2       ?      ?       5       5
   Dipu            ?       1      2       4       5
   Esha            5       ?      5       ?       2

   compare COLUMNS:   Python and SQL    similarity  0.91   liked by the same people
                      Python and Poems  similarity -0.79   liked by opposite people

   Babul liked Python and SQL  ->  Web is similar to both  ->  recommend Web
```

## Code example

```python
ratings = {                                   # reader -> {book: stars}
    "Asha":   {"Python Basics": 5, "SQL in Practice": 5, "Web Design": 4, "Monsoon Poems": 1},
    "Babul":  {"Python Basics": 4, "SQL in Practice": 5, "Village Tales": 1},
    "Champa": {"Monsoon Poems": 5, "Village Tales": 5, "Python Basics": 2},
    "Dipu":   {"Monsoon Poems": 4, "Village Tales": 5, "Web Design": 2, "SQL in Practice": 1},
    "Esha":   {"Python Basics": 5, "Web Design": 5, "Village Tales": 2},
}
books = sorted({book for stars in ratings.values() for book in stars})
mean = {user: sum(s.values()) / len(s) for user, s in ratings.items()}

def similarity(a, b):
    """Cosine of two books, over readers who rated both; stars relative to each reader's average."""
    both = [u for u, s in ratings.items() if a in s and b in s]
    va = [ratings[u][a] - mean[u] for u in both]
    vb = [ratings[u][b] - mean[u] for u in both]
    size = (sum(x * x for x in va) * sum(y * y for y in vb)) ** 0.5
    return sum(x * y for x, y in zip(va, vb)) / size if size else 0.0

def score(user, book):
    """How much this reader should like the book, compared with their own average."""
    pairs = [(similarity(book, liked), ratings[user][liked] - mean[user]) for liked in ratings[user]]
    weight = sum(abs(sim) for sim, _ in pairs)
    return sum(sim * diff for sim, diff in pairs) / weight if weight else 0.0

def popular():
    """Average stars, pulled towards 3 when only a few people have rated the book."""
    result = {}
    for book in books:
        stars = [s[book] for s in ratings.values() if book in s]
        result[book] = (sum(stars) + 3 * 2) / (len(stars) + 2)
    return sorted(books, key=lambda b: (-result[b], b))

def recommend(user, n=2):
    if user not in ratings:                   # cold start: we know nothing about this person
        return popular()[:n]
    good = [b for b in books if b not in ratings[user] and score(user, b) > 0]
    return sorted(good, key=lambda b: (-score(user, b), b))[:n]

print("Python/SQL  ", round(similarity("Python Basics", "SQL in Practice"), 2))
print("Python/Poems", round(similarity("Python Basics", "Monsoon Poems"), 2))
for user in ("Babul", "Champa", "Esha", "new reader"):
    print(f"{user:<10}", recommend(user))
```

Large systems often use **matrix factorisation**: describe every reader and every book by a few hidden "taste" numbers,
close relatives of the components in PCA. A small version with scikit-learn (run locally,
`pip install "scikit-learn>=1.5"`):

```python norun
import numpy as np
from sklearn.decomposition import TruncatedSVD

books = ["Monsoon Poems", "Python Basics", "SQL in Practice", "Village Tales", "Web Design"]
R = np.array([[1, 5, 5, 0, 4],                 # one row per reader, 0 = not rated
              [0, 4, 5, 1, 0],
              [5, 2, 0, 5, 0],
              [4, 0, 1, 5, 2],
              [0, 5, 0, 2, 5]], dtype=float)
rated = R > 0
means = R.sum(axis=1, keepdims=True) / rated.sum(axis=1, keepdims=True)
centred = np.where(rated, R - means, 0.0)      # "not rated" becomes "average", not "hated"

svd = TruncatedSVD(n_components=2, random_state=42)
readers = svd.fit_transform(centred)           # 5 readers x 2 hidden tastes
guess = means + readers @ svd.components_      # back to 5 x 5 predicted stars
print(readers.shape, svd.components_.shape)
for i, book in enumerate(books):
    if not rated[1, i]:
        print("Babul,", book, round(float(guess[1, i]), 1))
```

## Step-by-step walkthrough

1. Ratings are a dictionary per reader, so an unknown rating is simply absent. Nothing pretends to be a 0.
2. `mean` stores each reader's average. Champa's 5 is `+1.0` for her; Babul's 5 is `+1.67`, a stronger signal.
3. `similarity` keeps only the readers who rated both books. Python and SQL give `0.91`, Python and Poems `-0.79`.
4. `score` combines the user's own ratings. Books similar to something they liked push it up, and so do books that are
   the *opposite* of something they disliked.
5. `recommend("Babul")` prints `['Web Design']`. *Monsoon Poems* is also unread, but its score is negative.
6. Champa gets an empty list. The two books she has not read are both unlike her favourites. Saying nothing, or filling the
   space with new arrivals, beats a bad suggestion.
7. `popular` adds two imaginary 3-star ratings to each book. Without them a book with one single 5 would top the list.
8. The new reader gets the fallback: `['Python Basics', 'SQL in Practice']`.
9. The scikit-learn version agrees: when we ran it, it predicted 4.0 stars from Babul for *Web Design* and 3.2 for
   *Monsoon Poems*.

## Another worked example

Most shops have orders, not ratings. This example learns from what was bought **together** and then tests itself: it hides
the last product of every order and checks whether the model can guess it.

```python
baskets = [                                    # a grocery shop: what was bought together
    ["rice", "lentils", "oil"], ["rice", "lentils"], ["rice", "eggs"], ["rice", "oil", "lentils"],
    ["tea", "sugar", "biscuits"], ["rice", "tea", "sugar"], ["tea", "biscuits", "rice"],
    ["rice", "lentils", "eggs"], ["tea", "sugar"], ["rice", "biscuits", "tea"],
]

def train(baskets):
    count, pair = {}, {}
    for basket in baskets:
        for a in basket:
            count[a] = count.get(a, 0) + 1
            for b in basket:
                if a != b:
                    pair[a, b] = pair.get((a, b), 0) + 1
    return count, pair

def together(rest, count, pair):
    # share of buyers of a who also bought b, divided by how common b is anyway (lift)
    total = sum(count.values())
    def lift(b):
        return sum(pair.get((a, b), 0) / count[a] / (count[b] / total) for a in rest if a in count)
    return sorted((b for b in count if b not in rest), key=lambda b: (-lift(b), b))

def popularity(rest, count, pair):
    return sorted((b for b in count if b not in rest), key=lambda b: (-count[b], b))

def hit_rate(model, k=1):
    hits = 0
    for i, basket in enumerate(baskets):
        others = baskets[:i] + baskets[i + 1:]         # the tested basket is not in the training data
        hidden, rest = basket[-1], basket[:-1]         # hide the last product and try to guess it
        hits += hidden in model(rest, *train(others))[:k]
    return hits / len(baskets)

for model in (popularity, together):
    print(f"{model.__name__:<10}", [hit_rate(model, k) for k in (1, 2, 3)])
print("with tea:", together(["tea"], *train(baskets))[:2])
```

What is new here:

* The signal is **implicit**. Nobody rated anything; two products in one basket count as a link.
* Dividing by how common a product is gives the **lift**. Without it, rice would be recommended with everything, because it
  is in 8 of 10 baskets.
* The **hit rate at k** is the share of baskets whose hidden product appears in the top k. The popularity list reaches
  `[0.1, 0.2, 0.5]` for k = 1, 2, 3, the pair model `[0.5, 1.0, 1.0]`.
* The tested basket is removed before training. Otherwise the model would have seen the answer.
* Ten baskets are a teaching example. On real data, expect far smaller numbers and a much closer race.

## Common mistakes

* **Treating "not rated" as 0 stars.** It teaches the model that everybody hates nearly everything.
* **Recommending what the user already has.** Filter it out, except for things people buy again, such as rice.
* **Trusting similarities from two people.** With few common raters, the cosine easily reaches 1.0. Require a minimum
  number, or shrink the value.
* **No popularity baseline.** Many complicated models hardly beat it.
* **Forgetting new items.** Without ratings they are never shown, and without being shown they never get ratings. Reserve
  a few places for them.
* **Testing with the future.** Hide the *latest* purchases, not random ones, exactly as in time series backtesting.
* **Measuring clicks only.** A system can win clicks with cheap sensation and lose trust. Watch returns, complaints and
  variety as well.

## Try it yourself

1. **Two kindred books.** Print the similarity of `"Monsoon Poems"` and `"Village Tales"`, rounded to two decimals.
   *Expected:* `0.95`.
2. **One rating is not enough.** Add the reader `"Farid": {"Web Design": 5}` to `ratings` and print
   `recommend("Farid")`.
   *Expected:* `[]`. His only rating equals his average, so the difference is 0 and says nothing.
3. **A second opinion.** Change Farid to `{"Web Design": 5, "Monsoon Poems": 2}`.
   *Expected:* `['Python Basics', 'SQL in Practice']`.

After drill 2, decide what `recommend` should do when the list is empty, and write it down in one sentence.

## Mini assignment

Write down ten orders from a shop you know, each with two to four products. Run the pair model on them and print, for three
products, the best two partners. Judge each suggestion as a shopkeeper: sensible, useless or embarrassing? Then change
`recommend` or `together` so that it falls back to popular products when it finds nothing, and explain in two sentences how
you would introduce a product that arrived this morning.

## Summary

* Popularity, content and collaborative filtering solve different situations; good systems combine them.
* Item-based filtering compares columns of ratings with cosine similarity after removing each user's average.
* Unknown is not zero, and thin evidence should be pulled towards the average.
* New users and new items need a planned fallback.
* Hit rate at k against a popularity list is the honest first test.
* Next: choosing and reading the right metric in general - **model evaluation**.
