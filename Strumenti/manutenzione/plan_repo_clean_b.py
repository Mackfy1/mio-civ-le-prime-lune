#!/usr/bin/env python3
"""Read-only REPO-CLEAN-01 lot B reconciliation and remote inventory."""
import argparse, collections, json, os, pathlib, posixpath, re, subprocess, urllib.parse
from datetime import datetime, timezone, timedelta
ROOT = pathlib.Path(__file__).resolve().parents[2]
BASE = "fdbfe9f2c449adc76a4ef59fe1fed02058cc038a"
REPO = "Mackfy1/mio-civ-le-prime-lune"
URL = "https://github.com/" + REPO + "/blob/" + BASE + "/"
HISTORICAL = ("Documentazione/Candidati/", "Gioco/Candidati/", "Atlante/Candidati/")
LINK = re.compile(r'\]\((?P<dest>[^)\s]+)(?=\))')
def git(*a):
    return subprocess.check_output(["git", "-C", str(ROOT), *a], text=True).strip()
def api(endpoint):
    return [x for page in json.loads(subprocess.check_output(["gh","api","--paginate","--slurp",endpoint],text=True)) for x in (page if isinstance(page,list) else page.get("artifacts",page.get("actions_caches",[])))]
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--inventory",type=pathlib.Path,required=True)
    ap.add_argument("--out",type=pathlib.Path,required=True)
    args=ap.parse_args()
    inv=json.loads(args.inventory.read_text())
    rows=[]; blocked=collections.Counter(); blocked_docs=collections.Counter()
    for row in inv["files"]:
        if row["status"]!="REVIEW_HISTORICAL_LINK": continue
        p=row["path"]; basename=posixpath.basename(p); docs=row["references"]["documentation"]
        # Lot B1: old standalone candidates only; never current modular dist or canonical documents.
        if not p.startswith(("Gioco/Candidati/","Atlante/Candidati/")):
            blocked["dist retained"]+=1; continue
        if not all(d.startswith(HISTORICAL) and d.endswith(".md") and not d.endswith("/README.md") for d in docs):
            blocked["canonical/non-historical doc"]+=1
            blocked_docs.update(d for d in docs if not d.startswith(HISTORICAL) or not d.endswith(".md") or d.endswith("/README.md"))
            continue
        changes=[]; valid=True
        for d in docs:
            s=(ROOT/d).read_text(encoding="utf-8")
            replacements={}
            for m in LINK.finditer(s):
                dest=m.group("dest")
                if basename not in dest: continue
                parts=urllib.parse.urlsplit(dest)
                decoded=urllib.parse.unquote(parts.path)
                if parts.scheme or parts.netloc:
                    # Already pinned exact reference is safe; other URLs need manual review.
                    if dest.startswith(URL+urllib.parse.quote(p,safe="/")): continue
                    valid=False; break
                resolved=posixpath.normpath(posixpath.join(posixpath.dirname(d),decoded))
                if resolved!=p or parts.query:
                    valid=False; break
                new=URL+urllib.parse.quote(p,safe="/")+(("#"+parts.fragment) if parts.fragment else "")
                replacements[dest]=new
            if not valid: break
            # Bare historical filename mentions remain, with an explicit historical index note.
            changes.append({"doc":d,"links":replacements})
        if not valid:
            blocked["ambiguous link"]+=1; continue
        rows.append({"path":p,"bytes":row["bytes"],"blob":row["blob"],"docs":changes})
    print("B1_PLAN_SUMMARY",json.dumps({"files":len(rows),"bytes":sum(x["bytes"] for x in rows),"blocked":dict(blocked),"canonical_docs":blocked_docs.most_common(15)},ensure_ascii=False))
    for row in rows: print("B1_PLAN",json.dumps(row,ensure_ascii=False,separators=(",",":")))
    # Remote inventory: never deletes. Compare reachability to exact current main/candidate refs.
    remote={}
    try:
        branches=api("repos/"+REPO+"/branches?per_page=100")
        prs=api("repos/"+REPO+"/pulls?state=open&per_page=100")
        pr_branches={p["head"]["ref"] for p in prs}|{p["base"]["ref"] for p in prs}
        heads=[git("rev-parse","refs/remotes/origin/"+b) for b in ("main","candidate/ui-01")]
        archived=[]; retained=[]; unknown=[]
        for branch in branches:
            n=branch["name"]; sha=branch["commit"]["sha"]
            special=(n in ("main","candidate/ui-01","maintenance/repo-clean-01") or n.startswith(("backup/","release/","rilascio/","consolidamento/")) or branch.get("protected") or n in pr_branches)
            if special: retained.append(n); continue
            if subprocess.run(["git","-C",str(ROOT),"cat-file","-e",sha+"^{commit}"],capture_output=True).returncode:
                unknown.append(n); continue
            if any(subprocess.run(["git","-C",str(ROOT),"merge-base","--is-ancestor",sha,h],capture_output=True).returncode==0 for h in heads):
                archived.append({"branch":n,"sha":sha})
            else: retained.append(n)
        remote["branches"]={"total":len(branches),"reachable_review":archived,"retained":retained,"unknown":unknown}
        print("BRANCH_SUMMARY",json.dumps({"total":len(branches),"reachable_review":len(archived),"retained":len(retained),"unknown":len(unknown)}))
        for x in archived: print("BRANCH_REVIEW",json.dumps(x))
        # Capture numeric run IDs from every current text document/config, including historic reports.
        ids=set()
        for p in git("ls-files").splitlines():
            if pathlib.PurePosixPath(p).suffix.lower() not in {".md",".txt",".json",".yml",".yaml"}: continue
            data=(ROOT/p).read_bytes()
            ids.update(int(x) for x in re.findall(rb"(?<!\d)\d{10,12}(?!\d)",data))
        artifacts=api("repos/"+REPO+"/actions/artifacts?per_page=100")
        cutoff=datetime.now(timezone.utc)-timedelta(days=14)
        # Only old, uncited artifacts on fully reachable review branches are proposed.
        # Old branch docs/links and external references are not yet checked: review only.
        names={x["branch"] for x in archived}
        review=[]; preserve=[]; recent=[]
        for a in artifacts:
            run=a.get("workflow_run") or {}
            if run.get("id") in ids or run.get("head_branch") not in names:
                preserve.append(a)
            elif datetime.fromisoformat(a["created_at"].replace("Z","+00:00")) >= cutoff:
                recent.append(a)
            else: review.append(a)
        remote["artifacts"]={"total":len(artifacts),"bytes":sum(a["size_in_bytes"] for a in artifacts),"review":review,"preserved_count":len(preserve),"recent_count":len(recent),"referenced_numeric_ids":len(ids)}
        print("ARTIFACT_SUMMARY",json.dumps({"total":len(artifacts),"bytes":remote["artifacts"]["bytes"],"review":len(review),"review_bytes":sum(a["size_in_bytes"] for a in review),"preserved":len(preserve),"recent":len(recent)}))
        try:
            caches=api("repos/"+REPO+"/actions/caches?per_page=100")
            remote["caches"]=caches
            print("CACHE_SUMMARY",json.dumps({"total":len(caches),"bytes":sum(a["size_in_bytes"] for a in caches)}))
        except Exception as exc: print("CACHE_BLOCKER",str(exc))
    except Exception as exc:
        remote["blocker"]=str(exc)
        print("REMOTE_BLOCKER",str(exc))
    args.out.write_text(json.dumps({"base":BASE,"rows":rows,"blocked":dict(blocked),"remote":remote},ensure_ascii=False,indent=2)+"\n")
if __name__=="__main__": main()
