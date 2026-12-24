---
id: ml-clustering
title: "Clustering with k-means: Finding Groups Without Labels"
module: ml-clustering
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-classification]
objectives:
  - Explain unsupervised learning and when clustering is useful.
  - Run the k-means algorithm by hand - assign, update, repeat until stable.
  - Choose k with inertia (the elbow method) and the silhouette score.
  - Avoid the classic k-means traps - unscaled features, random starts, wrong cluster shapes.
challenges: [ml-clustering-ch-kmeans-step]
projects: [ml-customer-segmentation]
quiz:
  - type: choice
    question: What makes clustering "unsupervised"?
    options:
      - "Nobody checks the results"
      - "There is no target column - the algorithm groups rows by similarity alone"
      - "It runs without a computer"
      - "It needs no features"
    answer: 1
    explanation: Supervised learning learns from labelled examples; clustering has only features and must discover structure itself.
  - type: output
    question: Points (0,0), (0,2), (4,4) belong to one cluster. What is its centroid?
    code: |
      pts = [(0, 0), (0, 2), (4, 4)]
      cx = sum(p[0] for p in pts) / len(pts)
      cy = sum(p[1] for p in pts) / len(pts)
      print(round(cx, 2), cy)
    answer: "1.33 2.0"
    explanation: The centroid is the mean of each coordinate - (0 + 0 + 4) / 3 and (0 + 2 + 4) / 3.
  - type: choice
    question: Customers are described by age (18-75) and income in taka (100,000-5,000,000). What happens if you run k-means without scaling?
    options:
      - "Nothing; k-means scales automatically"
      - "Income dominates the distances, so clusters are basically income bands"
      - "Age dominates"
      - "k-means refuses to run"
    answer: 1
    explanation: Euclidean distance adds squared differences; income differences are millions of times larger than age differences. Standardise first.
  - type: choice
    question: Inertia keeps falling as k grows. Why can't you just pick the k with the lowest inertia?
    options:
      - "Because inertia is not a real metric"
      - "With k equal to the number of points, inertia is 0 - every point is its own cluster, which is useless"
      - "Because the lowest inertia is always at k = 2"
      - "Because inertia rises after k = 3"
    answer: 1
    explanation: More clusters always fit tighter. Look for the elbow where improvement slows, and check silhouette and business meaning.
  - type: output
    question: What does this print?
    code: |
      points = [1, 2, 9, 11]
      centroids = [1.5, 10]
      print(sum(min((p - c) ** 2 for c in centroids) for p in points))
    answer: "2.5"
    explanation: Each point takes its nearest centroid. The squared distances are 0.25, 0.25, 1 and 1, and their sum is the inertia.
  - type: choice
    question: You run k-means twice with different seeds. The same customers are grouped together, but cluster 0 and cluster 2 have swapped numbers. What does this mean?
    options:
      - "The second run failed"
      - "Nothing is wrong; cluster numbers are only names with no order"
      - "k was too small"
      - "The data was not scaled"
    answer: 1
    explanation: k-means discovers groups, not names. The number depends on which starting centroid ended up in which group.
exercise:
  prompt: >
    Run k-means with k = 2 on the points below, starting from the given centroids. Repeat **assign** (each point to
    its nearest centroid) and **update** (each centroid = mean of its points) until the assignments stop changing.
    Print `iterations N`, then each centroid as a tuple rounded to 2 decimals, then the final assignment list.
    The starter assigns once and never updates the centroids.
  language: python
  starter: |
    points = [(1.0, 1.0), (1.5, 2.0), (3.0, 4.0), (5.0, 7.0), (3.5, 5.0), (4.5, 5.0), (3.5, 4.5)]
    centroids = [(1.0, 1.0), (5.0, 7.0)]

    def dist2(a, b):
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

    labels = [min(range(2), key=lambda k: dist2(p, centroids[k])) for p in points]
    print("iterations", 1)
    for c in centroids:
        print((round(c[0], 2), round(c[1], 2)))
    print(labels)
  expectedOutput: |
    iterations 3
    (1.25, 1.5)
    (3.9, 5.1)
    [0, 0, 1, 1, 1, 1, 1]
  hint: Loop - compute the new labels; if they equal the previous labels, stop; otherwise recompute each centroid as the mean x and mean y of its points and count the iteration.
  solution: |
    points = [(1.0, 1.0), (1.5, 2.0), (3.0, 4.0), (5.0, 7.0), (3.5, 5.0), (4.5, 5.0), (3.5, 4.5)]
    centroids = [(1.0, 1.0), (5.0, 7.0)]

    def dist2(a, b):
        return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2

    labels = None
    iterations = 0
    while True:
        new_labels = [min(range(len(centroids)), key=lambda k: dist2(p, centroids[k])) for p in points]
        iterations += 1
        if new_labels == labels:
            break
        labels = new_labels
        for k in range(len(centroids)):
            members = [p for p, lab in zip(points, labels) if lab == k]
            centroids[k] = (sum(p[0] for p in members) / len(members), sum(p[1] for p in members) / len(members))

    print("iterations", iterations)
    for c in centroids:
        print((round(c[0], 2), round(c[1], 2)))
    print(labels)
