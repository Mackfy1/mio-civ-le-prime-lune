#!/usr/bin/env python3
"""Read-only final maintenance review. No remote deletion."""
import collections, json, pathlib, re, subprocess, sys
from datetime import datetime, timezone, timedelta
ROOT=pathlib.Path(__file__).resolve().parents[2]
REPO="Mackfy1/mio-civ-le-prime-lune"
BASE="fdbfe9f2c449adc76a4ef59fe1fed02058cc038a"
def git(*a): return subprocess.check_output(["git","-C",str(ROOT),*a])
def gh(endpoint):
    return json.loads(subprocess.check_output(["gh","api",endpoint]))
def pages(endpoint,key=None):
    raw=json.loads(subprocess.check_output(["gh","api","--paginate","--slurp",endpoint]))
    return [x for page in raw for x in (page if key is None else page[key])]
def is_ancestor(a,b):
    return subprocess.run(["git","-C",str(ROOT),"merge-base","--is-ancestor",a,b],capture_output=True).returncode==0
def main():
    inv=json.loads(pathlib.Path(sys.argv[1]).read_text())
    out=pathlib.Path(sys.argv[2])
    rows=[]
    for row in inv["files"]:
        if row["status"]!="REVIEW_HISTORICAL_LINK": continue
        p=row["path"]; refs=row["references"]["documentation"]
        snippets=[]
        for d in refs:
            for n,line in enumerate((ROOT/d).read_text(encoding="utf-8").splitlines(),1):
                if pathlib.PurePosixPath(p).name in line:
                    snippets.append({"doc":d,"line":n,"text":line[:450]})
        rows.append({**row,"snippets":snippets})
        print("B2_ROW",json.dumps({"path":p,"bytes":row["bytes"],"docs":refs,"snippets":snippets[:4]},ensure_ascii=False,separators=(",",":")))
    print("B2_SUMMARY",json.dumps({"count":len(rows),"bytes":sum(x["bytes"] for x in rows)}))
    branch_plan=[]
    for line in (ROOT/"docs/audit/REPO-CLEAN-01-BRANCH.md").read_text().splitlines():
        m=re.match(r"^\| "+chr(96)+r"([^"+chr(96)+r"]+)"+chr(96)+r" \| \[([a-f0-9]{40})\]",line)
        if m: branch_plan.append({"branch":m.group(1),"sha":m.group(2)})
    if len(branch_plan)!=58: raise SystemExit("Unexpected prior plan")
    branches=pages("repos/"+REPO+"/branches?per_page=100")
    prs=pages("repos/"+REPO+"/pulls?state=open&per_page=100")
    active={x[k]["ref"] for x in prs for k in ("head","base")}
    heads={x["name"]:x for x in branches}
    protected={"main","candidate/ui-01","maintenance/repo-clean-01"}
    candidate_names={x["branch"] for x in branch_plan}
    # Search all distinct text blobs at all current branch tips, not just maintenance.
    # Exclude maintenance inventory itself, which intentionally mentions branch names.
    suffixes={".md",".txt",".json",".yaml",".yml",".py",".js",".cjs",".mjs",".sh",".ps1",".toml",".ini",".htmlpart",".htmlfrag",".jsfrag",".css"}
    blobs=collections.defaultdict(list); unresolved=[]
    for n,b in heads.items():
        sha=b["commit"]["sha"]
        try: tree=git("ls-tree","-r","-z",sha)
        except subprocess.CalledProcessError:
            unresolved.append(n); continue
        for line in filter(None,tree.split(b"\0")):
            meta,p=line.split(b"\t",1); mode,kind,oid=meta.decode().split(); p=p.decode("utf-8")
            if kind!="blob" or pathlib.PurePosixPath(p).suffix.lower() not in suffixes: continue
            if p.startswith(("Strumenti/manutenzione/","docs/audit/REPO-CLEAN-01",".github/workflows/repo-clean-01")): continue
            blobs[oid].append((n,p))
    name_regex=re.compile(b"|".join(re.escape(x.encode()) for x in sorted(candidate_names,key=len,reverse=True)))
    refs=collections.defaultdict(set); runids=set()
    proc=subprocess.Popen(["git","-C",str(ROOT),"cat-file","--batch"],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    for oid,locations in blobs.items():
        proc.stdin.write((oid+"\n").encode());proc.stdin.flush()
        header=proc.stdout.readline().split()
        if len(header)!=3: raise SystemExit("Missing blob "+oid)
        size=int(header[2]); data=proc.stdout.read(size); proc.stdout.read(1)
        for hit in {m.group().decode() for m in name_regex.finditer(data)}:
            for n,p in locations:
                if n!=hit: refs[hit].add(p)
        runids.update(int(m) for m in re.findall(rb"(?<!\d)\d{10,12}(?!\d)",data))
    proc.stdin.close();proc.wait()
    # Read-only review of existing workflow run names/status; no deletion based on names alone.
    eligible=[]; retained=[]
    for row in branch_plan:
        n=row["branch"]; sha=row["sha"]; b=heads.get(n)
        reasons=[]
        if b is None or b["commit"]["sha"]!=sha: reasons.append("moved or absent")
        if n in protected or n in active or (b and b.get("protected")): reasons.append("protected or PR")
        if refs[n]: reasons.append("reference in another branch")
        if not any(is_ancestor(sha,heads[x]["commit"]["sha"]) for x in ("main","candidate/ui-01")): reasons.append("not reachable")
        if unresolved: reasons.append("incomplete branch scan")
        if reasons: retained.append({**row,"reasons":reasons,"refs":sorted(refs[n])[:12]})
        else: eligible.append(row)
    for row in eligible: print("FINAL_BRANCH",json.dumps(row,separators=(",",":")))
    for row in retained: print("RETAIN_BRANCH",json.dumps(row,ensure_ascii=False,separators=(",",":")))
    print("FINAL_BRANCH_SUMMARY",json.dumps({"eligible":len(eligible),"retained":len(retained),"total":len(branches),"unique_text_blobs":len(blobs),"unresolved":unresolved}))
    artifacts=pages("repos/"+REPO+"/actions/artifacts?per_page=100","artifacts")
    cutoff=datetime.now(timezone.utc)-timedelta(days=14)
    groups=collections.defaultdict(list)
    for a in artifacts:
        run=a.get("workflow_run") or {}
        # Identical artifact digest with identical name AND commit. Never infer identical contents from size.
        if a.get("digest") and run.get("head_sha"):
            groups[(a["name"],a["digest"],run["head_sha"])].append(a)
    safe=[]; kept=[]
    for k,aa in groups.items():
        if len(aa)<2: continue
        aa.sort(key=lambda a:(a["expires_at"],a["id"]),reverse=True)
        survivor=aa[0]
        if survivor.get("expired"): continue
        for a in aa[1:]:
            run=a.get("workflow_run") or {}
            if a.get("expired") or run.get("id") in runids or a["id"] in runids or datetime.fromisoformat(a["created_at"].replace("Z","+00:00"))>=cutoff: continue
            if run.get("head_branch") not in candidate_names: continue
            if unresolved: continue
            safe.append({"id":a["id"],"name":a["name"],"bytes":a["size_in_bytes"],"digest":a["digest"],"run":run.get("id"),"head_sha":run.get("head_sha"),"survivor":survivor["id"],"survivor_expiry":survivor["expires_at"]})
    for a in safe: print("FINAL_ARTIFACT",json.dumps(a,separators=(",",":")))
    print("FINAL_ARTIFACT_SUMMARY",json.dumps({"total":len(artifacts),"bytes":sum(x["size_in_bytes"] for x in artifacts),"with_digest":sum(bool(x.get("digest")) for x in artifacts),"duplicates_review":len(safe),"duplicates_bytes":sum(x["bytes"] for x in safe),"run_ids_seen":len(runids)}))
    out.write_text(json.dumps({"b2":rows,"branches":{"eligible":eligible,"retained":retained,"unresolved":unresolved},"artifact_duplicates":safe,"heads":{n:b["commit"]["sha"] for n,b in heads.items()}},ensure_ascii=False,indent=2)+"\n")
if __name__=="__main__": main()
