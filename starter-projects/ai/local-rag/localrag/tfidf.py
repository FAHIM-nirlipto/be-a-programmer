"""A pure-Python TF-IDF vectoriser and cosine similarity.

TF-IDF scores a word highly for a chunk when the word is
  * frequent in that chunk          (term frequency, TF), and
  * rare across all chunks          (inverse document frequency, IDF).
So "merge" is a strong signal for the Git document, while "the" carries no signal at all.

Vectors are stored *sparsely* as ``{term: weight}`` dicts: a chunk only uses a few dozen of
the thousands of words in the vocabulary, so storing zeros would waste memory.
"""

from __future__ import annotations

import math
import re
from collections import Counter

# A deliberately short stop-word list. Removing these very common words keeps the vectors
# focused on meaningful terms. (IDF already down-weights them; this just removes noise.)
STOP_WORDS = frozenset(
    """a an and are as at be but by can do does for from has have how i if in into is it its
    me my of on or so than that the their them then there these this to too up was we were
    what when where which while who why will with without you your""".split()
)

_TOKEN_RE = re.compile(r"[a-z0-9]+")

SparseVector = dict[str, float]


def tokenize(text: str) -> list[str]:
    """Lower-case, split on anything that is not a letter or digit, drop stop words.

    >>> tokenize("Git's MERGE conflicts, explained!")
    ['git', 's', 'merge', 'conflicts', 'explained']
    """
    return [t for t in _TOKEN_RE.findall(text.lower()) if t not in STOP_WORDS]


def compute_idf(tokenized_docs: list[list[str]]) -> dict[str, float]:
    """Smoothed inverse document frequency: ``log((1 + N) / (1 + df)) + 1``.

    The "+1" smoothing (the same formula scikit-learn uses) avoids division by zero and keeps
    every weight positive, even for a word that appears in every chunk.
    """
    n_docs = len(tokenized_docs)
    document_frequency: Counter[str] = Counter()
    for tokens in tokenized_docs:
        document_frequency.update(set(tokens))  # set(): count each word once per chunk
    return {
        term: math.log((1 + n_docs) / (1 + df)) + 1.0
        for term, df in document_frequency.items()
    }


def vectorize(tokens: list[str], idf: dict[str, float]) -> SparseVector:
    """Turn tokens into an L2-normalised TF-IDF vector.

    Words missing from ``idf`` (never seen during ingest) are ignored - the index cannot say
    anything about them. Normalising to length 1 means cosine similarity becomes a simple dot
    product, and long chunks do not win just because they contain more words.
    """
    counts = Counter(t for t in tokens if t in idf)
    if not counts:
        return {}
    # Sub-linear TF (1 + log count): the 10th "git" adds less than the 2nd one did.
    weights = {term: (1.0 + math.log(c)) * idf[term] for term, c in counts.items()}
    norm = math.sqrt(sum(w * w for w in weights.values()))
    return {term: w / norm for term, w in weights.items()}


def cosine_similarity(a: SparseVector, b: SparseVector) -> float:
    """Cosine similarity of two *normalised* sparse vectors (= their dot product)."""
    if len(a) > len(b):
        a, b = b, a  # loop over the smaller dict
    return sum(weight * b.get(term, 0.0) for term, weight in a.items())
