"""CRUD with Python's built-in sqlite3 module - no packages to install.

Run it:   python library.py          (uses an in-memory database and prints each step)
Test it:  python -m unittest test_library.py

Key ideas shown here:
  * parameterised queries (?) - NEVER build SQL with f-strings (SQL injection!)
  * transactions: `with conn:` commits on success and rolls back on any exception
  * sqlite3.Row so rows can be read like dicts
  * a small repository class that hides SQL from the rest of the program
"""
import sqlite3
from dataclasses import dataclass

SCHEMA = """
CREATE TABLE IF NOT EXISTS books (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT    NOT NULL,
    author     TEXT    NOT NULL,
    isbn       TEXT    NOT NULL UNIQUE,
    copies     INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 0)
);
CREATE TABLE IF NOT EXISTS loans (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id    INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    borrower   TEXT    NOT NULL,
    loaned_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
"""


@dataclass
class Book:
    id: int | None
    title: str
    author: str
    isbn: str
    copies: int = 1


def connect(path: str = ":memory:") -> sqlite3.Connection:
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row  # row["title"] instead of row[1]
    conn.execute("PRAGMA foreign_keys = ON")  # SQLite leaves foreign keys OFF by default!
    conn.executescript(SCHEMA)
    return conn


class BookRepository:
    def __init__(self, conn: sqlite3.Connection):
        self.conn = conn

    @staticmethod
    def _to_book(row: sqlite3.Row) -> Book:
        return Book(row["id"], row["title"], row["author"], row["isbn"], row["copies"])

    # --- Create ----------------------------------------------------------------------
    def add(self, book: Book) -> Book:
        with self.conn:  # one transaction
            cursor = self.conn.execute(
                "INSERT INTO books (title, author, isbn, copies) VALUES (?, ?, ?, ?)",
                (book.title, book.author, book.isbn, book.copies),
            )
        book.id = cursor.lastrowid
        return book

    def add_many(self, books: list[Book]) -> None:
        """All or nothing: if ONE book fails (e.g. duplicate ISBN) NONE are saved."""
        with self.conn:
            self.conn.executemany(
                "INSERT INTO books (title, author, isbn, copies) VALUES (?, ?, ?, ?)",
                [(b.title, b.author, b.isbn, b.copies) for b in books],
            )

    # --- Read ------------------------------------------------------------------------
    def get(self, book_id: int) -> Book | None:
        row = self.conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
        return self._to_book(row) if row else None

    def search(self, text: str) -> list[Book]:
        pattern = f"%{text}%"  # the % wildcards go in the VALUE, never in the SQL string
        rows = self.conn.execute(
            "SELECT * FROM books WHERE title LIKE ? OR author LIKE ? ORDER BY title",
            (pattern, pattern),
        ).fetchall()
        return [self._to_book(r) for r in rows]

    def count(self) -> int:
        return self.conn.execute("SELECT COUNT(*) FROM books").fetchone()[0]

    # --- Update ----------------------------------------------------------------------
    def update_copies(self, book_id: int, copies: int) -> bool:
        with self.conn:
            cursor = self.conn.execute("UPDATE books SET copies = ? WHERE id = ?", (copies, book_id))
        return cursor.rowcount == 1  # False if no such book

    # --- Delete ----------------------------------------------------------------------
    def delete(self, book_id: int) -> bool:
        with self.conn:
            cursor = self.conn.execute("DELETE FROM books WHERE id = ?", (book_id,))
        return cursor.rowcount == 1

    # --- A transaction that touches two tables -----------------------------------------
    def lend(self, book_id: int, borrower: str) -> None:
        """Decrease the copies AND record the loan - both happen, or neither does."""
        with self.conn:
            updated = self.conn.execute(
                "UPDATE books SET copies = copies - 1 WHERE id = ? AND copies > 0", (book_id,)
            ).rowcount
            if updated == 0:
                raise ValueError(f"book {book_id} does not exist or has no copies left")
            self.conn.execute("INSERT INTO loans (book_id, borrower) VALUES (?, ?)", (book_id, borrower))


def demo() -> None:
    conn = connect()
    repo = BookRepository(conn)

    book = repo.add(Book(None, "Fluent Python", "Luciano Ramalho", "978-1492056355", copies=2))
    print("Created:", book)

    repo.add_many([
        Book(None, "Python Crash Course", "Eric Matthes", "978-1718502703"),
        Book(None, "Automate the Boring Stuff", "Al Sweigart", "978-1718503403"),
    ])
    print("Books in table:", repo.count())

    print("Search 'python':", [b.title for b in repo.search("python")])

    repo.update_copies(book.id, 5)
    print("After update:", repo.get(book.id))

    repo.lend(book.id, "Ayesha")
    print("After lending one copy:", repo.get(book.id).copies, "copies left")

    try:  # duplicate ISBN in the middle of a batch -> whole batch rolled back
        repo.add_many([
            Book(None, "New Book", "Someone", "978-0000000001"),
            Book(None, "Duplicate", "Someone", "978-1492056355"),
        ])
    except sqlite3.IntegrityError as error:
        print("Batch failed and was rolled back:", error, "| books still:", repo.count())

    repo.delete(book.id)
    print("After delete:", repo.get(book.id), "| books left:", repo.count())
    conn.close()


if __name__ == "__main__":
    demo()
