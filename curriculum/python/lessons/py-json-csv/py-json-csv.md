---
id: py-json-csv
title: JSON and CSV - Reading and Writing Structured Data
module: py-json-csv
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [py-files]
objectives:
  - Convert between Python objects and JSON text with json.dumps/loads and json.dump/load.
  - Read CSV files with csv.reader and csv.DictReader, and write them with csv.writer and DictWriter.
  - Convert CSV text values to the right Python types and handle bad rows.
  - Turn a CSV export into a JSON summary - a typical data-processing task.
challenges: [py-json-csv-ch-csv-summary, py-json-csv-ch-predict-json]
quiz:
  - type: output
    question: What does this print?
    code: |
      import json
      print(json.dumps({"ok": True, "items": None, "n": 1.5}))
    answer: '{"ok": true, "items": null, "n": 1.5}'
    explanation: JSON writes booleans in lower case, None as null, and always uses double quotes.
  - type: output
    question: What does this print?
    code: |
      import json
      data = json.loads('{"tags": ["a", "b"], "count": 2}')
      print(type(data).__name__, data["tags"][1], data["count"] + 1)
    answer: "dict b 3"
    explanation: A JSON object becomes a dict, an array a list, and numbers become int or float.
  - type: choice
    question: What type are the values that csv.DictReader gives you for a row like `Tea,45.5,3`?
    options:
      - "str, float, int - converted automatically"
      - "All str - you must convert numbers yourself"
      - "bytes"
      - "It depends on the header"
    answer: 1
    explanation: CSV is plain text and has no types. Every field comes back as a string.
  - type: choice
    question: Why should you pass newline="" when opening a file for the csv module?
    options:
      - "It makes the file smaller"
      - "The csv module handles line endings itself; without it you can get blank lines between rows on Windows"
      - "It is required for JSON"
      - "It removes the header row"
    answer: 1
    explanation: The csv docs recommend newline="" for both reading and writing so that quoted newlines and \r\n are handled correctly.
  - type: output
    question: What does this print?
    code: |
      import csv
      rows = list(csv.reader(['name,note', 'Rina,"likes tea, coffee"']))
      print(len(rows[1]), rows[1][1])
    answer: "2 likes tea, coffee"
    explanation: The comma inside the quotes belongs to the text, so the row has 2 fields, not 3. The reader also removes the surrounding quotes.
  - type: choice
    question: "What does `json.loads(json.dumps({1: \"x\", \"t\": (1, 2)}))` return?"
    options:
      - "{1: 'x', 't': (1, 2)} - exactly the original object"
      - "{'1': 'x', 't': [1, 2]} - the key became a string and the tuple became a list"
      - "It raises TypeError because of the integer key"
      - "{1: 'x', 't': '(1, 2)'} - the tuple became a string"
    answer: 1
    explanation: JSON object keys are always strings and JSON has only one sequence type, the array. A round trip through JSON therefore does not always give back the same Python types - remember that when you save and reload data.
exercise:
  prompt: >
    Parse the JSON text, add a new skill "sql" to the list, and print the updated object as compact JSON with
    sorted keys: `{"name": "Rina", "skills": ["python", "git", "sql"]}`.
  language: python
  starter: |
    import json

    text = '{"skills": ["python", "git"], "name": "Rina"}'
    profile = text
    print(profile)
  expectedOutput: '{"name": "Rina", "skills": ["python", "git", "sql"]}'
  hint: "json.loads turns the text into a dict. Append to profile[\"skills\"], then json.dumps(profile, sort_keys=True)."
  solution: |
    import json

    text = '{"skills": ["python", "git"], "name": "Rina"}'
    profile = json.loads(text)
    profile["skills"].append("sql")
    print(json.dumps(profile, sort_keys=True))
---

## Why it matters

Programs constantly exchange data with other programs. Two text formats dominate everyday work: **JSON**, the
language of web APIs and configuration files, and **CSV**, the format every spreadsheet, bank and government portal
can export. A Python developer who can turn a messy CSV export into a clean JSON report in twenty lines is
immediately useful in almost any company - it is one of the most common "small automation" tasks you will be asked
to do.

## The simple explanation

### JSON

JSON (JavaScript Object Notation) looks almost exactly like Python dicts and lists. The `json` module converts in
both directions:

| Python | JSON |
|---|---|
| `dict` | object `{...}` |
| `list`, `tuple` | array `[...]` |
| `str` | string (always double quotes) |
| `int`, `float` | number |
| `True` / `False` | `true` / `false` |
| `None` | `null` |

