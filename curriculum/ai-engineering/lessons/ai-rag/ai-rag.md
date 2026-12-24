---
id: ai-rag
title: "Retrieval-Augmented Generation: Chunk, Retrieve, Ground"
module: ai-rag
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [ai-vector-db, ai-prompting]
objectives:
  - Explain the RAG pipeline - ingest, chunk, embed, store, retrieve, generate.
  - Choose chunk size and overlap and explain the trade-off.
  - Implement TF-IDF keyword retrieval with the standard library.
  - Build a grounded prompt that cites sources and allows "I don't know".
challenges: [ai-rag-ch-tfidf-retrieval, ai-rag-ch-chunk-text]
projects: [ai-document-qa, ai-local-rag, ai-knowledge-base]
quiz:
  - type: choice
    question: What problem does RAG solve?
    options:
      - "It makes the model smaller"
      - "It gives the model relevant, up-to-date private facts at question time without retraining"
      - "It removes the need for prompts"
      - "It makes embeddings faster"
    answer: 1
    explanation: RAG retrieves relevant text and places it in the prompt, so the model answers from your documents.
  - type: choice
    question: What is the main risk of very large chunks (for example whole 30-page documents)?
    options:
      - "They cannot be stored"
      - "The relevant sentence is diluted among unrelated text, retrieval gets less precise and the prompt fills up fast"
      - "They make the model hallucinate less"
      - "They need a different embedding model"
    answer: 1
    explanation: Big chunks blur topics together and waste context; tiny chunks lose context. Typical sizes are a few hundred tokens with some overlap.
  - type: output
    question: What does this print?
    code: |
      words = "a b c d e f g".split()
      size, overlap = 3, 1
      print([words[i:i + size] for i in range(0, len(words) - overlap, size - overlap)])
    answer: "[['a', 'b', 'c'], ['c', 'd', 'e'], ['e', 'f', 'g']]"
    explanation: The window moves by size - overlap = 2 words, so each chunk repeats the last word of the previous one.
  - type: choice
    question: Why does IDF (inverse document frequency) lower the weight of words like "the" and "policy" in an HR handbook?
    options:
      - "Because they are short"
      - "Because they appear in almost every document, so they do not help distinguish relevant documents"
      - "Because they are stop words in every language"
      - "Because IDF removes all nouns"
    answer: 1
    explanation: A word found everywhere carries little information about which document is relevant; rare words carry more.
  - type: choice
    question: Retrieval returned nothing relevant for a question. What should a well-built RAG assistant do?
    options:
      - "Answer from general knowledge without saying so"
      - "Say it could not find the answer in the documents (and maybe suggest who to ask)"
      - "Retry with temperature 2"
      - "Return the first document anyway"
    answer: 1
    explanation: Allowing "I don't know" is one of the most effective anti-hallucination rules.
  - type: output
    question: What does this print?
    code: |
      a = ["x", "y"]
      b = ["y", "z"]
      scores = {}
      for ranking in (a, b):
          for rank, doc in enumerate(ranking, start=1):
              scores[doc] = scores.get(doc, 0) + 1 / rank
      print(max(scores, key=scores.get), scores["y"])
    answer: "y 1.5"
    explanation: y gets 1/2 from the first ranking and 1/1 from the second, which beats x (1.0) and z (0.5).
  - type: choice
    question: Why merge a keyword ranking and a semantic ranking by rank positions instead of adding their raw scores?
    options:
      - "Raw scores are always zero"
      - "The two methods score on different, unrelated scales, but positions can be compared"
      - "Positions make embeddings unnecessary"
      - "It is the only way to cite sources"
    answer: 1
    explanation: A TF-IDF or BM25 score and a cosine similarity do not mean the same thing, so adding them lets one method dominate by accident.
exercise:
  prompt: >
    Complete `idf(term)` using `math.log(N / df) + 1`, where N is the number of chunks and df the number of chunks
    containing the term. The program scores each chunk for the query with TF-IDF and prints the id of the best one.
  language: python
  starter: |
    import math
    import re

    chunks = {
        "it-1": "Reset your VPN password from the self service portal.",
        "leave-2": "Sick leave requires a medical certificate after 3 days.",
        "leave-1": "Employees get 20 days of annual leave per year.",
    }
    tokens = {cid: re.findall(r"[a-z0-9]+", text.lower()) for cid, text in chunks.items()}
    N = len(chunks)

    def idf(term):
        # TODO: count the chunks that contain term (df) and return math.log(N / df) + 1, or 0 if df is 0
        return 0

    def score(cid, query):
        words = tokens[cid]
        return sum(words.count(t) / len(words) * idf(t) for t in set(re.findall(r"[a-z0-9]+", query.lower())))

    query = "how many days of annual leave do I get"
    print(max(chunks, key=lambda cid: score(cid, query)))
  expectedOutput: "leave-1"
  hint: "df = sum(1 for words in tokens.values() if term in words). Guard df == 0 before dividing."
  solution: |
    import math
    import re

    chunks = {
        "it-1": "Reset your VPN password from the self service portal.",
        "leave-2": "Sick leave requires a medical certificate after 3 days.",
        "leave-1": "Employees get 20 days of annual leave per year.",
    }
    tokens = {cid: re.findall(r"[a-z0-9]+", text.lower()) for cid, text in chunks.items()}
    N = len(chunks)

    def idf(term):
        df = sum(1 for words in tokens.values() if term in words)
        if df == 0:
            return 0
        return math.log(N / df) + 1

    def score(cid, query):
        words = tokens[cid]
        return sum(words.count(t) / len(words) * idf(t) for t in set(re.findall(r"[a-z0-9]+", query.lower())))

    query = "how many days of annual leave do I get"
    print(max(chunks, key=lambda cid: score(cid, query)))
