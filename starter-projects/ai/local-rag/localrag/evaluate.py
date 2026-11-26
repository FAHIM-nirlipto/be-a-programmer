"""Retrieval evaluation: does the right document show up in the top-k results?

We evaluate retrieval separately from generation because it is cheap, deterministic and
does not need a language model. If the right passage is never retrieved, no LLM can give a
grounded answer - so this number is the first thing to watch when you change chunking or
scoring.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from .index import Index


@dataclass(frozen=True)
class EvalCase:
    question: str
    expected_source: str  # file name that should contain the answer


@dataclass(frozen=True)
class EvalResult:
    case: EvalCase
    retrieved_sources: list[str]
    hit: bool
    rank: int | None  # 1-based position of the first correct chunk, None if missed


def load_eval_set(path: Path) -> list[EvalCase]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    return [EvalCase(item["question"], item["expected_source"]) for item in raw]


def evaluate(index: Index, cases: list[EvalCase], top_k: int = 3) -> list[EvalResult]:
    results: list[EvalResult] = []
    for case in cases:
        sources = [hit.chunk.source for hit in index.search(case.question, top_k=top_k)]
        rank = sources.index(case.expected_source) + 1 if case.expected_source in sources else None
        results.append(EvalResult(case, sources, rank is not None, rank))
    return results


def hit_rate(results: list[EvalResult]) -> float:
    """Fraction of questions whose expected source appeared in the top-k."""
    return sum(r.hit for r in results) / len(results) if results else 0.0


def mean_reciprocal_rank(results: list[EvalResult]) -> float:
    """Average of 1/rank (0 for a miss). Rewards putting the right source *first*."""
    return sum(1 / r.rank for r in results if r.rank) / len(results) if results else 0.0