* `json.dumps(obj)` -> JSON **string**; `json.loads(text)` -> Python object. (The "s" means string.)
* `json.dump(obj, f)` writes to an open file; `json.load(f)` reads from one.
* `indent=2` pretty-prints; `sort_keys=True` sorts keys; `ensure_ascii=False` keeps non-English characters readable.
* Invalid JSON raises `json.JSONDecodeError` (a subclass of `ValueError`). Objects like `datetime` or sets are not
  serialisable by default - convert them first (`d.isoformat()`, `list(s)`).

### CSV

CSV (comma-separated values) is a table as text: one row per line, fields separated by commas, an optional header
row. Fields that contain commas are wrapped in quotes: `"Dhaka, Bangladesh"`. Never parse CSV with
`line.split(",")` - quoted fields break it. Use the `csv` module:

* `csv.reader(f)` yields each row as a **list of strings**.
* `csv.DictReader(f)` uses the header row and yields each row as a **dict** - much more readable.
* `csv.writer(f).writerow([...])` and `csv.DictWriter(f, fieldnames=[...])` with `writeheader()` and `writerow({...})`
  write rows, quoting where needed.
* Open CSV files with `newline=""` and `encoding="utf-8"` (or `"utf-8-sig"` for Excel exports that start with a BOM).
* Everything comes back as `str`: convert with `int()`, `float()`, and guard against bad values.

Both modules also work with in-memory text: `csv.reader` accepts any iterable of lines, such as
`text.splitlines()` or `sys.stdin`.

## Real-world analogy

CSV is a printed spreadsheet: rows and columns, no colours, no formulas, and every cell is just ink - you have to
know that the "3" in the quantity column is a number. JSON is a filled-in form with nested sections: "Customer ->
Address -> City". Python's `json` module is a translator who turns that form into Python dicts and lists, and the
`csv` module is a careful typist who knows that a comma inside quotes is part of the text, not a column break.

## Visual explanation

```text
  sales.csv (text)                      Python                        summary.json (text)
  ----------------                      ------                        -------------------
  product,city,qty      DictReader      {"product": "Tea",            {
  Tea,Dhaka,3          ----------->      "city": "Dhaka",   ---->       "Tea": 5,
  Tea,Sylhet,2                           "qty": "3"}   (str!)          "Coffee": 1
  Coffee,Dhaka,1                        convert: int(row["qty"])      }
                                        aggregate in a dict           json.dump(..., indent=2)
```

## Code example

The program writes its own CSV file, reads it back, aggregates it, and writes a JSON report:

```python
import csv
import json
from collections import defaultdict
from pathlib import Path

rows = [
    {"product": "Tea", "city": "Dhaka", "qty": 3, "price": 45.5},
    {"product": "Coffee", "city": "Dhaka, Gulshan", "qty": 1, "price": 120},
    {"product": "Tea", "city": "Sylhet", "qty": 2, "price": 45.5},
]

csv_path = Path("sales.csv")
with open(csv_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["product", "city", "qty", "price"])
    writer.writeheader()
    writer.writerows(rows)

print(csv_path.read_text(encoding="utf-8"))

totals = defaultdict(float)
with open(csv_path, newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        totals[row["product"]] += int(row["qty"]) * float(row["price"])

report = {"currency": "BDT", "totals": dict(totals), "products": len(totals)}
Path("report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

loaded = json.loads(Path("report.json").read_text(encoding="utf-8"))
print(loaded["totals"]["Tea"], loaded["products"])
print(json.dumps(loaded, sort_keys=True))
```

## Step-by-step walkthrough

1. `DictWriter` needs the column names. `writeheader()` writes `product,city,qty,price`; `writerows` writes each
   dict as a line.
2. The city `Dhaka, Gulshan` contains a comma, so the writer automatically wraps it in quotes:
   `Coffee,"Dhaka, Gulshan",1,120`. A naive `split(",")` would see five columns here.
3. `newline=""` stops Python from translating line endings itself; the csv module writes `\r\n` row endings as the
   CSV standard expects, and on read handles them correctly.
4. `csv.DictReader(f)` reads the header and yields one dict per row. `row["qty"]` is the **string** `"3"`, so we
   convert with `int` and `float` before multiplying.
5. `defaultdict(float)` accumulates totals per product: Tea `3 * 45.5 + 2 * 45.5 = 227.5`, Coffee `120.0`.
6. `json.dumps(report, indent=2)` produces a pretty, human-readable JSON document which we save to `report.json`.
7. Reading it back with `json.loads` gives an ordinary dict, so `loaded["totals"]["Tea"]` is `227.5`.
8. The last line prints compact JSON with sorted keys - deterministic output is useful for tests and diffs.

## Another worked example

The first example read a clean file that the program had written itself. Real exports are messy: a mark is missing,
somebody typed `abc` into a number column. This time the CSV arrives as text (as it would from a web form or an
API), bad rows are collected instead of crashing the import, and the result is a **nested** JSON report.

