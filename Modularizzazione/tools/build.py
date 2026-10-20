#!/usr/bin/env python3
"""Ricostruisce i due HTML autonomi mantenendo invariati tutti i byte dei sorgenti."""
import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIGS = ("config/gioco.json", "config/atlante.json")

def read_relative(relative):
    if not isinstance(relative, str) or relative.startswith("/"):
        raise ValueError("Percorso non valido: " + repr(relative))
    path = (ROOT / relative).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
        raise ValueError("Percorso non consentito/mancante: " + relative)
    return path.read_bytes()

def git_blob_sha(data):
    header = ("blob " + str(len(data))).encode("ascii") + b"\0"
    return hashlib.sha1(header + data).hexdigest()

def section_bytes(section):
    if "catalog" not in section:
        return b"".join(read_relative(path) for path in section["files"])
    spec = section["catalog"]
    canonical = json.loads(read_relative(spec["source"]).decode("utf-8"))
    excluded = set(spec.get("exclude_ids", []))
    existing = {e["id"] for e in canonical["events"]}
    if excluded - existing:
        raise ValueError("Esclusioni eventi inesistenti: " + repr(excluded - existing))
    if len(existing) != len(canonical["events"]):
        raise ValueError("ID duplicato nel catalogo canonico")
    result = {"schema": spec["schema"], "version": spec["version"],
              "events": [e for e in canonical["events"] if e["id"] not in excluded]}
    return json.dumps(result, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

def generate(config):
    template = read_relative(config["template"]).decode("utf-8")
    for section in config["sections"]:
        marker = section["marker"]
        if not isinstance(marker, str) or template.count(marker) != 1:
            raise ValueError("Segnaposto assente o duplicato: " + repr(marker))
        joined = section_bytes(section)
        template = template.replace(marker, joined.decode("utf-8"), 1)
    if "__MIOCIV_" in template:
        raise ValueError("Segnaposto non risolto")
    return template.encode("utf-8")

def main():
    parser = argparse.ArgumentParser(description="Build lossless di Mio Civ e Atlante")
    parser.add_argument("--check", action="store_true", help="verifica senza scrivere")
    parser.add_argument("--allow-changes", action="store_true",
                        help="consente modifiche intenzionali rispetto alla candidata congelata")
    parser.add_argument("--out-dir", type=Path,
                        help="directory di output alternativa (solo basename dei due HTML)")
    args = parser.parse_args()
    for name in CONFIGS:
        config = json.loads(read_relative(name).decode("utf-8"))
        data = generate(config)
        actual = git_blob_sha(data)
        expected = config["base"]["git_blob_sha"]
        size = config["base"]["bytes"]
        identical = (actual == expected and len(data) == size)
        if not identical and not args.allow_changes:
            raise ValueError(config["name"] + ": la build non coincide con la base congelata: "
                             + actual + " / " + str(len(data)) + " byte")
        target = ((args.out_dir / Path(config["output"]).name)
                  if args.out_dir is not None else ROOT / config["output"])
        if args.check:
            if not target.is_file() or target.read_bytes() != data:
                raise ValueError(config["name"] + ": file dist assente o diverso da quello generato: "
                                 + str(target))
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        status = "IDENTICO" if identical else "MODIFICATO (autorizzato)"
        print("PASS " + config["name"] + " " + status + " blob=" + actual
              + " bytes=" + str(len(data)) + " -> " + str(target))
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, OSError, UnicodeError, KeyError, json.JSONDecodeError) as exc:
        print("FAIL: " + str(exc), file=sys.stderr)
        sys.exit(1)
