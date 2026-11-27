#!/usr/bin/env python3
"""Read-only TEST-01C.1 inventory, evidence and drift validator. Standard library only."""
import argparse
import ast
import copy
import hashlib
import json
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[2]
REGISTRY = ROOT / "docs/collaudi/registro-test.json"
SCRIPT = re.compile(r"(?:^|/)(?:test[^/]*|audit[^/]*|browser_probe[^/]*)\.(?:py|cjs|mjs|js)$")
HISTORICAL = re.compile(r"^Test/Candidati/(?:COLLAUDO_|REGRESSIONE_|SIMULAZIONE_)[^/]+\.(?:py|cjs|mjs|js)$")
EXPLICIT_CHECKS = {"Strumenti/verifica_base.py", "docs/collaudi/analizza-registro.py", "docs/collaudi/classifica-modifiche.py", "docs/collaudi/seleziona-test.py", "docs/collaudi/certifica-narrativa.py", "docs/collaudi/certifica-differenziale.py", "docs/collaudi/esegui-piano.py", "docs/collaudi/valida-c5.py"}
WORKFLOW = re.compile(r"^\.github/workflows/[^/]+\.ya?ml$")
SOURCE_EXT = {".py", ".js", ".cjs", ".mjs", ".jsfrag", ".htmlpart", ".cssfrag", ".json", ".yml", ".yaml"}
SCOPES = {
    "ricerca": r"TechnologyEngine|TechnologyAttemptEngine|ProjectCenter|ricerca03|technologyProgress",
    "conservazione": r"FoodLotEngine|FoodCompositionEngine|salatura|preservation|essiccazione",
    "persistenza": r"SaveManager|PersistenceFlow|IndexedDB|localStorage|journal|save01|save02",
    "territorio": r"Expedition|Territor|migrazione|relocate",
    "lavoro": r"CivEngine|WorkCohorts|effectivePriorities|constructionDetails",
    "eventi": r"EventLab|pendingEventData|resolveEvent|unifiedCatalog",
    "atlante": r"AtlasStudio|MioCivTecnologieStudio|atlasFrame|atlante",
    "dev": r"devMode|MioCivEventTestV5|developer|DEV\b",
    "interfaccia": r"document\.|page\.|locator\(|render[A-Z]|querySelector",
    "build": r"compile_html|manifest\.json|audit_dipendenze|build_pipeline",
}
BROWSER = re.compile(r"playwright|puppeteer|selenium|chromium|chrome[-_ ]|browser_probe|--headless|CDP", re.I)
COMMAND = re.compile(r"(?<![\w.-])(python(?:3(?:\.\d+)?)?|node)\s+(?:['\"])?([\w./-]+\.(?:py|cjs|mjs|js))(?:['\"])?(?=\s|$|[;&|)])")

def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])

def read(path):
    return (ROOT / path).read_text(encoding="utf-8")

def discover(paths):
    return ({p for p in paths if SCRIPT.search(p) or HISTORICAL.fullmatch(p) or p in EXPLICIT_CHECKS},
            {p for p in paths if WORKFLOW.fullmatch(p)})

def domain(path):
    if path.startswith("ModularizzazioneFase5/"):
        return "fase5"
    if path.startswith(("Modularizzazione/", "Test/Candidati/")) or path == "Strumenti/verifica_base.py":
        return "storico"
    if path.startswith("docs/collaudi/"):
        return "infrastruttura"
    if path.startswith("Strumenti/LaboratorioRicerca/"):
        return "laboratorio"
    return "altro"

def stable_id(path):
    return domain(path) + "." + PurePosixPath(path).stem

def conservative_dependencies(path):
    d = domain(path)
    return {
        "fase5": ["ModularizzazioneFase5/**", "Strumenti/LaboratorioRicerca/**"],
        "laboratorio": ["Strumenti/LaboratorioRicerca/**", "ModularizzazioneFase5/**"],
        "storico": ["Modularizzazione/**", "Test/**", "Gioco/**", "Atlante/**", "MANIFEST.json"],
        "infrastruttura": ["docs/collaudi/**", ".github/workflows/**", "docs/specifiche/TEST-01.md"],
    }.get(d, ["**"])

