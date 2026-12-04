#!/usr/bin/env python3
"""Apply a bounded, reviewed lot B1 on the maintenance branch only."""
import collections,json,pathlib,re,subprocess,urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[2]
BRANCH="maintenance/repo-clean-01"
REPO="Mackfy1/mio-civ-le-prime-lune"
def git(*a):
    return subprocess.check_output(["git","-C",str(ROOT),*a],text=True).strip()
def fail(msg):
    raise SystemExit(msg)
def link(base,p):
    return "https://github.com/"+REPO+"/blob/"+base+"/"+urllib.parse.quote(p,safe="/")
def main():
    plan=json.loads((ROOT/"Strumenti/manutenzione/repo_clean_b1_plan.json").read_text())
    base=plan["base"]; planner=plan["planner"]
    if git("branch","--show-current")!=BRANCH or git("rev-parse","HEAD^")!=planner or git("status","--porcelain"):
        fail("Unexpected branch, parent or worktree")
    start=git("rev-parse","HEAD")
    if git("ls-remote","origin","refs/heads/"+BRANCH).split()[0]!=start:
        fail("Remote head moved")
    rows=plan["rows"]
    if len(rows)!=118 or sum(x["bytes"] for x in rows)!=150052186 or len({x["path"] for x in rows})!=118:
        fail("Unapproved plan")
    accepted=[]; rejected=[]; docs={}
    linklike=re.compile(r"\]\s*\(|^\s*\[[^\]]+\]:|<\s*(a|img)\b|href\s*=|src\s*=|https?://|<[^>]*\.html[^>]*>",re.I)
    for row in rows:
        p=row["path"]; file=ROOT/p
        if not p.startswith(("Gioco/Candidati/","Atlante/Candidati/")) or not p.endswith(".html") or not file.is_file():
            fail("Unexpected candidate "+p)
        if file.stat().st_size!=row["bytes"] or git("hash-object",p)!=row["blob"] or git("rev-parse",base+":"+p)!=row["blob"]:
            fail("Blob identity mismatch "+p)
        reason=None
        for d in row["docs"]:
            name=d["doc"]
            if not name.startswith(("Documentazione/Candidati/","Gioco/Candidati/","Atlante/Candidati/")) or not name.endswith(".md") or name.endswith("/README.md"):
                fail("Unexpected historical document "+name)
            raw=(ROOT/name).read_bytes()
            if git("hash-object",name)!=git("rev-parse",planner+":"+name):
                fail("Document identity mismatch "+name)
            s=raw.decode("utf-8")
            docs[name]=raw
            matching=[line for line in s.splitlines() if file.name in line]
            if not matching or d["links"] or any(linklike.search(line) for line in matching):
                reason="Possible link or unresolved mention in "+name
                break
        if reason: rejected.append({"path":p,"reason":reason})
        else: accepted.append(row)
    if not accepted: fail("Nothing eligible")
    bydoc=collections.defaultdict(list)
    for row in accepted:
        for d in row["docs"]: bydoc[d["doc"]].append(row)
    for d,xx in bydoc.items():
        note="\n\n---\n\n**Archivio storico REPO-CLEAN-01 (lotto B1).** Gli HTML citati in questo rapporto sono conservati nel commit storico; il testo originale del collaudo rimane invariato.\n\n"
        note+="\n".join("- ["+pathlib.PurePosixPath(x["path"]).name+"]("+link(base,x["path"])+")" for x in xx)+"\n"
        (ROOT/d).write_bytes(docs[d]+note.encode("utf-8"))
    for row in accepted: (ROOT/row["path"]).unlink()
    total=sum(x["bytes"] for x in accepted)
    report=ROOT/"docs/audit/REPO-CLEAN-01.md"
    extra="\n## RC.4 — Lotto B1 (rapporti storici riconciliati)\nPiano: [run 47394877210](https://github.com/"+REPO+"/actions/runs/47394877210), commit `"+planner+"`. "+str(len(accepted))+" HTML di Gioco/Atlante Candidati, "+str(total)+" byte. "+str(len(bydoc))+" rapporti storici annotati in appendice con link immutabili ai file; testo precedente preservato byte per byte. Riferimenti operativi, dist modulari, documenti canonici e possibili collegamenti non riconciliati esclusi. Rimozioni reversibili dal commit base. Gate dopo modifica richiesto; riferimenti esterni o costruiti dinamicamente non dimostrati assenti.\n\n| Percorso storico | Byte | Git blob |\n|---|---:|---|\n"
    extra+="\n".join("| ["+x["path"]+"]("+link(base,x["path"])+") | "+str(x["bytes"])+" | `"+x["blob"]+"` |" for x in accepted)+"\n"
    extra+="\nEsclusi dal lotto per ulteriore prudenza: "+str(len(rejected))+".\n"+"\n".join("- "+x["path"]+": "+x["reason"] for x in rejected)+"\n"
    extra+="\n## RC.3/RC.5 — Inventario remoto (sola lettura)\nAl run sopra: 114 branch totali, 58 raggiungibili da main/candidate e non protetti/aperti/speciali, 56 preservati; 1.085 artefatti (269.959.549 byte), 141 da riesaminare (93.757.872 byte), cache 0. La raggiungibilità non prova l'assenza di riferimenti al nome del ramo; i candidati artefatti non sono autorizzati alla cancellazione automatica. Nessuna cancellazione remota eseguita.\n"
    with report.open("ab") as f: f.write(extra.encode("utf-8"))
    expected={x["path"]:"D" for x in accepted}
    expected.update({d:"M" for d in bydoc})
    expected["docs/audit/REPO-CLEAN-01.md"]="M"
    actual={p:status for status,p in (line.split("\t",1) for line in git("diff","--name-status","--no-renames").splitlines())}
    if actual!=expected: fail("Unexpected diff")
    print("B1_APPLIED",json.dumps({"removed":len(accepted),"bytes":total,"reports":len(bydoc),"rejected":rejected},ensure_ascii=False))
if __name__=="__main__": main()
