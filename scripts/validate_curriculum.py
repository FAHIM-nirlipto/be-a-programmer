"""Validate the Be A Programmer curriculum.

    python scripts/validate_curriculum.py                 # structure + references
    python scripts/validate_curriculum.py --run           # also execute solutions / examples
    python scripts/validate_curriculum.py --run --only java/   # limit to paths containing "java/"

Programs run in parallel (--jobs, default 4) in separate temporary folders.
Exit code 1 when an ERROR is found. WARNings do not fail the run.
Requires PyYAML. --run needs javac/java (JDK 21), node and this Python.
"""
import argparse
import atexit
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import yaml

# libyaml is several times faster than the pure Python loader; fall back when it is not compiled in.
YAML_LOADER = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
ROOT = Path(__file__).resolve().parent.parent
CUR = ROOT / "curriculum"
DATASETS = ROOT / "datasets" / "sql"
SQL_RUNNER = ROOT / "execution-engine" / "runners" / "sql_runner.py"

REQUIRED_SECTIONS = ["Why it matters", "The simple explanation", "Real-world analogy", "Code example",
                     "Step-by-step walkthrough", "Common mistakes", "Mini assignment", "Summary"]
RUN_TYPES = {"write-code", "find-bug", "complete-code", "refactor", "build-feature", "debugging-mission"}
CHOICE_TYPES = {"multiple-choice", "code-reading"}
ALL_TYPES = RUN_TYPES | CHOICE_TYPES | {"sql", "predict-output", "arrange-steps"}
DIFFICULTY = {"beginner", "intermediate", "advanced"}
CH_DIFFICULTY = {"easy", "medium", "hard"}
LEVELS = {"beginner", "elementary", "intermediate", "advanced", "professional"}
RESOURCE_CATEGORIES = {"cheatsheet", "command-reference", "debugging-guide", "glossary", "project-guide",
                       "interview-notes", "api-example", "sql-example", "architecture", "setup-guide"}

errors, warnings = [], []


def err(where, msg):
    errors.append(f"ERROR {where}: {msg}")


def warn(where, msg):
    warnings.append(f"WARN  {where}: {msg}")


def rel(p):
    return str(Path(p).relative_to(ROOT)).replace("\\", "/")


def front_matter(path):
    text = Path(path).read_text(encoding="utf-8")
    if text.startswith("﻿"):
        err(rel(path), "file starts with a UTF-8 BOM")
        text = text[1:]
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n(.*)$", text, re.S)
    if not m:
        err(rel(path), "missing YAML front matter (--- ... ---)")
        return None, ""
    try:
        meta = yaml.load(m.group(1), Loader=YAML_LOADER) or {}
    except yaml.YAMLError as e:
        err(rel(path), f"invalid YAML front matter: {e}")
        return None, ""
    return meta, m.group(2)


def load_yaml(path):
    try:
        data = yaml.load(Path(path).read_text(encoding="utf-8"), Loader=YAML_LOADER)
    except yaml.YAMLError as e:
        err(rel(path), f"invalid YAML: {e}")
        return None
    if not isinstance(data, dict):
        err(rel(path), "top level must be a mapping")
        return None
    return data


