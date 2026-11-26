"""Tests using only the standard library:  python -m unittest -v test_library.py"""
import sqlite3
import unittest

from library import Book, BookRepository, connect


class BookRepositoryTest(unittest.TestCase):
    def setUp(self):
        self.conn = connect()  # fresh in-memory database for every test
        self.repo = BookRepository(self.conn)
        self.book = self.repo.add(Book(None, "Fluent Python", "Luciano Ramalho", "111", copies=1))

    def tearDown(self):
        self.conn.close()

    def test_add_assigns_id_and_get_returns_it(self):
        self.assertIsNotNone(self.book.id)
        self.assertEqual(self.repo.get(self.book.id).title, "Fluent Python")

    def test_search_is_case_insensitive_for_ascii(self):
        self.assertEqual(len(self.repo.search("PYTHON")), 1)

    def test_update_and_delete_report_missing_rows(self):
        self.assertTrue(self.repo.update_copies(self.book.id, 3))
        self.assertFalse(self.repo.update_copies(999, 3))
        self.assertTrue(self.repo.delete(self.book.id))
        self.assertFalse(self.repo.delete(self.book.id))

    def test_duplicate_isbn_rolls_back_whole_batch(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.repo.add_many([Book(None, "A", "B", "222"), Book(None, "C", "D", "111")])
        self.assertEqual(self.repo.count(), 1)  # "222" was NOT saved either

    def test_lend_without_copies_changes_nothing(self):
        self.repo.lend(self.book.id, "Ayesha")  # last copy
        with self.assertRaises(ValueError):
            self.repo.lend(self.book.id, "Rahim")
        loans = self.conn.execute("SELECT COUNT(*) FROM loans").fetchone()[0]
        self.assertEqual(loans, 1)
        self.assertEqual(self.repo.get(self.book.id).copies, 0)

    def test_sql_injection_attempt_is_harmless(self):
        self.assertEqual(self.repo.search("'; DROP TABLE books; --"), [])
        self.assertEqual(self.repo.count(), 1)  # table still there


if __name__ == "__main__":
    unittest.main()
