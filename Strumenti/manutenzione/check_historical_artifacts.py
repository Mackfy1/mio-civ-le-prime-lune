#!/usr/bin/env python3
"""Check exact duplicate artifacts against the full reachable canonical history."""
import hashlib,io,json,pathlib,subprocess,sys,zipfile
from datetime import datetime,timezone,timedelta
ROOT=pathlib.Path(__file__).resolve().parents[2]
REPO="Mackfy1/mio-civ-le-prime-lune"
def git(*a):return subprocess.check_output(["git","-C",str(ROOT),*a])
def gh(*a):return subprocess.check_output(["gh","api",*a])
def get(endpoint):return json.loads(gh(endpoint))
def main():
    plan=json.loads((ROOT/"Strumenti/manutenzione/repo_clean_remote_plan.json").read_text())
    out=pathlib.Path(sys.argv[1])
    refs=["refs/remotes/origin/main","refs/remotes/origin/candidate/ui-01"]
    for ref,expected in zip(refs,(plan["base_main"],plan["base_candidate"])):
        if git("rev-parse",ref).decode().strip()!=expected:raise SystemExit("Canonical ref changed")
    if len(plan["artifacts"])!=2:raise SystemExit("Unexpected plan")
    objects={x.split(b" ",1)[0].decode() for x in git("rev-list","--objects",*refs).splitlines()}
    result={"deleted":[],"retained":[]}
    def locate(oid):
        if oid not in objects:return []
        commits=git("log","--format=%H","--find-object="+oid,*refs).decode().splitlines()
        for commit in commits:
            for candidate in [commit]+git("show","-s","--format=%P",commit).decode().split():
                for rec in filter(None,git("ls-tree","-r","-z",candidate).split(b"\0")):
                    meta,p=rec.split(b"\t",1)
                    if meta.decode().split()[-1]==oid:
                        return [{"commit":candidate,"path":p.decode()}]
        return []
    for a in plan["artifacts"]:
        try:
            before=get("repos/"+REPO+"/actions/artifacts/"+str(a["id"]))
            survivor=get("repos/"+REPO+"/actions/artifacts/"+str(a["survivor"]))
            for meta in (before,survivor):
                if meta["digest"]!=a["digest"] or meta["name"]!=a["name"] or meta["workflow_run"]["head_sha"]!=a["head_sha"] or meta["expired"]:raise ValueError("metadata changed")
            if before["workflow_run"]["id"]!=a["run"] or before["size_in_bytes"]!=a["bytes"]:raise ValueError("source changed")
            if datetime.fromisoformat(survivor["expires_at"].replace("Z","+00:00"))<datetime.now(timezone.utc)+timedelta(days=7):raise ValueError("survivor near expiry")
            if get("repos/"+REPO+"/actions/runs/"+str(a["run"]))["status"]!="completed":raise ValueError("run not complete")
            data=gh("repos/"+REPO+"/actions/artifacts/"+str(a["survivor"])+"/zip")
            if "sha256:"+hashlib.sha256(data).hexdigest()!=a["digest"]:raise ValueError("ZIP digest mismatch")
            members=[]
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                for info in z.infolist():
                    if info.is_dir():continue
                    if info.file_size>50_000_000:raise ValueError("unexpected member size")
                    content=z.read(info)
                    oid=subprocess.check_output(["git","-C",str(ROOT),"hash-object","--stdin"],input=content).decode().strip()
                    where=locate(oid)
                    if not where:raise ValueError("member absent from canonical reachable history: "+info.filename)
                    members.append({"member":info.filename,"sha256":hashlib.sha256(content).hexdigest(),"git_blob":oid,"locations":where})
            if not members:raise ValueError("empty artifact")
            gh("--method","DELETE","repos/"+REPO+"/actions/artifacts/"+str(a["id"]))
            result["deleted"].append({**a,"members":members})
        except (ValueError,KeyError,subprocess.CalledProcessError,zipfile.BadZipFile) as exc:
            result["retained"].append({**a,"reason":str(exc)[:400]})
        out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print("HISTORY_ARTIFACT_RESULT",json.dumps(result,ensure_ascii=False,separators=(",",":")))
    print("HISTORY_ARTIFACT_SUMMARY",json.dumps({"deleted":len(result["deleted"]),"retained":len(result["retained"]),"bytes":sum(a["bytes"] for a in result["deleted"])}))
if __name__=="__main__":main()