def normalize(text):
    text = (text or "").replace("\r\n", "\n").replace("\r", "\n")
    lines = [ln.rstrip() for ln in text.split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return "\n".join(lines)


# ---------------------------------------------------------------------------- runners

def find_tool(name):
    exe = shutil.which(name)
    if exe:
        return exe
    home = Path(os.environ.get("USERPROFILE", Path.home())) / "tools"
    for cand in home.glob("jdk-21*/bin/" + name + (".exe" if os.name == "nt" else "")):
        return str(cand)
    return None


# Short programs start faster with the simple JIT and garbage collector; the output is the same.
JVM_FAST = ["-XX:TieredStopAtLevel=1", "-XX:+UseSerialGC", "-Xshare:auto"]
_java_root = None
_java_builds = {}
_java_lock = threading.Lock()


def compile_java(javac, files, timeout):
    """Compiles a program once and reuses the classes for all its tests. Returns (classes_dir, stdout, stderr);
    classes_dir is None when the code does not compile."""
    global _java_root
    key = tuple((n, c) for n, c in files)
    with _java_lock:
        if key in _java_builds:
            return _java_builds[key]
        if _java_root is None:
            _java_root = tempfile.mkdtemp(prefix="bap-validate-java-")
            atexit.register(shutil.rmtree, _java_root, ignore_errors=True)
    build = Path(tempfile.mkdtemp(dir=_java_root))
    (build / "classes").mkdir()
    for name, content in files:
        (build / name).write_text(content, encoding="utf-8")
    c = subprocess.run([javac, *("-J" + f for f in JVM_FAST), "-encoding", "UTF-8", "-d", "classes",
                        *[n for n, _ in files if n.endswith(".java")]],
                       cwd=build, capture_output=True, text=True, timeout=timeout)
    result = (build / "classes" if c.returncode == 0 else None, c.stdout, c.stderr)
    with _java_lock:
        _java_builds[key] = result
    return result


def run_program(language, files, stdin="", dataset=None, timeout=20):
    """Returns (ok, stdout, stderr). files = [(name, content)]."""
    work = Path(tempfile.mkdtemp(prefix="bap-validate-"))
    try:
        for name, content in files:
            (work / name).write_text(content, encoding="utf-8")
        if language == "java":
            javac, java = find_tool("javac"), find_tool("java")
            if not javac:
                return None, "", "javac not found"
            classes, out, se = compile_java(javac, files, timeout)
            if classes is None:
                return False, out, se
            main = "Main"
            for n, content in files:
                if re.search(r"static\s+void\s+main\s*\(", content):
                    pkg = re.search(r"^\s*package\s+([\w.]+)\s*;", content, re.M)
                    main = (pkg.group(1) + "." if pkg else "") + n[:-5]
                    break
            cmd = [java, *JVM_FAST, "-Xmx256m", "-cp", str(classes), main]
        elif language == "python":
            main = "main.py" if any(n == "main.py" for n, _ in files) else files[0][0]
            cmd = [sys.executable, "-X", "utf8", main]
        elif language == "javascript":
            node = shutil.which("node")
            if not node:
                return None, "", "node not found"
            main = "main.js" if any(n == "main.js" for n, _ in files) else files[0][0]
            cmd = [node, main]
        elif language == "sql":
            ds = str(DATASETS / f"{dataset}.sql") if dataset else "-"
            cmd = [sys.executable, "-I", str(SQL_RUNNER), ds, files[0][0], "--json"]
        else:
            return None, "", f"no runner for {language}"
        r = subprocess.run(cmd, cwd=work, input=stdin, capture_output=True, text=True, timeout=timeout,
                           encoding="utf-8", errors="replace")
        return r.returncode == 0, r.stdout, r.stderr
    except subprocess.TimeoutExpired:
        return False, "", "TIMEOUT"
    finally:
        shutil.rmtree(work, ignore_errors=True)


def default_file(language):
    return {"java": "Main.java", "python": "main.py", "javascript": "main.js", "sql": "query.sql"}[language]


def file_list(obj, key_single, key_multi, language):
    if obj.get(key_multi):
        return [(f["name"], f["content"]) for f in obj[key_multi]]
    if obj.get(key_single) is not None:
        return [(default_file(language), obj[key_single])]
    return None


# ---------------------------------------------------------------------------- checks

def check_quiz(where, quiz):
    if not isinstance(quiz, list) or len(quiz) < 3:
        err(where, "quiz needs at least 3 questions")
        return
    for i, q in enumerate(quiz):
        w = f"{where} quiz[{i}]"
        t = q.get("type", "choice")
        if not q.get("question"):
            err(w, "missing question")
        if not q.get("explanation"):
            err(w, "missing explanation")
        if t == "choice":
            opts = q.get("options")
            if not isinstance(opts, list) or len(opts) < 2:
                err(w, "choice question needs >= 2 options")
            elif not isinstance(q.get("answer"), int) or not 0 <= q["answer"] < len(opts):
                err(w, "answer must be a valid zero-based option index")
        elif t == "output":
            if not q.get("code") or q.get("answer") is None:
                err(w, "output question needs code and answer")
        else:
            err(w, f"unknown quiz type {t}")


def run_lesson(w, ex, body):
    if ex and ex.get("solution") and ex.get("language"):
        ok, out, se = run_program(ex["language"], [(default_file(ex["language"]), ex["solution"])],
                                  ex.get("input", ""))
        if ok is None:
            warn(w, f"exercise not run: {se}")
        elif not ok or normalize(out) != normalize(ex["expectedOutput"]):
            err(w, f"exercise solution does not produce expectedOutput. got={out[:300]!r} stderr={se[:300]!r}")
        if ok is not None:
            ok2, out2, _ = run_program(ex["language"], [(default_file(ex["language"]), ex["starter"])],
                                       ex.get("input", ""))
            if ok2 and normalize(out2) == normalize(ex["expectedOutput"]):
                err(w, "exercise starter already produces the expected output")
    for info, code in re.findall(r"```([^\n`]*)\n(.*?)```", body, re.S):
        parts = info.strip().split()
        if not parts or "norun" in parts:
            continue
        lang = parts[0]
        if lang == "java" and "class Main" not in code:
            continue
        if lang not in ("java", "python", "javascript", "sql"):
            continue
        ds = next((p.split("=", 1)[1] for p in parts if p.startswith("dataset=")), None)
        if lang == "sql" and not ds:
            continue
        if lang == "python" and re.search(r"^\s*(import|from)\s+(django|numpy|pandas|sklearn|fastapi|torch|requests|pytest|matplotlib|rest_framework)", code, re.M):
            continue
        ok, out, se = run_program(lang, [(default_file(lang), code)], "", ds)
        if ok is False:
            warn(w, f"```{info.strip()} example fails (mark it 'norun' if intentional): {se.strip()[-240:]!r}")


def run_challenge(w, c, lang, starter, solution, tests):
    passed_all_starter = True
    for tc in tests:
        ok, out, se = run_program(lang, solution, str(tc.get("input", "")))
        if ok is None:
            warn(w, f"not run: {se}")
            break
        if not ok or normalize(out) != normalize(str(tc["expected"])):
            err(w, f"solution fails test '{tc.get('name')}': got={out[:200]!r} stderr={se[-300:]!r}")
        if passed_all_starter:  # one failed test is enough to know that the starter is unfinished
            ok2, out2, _ = run_program(lang, starter, str(tc.get("input", "")))
            passed_all_starter = ok2 and normalize(out2) == normalize(str(tc["expected"]))
    if tests and passed_all_starter:
        err(w, "the starter code already passes every test")
    checks = c.get("checks") or {}
    src = "\n".join(content for _, content in solution)
    for pat in checks.get("mustContain") or []:
        if not re.search(pat, src):
            err(w, f"solution violates mustContain {pat}")
    for pat in checks.get("mustNotContain") or []:
        if re.search(pat, src):
            err(w, f"solution violates mustNotContain {pat}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--run", action="store_true", help="execute solutions, exercises and example code")
    ap.add_argument("--only", default=None, help="only check files whose path contains this text")
    ap.add_argument("--jobs", type=int, default=4, help="how many programs to execute at the same time")
    args = ap.parse_args()
    pending = []  # execution checks, run together at the end

    def selected(p):
        return args.only is None or args.only.replace("\\", "/") in rel(p)

    # tracks / modules
    modules, tracks = {}, {}
    for tf in sorted(CUR.glob("*/track.yaml")):
        t = load_yaml(tf)
        if not t:
            continue
        if t.get("id") != tf.parent.name:
            err(rel(tf), "id must equal the folder name")
        tracks[t["id"]] = t
        for st in t.get("stages", []):
            for m in st.get("modules", []):
                if m["id"] in modules:
                    err(rel(tf), f"duplicate module id {m['id']}")
                modules[m["id"]] = t["id"]

    datasets = {p.stem for p in DATASETS.glob("*.sql")}

    # lessons
    lessons = {}
    lesson_files = [p for p in CUR.glob("*/lessons/**/*.md") if not p.name.endswith(".bn.md")]
    for lf in sorted(lesson_files):
        meta, body = front_matter(lf)
        if meta is None:
            continue
        w = rel(lf)
        lid = meta.get("id")
        if not lid:
            err(w, "missing id")
            continue
        if lf.stem != lid:
            err(w, f"file name must be <id>.md (id={lid})")
        if lid in lessons:
            err(w, f"duplicate lesson id {lid}")
        lessons[lid] = (lf, meta, body)
        for key in ("title", "module", "order", "difficulty", "minutes", "objectives"):
            if meta.get(key) in (None, "", []):
                err(w, f"missing {key}")
        if meta.get("module") not in modules:
            err(w, f"unknown module {meta.get('module')}")
        elif modules[meta["module"]] != lf.parts[len(CUR.parts)]:
            err(w, f"module {meta['module']} belongs to track {modules[meta['module']]}")
        if lf.parent.name != meta.get("module"):
            err(w, "lesson must live in lessons/<module-id>/")
        if meta.get("difficulty") not in DIFFICULTY:
            err(w, f"difficulty must be one of {sorted(DIFFICULTY)}")
        check_quiz(w, meta.get("quiz"))
        heads = re.findall(r"^##\s+(.+?)\s*$", body, re.M)
        pos = -1
        for s in REQUIRED_SECTIONS:
            if s not in heads:
                err(w, f"missing section '## {s}'")
            else:
                i = heads.index(s)
                if i < pos:
                    err(w, f"section '## {s}' is out of order")
                pos = max(pos, i)
        if len(body.split()) < 350:
            warn(w, f"body is short ({len(body.split())} words) - is the lesson really complete?")
        ex = meta.get("exercise")
        if ex:
            for key in ("prompt", "language", "starter", "expectedOutput", "solution"):
                if ex.get(key) in (None, ""):
                    err(w, f"exercise missing {key}")
        elif not meta.get("challenges"):
            track = lf.parts[len(CUR.parts)]
            if track != "fundamentals":
                err(w, "lesson needs an exercise or at least one challenge")
        if args.run and selected(lf):
            pending.append((run_lesson, (w, ex, body)))

    # translations
    for bf in CUR.glob("*/lessons/**/*.bn.md"):
        meta, body = front_matter(bf)
        base = bf.name[:-6]
        if base not in lessons:
            err(rel(bf), f"translation for unknown lesson {base}")

    # challenges
    challenges = {}
    for cf in sorted(p for p in CUR.glob("*/challenges/*.yaml") if not p.name.endswith(".bn.yaml")):
        c = load_yaml(cf)
        if not c:
            continue
        w = rel(cf)
        cid = c.get("id")
        if cf.stem != cid:
            err(w, "file name must be <id>.yaml")
        if cid in challenges:
            err(w, f"duplicate challenge id {cid}")
        challenges[cid] = c
        t = c.get("type")
        if t not in ALL_TYPES:
            err(w, f"unknown type {t}")
            continue
        for key in ("title", "module", "difficulty", "minutes", "objective", "instructions", "explanation"):
            if c.get(key) in (None, "", []):
                err(w, f"missing {key}")
        if c.get("module") not in modules:
            err(w, f"unknown module {c.get('module')}")
        if c.get("difficulty") not in CH_DIFFICULTY:
            err(w, f"difficulty must be one of {sorted(CH_DIFFICULTY)}")
        if not isinstance(c.get("hints"), list) or len(c["hints"]) < 2:
            err(w, "needs at least 2 progressive hints")
        for l in c.get("lessons") or []:
            if l not in lessons:
                warn(w, f"related lesson {l} does not exist (yet)")
        lang = c.get("language")
        if t in RUN_TYPES:
            if lang not in ("java", "python", "javascript"):
                err(w, "language must be java, python or javascript")
                continue
            starter = file_list(c, "starter", "files", lang)
            solution = file_list(c, "solution", "solutionFiles", lang)
            if not starter or not solution:
                err(w, "needs starter (or files) and solution (or solutionFiles)")
                continue
            tests = c.get("tests") or []
            if len(tests) < 3 or not any(tc.get("hidden") for tc in tests):
                err(w, "needs at least 3 tests including at least 1 hidden test")
            for tc in tests:
                if tc.get("expected") is None:
                    err(w, f"test {tc.get('name')} has no expected output")
            if t == "debugging-mission":
                for key in ("scenario", "errorOutput", "hypotheses", "rootCause"):
                    if not c.get(key):
                        err(w, f"debugging-mission missing {key}")
                hyps = c.get("hypotheses") or []
                if sum(1 for h in hyps if h.get("correct")) != 1:
                    err(w, "exactly one hypothesis must be correct")
            if args.run and selected(cf):
                pending.append((run_challenge, (w, c, lang, starter, solution, tests)))
        elif t == "sql":
            if c.get("dataset") not in datasets:
                err(w, f"unknown dataset {c.get('dataset')} (have {sorted(datasets)})")
            if not c.get("solution"):
                err(w, "sql challenge needs solution")
            elif args.run and selected(cf) and c.get("dataset") in datasets:
                ok, out, se = run_program("sql", [("query.sql", c["solution"])], "", c["dataset"])
                try:
                    res = json.loads(out)
                except Exception:
                    res = {"error": se or out}
                if not ok or res.get("error"):
                    err(w, f"solution query fails: {res.get('error')}")
                elif not res.get("rows"):
                    warn(w, "solution returns zero rows - is that intended?")
        elif t == "predict-output":
            if not c.get("code") or c.get("answer") is None or lang not in ("java", "python", "javascript"):
                err(w, "predict-output needs language, code and answer")
            elif args.run and selected(cf):
                ok, out, se = run_program(lang, [(default_file(lang), c["code"])])
                if ok is None:
                    warn(w, f"not run: {se}")
                elif normalize(out) != normalize(str(c["answer"])):
                    err(w, f"answer does not match real output {out[:200]!r} {se[-200:]!r}")
        elif t == "arrange-steps":
            shown = [str(i) for i in range(len(c.get("options") or []))]
            order = str(c.get("answer")).split(",")
            if not c.get("question") or len(shown) < 3:
                err(w, "needs question and >= 3 options (the steps, shuffled)")
            elif sorted(order) != sorted(shown) or order == shown:
                err(w, 'answer must be a string such as "2,0,1": every option index once, not in displayed order')
        elif t in CHOICE_TYPES:
            opts = c.get("options")
            if not c.get("question") or not isinstance(opts, list) or len(opts) < 2:
                err(w, "needs question and >= 2 options")
            elif not isinstance(c.get("answer"), int) or not 0 <= c["answer"] < len(opts):
                err(w, "answer must be a valid option index")

    # lesson -> challenge refs
    for lid, (lf, meta, _) in lessons.items():
        for cid in meta.get("challenges") or []:
            if cid not in challenges:
                err(rel(lf), f"unknown challenge {cid}")
        for pre in meta.get("prerequisites") or []:
            if pre not in lessons:
                warn(rel(lf), f"prerequisite {pre} does not exist (yet)")

    # projects
    projects = {}
    for pf in sorted(p for p in CUR.glob("*/projects/*.yaml") if not p.name.endswith(".bn.yaml")):
        p = load_yaml(pf)
        if not p:
            continue
        w = rel(pf)
        projects[p.get("id")] = p
        if pf.stem != p.get("id"):
            err(w, "file name must be <id>.yaml")
        for key in ("title", "track", "level", "summary", "scenario", "functional", "nonFunctional",
                    "architecture", "milestones", "readme", "reviewChecklist"):
            if not p.get(key):
                err(w, f"missing {key}")
        if p.get("level") not in LEVELS:
            err(w, f"level must be one of {sorted(LEVELS)}")
        for m in p.get("milestones") or []:
            if not m.get("id") or not m.get("title") or not m.get("acceptance"):
                err(w, f"milestone {m.get('id')} needs id, title, acceptance")
        for impl in p.get("implementations") or []:
            if impl.get("path") and not (ROOT / impl["path"]).exists():
                warn(w, f"implementation path {impl['path']} does not exist (yet)")

    # interview
    for qf in sorted(p for p in (CUR / "interview").glob("*.yaml") if not p.name.endswith(".bn.yaml")):
        q = load_yaml(qf)
        if not q:
            continue
        w = rel(qf)
        if q.get("id") != qf.stem:
            err(w, "id must equal file name")
        for i, item in enumerate(q.get("questions") or []):
            for key in ("id", "type", "question", "answer"):
                if not item.get(key):
                    err(w, f"question[{i}] missing {key}")
            if item.get("challenge") and item["challenge"] not in challenges:
                err(w, f"question[{i}] unknown challenge {item['challenge']}")
        if len(q.get("questions") or []) < 10:
            warn(w, "fewer than 10 questions")

    # resources
    for rf in sorted(p for p in (CUR / "resources").glob("**/*.md") if not p.name.endswith(".bn.md")):
        meta, body = front_matter(rf)
        if meta is None:
            continue
        w = rel(rf)
        for key in ("id", "title", "category", "summary"):
            if not meta.get(key):
                err(w, f"missing {key}")
        if meta.get("category") not in RESOURCE_CATEGORIES:
            err(w, f"category must be one of {sorted(RESOURCE_CATEGORIES)}")

    for t in tracks.values():
        if t.get("interview") and not (CUR / "interview" / f"{t['interview']}.yaml").exists():
            warn(f"curriculum/{t['id']}/track.yaml", f"interview bank {t['interview']} does not exist (yet)")

    with ThreadPoolExecutor(max_workers=max(1, args.jobs)) as pool:
        for job in [pool.submit(fn, *fn_args) for fn, fn_args in pending]:
            job.result()

    covered = {m for _, (_, meta, _) in lessons.items() for m in [meta.get("module")]}
    print(f"tracks={len(tracks)} modules={len(modules)} modules_with_lessons={len(covered & set(modules))} "
          f"lessons={len(lessons)} challenges={len(challenges)} projects={len(projects)}")
    for line in sorted(warnings):
        print(line)
    for line in sorted(errors):
        print(line)
    print(f"{len(errors)} error(s), {len(warnings)} warning(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
