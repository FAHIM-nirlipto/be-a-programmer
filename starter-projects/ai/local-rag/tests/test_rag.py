"""Unit tests for the local RAG pipeline.  Run from the project folder:

    python -m unittest -v
"""

from __future__ import annotations

import io
import json
import math
import tempfile
import unittest
import urllib.error
from pathlib import Path
from unittest import mock

from localrag.chunking import Chunk, chunk_documents, chunk_text, load_documents
from localrag.evaluate import EvalCase, evaluate, hit_rate, mean_reciprocal_rank
from localrag.index import Index, SearchHit
from localrag.llm import (
    FALLBACK_BANNER,
    MODE_FALLBACK,
    MODE_LLM,
    answer_question,
    build_messages,
)
from localrag.tfidf import compute_idf, cosine_similarity, tokenize, vectorize


def make_index() -> Index:
    """A tiny in-memory corpus with clearly separated topics."""
    return Index.build(
        [
            Chunk("git.md", 0, "git merge conflict markers resolve the conflict then commit"),
            Chunk("git.md", 1, "git branch is a movable pointer to a commit"),
            Chunk("sql.txt", 0, "an index on a column avoids a full table scan in sql"),
            Chunk("http.md", 0, "status code 404 means not found and 201 means created"),
        ]
    )


class ChunkingTests(unittest.TestCase):
    def test_chunks_respect_size_and_overlap(self):
        words = [f"w{i}" for i in range(10)]
        chunks = chunk_text(" ".join(words), chunk_size=4, overlap=1)
        self.assertEqual(chunks, ["w0 w1 w2 w3", "w3 w4 w5 w6", "w6 w7 w8 w9"])
        for chunk in chunks:
            self.assertLessEqual(len(chunk.split()), 4)

    def test_overlap_shares_words_between_neighbours(self):
        chunks = chunk_text(" ".join(str(i) for i in range(20)), chunk_size=6, overlap=2)
        for left, right in zip(chunks, chunks[1:]):
            self.assertEqual(left.split()[-2:], right.split()[:2])

    def test_short_and_empty_text(self):
        self.assertEqual(chunk_text("just three words", chunk_size=10, overlap=2),
                         ["just three words"])
        self.assertEqual(chunk_text("   \n  ", chunk_size=10, overlap=2), [])

    def test_invalid_parameters_are_rejected(self):
        with self.assertRaises(ValueError):
            chunk_text("a b c", chunk_size=0)
        with self.assertRaises(ValueError):
            chunk_text("a b c", chunk_size=3, overlap=3)

    def test_load_and_chunk_documents_keeps_sources(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / "a.md").write_text("alpha beta gamma", encoding="utf-8")
            (folder / "b.txt").write_text("delta epsilon", encoding="utf-8")
            (folder / "ignored.pdf").write_text("not text", encoding="utf-8")
            docs = load_documents(folder)
            self.assertEqual(sorted(docs), ["a.md", "b.txt"])
            chunks = chunk_documents(docs, chunk_size=2, overlap=0)
            self.assertEqual([c.chunk_id for c in chunks], ["a.md#0", "a.md#1", "b.txt#0"])


class TfidfTests(unittest.TestCase):
    def test_tokenize_lowercases_and_drops_stop_words(self):
        self.assertEqual(tokenize("The Merge and THE Conflict!"), ["merge", "conflict"])

    def test_rare_terms_get_higher_idf(self):
        idf = compute_idf([["git", "commit"], ["git", "branch"], ["git", "sql"]])
        self.assertGreater(idf["sql"], idf["git"])
        self.assertAlmostEqual(idf["git"], 1.0)  # in every doc: log(4/4) + 1

    def test_vectors_are_unit_length_and_ignore_unknown_terms(self):
        idf = compute_idf([["git", "commit"], ["sql", "index"]])
        vector = vectorize(["git", "git", "commit", "unknownword"], idf)
        self.assertNotIn("unknownword", vector)
        self.assertAlmostEqual(math.sqrt(sum(w * w for w in vector.values())), 1.0)
        self.assertEqual(vectorize(["unknownword"], idf), {})

    def test_cosine_similarity_bounds(self):
        idf = compute_idf([["git", "commit"], ["sql", "index"]])
        a = vectorize(["git", "commit"], idf)
        b = vectorize(["sql", "index"], idf)
        self.assertAlmostEqual(cosine_similarity(a, a), 1.0)
        self.assertEqual(cosine_similarity(a, b), 0.0)