---

## Why it matters

Not every dataset comes with answers. A shop has thousands of customers but no column called "segment"; a news
site has articles but no topics; a factory has sensor readings but nobody labelled the unusual ones. **Clustering**
finds natural groups in such data so humans can name and use them: "young big spenders", "careful high earners",
"occasional visitors". Marketing teams use segments to target campaigns, analysts use clusters to summarise large
datasets, and engineers use distance-to-cluster to flag anomalies.

## The simple explanation

**Unsupervised learning** works on features only - there is no `y`. Clustering puts similar rows together and
different rows apart, where "similar" usually means "close in feature space" (Euclidean distance).

**k-means** is the most popular clustering algorithm. You choose `k`, the number of clusters. Then:

1. **Initialise** k centroids (cluster centres), e.g. k random rows.
2. **Assign** every point to its nearest centroid.
3. **Update** every centroid to the mean of the points assigned to it.
4. **Repeat** steps 2-3 until assignments stop changing (convergence).

k-means minimises **inertia**: the sum of squared distances from each point to its centroid. Each round can only
lower it, so the algorithm always stops - but possibly in a poor local solution, which is why libraries run it
several times from different starts (`n_init`) and use the smarter **k-means++** initialisation.

**Choosing k:**

* **Elbow method** - plot inertia for k = 1..10; pick the k where the curve bends and extra clusters stop helping
  much.
* **Silhouette score** (-1..1) - how much closer each point is to its own cluster than to the next one; higher is
  better.
* **Business sense** - five segments that marketing can act on beat twelve nobody understands.

k-means needs **scaled numeric features**, and it prefers round, similar-sized blobs. For odd shapes or noise
points, look at DBSCAN or hierarchical clustering.

## Real-world analogy

Imagine placing k ice-cream carts on a beach. Each sunbather walks to the nearest cart (assign). At the end of the
day each vendor moves the cart to the middle of the customers who came to them (update). Next day people again
choose the nearest cart, vendors move again - after a few days the carts stop moving. Each cart's crowd is a
cluster.

## Visual explanation

```text
 iteration 1: assign to nearest X          after update: X moves to the mean
  y                                          y
  7 |              o  X2                     7 |              o
  5 |          o  o o                        5 |          o  o o   X2 (3.9, 5.1)
  4 |        o  o                            4 |        o  o
  2 |   o                                    2 |   o
  1 | X1                                     1 |  X1 (1.25, 1.5)
    +------------------- x                     +------------------- x
     1    3    5                                1    3    5
```

## Code example

k-means from scratch with the elbow method:

```python
import random

def dist2(a, b):
    return sum((p - q) ** 2 for p, q in zip(a, b))

def kmeans(points, k, seed=0, max_iter=100):
    rnd = random.Random(seed)
    centroids = rnd.sample(points, k)              # k distinct starting points
    labels = None
    for _ in range(max_iter):
        new = [min(range(k), key=lambda c: dist2(p, centroids[c])) for p in points]
        if new == labels:
            break
        labels = new
        for c in range(k):
            members = [p for p, lab in zip(points, labels) if lab == c]
            if members:                             # keep an empty cluster's centroid
                centroids[c] = tuple(sum(v) / len(members) for v in zip(*members))
    inertia = sum(dist2(p, centroids[lab]) for p, lab in zip(points, labels))
    return centroids, labels, inertia

# customers: (scaled income, scaled spending score)
customers = [(0.1, 0.9), (0.2, 0.8), (0.15, 0.95), (0.8, 0.2), (0.9, 0.1), (0.85, 0.25),
             (0.8, 0.85), (0.9, 0.9), (0.75, 0.8), (0.3, 0.3), (0.25, 0.35), (0.2, 0.2)]

for k in range(1, 6):
    best = min((kmeans(customers, k, seed=s) for s in range(5)), key=lambda r: r[2])
    print(f"k={k} inertia={best[2]:.3f}")

centroids, labels, _ = min((kmeans(customers, 4, seed=s) for s in range(5)), key=lambda r: r[2])
for c in centroids:
    print("centroid", tuple(round(v, 2) for v in c))
```