def workflow_evidence(path, body, paths, basenames):
    # This is deliberately lexical, not a YAML or shell interpreter. Never execute commands.
    evidence = []
    cwd = "."
    for lineno, line in enumerate(body.splitlines(), 1):
        if re.match(r"\s*-\s+(?:name|uses|run|id):", line):
            cwd = "."
        match = re.match(r"\s*working-directory:\s*['\"]?([\w./-]+)['\"]?\s*$", line)
        if match:
            cwd = match.group(1)
        for match in COMMAND.finditer(line):
            command_path = match.group(2)
            candidate = str(PurePosixPath(cwd) / command_path)
            if candidate in paths:
                resolved, confidence = [candidate], "literal_path"
            elif command_path in paths:
                resolved, confidence = [command_path], "root_path_candidate"
            else:
                resolved = basenames.get(PurePosixPath(command_path).name, [])
                confidence = "basename_only"
            evidence.append({
                "workflow": path, "line": lineno, "cwd_hint": cwd,
                "command_fragment": match.group(0), "paths": sorted(resolved),
                "confidence": confidence,
            })
    return evidence

def analyze_source(path, body, basenames, paths):
    literals = set()
    for token in re.findall(r"[\w./-]+\.(?:py|jsfrag|htmlpart|cssfrag|json|cjs|mjs|js)", body):
        if token in paths:
            literals.add(token)
        else:
            literals.update(basenames.get(PurePosixPath(token).name, []))
    literals.discard(path)
    imports = []
    syntax_error = None
    if path.endswith(".py"):
        try:
            for node in ast.walk(ast.parse(body, filename=path)):
                if isinstance(node, ast.Import):
                    imports.extend(a.name for a in node.names)
                elif isinstance(node, ast.ImportFrom):
                    imports.append("." * node.level + (node.module or ""))
        except SyntaxError as exc:
            syntax_error = str(exc)
    local_imports = set()
    for module in imports:
        name = module.lstrip(".").split(".")[0]
        if name:
            sibling = str(PurePosixPath(path).parent / (name + ".py"))
            if sibling in paths and sibling != path:
                local_imports.add(sibling)
    return {
        "literal_dependency_candidates": sorted(literals),
        "local_import_candidates": sorted(local_imports),
        "python_imports": sorted(set(imports)),
        "scope_signals": [k for k, pattern in SCOPES.items() if re.search(pattern, body, re.I)],
        "browser_signal": "referenced" if BROWSER.search(body) else "not_detected",
        "compiled_candidate_signal": bool(re.search(r"compile_html|manifest\.json|dist/|build\.py", body)),
        "python_syntax_error": syntax_error,
    }

def validate(registry, tests, workflows, tracked_paths_for_validation=None):
    tracked_paths_for_validation = set(tracked_paths_for_validation or tests | workflows)
    errors = []
    entries = registry["entries"]
    ids, paths = Counter(e["id"] for e in entries), Counter(e["path"] for e in entries)
    wfpaths = Counter(e["path"] for e in registry["workflows"])
    for label, counts in [("test id", ids), ("test path", paths), ("workflow path", wfpaths)]:
        errors.extend("duplicate " + label + ": " + k for k, v in counts.items() if v != 1)
    for label, actual, recorded in [("test", tests, set(paths)), ("workflow", workflows, set(wfpaths))]:
        errors.extend("unregistered " + label + ": " + p for p in sorted(actual - recorded))
        errors.extend("missing " + label + ": " + p for p in sorted(recorded - actual))
    for e in entries:
        if e["id"] != stable_id(e["path"]):
            errors.append("unstable id: " + e["path"])
        for dep in e.get("dependencies", {}).get("direct", []):
            if dep not in tests and dep not in tracked_paths_for_validation:
                errors.append("missing declared direct dependency: " + e["id"] + " -> " + dep)
        if e.get("selection_eligible"):
            errors.append("adaptive exclusion not authorized in C.1: " + e["id"])
    return errors

