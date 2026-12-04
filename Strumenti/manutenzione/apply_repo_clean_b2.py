#!/usr/bin/env python3
"""Apply only the B2 review plan, preserving milestone builds and ambiguous links."""
import collections,json,pathlib,re,subprocess,urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[2]
BRANCH="maintenance/repo-clean-01"
REPO="Mackfy1/mio-civ-le-prime-lune"
def git(*a):
    return subprocess.check_output(["git","-C",str(ROOT),*a],text=True).strip()
def fail(msg): raise SystemExit(msg)
def link(base,p): return "https://github.com/"+REPO+"/blob/"+base+"/"+urllib.parse.quote(p,safe="/")
def main():
    plan=json.loads((ROOT/"Strumenti/manutenzione/repo_clean_b2_plan.json").read_text())
    base=plan["base"]; planner=plan["planner"]
    start=git("rev-parse","HEAD")
    if git("branch","--show-current")!=BRANCH or git("rev-parse","HEAD^")!=planner or git("status","--porcelain"):
        fail("Unexpected branch, parent or worktree")
    if git("ls-remote","origin","refs/heads/"+BRANCH).split()[0]!=start: fail("Remote head moved")
    rows=plan["rows"]
    if len(rows)!=41 or sum(x["bytes"] for x in rows)!=136534641 or len({x["path"] for x in rows})!=41: fail("Unapproved plan")
    accepted=[]; rejected=[]; docs={}
    linklike=re.compile(r"\]\s*\(|^\s*\[[^\]]+\]:|<\s*(a|img)\b|href\s*=|src\s*=|https?://|<[^>]*\.html[^>]*>",re.I)
    for row in rows:
        p=row["path"]; file=ROOT/p
        if not p.startswith(("Gioco/Candidati/","Atlante/Candidati/","ModularizzazioneFase5/dist/")) or not p.endswith(".html") or not file.is_file(): fail("Unexpected candidate "+p)
        if file.stat().st_size!=row["bytes"] or git("hash-object",p)!=row["blob"] or git("rev-parse",base+":"+p)!=row["blob"]: fail("Blob identity mismatch "+p)
        if row["retain"]:
            rejected.append({"path":p,"reason":"checkpoint di fase conservato prudenzialmente"}); continue
        reason=None
        for name in row["docs"]:
            if not (name.startswith(("Documentazione/Candidati/","Gioco/Candidati/","Atlante/Candidati/","docs/collaudi/")) or name=="Documentazione/REGISTRO_MODIFICHE.md") or not name.endswith(".md") or name.endswith("/README.md"):
                reason="documento canonico o fuori perimetro: "+name; break
            raw=(ROOT/name).read_bytes()
            if git("hash-object",name)!=git("rev-parse",planner+":"+name): fail("Document identity mismatch "+name)
            s=raw.decode("utf-8"); docs[name]=raw
            matching=[line for line in s.splitlines() if file.name in line]
            if not matching or any(linklike.search(line) for line in matching):
                reason="possibile collegamento da riconciliare in "+name; break
        if reason: rejected.append({"path":p,"reason":reason})
        else: accepted.append(row)
    if not accepted: fail("Nothing eligible")
    bydoc=collections.defaultdict(list)
    for row in accepted:
        for d in row["docs"]: bydoc[d].append(row)
    for d,xx in bydoc.items():
        note="\n\n---\n\n**Archivio storico REPO-CLEAN-01 (lotto B2).** Gli HTML citati in questo documento sono recuperabili nel commit storico; il testo originale rimane invariato.\n\n"
        note+="\n".join("- ["+pathlib.PurePosixPath(x["path"]).name+"]("+link(base,x["path"])+")" for x in xx)+"\n"
        (ROOT/d).write_bytes(docs[d]+note.encode("utf-8"))
    for row in accepted: (ROOT/row["path"]).unlink()
    total=sum(x["bytes"] for x in accepted)
    report=ROOT/"docs/audit/REPO-CLEAN-01.md"
    tick=chr(96)
    extra="\n## RC.4 — Lotto B2 (archivio dei candidati storici residui)\nPiano: [run 47397795399](https://github.com/"+REPO+"/actions/runs/47397795399), commit "+tick+planner+tick+". "+str(len(accepted))+" HTML rimossi, "+str(total)+" byte; "+str(len(bydoc))+" documenti annotati. Testo precedente preservato byte per byte. Checkpoint di fase e riferimenti ambigui conservati; nessuna rimozione dei 75 HTML operativi. Nessuna modifica runtime, manifest o test. Gate prima della pubblicazione richiesto.\n\n| Percorso storico | Byte | Git blob |\n|---|---:|---|\n"
    extra+="\n".join("| ["+x["path"]+"]("+link(base,x["path"])+") | "+str(x["bytes"])+" | "+tick+x["blob"]+tick+" |" for x in accepted)+"\n"
    extra+="\nConservati dopo riesame: "+str(len(rejected))+".\n"+"\n".join("- "+x["path"]+": "+x["reason"] for x in rejected)+"\n"
    with report.open("ab") as f: f.write(extra.encode("utf-8"))
    expected={x["path"]:"D" for x in accepted}
    expected.update({d:"M" for d in bydoc});expected["docs/audit/REPO-CLEAN-01.md"]="M"
    actual={p:status for status,p in (line.split("\t",1) for line in git("diff","--name-status","--no-renames").splitlines())}
    if actual!=expected: fail("Unexpected diff")
    print("B2_APPLIED",json.dumps({"removed":len(accepted),"bytes":total,"reports":len(bydoc),"rejected":rejected},ensure_ascii=False))
if __name__=="__main__": main()
