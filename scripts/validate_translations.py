#!/usr/bin/env python3
"""Checks the Bangla translation overlays in curriculum/ against the English content.

    python scripts/validate_translations.py                 # check every overlay, print coverage
    python scripts/validate_translations.py --only java/    # only files whose path contains the text
    python scripts/validate_translations.py --missing       # also list every file that has no overlay yet
    python scripts/validate_translations.py --require-all   # a missing overlay is an error

An overlay sits next to the English file (x.yaml -> x.bn.yaml, x.md -> x.bn.md) and holds only the texts a learner
reads. The rules are the same as backend .../curriculum/Overlay.java; see docs/BANGLA_TRANSLATION_BRIEF.md.
Exit code 1 when there is at least one error.
"""
import argparse
import re
import sys
from pathlib import Path

import yaml

# libyaml is several times faster than the pure Python loader; fall back when it is not compiled in.
YAML_LOADER = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
ROOT = Path(__file__).resolve().parent.parent
CUR = ROOT / "curriculum"
LANG = "bn"
BENGALI = re.compile(r"[\u0980-\u09FF]")
FENCE = re.compile(r"```([^\n`]*)\n(.*?)```", re.S)
# fenced blocks in these languages are real code: they must be byte-for-byte the English code
CODE_LANGS = {"python", "java", "javascript", "js", "typescript", "ts", "sql", "c", "cpp", "go", "php", "bash", "sh",
              "shell", "powershell", "json", "yaml", "yml", "html", "css", "xml", "solidity", "dockerfile", "toml",
              "ini", "properties", "jsx", "tsx", "kotlin", "groovy", "gherkin", "http", "diff", "csv", "console"}

# kind -> (translatable fields, {child key: (fields, children)})
SPECS = {
    "track": ({"title", "tagline", "description", "outcomes", "readiness", "portfolio"},
              {"stages": ({"title", "summary"}, {"modules": ({"title", "summary"}, {})})}),
    "lesson": ({"title", "objectives"},
               {"quiz": ({"question", "options", "explanation"}, {}), "exercise": ({"prompt", "hint"}, {})}),
    "challenge": ({"title", "objective", "instructions", "hints", "explanation", "question", "options", "scenario",
                   "rootCause"}, {"hypotheses": ({"text", "why"}, {})}),
    "project": ({"title", "summary", "scenario", "functional", "nonFunctional", "architecture", "tasks",
                 "reviewChecklist"},
                {"milestones": ({"title", "description", "acceptance"}, {}), "api": ({"description"}, {})}),
    "interview": ({"title"}, {"questions": ({"question", "answer", "keyPoints"}, {})}),
    "resource": ({"title", "summary"}, {}),
    "gamification": (set(), {"levels": ({"title"}, {}), "achievements": ({"title", "description"}, {})}),
}

errors, warnings = [], []


def rel(p):
    return str(p.relative_to(ROOT)).replace("\\", "/")


def err(where, msg):
    errors.append(f"ERROR {where}: {msg}")


def warn(where, msg):
    warnings.append(f"WARN  {where}: {msg}")


def read(path):
    return path.read_text(encoding="utf-8").lstrip("\ufeff")


def load_yaml(path):
    try:
        data = yaml.load(read(path), Loader=YAML_LOADER)
    except yaml.YAMLError as e:
        err(rel(path), f"invalid YAML: {str(e).splitlines()[0]}")
        return None
    if not isinstance(data, dict):
        err(rel(path), "YAML top level must be a mapping")
        return None
    return data


def front_matter(path):
    m = re.match(r"\A---\r?\n(.*?)\r?\n---\r?\n?(.*)\Z", read(path), re.S)
    if not m:
        err(rel(path), "missing YAML front matter")
        return None, None
    try:
        meta = yaml.load(m.group(1), Loader=YAML_LOADER) or {}
    except yaml.YAMLError as e:
        err(rel(path), f"invalid YAML front matter: {str(e).splitlines()[0]}")
        return None, None
    return meta, m.group(2)


