# sqlite-crud - Create, Read, Update, Delete with Python's built-in `sqlite3`

No installation needed: `sqlite3` ships with Python. The example manages a tiny library
(books and loans) through a `BookRepository` class.

## Run

```bash
python library.py                     # runs a demo against an in-memory database
python -m unittest -v test_library.py # 6 tests, standard library only
```

Want a real file you can open in "DB Browser for SQLite"? Change `connect()` to
`connect("library.db")` in `demo()`.

## What to look at

| Concept | Where in `library.py` |
|---|---|
| Create tables, constraints (`UNIQUE`, `CHECK`, foreign keys) | `SCHEMA` |
| Turn on foreign keys (off by default in SQLite!) | `connect()` |
| Read rows like dicts | `conn.row_factory = sqlite3.Row` |
| **C**reate - one row / many rows | `add()`, `add_many()` |
| **R**ead - by id, search, count | `get()`, `search()`, `count()` |
| **U**pdate | `update_copies()` |
| **D**elete | `delete()` |
| Transactions across two tables | `lend()` |

## Three rules to remember

1. **Always use `?` placeholders.** `execute("... WHERE id = ?", (book_id,))` - the
   driver escapes the value. Building SQL with f-strings allows SQL injection
   (see `test_sql_injection_attempt_is_harmless`).
2. **Wrap writes in `with conn:`.** It commits when the block succeeds and rolls back if
   anything inside raises - so `add_many()` and `lend()` are all-or-nothing.
3. **`cursor.rowcount` tells you how many rows changed** - use it to detect "not found"
   on UPDATE/DELETE instead of running an extra SELECT.

## Exercises

1. Add a `return_book(loan_id)` method that deletes the loan and adds the copy back in one
   transaction.
2. Add `list_loans(borrower)` that JOINs `loans` with `books`.
3. Make `search()` page its results with `LIMIT ? OFFSET ?`.
