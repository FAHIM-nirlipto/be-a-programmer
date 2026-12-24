#!/usr/bin/env python3
"""Finish and check Bangla lesson overlays in one step.

    python scripts/bn_check.py java-loops [py-strings ...]    # lesson ids
    python scripts/bn_check.py --blocks java-loops            # list the numbered code blocks of the English lesson

In a .bn.md you may write a line `@@code N@@` instead of repeating the N-th fenced block (counted from 1) of the
English body. This script replaces those lines with the real block, so code is always byte-for-byte identical, and
then runs both validators for each lesson.
"""
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FENCE = re.compile(r"^(`{3,}|~{3,})")


def body(text):
    m = re.match(r"---\n.*?\n---\n", text, re.S)
    return text[m.end():] if m else text


def blocks(text):
    out, cur, mark = [], None, ""
    for line in body(text).split("\n"):
        m = FENCE.match(line)
        if cur is None and m:
            cur, mark = [line], m.group(1)
        elif cur is not None:
            cur.append(line)
            if m and line.strip().startswith(mark) and line.strip() == m.group(1):
                out.append("\n".join(cur))
                cur = None
    return out


def find(lesson_id):
    hits = list((ROOT / "curriculum").glob(f"*/lessons/*/{lesson_id}.md"))
    if len(hits) != 1:
        sys.exit(f"{lesson_id}: expected one lesson file, found {len(hits)}")
    return hits[0]


def fill(lesson_id):
    src = find(lesson_id)
    dst = src.with_suffix(".bn.md")
    if not dst.exists():
        return f"{dst.name} does not exist"
    code = blocks(src.read_text(encoding="utf-8"))
    text = dst.read_text(encoding="utf-8")
    bad = [n for n in re.findall(r"^@@code (\d+)@@$", text, re.M) if not 1 <= int(n) <= len(code)]
    if bad:
        return f"no such code block: {', '.join(bad)} (the lesson has {len(code)})"
    new = re.sub(r"^@@code (\d+)@@$", lambda m: code[int(m.group(1)) - 1], text, flags=re.M)
    if "@@code" in new:
        return "a @@code N@@ marker is not alone on its line"
    if new != text:
        dst.write_text(new, encoding="utf-8", newline="\n")
    return None


def run(args):
    r = subprocess.run([sys.executable, *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    return r.returncode, (r.stdout + r.stderr).strip()


def main():
    args = sys.argv[1:]
    if args[:1] == ["--blocks"]:
        for i, b in enumerate(blocks(find(args[1]).read_text(encoding="utf-8")), 1):
            lines = b.split("\n")
            print(f"{i}: {lines[0]}  ({len(lines) - 2} lines)  {lines[1][:70] if len(lines) > 2 else ''}")
        return
    if not args:
        sys.exit(__doc__)
    failed = False
    for lesson_id in args:
        problem = fill(lesson_id)
        if problem:
            print(f"== {lesson_id}: {problem}")
            failed = True
            continue
        only = f"/{lesson_id}/{lesson_id}." if find(lesson_id).parent.name == lesson_id else f"/{lesson_id}."
        jobs = [["scripts/validate_translations.py", "--only", only],
                ["scripts/validate_curriculum.py", "--run", "--only", only]]
        with ThreadPoolExecutor(2) as pool:
            for name, (code, out) in zip(("translation", "curriculum"), pool.map(run, jobs)):
                # The curriculum check always reports structure problems of the whole repository. Somebody else may
                # be half-way through another file, so only this lesson's problems count here.
                found = re.split(r"^(?=(?:ERROR|WARN)\w*\b)", out, flags=re.M)
                mine = [x.strip() for x in found[1:] if f"/{lesson_id}." in x.split(": ", 1)[0]]
                crashed = not re.search(r"\d+ error\(s\)", out)
                failed |= bool(mine) or crashed
                print(f"== {lesson_id} {name}: " + ("OK" if not mine and not crashed else "\n".join(mine) or out))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