With scikit-learn on the customer file (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("datasets/ml/customers.csv")
X = StandardScaler().fit_transform(df[["age", "annual_income_k", "spending_score"]])

for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=42).fit(X)
    print(k, round(km.inertia_, 1), round(silhouette_score(X, km.labels_), 3))

df["segment"] = KMeans(n_clusters=4, n_init=10, random_state=42).fit_predict(X)
print(df.groupby("segment")[["age", "annual_income_k", "spending_score"]].mean().round(1))
```

## Step-by-step walkthrough

1. `kmeans` picks `k` starting centroids from the data with a seeded generator, so runs are reproducible.
2. The assign step uses `min(range(k), key=...)` to find the nearest centroid for every point.
3. When no assignment changes, the algorithm has converged and the loop stops.
4. The update step averages each coordinate of the members (`zip(*members)` groups the coordinates). An empty
   cluster keeps its old centroid instead of dividing by zero.
5. Inertia sums squared distances to the assigned centroid.
6. For each k we run five different seeds and keep the lowest inertia - a small version of `n_init`.
7. The printed inertia drops sharply up to k = 4 and only a little after that: the elbow says four groups, which
   matches how the toy data was built (four corners of the square).
8. In the scikit-learn version, `StandardScaler` puts age, income and spending on the same scale, and the per-
   segment means give each cluster a human-readable profile you can name.

## Another worked example

A gym describes members by age and monthly spend in taka. This example runs the same two-cluster k-means twice, on
the raw numbers and on min-max scaled numbers, so you can see scaling change the answer.

```python
def kmeans(points, centroids):
    labels = None
    while True:
        new = [min(range(len(centroids)), key=lambda k: sum((a - b) ** 2 for a, b in zip(p, centroids[k])))
               for p in points]
        if new == labels:
            return labels
        labels = new
        centroids = [[sum(col) / len(col) for col in zip(*[p for p, l in zip(points, labels) if l == k])]
                     for k in range(len(centroids))]


def min_max(points):
    columns = list(zip(*points))
    return [[(v - min(c)) / (max(c) - min(c)) for v, c in zip(p, columns)] for p in points]


# (age, monthly spend in taka)
members = [[19, 1000], [20, 2000], [21, 3000], [59, 1100], [60, 2100], [61, 3100]]

for name, data in (("raw   ", members), ("scaled", min_max(members))):
    labels = kmeans(data, [data[0], data[-1]])
    print(name, labels)
```

What is new here:

* Without scaling it prints `raw    [0, 0, 1, 0, 1, 1]`: the clusters are simply "lower spend" and "higher spend",
  because differences of hundreds of taka outweigh any difference in years.
* After scaling it prints `scaled [0, 0, 0, 1, 1, 1]`: the clusters are now "young" and "older".
* Neither answer is automatically "correct". Scaling gives both features a fair vote; you decide whether that
  matches the business question.
* The starting centroids are passed in, so the run is fully repeatable.

## Common mistakes

* **Not scaling features** - the feature with the largest numbers decides everything.
* **Trusting one random start**; use several (`n_init`) and k-means++.
* **Picking k by the lowest inertia**; it always falls as k grows.
* **Using k-means on categories** coded as numbers - means of category codes are meaningless.
* **Expecting k-means to find long, curved or nested shapes**; it draws roughly round regions.
* **Treating cluster numbers as meaningful order** - cluster 3 is not "more" than cluster 1, and labels can swap
  between runs.

## Try it yourself

1. With 1-D points `[1, 2, 8, 9]` and centroids `0` and `10`, assign each point. *Expected:* `[0, 0, 1, 1]`.
2. Update both centroids from that assignment. *Expected:* `1.5` and `8.5`.
3. Compute the inertia before and after the update. *Expected:* `10` before and `1.0` after.

Each round should never increase the inertia; if it does, look for a bug.

## Mini assignment

Load `age`, `annual_income_k` and `spending_score` from `datasets/ml/customers.csv` with the `csv` module, min-max
scale each column, and run the from-scratch `kmeans` for k = 2..7 with five seeds each. Print the elbow table,
choose k, and print the average (unscaled) age, income and spending score per cluster. Give each cluster a
two-word name a marketing team would understand.

## Summary

* Clustering groups unlabelled rows by similarity; k-means is the standard starting point.
* k-means alternates assign-to-nearest and move-to-mean until nothing changes, minimising inertia.
* Scale features, use several starts, and choose k with the elbow, silhouette and common sense.
* Name clusters by profiling their average features - that is where the business value is.