```python
import csv
import json

export = """name,city,amount
Rina,"Dhaka, Mirpur",1200
Tamim,Sylhet,abc
Sadia,Dhaka,850.50
Karim,Khulna,
"""

good, bad = [], []
for number, row in enumerate(csv.DictReader(export.splitlines()), start=2):
    try:
        row["amount"] = float(row["amount"])
        good.append(row)
    except ValueError:
        bad.append({"line": number, "name": row["name"], "value": row["amount"]})

summary = {
    "accepted": len(good),
    "rejected": bad,
    "total": sum(row["amount"] for row in good),
    "biggest": max(good, key=lambda row: row["amount"]),
}
text = json.dumps(summary, indent=2)
print(text)

again = json.loads(text)
print(again["biggest"]["city"], "|", again["rejected"][0]["line"], "|", again["rejected"][1]["value"] == "")

try:
    json.loads("{'name': 'Rina'}")
except json.JSONDecodeError as e:
    print("bad JSON:", e.msg)
```

What is new here:

* `csv.DictReader(export.splitlines())` reads CSV from a string - no file needed. `enumerate(..., start=2)` gives
  the real line number of each data row, because line 1 is the header.
* `float("abc")` and `float("")` both raise `ValueError`. The `try/except` sits **inside** the loop, so one bad row
  is recorded in `bad` and the loop continues; 2 rows are accepted and 2 rejected.
* `summary` contains a list of dicts and a dict inside a dict. `json.dumps` writes that nesting as it is, so the
  printed report has `"accepted": 2`, `"total": 2050.5` and a `"biggest"` object for Rina whose `"amount"` is
  `1200.0`.
* After `json.loads` you walk the structure with chained indexes. The line prints `Dhaka, Mirpur | 3 | True`: the
  quoted city kept its comma, the first rejected row was line 3, and Karim's empty field came back as `""`.
* Single quotes are Python, not JSON. `json.loads("{'name': 'Rina'}")` raises `JSONDecodeError`, and the last line
  is `bad JSON: Expecting property name enclosed in double quotes`.

## Common mistakes

* **Mixing up `dump`/`dumps` and `load`/`loads`.** The `s` versions work with strings; the others with files.
* **Writing Python repr instead of JSON.** `str(my_dict)` gives single quotes and `True` - not valid JSON. Use
  `json.dumps`.
* **Splitting CSV lines by hand.** Quoted commas and newlines break it. Use `csv`.
* **Forgetting to convert CSV strings.** `"3" * 2` is `"33"`, and `"10" > "9"` is `False` (text comparison).
* **Blank lines between rows on Windows** - you forgot `newline=""`.
* **One bad row crashing the whole import.** Wrap per-row conversion in `try/except ValueError`, count or log the
  bad rows, and continue.
* **Serialising unsupported types.** `json.dumps({"when": date.today()})` raises `TypeError`. Convert to strings.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Round trip.** Turn `{"name": "Rina", "langs": ["python", "sql"], "active": True}` into JSON text with
   `indent=2`, print it, load it back with `json.loads` and print the first language and the value of `active`.
   *Expected:* the last line is `python True` (and the JSON text shows `true` in lower case).
2. **Sum a column.** Put the CSV text `item,qty` / `Pen,10` / `Book,3` / `Bag,2` (four lines) in a string, read it
   with `csv.DictReader(text.splitlines())` and print the total quantity. *Expected:* `15`.
3. **CSV to JSON.** Write the same three rows to `stock.csv` with `csv.DictWriter`, read the file back, build a dict
   that maps each item to its quantity as an `int`, and print it with `json.dumps(..., sort_keys=True)`.
   *Expected:* `{"Bag": 2, "Book": 3, "Pen": 10}`.

If drill 2 prints `1032` or raises `TypeError`, you added strings - convert each `qty` with `int()` first.

## Mini assignment

Create `students.csv` from a list of dicts with `name`, `class`, `math`, `english` (include one row with a missing
mark). Read it with `DictReader`, skip and report invalid rows, compute each student's average and each class's
average, and write `results.json` with `indent=2`. Then load `results.json` again and print the top student. As a
bonus, write a second CSV `ranking.csv` sorted by average, highest first.

## Summary

* `json.dumps`/`loads` convert between Python objects and JSON strings; `dump`/`load` work with files.
* JSON maps to dict, list, str, int/float, True/False, None; use `indent` and `sort_keys` for readable, stable output.
* Use `csv.DictReader`/`DictWriter` with `newline=""` and `encoding="utf-8"`.
* CSV values are always strings - convert and validate them row by row.
* Aggregating a CSV into a dict and writing it as JSON is a core real-world automation pattern.
