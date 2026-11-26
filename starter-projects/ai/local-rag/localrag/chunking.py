"""Loading documents and splitting them into overlapping chunks.

Why chunk at all?  A retriever compares the *question* with pieces of text. If a piece is a
whole 20-page document, its vector is a blur of many topics and the language model receives
far more text than it needs. Small chunks are precise but lose context; overlap between
neighbouring chunks means a sentence that falls on a boundary still appears whole in at
least one chunk.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

SUPPORTED_SUFFIXES = (".md", ".txt")


@dataclass(frozen=True)
class Chunk:
    """One retrievable piece of a document."""

    source: str  # file name, e.g. "git-basics.md"
    index: int  # position of the chunk inside its document (0, 1, 2, ...)
    text: str

    @property
    def chunk_id(self) -> str:
        """A stable, human-readable id used in citations, e.g. ``git-basics.md#2``."""
        return f"{self.source}#{self.index}"


def chunk_text(text: str, chunk_size: int = 80, overlap: int = 20) -> list[str]:
    """Split ``text`` into chunks of at most ``chunk_size`` words.

    Consecutive chunks share ``overlap`` words. We count *words* rather than characters so a
    chunk never cuts a word in half, and we keep it simple on purpose: real systems often
    split on sentences, headings or tokens instead.

    >>> chunk_text("a b c d e", chunk_size=3, overlap=1)
    ['a b c', 'c d e']
    """
    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")
    if not 0 <= overlap < chunk_size:
        raise ValueError("overlap must be >= 0 and smaller than chunk_size")

    words = text.split()
    if not words:
        return []

    step = chunk_size - overlap  # how far the window moves each time
    chunks: list[str] = []
    for start in range(0, len(words), step):
        window = words[start : start + chunk_size]
        chunks.append(" ".join(window))
        if start + chunk_size >= len(words):
            break  # the window already reached the end; avoid a tiny duplicate tail chunk
    return chunks


def load_documents(docs_dir: Path) -> dict[str, str]:
    """Read every .md / .txt file in ``docs_dir`` (recursively) into ``{name: text}``."""
    if not docs_dir.is_dir():
        raise FileNotFoundError(f"Docs folder not found: {docs_dir}")
    documents: dict[str, str] = {}
    for path in sorted(docs_dir.rglob("*")):
        if path.is_file() and path.suffix.lower() in SUPPORTED_SUFFIXES:
            name = path.relative_to(docs_dir).as_posix()
            documents[name] = path.read_text(encoding="utf-8")
    return documents


def chunk_documents(
    documents: dict[str, str], chunk_size: int = 80, overlap: int = 20
) -> list[Chunk]:
    """Chunk every document and remember which file each chunk came from."""
    chunks: list[Chunk] = []
    for source, text in documents.items():
        for i, piece in enumerate(chunk_text(text, chunk_size, overlap)):
            chunks.append(Chunk(source=source, index=i, text=piece))
    return chunks