def refresh(registry, tests, workflows):
    result = copy.deepcopy(registry)
    old = {e["path"]: e for e in registry["entries"]}
    result["entries"] = [
        old.get(p, {
            "id": stable_id(p), "path": p, "domain": domain(p),
            "scope_hint": PurePosixPath(p).stem, "scope_status": "inventory_only",
            "command": None, "workflow_commands": [], "browser": None,
            "minimum_level": 4,
            "dependencies": {"direct": [p], "indirect": conservative_dependencies(p),
                             "status": "conservative_unreviewed"},
            "efg_requirement_candidates": [], "duration_observed": None,
            "selection_eligible": False,
        }) for p in sorted(tests)
    ]
    previous = {e["path"]: e for e in registry["workflows"]}
    result["workflows"] = [previous.get(p, {"path": p, "source_inspected": False,
                                               "status": "inventory_only"}) for p in sorted(workflows)]
    return result

def self_test():
    paths = {"ModularizzazioneFase5/tools/test_x.py", ".github/workflows/x.yml",
             "ModularizzazioneFase5/src/x.jsfrag"}
    tests, workflows = discover(paths)
    assert len(tests) == len(workflows) == 1
    assert discover({"Test/Candidati/COLLAUDO_X.cjs", "Strumenti/verifica_base.py", "docs/collaudi/analizza-registro.py"})[0] == {"Test/Candidati/COLLAUDO_X.cjs", "Strumenti/verifica_base.py", "docs/collaudi/analizza-registro.py"}
    registry = refresh({"entries": [], "workflows": []}, tests, workflows)
    assert not validate(registry, tests, workflows)
    assert validate(registry, tests | {"test_new.py"}, workflows)
    assert validate(registry, set(), workflows)
    dup = copy.deepcopy(registry)
    dup["entries"].append(dup["entries"][0])
    assert validate(dup, tests, workflows)
    basenames = defaultdict(list)
    for p in paths:
        basenames[PurePosixPath(p).name].append(p)
    evidence = workflow_evidence(".github/workflows/x.yml",
        "      - name: test\n        working-directory: ModularizzazioneFase5\n        run: python3 tools/test_x.py\n",
        paths, basenames)
    assert evidence[0]["paths"] == ["ModularizzazioneFase5/tools/test_x.py"]
    sig = analyze_source("test_x.py", "import playwright\nx = 'x.jsfrag'\n", basenames, paths)
    assert sig["browser_signal"] == "referenced" and sig["python_imports"] == ["playwright"]
    assert sig["literal_dependency_candidates"] == ["ModularizzazioneFase5/src/x.jsfrag"]
    assert analyze_source("bad.py", "def (", basenames, paths)["python_syntax_error"]
    assert not registry["entries"][0]["selection_eligible"]
    print("PASS self-test: discovery, drift, duplicates, commands, dependencies, syntax, safe default")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=Path("test01-evidence"))
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--emit-evidence", action="store_true", help="Emit compact per-entry evidence for the C.1 registry review")
    args = parser.parse_args()
    self_test()
    if args.self_test:
        return 0
    paths = set(git("ls-files", "-z").decode("utf-8").strip("\0").split("\0"))
    tests, workflows = discover(paths)
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    errors = validate(registry, tests, workflows, paths)
    basenames = defaultdict(list)
    for p in sorted(paths):
        if PurePosixPath(p).suffix in SOURCE_EXT:
            basenames[PurePosixPath(p).name].append(p)
    evidence, scan_errors = [], []
    for p in sorted(workflows):
        try:
            evidence.extend(workflow_evidence(p, read(p), paths, basenames))
        except (OSError, UnicodeError) as exc:
            scan_errors.append({"path": p, "error": str(exc)})
    by_path = defaultdict(list)
    for item in evidence:
        for p in item["paths"]:
            by_path[p].append(item)
    proposed = refresh(registry, tests, workflows)
    for e in proposed["entries"]:
        p = e["path"]
        try:
            e["static_evidence"] = analyze_source(p, read(p), basenames, paths)
            e["source_sha256"] = hashlib.sha256((ROOT / p).read_bytes()).hexdigest()
        except (OSError, UnicodeError) as exc:
            scan_errors.append({"path": p, "error": str(exc)})
        e["workflow_evidence"] = by_path[p]
        e["selection_eligible"] = False
    for w in proposed["workflows"]:
        w["lexical_scan"] = "error" if any(e["path"] == w["path"] for e in scan_errors) else "complete"
    known_generated = registry.get("generated_checks", [])
    generated_evidence = []
    remaining_unresolved = []
    for item in evidence:
        if item["paths"]:
            continue
        match = next((g for g in known_generated if
                      g["workflow"] == item["workflow"] and
                      g["command_fragment"] == item["command_fragment"]), None)
        if match and match["template_path"] in paths and match["generated_path"] not in paths:
            workflow_body = read(match["workflow"])
            if match["template_path"] in workflow_body and match["generated_path"] in workflow_body:
                generated_evidence.append(item)
                continue
        remaining_unresolved.append(item)
    proposed["status"] = "static_evidence_only_not_adaptive"
    proposed["analyzed_commit"] = git("rev-parse", "HEAD").decode().strip()
    report = {
        "commit": proposed["analyzed_commit"], "tracked_files": len(paths),
        "tests": len(tests), "workflows": len(workflows),
        "tests_with_workflow_evidence": sum(bool(e["workflow_evidence"]) for e in proposed["entries"]),
        "browser_references": sum(e.get("static_evidence", {}).get("browser_signal") == "referenced" for e in proposed["entries"]),
        "drift_errors": errors, "scan_errors": scan_errors,
        "unresolved_commands": remaining_unresolved,
        "documented_generated_commands": generated_evidence,
        "python_syntax_errors": [e["path"] for e in proposed["entries"]
                                 if e.get("static_evidence", {}).get("python_syntax_error")],
        "shared_local_import_candidates": dict(Counter(
            p for e in proposed["entries"] for p in e.get("static_evidence", {}).get("local_import_candidates", []))),
        "source_changed_since_recorded_evidence": [e["path"] for e in proposed["entries"]
            if next((old.get("source_sha256") for old in registry["entries"] if old["path"] == e["path"]), None)
            not in (None, e.get("source_sha256"))],
        "scope": "Lexical evidence and Python AST imports only; dynamic dependencies and inline shell require review. No adaptive exclusions.",
    }
    args.out.mkdir(parents=True, exist_ok=True)
    for name, obj in [("report.json", report), ("registro-proposto.json", proposed)]:
        (args.out / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k != "unresolved_commands"}, ensure_ascii=False, indent=2))
    print("Unresolved command fragments:", len(report["unresolved_commands"]))
    if args.emit_evidence:
        for e in proposed["entries"]:
            print("TEST01_C1_ENTRY " + json.dumps({k: e[k] for k in ("id", "path", "static_evidence", "workflow_evidence", "source_sha256") if k in e}, ensure_ascii=False, separators=(",", ":")))
        print("TEST01_C1_META " + json.dumps({"commit": report["commit"], "tests": report["tests"], "workflows": report["workflows"], "scan_errors": report["scan_errors"], "drift_errors": report["drift_errors"], "unresolved_commands": report["unresolved_commands"], "documented_generated_commands": report["documented_generated_commands"], "python_syntax_errors": report["python_syntax_errors"], "shared_local_import_candidates": report["shared_local_import_candidates"]}, ensure_ascii=False, separators=(",", ":")))
    return int(bool(errors or scan_errors or report["python_syntax_errors"]))

if __name__ == "__main__":
    raise SystemExit(main())
