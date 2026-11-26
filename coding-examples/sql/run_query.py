"""Run SQL against one of the practice datasets without installing anything.

    python run_query.py school "SELECT first_name, grade FROM students LIMIT 5"
    python run_query.py shop                       # interactive: type queries, end each with ;

The dataset is loaded into a fresh in-memory SQLite database every time, so you can
INSERT, UPDATE or DROP freely - nothing is saved.
"""

import sqlite3
import sys
from pathlib import Path

DATASETS = Path(__file__).resolve().parents[2] / "datasets" / "sql"


def load(name: str) -> sqlite3.Connection:
    path = DATASETS / f"{name}.sql"
    if not path.is_file():
        available = ", ".join(p.stem for p in sorted(DATASETS.glob("*.sql")))
        sys.exit(f"Unknown dataset '{name}'. Available: {available}")
    conn = sqlite3.connect(":memory:")
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(path.read_text(encoding="utf-8"))
    return conn


def show(conn: sqlite3.Connection, sql: str) -> None:
    cursor = conn.execute(sql)
    if cursor.description is None:  # INSERT / UPDATE / DELETE / CREATE
        print(f"OK ({cursor.rowcount} rows affected)" if cursor.rowcount >= 0 else "OK")
        return
    headers = [d[0] for d in cursor.description]
    rows = [["NULL" if v is None else str(v) for v in row] for row in cursor.fetchall()]
    widths = [max(len(h), *(len(r[i]) for r in rows)) if rows else len(h) for i, h in enumerate(headers)]
    print(" | ".join(h.ljust(w) for h, w in zip(headers, widths)))
    print("-+-".join("-" * w for w in widths))
    for row in rows:
        print(" | ".join(v.ljust(w) for v, w in zip(row, widths)))
    print(f"({len(rows)} rows)")


def repl(conn: sqlite3.Connection) -> None:
    print("Type SQL ending with ';'. Ctrl+C or an empty line to quit.")
    buffer = ""
    while True:
        try:
            line = input("sql> " if not buffer else "...> ")
        except (EOFError, KeyboardInterrupt):
            print()
            return
        if not line.strip() and not buffer:
            return
        buffer += line + "\n"
        if sqlite3.complete_statement(buffer):
            try:
                show(conn, buffer)
            except sqlite3.Error as exc:
                print(f"Error: {exc}")
            buffer = ""


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    connection = load(sys.argv[1])
    if len(sys.argv) > 2:
        try:
            show(connection, sys.argv[2])
        except sqlite3.Error as exc:
            sys.exit(f"Error: {exc}")
    else:
        repl(connection)
