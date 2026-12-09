#!/usr/bin/env python3
"""Fail-closed cumulative reuse. A reviewed exact tree, not a test selector."""
import argparse,json,re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
APPROVAL="docs/collaudi/ci-opt-01-approval.json"
BASELINE="d222da29bdc9e4ddb4cec1b06256f4c9f47a7842"
CUMULATIVE=".github/workflows/collaudo-ui01-p01-2.yml"
ORIGINAL_PUSH="""  push:
    branches: ['candidate/ui-01']
    paths:
      - 'ModularizzazioneFase5/**'
      - 'docs/collaudi/**'
      - '.github/workflows/collaudo-ui01-p01-2.yml'
"""
DOCS={
 "docs/audit/UI-01-P05-2-B3-2-B-CERTIFICAZIONE.md",
 "docs/audit/UI-01-P05-2-B3-2-B-RETENTION-REPLAY-EVIDENZE.json",
 *{"docs/audit/UI-01-P05-2-B3-2-B-RETENTION-RUN-"+str(i)+"-EVIDENZE.json" for i in (1,2,3)},
 "docs/audit/CI-OPT-01-LOCAL-RUNNER.md",
}
INFRA={
 CUMULATIVE,
 ".github/workflows/ci-opt-01-candidate-router.yml",
 ".github/workflows/ci-opt-01-preflight.yml",
 "docs/collaudi/ci-opt-01-policy.py",
 "docs/collaudi/test_ci_opt_01.py",
 "docs/collaudi/ci-opt-01-local.py",
 "docs/collaudi/registro-test.json",
 APPROVAL,
}
def git(root,*args):
    return subprocess.check_output(["git","-C",str(root),*args],stderr=subprocess.DEVNULL)
def changed(root,base,head):
    return set(x.decode("utf-8") for x in git(root,"diff","--name-only","--no-renames","-z",base,head).split(b"\0") if x)
def read_at(root,sha,path):
    return git(root,"show",sha+":"+path)
def ancestor(root,base,head):
    return subprocess.run(["git","-C",str(root),"merge-base","--is-ancestor",base,head],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0
def valid_sha(v):
    return isinstance(v,str) and re.fullmatch("[0-9a-f]{40}",v) is not None
def decide(root,head,event,branch,force=False):
    result={"reuse":False,"head":head,"reason":"full required","freshRegression":False}
    try:
        if event!="push" or branch!="candidate/ui-01" or force:
            result["reason"]="manual/reusable/forced/noncandidate always full";return result
        a=json.loads(read_at(root,head,APPROVAL))
        if a.get("enabled") is not True:
            result["reason"]="reuse not activated";return result
        anchor=a.get("reviewedTree")
        if not valid_sha(anchor) or a.get("certifiedInputs")!=BASELINE or a.get("cumulativeRun")!=48378567442 or a.get("retentionRun")!=48379263085:
            result["reason"]="invalid evidence binding";return result
        if not ancestor(root,BASELINE,anchor) or not ancestor(root,anchor,head):
            result["reason"]="missing ancestry";return result
        # The approved tree may differ from certified B3.2-B inputs ONLY in
        # these named documentary/CI infrastructure files, never game or tests.
        delta=changed(root,BASELINE,anchor)
        result["reviewedChanges"]=sorted(delta)
        if delta-(DOCS|INFRA):
            result["reason"]="reviewed tree changes outside exact allowed paths";return result
        old=read_at(root,BASELINE,CUMULATIVE)
        if old.count(ORIGINAL_PUSH.encode())!=1 or old.replace(ORIGINAL_PUSH.encode(),b"",1)!=read_at(root,anchor,CUMULATIVE):
            result["reason"]="canonical cumulative content changed beyond trigger relocation";return result
        # Only the activation record may differ from the separately reviewed
        # tree. This also pins the registry, policy, workflow and all evidence.
        later=changed(root,anchor,head);result["changesAfterReview"]=sorted(later)
        if later-{APPROVAL}:
            result["reason"]="unreviewed changes after approval";return result
        result.update(reuse=True,reason="exact reviewed tree; reuse certified cumulative evidence, not fresh PASS",baseline=BASELINE,reviewedTree=anchor,cumulativeRun=48378567442,retentionRun=48379263085)
        return result
    except Exception as exc:
        result["reason"]="uncertain proof: "+type(exc).__name__+": "+str(exc);return result
def main():
    p=argparse.ArgumentParser();p.add_argument("--head",required=True);p.add_argument("--event",required=True);p.add_argument("--branch",required=True);p.add_argument("--force",action="store_true");p.add_argument("--out",type=Path,required=True);a=p.parse_args()
    assert valid_sha(a.head) and git(ROOT,"rev-parse","HEAD").decode().strip()==a.head
    r=decide(ROOT,a.head,a.event,a.branch,a.force)
    a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+"\n")
    print("CI_OPT_01_DECISION "+json.dumps(r,ensure_ascii=False),flush=True)
    import os
    if os.getenv("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"],"a") as f:print("reuse="+str(r["reuse"]).lower(),file=f)
if __name__=="__main__":main()