class RetrievalTests(unittest.TestCase):
    def test_most_relevant_chunk_ranks_first(self):
        hits = make_index().search("how do I resolve a merge conflict", top_k=2)
        self.assertEqual(hits[0].chunk.chunk_id, "git.md#0")
        self.assertGreaterEqual(hits[0].score, hits[-1].score)

    def test_top_k_limits_results_and_unrelated_query_returns_nothing(self):
        index = make_index()
        self.assertLessEqual(len(index.search("commit", top_k=1)), 1)
        self.assertEqual(index.search("quantum banana"), [])

    def test_index_survives_save_and_load(self):
        index = make_index()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "index.json"
            index.save(path)
            loaded = Index.load(path)
        query = "full table scan"
        self.assertEqual(
            [(h.chunk.chunk_id, round(h.score, 6)) for h in index.search(query)],
            [(h.chunk.chunk_id, round(h.score, 6)) for h in loaded.search(query)],
        )

    def test_evaluation_metrics(self):
        cases = [
            EvalCase("merge conflict", "git.md"),
            EvalCase("full table scan", "sql.txt"),
            EvalCase("quantum banana", "http.md"),  # cannot be retrieved -> a miss
        ]
        results = evaluate(make_index(), cases, top_k=1)
        self.assertEqual([r.hit for r in results], [True, True, False])
        self.assertAlmostEqual(hit_rate(results), 2 / 3)
        self.assertAlmostEqual(mean_reciprocal_rank(results), 2 / 3)


class FakeResponse(io.BytesIO):
    """Stands in for the object urllib.request.urlopen returns (supports `with`)."""


class AnswerTests(unittest.TestCase):
    def setUp(self):
        self.hits = make_index().search("merge conflict", top_k=2)

    def test_prompt_contains_cited_passages_and_injection_guard(self):
        messages = build_messages("What is a merge conflict?", self.hits)
        self.assertEqual(messages[0]["role"], "system")
        self.assertIn("untrusted DATA", messages[0]["content"])
        self.assertIn('<passage id="git.md#0">', messages[1]["content"])
        self.assertIn("Question: What is a merge conflict?", messages[1]["content"])

    @mock.patch("localrag.llm.urllib.request.urlopen")
    def test_uses_ollama_reply_when_available(self, urlopen):
        reply = {"message": {"role": "assistant", "content": "Edit the file [git.md#0]."}}
        urlopen.return_value = FakeResponse(json.dumps(reply).encode("utf-8"))

        answer = answer_question("merge conflict?", self.hits, model="test-model",
                                 base_url="http://ollama.test")

        self.assertEqual(answer.mode, MODE_LLM)
        self.assertEqual(answer.text, "Edit the file [git.md#0].")
        self.assertEqual(answer.model, "test-model")
        request = urlopen.call_args.args[0]
        self.assertEqual(request.full_url, "http://ollama.test/api/chat")
        body = json.loads(request.data)
        self.assertEqual(body["model"], "test-model")
        self.assertFalse(body["stream"])

    @mock.patch("localrag.llm.urllib.request.urlopen",
                side_effect=urllib.error.URLError("connection refused"))
    def test_falls_back_honestly_when_ollama_is_down(self, _urlopen):
        answer = answer_question("merge conflict?", self.hits, model="m", base_url="http://x")
        self.assertEqual(answer.mode, MODE_FALLBACK)
        self.assertTrue(answer.text.startswith(FALLBACK_BANNER))
        self.assertIn("connection refused", answer.text)
        self.assertIn("[git.md#0]", answer.text)  # the passages are shown verbatim
        self.assertIsNone(answer.model)  # no model produced this text

    @mock.patch("localrag.llm.urllib.request.urlopen", side_effect=TimeoutError("timed out"))
    def test_falls_back_on_timeout(self, _urlopen):
        answer = answer_question("merge conflict?", self.hits, model="m", base_url="http://x")
        self.assertEqual(answer.mode, MODE_FALLBACK)

    @mock.patch("localrag.llm.urllib.request.urlopen")
    def test_no_hits_never_calls_the_model(self, urlopen):
        answer = answer_question("anything", [], model="m", base_url="http://x")
        urlopen.assert_not_called()
        self.assertEqual(answer.mode, MODE_FALLBACK)
        self.assertEqual(answer.sources, [])

    def test_search_hit_is_plain_data(self):
        hit = SearchHit(Chunk("a.md", 0, "text"), 0.5)
        self.assertEqual(hit.chunk.chunk_id, "a.md#0")


if __name__ == "__main__":
    unittest.main()