---

## Why it matters

An LLM only knows what was in its training data, and that data stops at a cut-off date and never included your
company's handbook, your product manual or last week's meeting notes. You could fine-tune a model on them, but that
is slow, expensive and still hallucinates. **Retrieval-augmented generation (RAG)** is the pattern almost every
real AI product uses instead: at question time, *find* the few passages that matter and *put them in the prompt*.
The model becomes a reader that answers from evidence you control - and you can show the user the sources.

## The simple explanation

RAG has two phases.

```text
 INGEST (offline, once per document change)
   documents --> clean text --> split into CHUNKS --> embed each chunk --> store (vector + text + source)

 QUERY (every question)
   question --> embed --> RETRIEVE top-k similar chunks --> build GROUNDED PROMPT --> LLM --> answer + citations
```

**Chunking** splits documents into pieces small enough to be precise but big enough to make sense alone. A common
starting point is 200-500 tokens per chunk with 10-20% **overlap**, so a sentence cut at a boundary still appears
whole in one of the chunks. Splitting on headings and paragraphs first, then by size, keeps related ideas
together.

**Retrieval** finds the best chunks. There are two families:

* **Lexical (keyword)** retrieval such as **TF-IDF** or **BM25** scores chunks by shared words, weighting rare
  words higher. Excellent for names, codes and exact terms ("error E1043").
* **Semantic** retrieval uses embeddings and a vector database. Excellent for paraphrases ("time off" vs
  "annual leave").

Production systems often do **hybrid search**: run both, merge the results, optionally re-rank the top candidates
with a stronger model.

**TF-IDF** in one line: a term's weight in a chunk = how often it appears there (*term frequency*) multiplied by
how rare it is across all chunks (*inverse document frequency*, `log(N / df)`). A chunk's score for a query is the
sum of the weights of the query's words.

Finally, the **grounded prompt** tells the model to answer *only* from the supplied context, to cite the source ids,
and to say so when the context does not contain the answer.

## Real-world analogy

RAG is an open-book exam. A student who memorised the textbook months ago (a plain LLM) may misremember details.
A student allowed to bring the right three pages into the exam (RAG) can quote them. The skill moves from
remembering to *finding the right pages quickly* - which is why chunking and retrieval quality matter more than
the model in most RAG systems.

## Code example

A complete, dependency-free mini RAG pipeline: chunk, index with TF-IDF, retrieve and build the prompt. Swap the
retriever for embeddings and send the prompt to Ollama and you have a real system.

```python
import math
import re
from collections import Counter

DOCS = {
    "handbook.md": "Annual leave is 20 working days per year. Unused annual leave can be carried over up to 5 days. "
                   "Sick leave needs a medical certificate after 3 consecutive days.",
    "it-guide.md": "Reset your VPN password from the self service portal. Laptops are replaced every 4 years. "
                   "Report a lost laptop to IT security within 24 hours.",
}

def chunk(text, size=12, overlap=3):
    words = text.split()
    step = size - overlap
    out = []
    for start in range(0, len(words), step):
        out.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
    return out

def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())

index = []                                  # (chunk_id, text, Counter of tokens, token count)
for source, text in DOCS.items():
    for i, piece in enumerate(chunk(text)):
        toks = tokenize(piece)
        index.append((f"{source}#{i}", piece, Counter(toks), len(toks)))

N = len(index)
df = Counter(term for _, _, counts, _ in index for term in counts)

def tfidf_score(query, counts, length):
    return sum(counts[t] / length * (math.log(N / df[t]) + 1) for t in set(tokenize(query)) if df[t])

def retrieve(query, k=2):
    scored = [(tfidf_score(query, c, n), cid, text) for cid, text, c, n in index]
    scored = [s for s in scored if s[0] > 0]
    return sorted(scored, key=lambda s: (-s[0], s[1]))[:k]

question = "How many days of annual leave can I carry over?"
hits = retrieve(question)
context = "\n".join(f"[{cid}] {text}" for _, cid, text in hits)
prompt = (
    "Answer the question using ONLY the context. Cite chunk ids in square brackets. "
    "If the context does not contain the answer, say you don't know.\n\n"
    f"<context>\n{context}\n</context>\n\nQuestion: {question}"
)
print(prompt)
```

