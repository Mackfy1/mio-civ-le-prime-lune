#!/usr/bin/env python3
"""Apply a bounded plan after a new read-only review; never delete unique evidence."""
import hashlib,io,json,pathlib,subprocess,sys,zipfile
from datetime import datetime,timezone,timedelta
ROOT=pathlib.Path(__file__).resolve().parents[2]
REPO="Mackfy1/mio-civ-le-prime-lune"
BRANCH="maintenance/repo-clean-01"
def git(*a): return subprocess.check_output(["git","-C",str(ROOT),*a])
def gh(*a): return subprocess.check_output(["gh","api",*a])
def get(endpoint): return json.loads(gh(endpoint))
def pages(endpoint,key=None):
    raw=json.loads(gh("--paginate","--slurp",endpoint))
    return [x for page in raw for x in (page if key is None else page[key])]
def remote_heads():
    return {ref.decode().removeprefix("refs/heads/"):sha.decode() for sha,ref in (line.split(b"\t",1) for line in git("ls-remote","--heads","origin").splitlines())}
def iso(x): return datetime.fromisoformat(x.replace("Z","+00:00"))
def main():
    plan=json.loads((ROOT/"Strumenti/manutenzione/repo_clean_remote_plan.json").read_text())
    review=json.loads(pathlib.Path(sys.argv[1]).read_text())
    out=pathlib.Path(sys.argv[2])
    if len(plan["branches"])!=40 or len(plan["artifacts"])!=2: raise SystemExit("Unexpected plan")
    head=git("rev-parse","HEAD").decode().strip()
    if git("branch","--show-current").decode().strip()!=BRANCH: raise SystemExit("Unexpected branch")
    actual=remote_heads()
    if actual!=review["heads"] or actual.get(BRANCH)!=head or actual.get("main")!=plan["base_main"] or actual.get("candidate/ui-01")!=plan["base_candidate"] or review["branches"]["unresolved"]:
        raise SystemExit("Refs changed or incomplete review; no deletion")
    branches={(b["branch"],b["sha"]) for b in review["branches"]["eligible"]}
    duplicate={a["id"]:a for a in review["artifact_duplicates"]}
    prs=pages("repos/"+REPO+"/pulls?state=open&per_page=100")
    prtext="\n".join((p.get("title") or "")+"\n"+(p.get("body") or "")+"\n"+p["head"]["ref"]+"\n"+p["base"]["ref"] for p in prs)
    active=set()
    for status in ("queued","in_progress","requested","waiting","pending"):
        for run in pages("repos/"+REPO+"/actions/runs?status="+status+"&per_page=100","workflow_runs"):
            active.add(run.get("head_branch"))
    result={"start":head,"branches_deleted":[],"branches_retained":[],"artifacts_deleted":[],"artifacts_retained":[]}
    def save():
        out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    save()
    # Archive identity in Git plan before deletion; verify the retained ZIP and each member against reachable Git.
    for a in plan["artifacts"]:
        try:
            if duplicate.get(a["id"])!=a: raise ValueError("duplicate review changed")
            before=get("repos/"+REPO+"/actions/artifacts/"+str(a["id"]))
            survivor=get("repos/"+REPO+"/actions/artifacts/"+str(a["survivor"]))
            for meta in (before,survivor):
                if meta["digest"]!=a["digest"] or meta["name"]!=a["name"] or meta["workflow_run"]["head_sha"]!=a["head_sha"] or meta["expired"]: raise ValueError("metadata changed")
            if before["workflow_run"]["id"]!=a["run"] or before["size_in_bytes"]!=a["bytes"]: raise ValueError("source changed")
            if iso(survivor["expires_at"])<datetime.now(timezone.utc)+timedelta(days=7): raise ValueError("survivor too close to expiry")
            if before["workflow_run"].get("head_branch") in active: raise ValueError("active run")
            if get("repos/"+REPO+"/actions/runs/"+str(a["run"]))["status"]!="completed": raise ValueError("run not complete")
            sha=a["head_sha"]
            if not any(subprocess.run(["git","-C",str(ROOT),"merge-base","--is-ancestor",sha,actual[b]],capture_output=True).returncode==0 for b in ("main","candidate/ui-01")): raise ValueError("commit not reachable")
            data=gh("repos/"+REPO+"/actions/artifacts/"+str(a["survivor"])+"/zip")
            if "sha256:"+hashlib.sha256(data).hexdigest()!=a["digest"]: raise ValueError("ZIP digest mismatch")
            blobs={}
            for rec in filter(None,git("ls-tree","-r","-z",sha).split(b"\0")):
                meta,path=rec.split(b"\t",1); mode,kind,oid=meta.decode().split()
                if kind=="blob": blobs.setdefault(oid,[]).append(path.decode())
            members=[]
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                for info in z.infolist():
                    if info.is_dir(): continue
                    if info.file_size>50_000_000: raise ValueError("unexpected member size")
                    content=z.read(info)
                    oid=subprocess.check_output(["git","-C",str(ROOT),"hash-object","--stdin"],input=content).decode().strip()
                    if oid not in blobs: raise ValueError("member not in reachable Git: "+info.filename)
                    members.append({"member":info.filename,"sha256":hashlib.sha256(content).hexdigest(),"git_blob":oid,"paths":blobs[oid]})
            if not members: raise ValueError("empty artifact")
            gh("--method","DELETE","repos/"+REPO+"/actions/artifacts/"+str(a["id"]))
            result["artifacts_deleted"].append({**a,"verified_members":members})
        except (ValueError,KeyError,subprocess.CalledProcessError,zipfile.BadZipFile) as exc:
            result["artifacts_retained"].append({**a,"reason":str(exc)[:400]})
        save()
    # Every branch head was already archived and is reachable. Recheck all refs, open PRs and active runs.
    if remote_heads()!=actual: raise SystemExit("Refs changed before branch cleanup")
    approved=[]
    for b in plan["branches"]:
        n,sha=b["branch"],b["sha"]
        if (n,sha) not in branches or actual.get(n)!=sha or n in active or n in prtext or n in ("main","candidate/ui-01",BRANCH) or n.startswith(("backup/","release/","rilascio/","consolidamento/")):
            result["branches_retained"].append({**b,"reason":"new review, ref, PR or active run"});continue
        approved.append(b)
    if approved:
        # Atomic deletion with per-ref leases. Ref deletions only; no history rewrite or update of retained branches.
        leases=["--force-with-lease=refs/heads/"+b["branch"]+":"+b["sha"] for b in approved]
        specs=[":refs/heads/"+b["branch"] for b in approved]
        proc=subprocess.run(["git","-C",str(ROOT),"push","--atomic",*leases,"origin",*specs],capture_output=True,text=True)
        after=remote_heads()
        for b in approved:
            if b["branch"] not in after: result["branches_deleted"].append(b)
            else: result["branches_retained"].append({**b,"reason":"push rejected or ref retained"})
        result["branch_push_status"]=proc.returncode
        result["branch_push_message"]=(proc.stdout+proc.stderr)[-10000:]
        expected={n:s for n,s in actual.items() if n not in {b["branch"] for b in result["branches_deleted"]}}
        if after!=expected: result["concurrent_ref_change"]=True
    save()
    print("REMOTE_RESULT",json.dumps(result,ensure_ascii=False,separators=(",",":")))
    print("REMOTE_SUMMARY",json.dumps({"branches_deleted":len(result["branches_deleted"]),"branches_retained":len(result["branches_retained"]),"artifacts_deleted":len(result["artifacts_deleted"]),"artifacts_retained":len(result["artifacts_retained"]),"bytes":sum(a["bytes"] for a in result["artifacts_deleted"])}))
if __name__=="__main__": main()
