---
id: ai-vector-db
title: Vector Databases and Similarity Search
module: ai-vector-db
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [ai-embeddings]
objectives:
  - Explain what a vector database stores and which questions it answers.
  - Implement brute-force top-k search and know when it stops scaling.
  - Describe approximate nearest neighbour (ANN) indexes such as HNSW at a high level.
  - Use metadata filters and pick an option (pgvector, Chroma, Qdrant, FAISS) for a project.
challenges: [ai-vector-db-ch-top-k-search]
projects: [ai-local-rag, ai-knowledge-base]
quiz:
  - type: choice
    question: What does a vector database search for?
    options:
      - "Rows whose text exactly equals the query"
      - "The stored vectors closest to a query vector"
      - "The longest documents"
      - "Rows sorted by insertion time"
    answer: 1
    explanation: A vector database answers nearest-neighbour queries - "which stored vectors are most similar to this one?"
  - type: choice
    question: What is the trade-off of an approximate nearest neighbour (ANN) index such as HNSW?
    options:
      - "It is slower but exact"
      - "It is much faster but may occasionally miss a true nearest neighbour"
      - "It only works with fewer than 1000 vectors"
      - "It does not need embeddings"
    answer: 1
    explanation: ANN indexes trade a little recall for huge speed gains. You can tune that balance with index parameters.
  - type: output
    question: What does this print?
    code: |
      scores = {"a": 0.2, "b": 0.9, "c": 0.5}
      top = sorted(scores, key=scores.get, reverse=True)[:2]
      print(top)
    answer: "['b', 'c']"
    explanation: Sorting the keys by their score, highest first, and taking two gives b (0.9) then c (0.5).
  - type: choice
    question: A user should only see documents from their own company. Where does that rule belong?
    options:
      - "In the prompt, asking the model to ignore other companies"
      - "As a metadata filter applied in the vector search itself"
      - "Nowhere - similarity search will handle it"
      - "In the embedding model"
    answer: 1
    explanation: Access control must be enforced by a hard filter (for example tenant_id = 42) before results ever reach the model.
  - type: output
    question: What does this print?
    code: |
      buckets = {"hr": [1, 2], "it": [3, 4, 5]}
      probe = ["it"]
      candidates = [doc for name in probe for doc in buckets[name]]
      print(len(candidates), candidates)
    answer: "3 [3, 4, 5]"
    explanation: An IVF-style search only scores the vectors in the probed buckets, so ids 1 and 2 are never looked at.
  - type: choice
    question: Your ANN index is fast but sometimes misses the best document. What is the sensible next step?
    options:
      - "Search more of the index (for example more buckets or a higher ef_search) and measure recall against brute force"
      - "Switch to a different embedding model without re-indexing"
      - "Delete the metadata filters"
      - "Ask the language model to guess the missing document"
    answer: 0
    explanation: Search-width parameters trade speed for recall. Brute-force results on sample queries give you the ground truth to measure against.
exercise:
  prompt: >
    Complete `top_k` so it returns the ids of the `k` most similar documents to the query using the dot product
    (all vectors are already normalised). Ties are broken by the smaller id. The program prints the result for k=2.
  language: python
  starter: |
    docs = {
        1: [0.6, 0.8],
        2: [1.0, 0.0],
        3: [0.8, 0.6],
        4: [0.0, 1.0],
    }

    def top_k(query, k):
        # TODO: score every doc with the dot product, sort, return the best k ids
        return []

    print(top_k([1.0, 0.0], 2))
  expectedOutput: "[2, 3]"
  hint: "Sort with key=lambda item: (-score, doc_id) so the highest score comes first and ties go to the smaller id."
  solution: |
    docs = {
        1: [0.6, 0.8],
        2: [1.0, 0.0],
        3: [0.8, 0.6],
        4: [0.0, 1.0],
    }

    def top_k(query, k):
        scored = []
        for doc_id, vec in docs.items():
            score = sum(q * v for q, v in zip(query, vec))
            scored.append((-score, doc_id))
        scored.sort()
        return [doc_id for _, doc_id in scored[:k]]

    print(top_k([1.0, 0.0], 2))
---

## Why it matters

Once you can turn text into embeddings, you immediately need somewhere to keep them and a fast way to ask "which
stored vectors are nearest to this new one?". A normal SQL index cannot answer that: B-tree indexes sort along one
dimension, but embeddings have hundreds. **Vector databases** (and vector extensions for ordinary databases) solve
exactly this problem, and they are the memory of almost every RAG system, semantic search box and "related items"
widget you will build.

