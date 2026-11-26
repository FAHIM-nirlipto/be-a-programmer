"""SQL runner used by the code execution engine (and by scripts/validate_curriculum.py).

Usage:  python -I sql_runner.py <dataset.sql | -> <query.sql> [--json]

* Loads the dataset script into a fresh in-memory SQLite database (nothing is ever written to disk).
* Executes the learner's script statement by statement.
* Default output: a readable text table for every statement that returns rows, plus "N row(s) affected" for DML.
* --json: prints {"columns": [...], "rows": [[...]], "error": null} for the LAST row-returning statement
  (used for grading - the backend compares it with the reference solution's result).
Runs with only the Python standard library.
"""
import json
import sqlite3
import sys

MAX_ROWS = 500


def split_statements(script):
    # Cut at every ';' that really ends a statement (complete_statement ignores ';' inside strings and triggers),
    # so "SELECT 1; SELECT 2;" on one line becomes two statements.
    statements, buf = [], ""
    for piece in script.split(";"):
        buf += piece + ";"
        if sqlite3.complete_statement(buf):
            if buf.strip(" \t\r\n;"):
                statements.append(buf.strip())
            buf = ""
    buf = buf[:-1]  # the last piece got an extra ';'
    if buf.strip():
        statements.append(buf.strip())
    return statements


def fmt(value):
    if value is None:
        return "NULL"
    if isinstance(value, float):
        # Round so that 2.5000000001 and 2.5 compare equal when grading.
        return str(int(value)) if value.is_integer() else f"{value:.4f}".rstrip("0").rstrip(".")
    return str(value)


def table(columns, rows):
    cells = [[fmt(v) for v in row] for row in rows]
    widths = [len(c) for c in columns]
    for row in cells:
        for i, v in enumerate(row):
            widths[i] = max(widths[i], len(v))
    line = "+" + "+".join("-" * (w + 2) for w in widths) + "+"
    out = [line, "| " + " | ".join(c.ljust(widths[i]) for i, c in enumerate(columns)) + " |", line]
    for row in cells:
        out.append("| " + " | ".join(v.ljust(widths[i]) for i, v in enumerate(row)) + " |")
    out.append(line)
    return "\n".join(out)


def main():
    if len(sys.argv) < 3:
        print("usage: sql_runner.py <dataset.sql|-> <query.sql> [--json]", file=sys.stderr)
        return 2
    dataset_path, query_path = sys.argv[1], sys.argv[2]
    as_json = "--json" in sys.argv[3:]
    conn = sqlite3.connect(":memory:")
    conn.execute("PRAGMA foreign_keys = ON")
    if dataset_path != "-":
        with open(dataset_path, encoding="utf-8") as f:
            conn.executescript(f.read())
    with open(query_path, encoding="utf-8") as f:
        script = f.read()

    # Learner SQL must stay inside the in-memory database: ATTACH/DETACH could create files on disk.
    def authorizer(action, *_):
        return sqlite3.SQLITE_DENY if action in (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH) else sqlite3.SQLITE_OK
    conn.set_authorizer(authorizer)

    last = None
    try:
        statements = split_statements(script)
        if not statements:
            raise sqlite3.ProgrammingError("The query is empty. Write a SQL statement ending with ;")
        for stmt in statements:
            cur = conn.execute(stmt)
            if cur.description is not None:
                columns = [d[0] for d in cur.description]
                rows = cur.fetchmany(MAX_ROWS + 1)
                truncated = len(rows) > MAX_ROWS
                rows = rows[:MAX_ROWS]
                last = (columns, rows)
                if not as_json:
                    print(table(columns, rows))
                    print(f"{len(rows)} row(s){' (truncated)' if truncated else ''}")
            elif not as_json:
                print(f"OK - {cur.rowcount if cur.rowcount >= 0 else 0} row(s) affected")
        conn.commit()
    except sqlite3.Error as e:
        if as_json:
            print(json.dumps({"columns": [], "rows": [], "error": f"{type(e).__name__}: {e}"}))
        else:
            print(f"SQL error: {e}", file=sys.stderr)
        return 1
    if as_json:
        columns, rows = last if last else ([], [])
        print(json.dumps({"columns": columns, "rows": [[fmt(v) for v in r] for r in rows], "error": None}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
