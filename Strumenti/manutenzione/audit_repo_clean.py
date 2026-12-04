#!/usr/bin/env python3
"""REPO-CLEAN-01: read-only inventory; no deletion authorization is inferred."""
import argparse
import collections
import json
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])

def inventory():
    records = git("ls-tree", "-r", "-l", "-z", "HEAD").split(b"\0")
    files = {}
    for rec in filter(None, records):
        meta, name = rec.split(b"\t", 1)
        mode, kind, oid, size = meta.decode().split()
        if kind == "blob":
            files[name.decode("utf-8")] = {"blob": oid, "bytes": int(size)}
    return files

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    files = inventory()
    scopes = ("Gioco/Candidati/", "Atlante/Candidati/", "ModularizzazioneFase5/dist/")
    candidates = {p: d for p, d in files.items() if p.startswith(scopes) and p.lower().endswith(".html")}
    names = collections.defaultdict(list)
    for p in candidates:
        names[pathlib.PurePosixPath(p).name].append(p)
    # Exact basename matches include relative and absolute paths, including Markdown links.
    # This intentionally over-retains on ambiguity. Dynamic paths and globs need review.
    regex = re.compile(b"(?:" + b"|".join(re.escape(n.encode()) for n in sorted(names, key=len, reverse=True)) + b")")
    references = {p: {"operational": set(), "documentation": set(), "html": set()} for p in candidates}
    dynamic = []
    skipped = []
    read_errors = []
    suffixes = {".md", ".txt", ".json", ".yml", ".yaml", ".js", ".cjs", ".mjs", ".py", ".css", ".html", ".htmlpart", ".htmlfrag", ".jsfrag", ".sh", ".ps1", ".ini", ".toml"}
    for p in files:
        if p == "Strumenti/manutenzione/audit_repo_clean.py":
            continue
        suffix = pathlib.PurePosixPath(p).suffix.lower()
        if suffix not in suffixes:
            skipped.append(p)
            continue
        try:
            data = (ROOT / p).read_bytes()
        except OSError as exc:
            read_errors.append({"path": p, "error": str(exc)})
            continue
        category = "documentation" if suffix in {".md", ".txt"} else "html" if suffix == ".html" else "operational"
        for name in set(m.group().decode() for m in regex.finditer(data)):
            for target in names[name]:
                if p != target:
                    references[target][category].add(p)
        if category == "operational":
            for i, line in enumerate(data.splitlines(), 1):
                if (b".html" in line or b"Candidati" in line or b"dist/" in line or b"dist\\" in line) and (b"glob(" in line or b"rglob(" in line or b"*.html" in line or b"readdir" in line or b"listdir" in line or b"iterdir" in line or b"globSync" in line or b"find " in line or b"Get-ChildItem" in line):
                    dynamic.append({"path": p, "line": i, "excerpt": line[:260].decode("utf-8", "replace")})
    rows = []
    for p, d in sorted(candidates.items()):
        refs = {k: sorted(v) for k, v in references[p].items()}
        status = "RETAIN_OPERATIONAL" if refs["operational"] else "REVIEW_HTML_DEPENDENCY" if refs["html"] else "REVIEW_HISTORICAL_LINK" if refs["documentation"] else "REVIEW_NO_LITERAL_REFERENCE"
        rows.append({"path": p, **d, "status": status, "references": refs})
    summary = {}
    for row in rows:
        s = summary.setdefault(row["status"], {"files": 0, "bytes": 0})
        s["files"] += 1
        s["bytes"] += row["bytes"]
    result = {"commit": git("rev-parse", "HEAD").decode().strip(), "tracked_files": len(files), "tracked_bytes": sum(d["bytes"] for d in files.values()), "scope": scopes, "summary": summary, "dynamic_references": dynamic, "skipped_nontext": skipped, "read_errors": read_errors, "files": rows,
              "limitations": ["Literal reference inventory, not proof of dead code.", "Dynamic paths, directory discovery, external consumers, historical links and skipped files require review.", "No HTML may be deleted solely based on this classification."]}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({k: result[k] for k in ("commit", "tracked_files", "tracked_bytes", "summary", "read_errors")}, indent=2))
    print("Dynamic references:", len(dynamic), "Skipped nontext/unknown:", len(skipped))
    for row in rows:
        if row["status"] == "REVIEW_NO_LITERAL_REFERENCE":
            print("REVIEW", row["bytes"], row["path"])
    for row in dynamic:
        print("DYNAMIC", row["path"], row["line"], row["excerpt"])
    if read_errors:
        raise SystemExit("Incomplete inventory")
if __name__ == "__main__":
    main()