## The simple explanation

A vector database stores **records** with three parts:

```text
 +----+------------------------------+-----------------------------------------+
 | id | vector (e.g. 768 floats)     | metadata                                |
 +----+------------------------------+-----------------------------------------+
 | 17 | [0.012, -0.33, 0.08, ...]    | {source: "hr-policy.pdf", page: 4,      |
 |    |                              |  tenant_id: 42, text: "Annual leave..."}|
 +----+------------------------------+-----------------------------------------+
```

The main query is **k-nearest-neighbour (k-NN)**: given a query vector, return the `k` records with the highest
similarity (or smallest distance), optionally restricted by a **metadata filter** such as `tenant_id = 42`.

The simplest implementation is **brute force**: compare the query with every stored vector and keep the best `k`.
It is exact and perfectly fine up to tens of thousands of vectors. With millions of vectors and many users,
checking everything becomes too slow, so databases build an **approximate nearest neighbour (ANN)** index:

* **HNSW** (Hierarchical Navigable Small World) builds a layered graph where each vector links to its neighbours.
  A search starts at the sparse top layer and greedily walks closer, dropping down layers - like zooming in on a map.
* **IVF** (inverted file) clusters vectors into buckets and only searches the few buckets closest to the query.

ANN is "approximate" because it may occasionally miss a true neighbour. The fraction of true neighbours it finds is
called **recall**, and you tune parameters (such as HNSW's `ef_search`) to trade speed for recall.

Popular choices: **pgvector** (an extension that adds a `vector` column type to PostgreSQL - great when you already
run Postgres), **Chroma** (embedded, easy for prototypes), **Qdrant** and **Milvus** (dedicated servers),
**FAISS** (a library, not a database) and SQLite extensions such as **sqlite-vec** for fully local apps.

## Real-world analogy

A library with a million books cannot help you by reading every book each time you ask for "something like this
one". Instead, librarians shelve books by topic. To find similar books they walk to the right section and look at
the nearby shelves - quick, and almost always good enough, even though a perfect match might sit misfiled in
another aisle. Brute force is reading every book; an ANN index is the shelving system.

## Code example

A tiny in-memory vector store with brute-force search and metadata filtering - the same API shape real databases
expose.

```python
import math

class TinyVectorStore:
    def __init__(self):
        self.records = []          # (id, normalised vector, metadata)

    @staticmethod
    def _normalise(v):
        n = math.sqrt(sum(x * x for x in v))
        return [x / n for x in v] if n else v

    def add(self, rec_id, vector, metadata):
        self.records.append((rec_id, self._normalise(vector), metadata))

    def search(self, query, k=3, where=None):
        q = self._normalise(query)
        hits = []
        for rec_id, vec, meta in self.records:
            if where and any(meta.get(key) != val for key, val in where.items()):
                continue                       # metadata filter
            score = sum(a * b for a, b in zip(q, vec))
            hits.append((score, rec_id, meta["text"]))
        hits.sort(key=lambda h: (-h[0], h[1]))
        return hits[:k]

store = TinyVectorStore()
store.add(1, [0.9, 0.1, 0.0], {"text": "How to apply for annual leave", "team": "hr"})
store.add(2, [0.8, 0.3, 0.1], {"text": "Sick leave rules", "team": "hr"})
store.add(3, [0.1, 0.9, 0.2], {"text": "Resetting your VPN password", "team": "it"})
store.add(4, [0.7, 0.2, 0.6], {"text": "Leave the building during a fire drill", "team": "facilities"})

for score, rec_id, text in store.search([1.0, 0.2, 0.0], k=2):
    print(f"{score:.3f}  #{rec_id}  {text}")
print("--- only IT documents ---")
for score, rec_id, text in store.search([1.0, 0.2, 0.0], k=2, where={"team": "it"}):
    print(f"{score:.3f}  #{rec_id}  {text}")
```

## Step-by-step walkthrough

1. `add` normalises each vector to length 1 once, at write time, so searches can use the cheap dot product.
2. `search` normalises the query the same way. Forgetting this step is a classic bug.
3. The `where` dictionary is a metadata filter; records that do not match are skipped *before* scoring.
4. Each remaining record gets a score; we sort by highest score, then by id so results are deterministic.
5. The first query returns the two HR leave documents. The fire-drill record contains the word "leave" but its
   vector points elsewhere, so it ranks lower - the search is about meaning, not shared words.
6. The second query, filtered to `team = it`, can only return the VPN record even though it is not very similar.
   Filters are hard rules; similarity only orders what remains.

## Another worked example

Brute force checks everything, but an ANN index checks only *part* of the collection. This small simulation of the
IVF idea puts five vectors into two buckets and shows what you can lose when you search only one of them.

```python
import math

def normalise(v):
    n = math.sqrt(sum(x * x for x in v))
    return [x / n for x in v] if n else v

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

vectors = {
    "leave-1": [0.9, 0.1], "leave-2": [0.8, 0.3], "vpn-1": [0.1, 0.9],
    "vpn-2": [0.2, 0.8], "mixed": [0.6, 0.55],
}
vectors = {key: normalise(v) for key, v in vectors.items()}
centroids = {"hr": normalise([1.0, 0.2]), "it": normalise([0.2, 1.0])}

buckets = {name: [] for name in centroids}
for key, vec in vectors.items():
    nearest = max(centroids, key=lambda c: dot(vec, centroids[c]))
    buckets[nearest].append(key)
print("buckets:", buckets)

def search(query, k, nprobe):
    q = normalise(query)
    order = sorted(centroids, key=lambda c: -dot(q, centroids[c]))[:nprobe]
    candidates = [key for c in order for key in buckets[c]]
    best = sorted(candidates, key=lambda key: -dot(q, vectors[key]))[:k]
    return best, len(candidates)

query = [0.68, 0.73]
exact, _ = search(query, k=2, nprobe=2)
for nprobe in (1, 2):
    found, checked = search(query, k=2, nprobe=nprobe)
    recall = len(set(found) & set(exact)) / len(exact)
    print(f"nprobe={nprobe}: {found} checked={checked} recall={recall:.1f}")
```

What is new here:

* Each vector is assigned to its nearest **centroid** once, at indexing time. The output shows `hr` holding
  `leave-1`, `leave-2` and `mixed`, and `it` holding the two VPN vectors.
* `nprobe` says how many buckets a search opens. With `nprobe=1` only 2 vectors are checked and the result is
  `['vpn-2', 'vpn-1']` with `recall=0.0`: the query sits near the border and its true neighbours are in the other
  bucket.
* With `nprobe=2` all 5 vectors are checked and the result is `['mixed', 'leave-2']` with `recall=1.0`, at the
  price of doing as much work as brute force on this tiny set.
* `recall` compares the fast result with the exact one. This is how you tune a real index: measure, then widen the
  search until recall is good enough.

## Common mistakes

* **Reaching for a dedicated vector database too early.** For a few thousand chunks, brute force in memory or
  pgvector/sqlite-vec is simpler, exact and easier to operate.
* **Filtering after retrieving.** If you fetch the top 5 and *then* drop other tenants' records, you may return
  nothing - or worse, leak data if you forget. Filter inside the search.
* **Not storing the original text and source.** A vector alone is useless to show the user. Keep the chunk text,
  document id, page and a content hash in metadata so you can cite and re-index.
* **Changing the embedding model without re-indexing.** Old and new vectors are incomparable; rebuild the
  collection.
* **Ignoring the distance metric setting.** Collections are created with cosine, dot or L2. Use the metric your
  embedding model was trained for.

## Try it yourself

Three short drills. Change the code, run it, then compare.

1. **Ask for too many.** In `TinyVectorStore`, search for `[1.0, 0.2, 0.0]` with `k=10` and no filter.
   *Expected:* 4 results and no error.
2. **Filter first.** Search the same query with `k=5` and `where={"team": "hr"}`.
   *Expected:* only records `#1` and `#2`, in that order.
3. **An easy query.** In the bucket example, change `query` to `[0.9, 0.2]` and read the `nprobe=1` line.
   *Expected:* `['leave-1', 'leave-2']` with `recall=1.0`.

A query deep inside one bucket is easy; queries near a border are the ones that expose a weak index.

## Mini assignment

Extend `TinyVectorStore` with a `delete(rec_id)` method and an `update(rec_id, vector, metadata)` method. Add a
`min_score` parameter to `search` that drops hits below a threshold, and test it with a query that matches nothing
well - the store should return an empty list instead of irrelevant results. Write down which threshold you chose
and why it depends on the embedding model.

## Summary

* A vector database stores vectors plus metadata and answers k-nearest-neighbour queries.
* Brute force is exact and fine for small collections; ANN indexes such as HNSW and IVF trade a little recall for
  speed at scale.
* Normalise vectors consistently, use the right metric and filter by metadata inside the query.
* pgvector, Chroma, Qdrant, FAISS and sqlite-vec cover most needs - start with the simplest that fits.
* Next: the models that consume these search results - **large language models**.