## Step-by-step walkthrough

1. `chunk` slides a window of 12 words that advances by `size - overlap = 9`, so neighbouring chunks share three
   words. The `break` stops once a chunk reaches the end, avoiding a tiny duplicate tail chunk.
2. `tokenize` lowercases and keeps letters and digits, so "Leave," and "leave" match.
3. The index keeps the chunk id (`source#number`), the original text for citing, and token counts.
4. `df` counts in how many chunks each term occurs - the input to IDF.
5. `tfidf_score` adds up `tf * idf` for every distinct query word that exists in the index. Words like "annual",
   "leave" and "carried" push the handbook chunks to the top; "the" and "of" add little.
6. `retrieve` drops zero scores (nothing in common) and sorts deterministically.
7. The prompt places context inside delimiters, demands citations and explicitly allows "I don't know". Run it and
   read the prompt the model would receive.

## Another worked example

Production systems often run keyword and semantic search together. **Reciprocal rank fusion (RRF)** merges the two
result lists using only positions. Here the current user may read the error and VPN documents but not the HR ones.

```python
keyword = ["err#1", "vpn#2", "vpn#1", "hr#4"]      # ranking from BM25 / TF-IDF
semantic = ["vpn#1", "vpn#3", "err#1", "vpn#2"]    # ranking from vector search

def fuse(rankings, k=60):
    scores = {}
    for ranking in rankings:
        for rank, chunk_id in enumerate(ranking, start=1):
            scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (k + rank)
    return sorted(scores.items(), key=lambda item: (-item[1], item[0]))

allowed_docs = {"err", "vpn"}                      # what this user may read

visible = [
    [cid for cid in ranking if cid.split("#")[0] in allowed_docs]
    for ranking in (keyword, semantic)
]
for chunk_id, score in fuse(visible)[:3]:
    print(f"{chunk_id}  {score:.4f}")
print("hr#4 visible:", any("hr#4" in ranking for ranking in visible))
```

What is new here:

* Each list gives a chunk `1 / (60 + rank)` points, so a chunk that appears high in **both** lists wins. The
  constant 60 softens the gap between first and second place.
* Permissions are applied to both lists **before** fusing, so `hr#4` never reaches the prompt. The last line prints
  `hr#4 visible: False`.
* `err#1` and `vpn#1` each hold one first place and one third place, so they tie at `0.0323`; the tie is broken by
  id. `vpn#2` follows with `0.0318`.
* No score from BM25 or the embedding model is needed, so you can swap either retriever without retuning.

## Common mistakes

* **Skipping evaluation.** Most RAG failures are retrieval failures. Log which chunks were retrieved and check them
  against a list of questions with known answer passages before blaming the model.
* **Chunks without context.** A chunk that says "This is limited to 5 days" is useless without its heading. Prepend
  the document title and section heading to each chunk.
* **Stuffing too many chunks.** Ten loosely related chunks distract the model and cost tokens. Start with 3-5 and
  measure.
* **Losing the source.** Without ids and page numbers you cannot cite, debug or delete outdated content.
* **Stale indexes.** When a document changes, re-chunk and re-embed it; store a content hash to detect changes.
* **Ignoring permissions.** Retrieval must filter by what the current user is allowed to see.

## Try it yourself

Three short drills on the fusion code.

1. **One list.** Print `fuse([["a", "b"]])`.
   *Expected:* `a` with about `0.0164`, then `b` with about `0.0161`.
2. **More access.** Add `"hr"` to `allowed_docs`.
   *Expected:* the last line becomes `hr#4 visible: True`.
3. **Sharper ranks.** Pass `k=0` to `fuse` (with the original permissions) and print the top three.
   *Expected:* `err#1` and `vpn#1` at `1.3333`, then `vpn#2` at `0.7500`.

Change one setting at a time, so you know which change moved the ranking.

## Mini assignment

Add a third document of your own (for example a canteen menu policy) to `DOCS`. Write five questions: three
answerable from the documents, one answerable only by combining two chunks, and one not answerable at all. For
each, print the retrieved chunk ids and judge whether retrieval found the right evidence. Then try `size=6` and
`size=30` and note how the results change.

## Summary

* RAG = retrieve relevant chunks at question time and ground the model's answer in them.
* Chunk by structure and size with some overlap; keep source ids and headings with every chunk.
* TF-IDF and BM25 handle exact terms; embeddings handle paraphrases; hybrid search combines both.
* A grounded prompt demands answers from the context, citations, and an honest "I don't know".
* Next: letting the model *do* things, not just read - **tool calling**.