def blank(v):
    return v is None or str(v).strip() == ""


def texts(value):
    """All strings inside a translated value."""
    if isinstance(value, str):
        return [value]
    if isinstance(value, list):
        return [t for v in value for t in texts(v)]
    if isinstance(value, dict):
        return [t for k, v in value.items() if k != "id" for t in texts(v)]
    return []


def check(base, over, spec, where, required=True):
    """Checks one overlay object. Returns the number of translatable English fields it leaves untranslated."""
    fields, children = spec
    untranslated = 0
    for key, value in over.items():
        if key == "id" or value is None:
            continue
        original = base.get(key)
        if key in fields:
            if original is None:
                err(where, f"'{key}' does not exist in the English file")
            elif isinstance(original, list):
                if not isinstance(value, list) or len(value) != len(original) or any(blank(v) for v in value):
                    err(where, f"'{key}' must be a list of {len(original)} text(s) like the English file")
            elif isinstance(value, (list, dict)) or blank(value):
                err(where, f"'{key}' must be a non-empty text")
        elif key in children:
            child = children[key]
            if isinstance(original, dict) and isinstance(value, dict):
                untranslated += check(original, value, child, f"{where} {key}")
            elif isinstance(original, list) and isinstance(value, list):
                by_id = bool(original) and all(isinstance(o, dict) and o.get("id") is not None for o in original)
                seen = set()
                for i, item in enumerate(value):
                    if not isinstance(item, dict):
                        err(where, f"{key}[{i}] must be an object")
                        continue
                    if by_id:
                        target = next((o for o in original if str(o.get("id")) == str(item.get("id"))), None)
                        label = f"{key}[{item.get('id')}]"
                    else:
                        target = original[i] if i < len(original) and isinstance(original[i], dict) else None
                        label = f"{key}[{i}]"
                    if target is None:
                        err(where, f"{label} does not exist in the English file")
                        continue
                    seen.add(id(target))
                    untranslated += check(target, item, child, f"{where} {label}")
                for i, o in enumerate(original):
                    if isinstance(o, dict) and id(o) not in seen and any(not blank(o.get(f)) for f in child[0]):
                        err(where, f"{key}[{o.get('id', i)}] is not translated")
            else:
                err(where, f"'{key}' has a different shape than the English file")
        else:
            err(where, f"'{key}' is not a translatable field (remove it; it always comes from the English file)")
    for key in fields:
        if not blank(base.get(key)) and base.get(key) != [] and key not in over:
            err(where, f"'{key}' is not translated")
            untranslated += 1
    for key in children:
        if base.get(key) and key not in over:
            child_fields = children[key][0]
            items = base[key] if isinstance(base[key], list) else [base[key]]
            if any(isinstance(o, dict) and any(not blank(o.get(f)) for f in child_fields) for o in items):
                err(where, f"'{key}' is not translated")
                untranslated += 1
    if not any(BENGALI.search(t) for t in texts(over)):
        err(where, "contains no Bangla text")
    return untranslated


def fences(body):
    return [(info.strip().split()[0].lower() if info.strip() else "", code) for info, code in FENCE.findall(body)]


