"""Building, saving, loading and searching the retrieval index.

The index is a plain JSON file so you can open it and *see* what the retriever knows:
every chunk's text, its source file and its TF-IDF vector.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from .chunking import Chunk, chunk_documents, load_documents
from .tfidf import SparseVector, compute_idf, cosine_similarity, tokenize, vectorize

INDEX_VERSION = 1


@dataclass(frozen=True)
class SearchHit:
    chunk: Chunk
    score: float


@dataclass
class Index:
    chunks: list[Chunk]
    idf: dict[str, float]
    vectors: list[SparseVector]

    # ----------------------------------------------------------------- building
    @classmethod
    def build(cls, chunks: list[Chunk]) -> "Index":
        tokenized = [tokenize(c.text) for c in chunks]
        idf = compute_idf(tokenized)
        vectors = [vectorize(tokens, idf) for tokens in tokenized]
        return cls(chunks=chunks, idf=idf, vectors=vectors)

    @classmethod
    def from_folder(cls, docs_dir: Path, chunk_size: int = 80, overlap: int = 20) -> "Index":
        documents = load_documents(docs_dir)
        return cls.build(chunk_documents(documents, chunk_size, overlap))

    # ---------------------------------------------------------------- searching
    def search(self, query: str, top_k: int = 3, min_score: float = 0.0) -> list[SearchHit]:
        """Return the ``top_k`` chunks most similar to ``query``, best first.

        Chunks with a score of ``min_score`` or lower are dropped, so a question that shares
        no words with the documents returns an empty list instead of random chunks.
        """
        query_vector = vectorize(tokenize(query), self.idf)
        if not query_vector:
            return []
        hits = [
            SearchHit(chunk, cosine_similarity(query_vector, vector))
            for chunk, vector in zip(self.chunks, self.vectors)
        ]
        hits = [h for h in hits if h.score > min_score]
        # Sort by score (highest first); break ties by id so results are deterministic.
        hits.sort(key=lambda h: (-h.score, h.chunk.chunk_id))
        return hits[:top_k]

    # -------------------------------------------------------------- persistence
    def save(self, path: Path) -> None:
        data = {
            "version": INDEX_VERSION,
            "idf": self.idf,
            "chunks": [
                {"source": c.source, "index": c.index, "text": c.text, "vector": v}
                for c, v in zip(self.chunks, self.vectors)
            ],
        }
        path.write_text(json.dumps(data, indent=1), encoding="utf-8")

    @classmethod
    def load(cls, path: Path) -> "Index":
        if not path.is_file():
            raise FileNotFoundError(
                f"No index at {path}. Run `python rag.py ingest` first."
            )
        data = json.loads(path.read_text(encoding="utf-8"))
        if data.get("version") != INDEX_VERSION:
            raise ValueError("Index format changed - run `python rag.py ingest` again.")
        chunks = [Chunk(c["source"], c["index"], c["text"]) for c in data["chunks"]]
        vectors = [c["vector"] for c in data["chunks"]]
        return cls(chunks=chunks, idf=data["idf"], vectors=vectors)
