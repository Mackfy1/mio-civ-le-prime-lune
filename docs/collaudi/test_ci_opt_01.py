#!/usr/bin/env python3
"""Exercise the actual Git tree policy in disposable repositories."""
import importlib.util,json,subprocess,tempfile
from pathlib import Path
spec=importlib.util.spec_from_file_location("policy",Path(__file__).with_name("ci-opt-01-policy.py"))
p=importlib.util.module_from_spec(spec);spec.loader.exec_module(p)
real_baseline=p.BASELINE
checks=[]
def check(name,ok):
    assert ok,name
    checks.append(name);print("PASS CI_OPT "+name,flush=True)
def cmd(root,*args):
    return subprocess.check_output(["git","-C",str(root),*args],stderr=subprocess.DEVNULL).decode().strip()
def put(root,path,text):
    f=root/path;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(text,encoding="utf-8")
def commit(root,msg):
    cmd(root,"add","-A");cmd(root,"commit","-m",msg);return cmd(root,"rev-parse","HEAD")
def approval(root,anchor,enabled=True,**kw):
    d=dict(enabled=enabled,reviewedTree=anchor,certifiedInputs=p.BASELINE,cumulativeRun=48378567442,retentionRun=48379263085)
    d.update(kw);put(root,p.APPROVAL,json.dumps(d));return commit(root,"approval")
def decision(root,head,event="push",branch="candidate/ui-01",force=False):
    return p.decide(root,head,event,branch,force)["reuse"]
with tempfile.TemporaryDirectory() as temp:
    root=Path(temp);cmd(root,"init");cmd(root,"config","user.name","CI test");cmd(root,"config","user.email","ci@example.invalid")
    original="name: test\non:\n"+p.ORIGINAL_PUSH+"  workflow_call:\njobs:\n  full:\n    steps:\n      - run: echo full\n"
    put(root,p.CUMULATIVE,original);put(root,"ModularizzazioneFase5/src/game.jsfrag","runtime");put(root,"ModularizzazioneFase5/tools/test_gate.py","test")
    put(root,"docs/collaudi/registro-test.json","{}");base=commit(root,"tested");p.BASELINE=base
    put(root,p.CUMULATIVE,original.replace(p.ORIGINAL_PUSH,"",1));put(root,"docs/audit/UI-01-P05-2-B3-2-B-CERTIFICAZIONE.md","certificate")
    put(root,p.APPROVAL,json.dumps({"enabled":False}));anchor=commit(root,"reviewed infra")
    check("disabled defaults full",not decision(root,anchor))
    good=approval(root,anchor)
    check("exact approved tree reuses existing evidence",decision(root,good))
    check("manual dispatch always full",not decision(root,good,"workflow_dispatch"))
    check("reusable invocation always full",not decision(root,good,"workflow_call"))
    check("forced full",not decision(root,good,force=True))
    check("noncandidate always full",not decision(root,good,branch="main"))
    for name,path in [
        ("runtime change","ModularizzazioneFase5/src/game.jsfrag"),
        ("test change","ModularizzazioneFase5/tools/test_gate.py"),
        ("registry change","docs/collaudi/registro-test.json"),
        ("canonical workflow change",p.CUMULATIVE),
        ("policy change","docs/collaudi/ci-opt-01-policy.py"),
        ("unknown documentary change","docs/audit/unknown.md"),
        ("reviewed evidence change","docs/audit/UI-01-P05-2-B3-2-B-CERTIFICAZIONE.md"),
    ]:
        cmd(root,"checkout","--detach",good);put(root,path,"changed")
        check(name+" after review forces full",not decision(root,commit(root,name)))
    cmd(root,"checkout","--detach",anchor)
    bad=approval(root,anchor,cumulativeRun=0);check("invalid workflow binding",not decision(root,bad))
    cmd(root,"checkout","--detach",anchor)
    bad=approval(root,"0"*40);check("missing anchor fails closed",not decision(root,bad))
    cmd(root,"checkout","--detach",anchor)
    put(root,"ModularizzazioneFase5/src/game.jsfrag","runtime changed");bad_anchor=commit(root,"runtime in review")
    bad=approval(root,bad_anchor);check("review anchor cannot admit runtime change",not decision(root,bad))
    cmd(root,"checkout","--detach",anchor)
    put(root,p.CUMULATIVE,original.replace(p.ORIGINAL_PUSH,"",1).replace("echo full","echo skip"))
    bad_anchor=commit(root,"canonical command altered")
    bad=approval(root,bad_anchor);check("review anchor cannot alter cumulative steps",not decision(root,bad))
p.BASELINE=real_baseline
# Real checkout: compare the full original workflow byte for byte except
# relocation of its push trigger, and make sure no game/test change is hidden.
root=p.ROOT;head=cmd(root,"rev-parse","HEAD")
old=p.read_at(root,p.BASELINE,p.CUMULATIVE)
check("real original cumulative steps unchanged",old.count(p.ORIGINAL_PUSH.encode())==1 and old.replace(p.ORIGINAL_PUSH.encode(),b"",1)==p.read_at(root,head,p.CUMULATIVE))
check("real delta limited to named documentary and CI paths",not(p.changed(root,p.BASELINE,head)-(p.DOCS|p.INFRA)))
check("real policy inactive until qualification",not p.decide(root,head,"push","candidate/ui-01")["reuse"])
print("CI_OPT_01_POLICY_PASS "+json.dumps({"checks":len(checks),"head":head}),flush=True)