def check_body(en_body, bn_body, where, min_ratio=0.55):
    if not BENGALI.search(bn_body):
        err(where, "body contains no Bangla text")
        return
    en_f, bn_f = fences(en_body), fences(bn_body)
    if len(en_f) != len(bn_f):
        err(where, f"has {len(bn_f)} fenced code blocks, the English file has {len(en_f)}")
    else:
        for i, ((el, ec), (bl, bc)) in enumerate(zip(en_f, bn_f)):
            if el != bl:
                err(where, f"code block {i + 1} is ```{bl} but ```{el} in English")
            elif el in CODE_LANGS and ec.strip() != bc.strip():
                err(where, f"code block {i + 1} (```{el}) differs from the English code - code is never translated")
    en_h = len(re.findall(r"^## ", en_body, re.M))
    bn_h = len(re.findall(r"^## ", bn_body, re.M))
    if en_h != bn_h:
        err(where, f"has {bn_h} '## ' sections, the English file has {en_h}")
    en_plain = len(FENCE.sub("", en_body))
    bn_plain = len(FENCE.sub("", bn_body))
    if en_plain > 400 and bn_plain < en_plain * min_ratio:
        err(where, f"translation is much shorter than the English text ({bn_plain} vs {en_plain} characters) - "
                   "something was left out")
    # an English paragraph left in the middle of the translation
    for para in re.split(r"\n\s*\n", FENCE.sub("", bn_body)):
        p = para.strip()
        if len(p) > 220 and not p.startswith(("|", "<", "!", "http")) and not BENGALI.search(p):
            warn(where, f"paragraph without any Bangla: {p[:70]!r}...")


def overlay_of(path):
    return path.with_name(path.stem + f".{LANG}" + path.suffix)


def is_overlay(path):
    return re.search(r"\.[a-z]{2}\.(yaml|md)$", path.name) is not None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default=None, help="only check files whose path contains this text")
    ap.add_argument("--missing", action="store_true", help="list every English file without an overlay")
    ap.add_argument("--require-all", action="store_true", help="treat a missing overlay as an error")
    args = ap.parse_args()

    groups = [
        ("track", [p for p in sorted(CUR.glob("*/track.yaml"))], "yaml"),
        ("lesson", [p for p in sorted(CUR.glob("*/lessons/**/*.md")) if not is_overlay(p)], "md"),
        ("challenge", [p for p in sorted(CUR.glob("*/challenges/*.yaml")) if not is_overlay(p)], "yaml"),
        ("project", [p for p in sorted(CUR.glob("*/projects/*.yaml")) if not is_overlay(p)], "yaml"),
        ("interview", [p for p in sorted((CUR / "interview").glob("*.yaml")) if not is_overlay(p)], "yaml"),
        ("resource", [p for p in sorted((CUR / "resources").glob("**/*.md")) if not is_overlay(p)], "md"),
        ("gamification", [CUR / "gamification.yaml"], "yaml"),
    ]
    coverage = {}
    missing = []
    known = set()
    for kind, files, fmt in groups:
        done = 0
        selected = [f for f in files if not args.only or args.only.replace("\\", "/") in rel(f)]
        for f in selected:
            o = overlay_of(f)
            known.add(o)
            if not o.exists():
                missing.append(rel(f))
                if args.require_all:
                    err(rel(f), "has no Bangla overlay")
                continue
            done += 1
            w = rel(o)
            if fmt == "yaml":
                base, over = load_yaml(f), load_yaml(o)
                if base is not None and over is not None:
                    check(base, over, SPECS[kind], w)
            else:
                (base, en_body), (over, bn_body) = front_matter(f), front_matter(o)
                if base is None or over is None:
                    continue
                check(base, over, SPECS[kind], w)
                check_body(en_body, bn_body, w)
        coverage[kind] = (done, len(selected))

    # overlays whose English file is gone
    for o in CUR.glob(f"**/*.{LANG}.*"):
        if o.suffix in (".yaml", ".md") and o not in known and (not args.only or args.only in rel(o)):
            base = o.with_name(o.name.replace(f".{LANG}.", "."))
            if not base.exists():
                err(rel(o), "translation without an English file")

    for line in warnings:
        print(line)
    for line in errors:
        print(line)
    if args.missing:
        for m in missing:
            print("MISSING", m)
    print()
    for kind, (done, total) in coverage.items():
        print(f"{kind:13} {done:4} / {total:4} translated")
    print(f"\n{len(errors)} error(s), {len(warnings)} warning(s), {len(missing)} file(s) without a translation")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
