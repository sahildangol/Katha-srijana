#!/usr/bin/env python3
"""Validate the reusable registry and guard against duplicate shared code.

FAIL (exit 1): duplicate registry name, missing path/purpose/keywords, the same exported
name defined in two shared files, or two near-identical shared files (≥85 % similar).
WARN: registry entries that look alike (same category, ≥60 % term overlap) and shared
code files with no registry entry. Run after every extraction:
    python3 scripts/check_registry.py
"""
from __future__ import annotations

import difflib
import itertools
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTRY = ROOT / "src/reusable/registry.json"
SHARED = [ROOT / "src/reusable", ROOT / "src/series"]
STOP = set("a an and or the of to with for in on by from as is are into each one two its it at per via".split())
EXPORT = re.compile(r"^export\s+(?:const|function|type|interface|class|enum)\s+([A-Za-z_]\w*)", re.M)


def terms(item: dict) -> set[str]:
    text = " ".join([item["name"].replace("-", " "), item.get("purpose", ""), " ".join(item.get("keywords", []))]).lower()
    return {w for w in re.findall(r"[a-z0-9]+", text) if w not in STOP and len(w) > 2}


def norm(path: Path) -> list[str]:
    lines = []
    for line in path.read_text(errors="ignore").splitlines():
        line = re.sub(r"//.*$", "", line).strip()
        if line and not line.startswith(("import ", "*", "/*")):
            lines.append(line)
    return lines


def main() -> int:
    data = json.loads(REGISTRY.read_text())
    items = data.get("items", [])
    errors: list[str] = []
    warns: list[str] = []
    seen: set[str] = set()
    for item in items:
        name = item.get("name", "")
        if name in seen:
            errors.append(f"duplicate registry name: {name}")
        seen.add(name)
        if not (ROOT / item.get("location", "")).exists():
            errors.append(f"missing path for {name}: {item.get('location')}")
        if not item.get("purpose"):
            errors.append(f"missing purpose for {name}")
        if not item.get("keywords"):
            errors.append(f"missing keywords for {name}")

    # registry entries that look alike
    for a, b in itertools.combinations(items, 2):
        if a.get("category") != b.get("category"):
            continue
        ta, tb = terms(a), terms(b)
        overlap = len(ta & tb) / max(1, min(len(ta), len(tb)))
        if overlap >= 0.6:
            warns.append(f"similar registry entries: {a['name']} ~ {b['name']} ({overlap:.0%} term overlap) — extend one instead of keeping both?")

    # shared code: duplicate exports, near-identical files, unregistered files
    files = [f for d in SHARED for f in d.rglob("*") if f.suffix in {".ts", ".tsx"} and f.name != "index.ts"]
    owners: dict[str, list[str]] = {}
    for f in files:
        for name in EXPORT.findall(f.read_text(errors="ignore")):
            owners.setdefault(name, []).append(str(f.relative_to(ROOT)))
    for name, where in sorted(owners.items()):
        if len(where) > 1:
            errors.append(f"export `{name}` defined in {len(where)} shared files: {', '.join(where)} — keep one, import it elsewhere")
    bodies = {f: norm(f) for f in files}
    for a, b in itertools.combinations(files, 2):
        la, lb = bodies[a], bodies[b]
        if min(len(la), len(lb)) < 15 or max(len(la), len(lb)) > 2.5 * min(len(la), len(lb)):
            continue
        ratio = difflib.SequenceMatcher(None, la, lb, autojunk=False).ratio()
        if ratio >= 0.85:
            errors.append(f"near-identical shared files ({ratio:.0%}): {a.relative_to(ROOT)} ~ {b.relative_to(ROOT)}")
    registered = {str((ROOT / i["location"]).resolve()) for i in items}
    for f in files:
        if str(f.resolve()) not in registered:
            warns.append(f"unregistered shared file: {f.relative_to(ROOT)} — add a registry line or fold it into a registered module")

    for w in warns:
        print(f"WARN {w}")
    if errors:
        print("FAIL")
        for e in errors:
            print(f"- {e}")
        return 1
    print(f"PASS: {len(items)} registry items, {len(files)} shared code files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
