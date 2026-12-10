#!/usr/bin/env python3
"""C.4 operational shadow planning and measured execution of existing CI commands."""
import argparse
import hashlib
import importlib.util
import json
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
F5="ModularizzazioneFase5"
PROFILES={
    "integrita":[],
    "ricerca03-c":["test_ricerca03_blocco_c_contract.cjs","test_ricerca03_blocco_c.py","test_ricerca03_progressiva.py","test_evaporazione_integrazione.py","test_sale_pasti_browser.py"],
    "ricerca03-efg":["test_ricerca03_efg_p3.cjs","test_ricerca03_efg_p2.py","test_ricerca03_progressiva.py","test_ricerca03_blocco_c.py","test_associazioni_annunci_atlante.py","test_feedback_conservazione.py","test_diario01.py"],
    "territorio":["test_territorio_regressioni.py"],
    "persistenza":["test_save01c26_paths.py","test_save01c26_indexeddb.py","test_save01c26_recovery.py"],
}
BASE=[["python3","tools/build.py","--strict-release","--check"],["python3","tools/test_integrita.py"],["python3","tools/audit_dipendenze.py"]]

def module(name, filename):
    spec=importlib.util.spec_from_file_location(name,Path(__file__).with_name(filename))
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
def git(*args):
    return subprocess.check_output(["git","-C",str(ROOT),*args],text=True).strip()
def write(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def commands(profile):
    if profile=="full":
        ref=json.loads((ROOT/"docs/collaudi/riferimento-cert.json").read_text())
        if (ROOT/ref["workflow"]).read_text()!=ref["workflow_source"]:
            raise ValueError("canonical workflow differs from reviewed reference")
        return [{"id":x["id"],"cwd":x["cwd"],"shell":x["shell"]} for x in ref["steps"]]
    result=[{"id":("reference.build_strict" if i==0 else "fase5."+Path(argv[1]).stem),"cwd":F5,"argv":argv} for i,argv in enumerate(BASE)]
    for name in PROFILES[profile]:
        result.append({"id":"fase5."+Path(name).stem,"cwd":F5,"argv":["node" if name.endswith(".cjs") else "python3","tools/"+name]})
    # Never infer equivalence across differing cwd/argv.
    seen=set();unique=[]
    for row in result:
        key=(row["cwd"],tuple(row["argv"]))
        if key not in seen:seen.add(key);unique.append(row)
    return unique
def plan(profile,base,out):
    head=git("rev-parse","HEAD")
    effective=commands(profile)
    core=module("test01_core","core-inputs.py")
    bound=core.snapshot(ROOT)
    if not bound["working"]["clean"]:raise ValueError("operation plan requires clean tracked/index/untracked inputs")
    gates=core.gate_inventory(ROOT)
    try:
        C=module("classify","classifica-modifiche.py")
        P=module("select","seleziona-test.py")
        c=C.report(ROOT,base,head,release=profile=="full")
        p=P.plan(c,P.load(P.REG),P.load(P.POL),ROOT)
    except Exception as exc:
        # Shadow failures cannot remove tests. Full release always remains full.
        c={"head":head,"requested_base":base,"level":4,"warnings":[str(exc)],"requires_full_regression":True}
        p={"proposed_level":4,"fallback_required":True,"proposed_tests":[],"not_selected":[],"warnings":[str(exc)],"execution_authorized":False,"exclusion_authorized":False}
    assert p["execution_authorized"] is False and p["exclusion_authorized"] is False
    write(out/"classification.json",c);write(out/"shadow-plan.json",p)
    selected={x["id"] for x in p["proposed_tests"]}
    actual={x["id"] for x in effective}
    browser=profile!="integrita"
    report={"schema":2,"execution_authorized":False,"exclusion_authorized":False,"explicit_profile_execution_only":True,"input_binding":bound,"gate_fingerprint":gates["fingerprint"],"head":head,"requested_base":base,"resolved_base":c.get("base"),
            "profile":profile,"effective_commands":effective,"effective_browser":browser,
            "shadow_level":p["proposed_level"],"fallback_required":p["fallback_required"],
            "full_required_before_consolidation":True,
            "shadow_only_not_executed":sorted(selected-actual),
            "effective_not_proposed":sorted(actual-selected),
            "adaptive_exclusion_authorized":False,
            "effective_policy":"Full reference unchanged" if profile=="full" else "Existing explicit targeted profile; not a full regression or release approval",
            "warnings":p["warnings"]}
    write(out/"effective-plan.json",report)
    print("TEST01_EFFECTIVE "+json.dumps({k:v for k,v in report.items() if k not in ("effective_commands","input_binding")},ensure_ascii=False),flush=True)
    # No user-provided shell or profile from classifier. Output only fixed boolean.
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"],"a") as f:print("browser="+str(browser).lower(),file=f)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:
            print("### TEST-01C.4 — piano osservativo",file=f)
            print("- Profilo effettivo: "+profile,file=f)
            print("- Livello proposto: L"+str(p["proposed_level"]),file=f)
            print("- Controlli effettivi: "+str(len(effective)),file=f)
            print("- Esclusioni adattive: disabilitate; fallback completo obbligatorio per consolidamento.",file=f)
def run(profile,phase,out):
    report=json.loads((out/"effective-plan.json").read_text())
    assert report["head"]==git("rev-parse","HEAD") and report["profile"]==profile
    assert report["adaptive_exclusion_authorized"] is False
    effective=commands(profile)
    assert report["effective_commands"]==effective
    core=module("test01_core","core-inputs.py")
    issues=core.verify_snapshot(ROOT,report.get("input_binding",{}))
    if core.gate_inventory(ROOT)["fingerprint"]!=report.get("gate_fingerprint"):issues.append("gate contract drift")
    if issues:raise ValueError("blocked stale or untrusted operational plan: "+repr(issues))
    if profile=="full":
        boundary=next(i for i,c in enumerate(effective) if c["id"].startswith("reference.laboratorio_canonico"))
    else:boundary=len(BASE)
    rows=effective[:boundary] if phase=="pre" else effective[boundary:]
    # Reuse prior phase results, never count skipped tests as passed.
    path=out/"execution.json"
    old=json.loads(path.read_text()) if path.exists() else {"head":report["head"],"profile":profile,"results":[]}
    assert old["head"]==report["head"] and old["profile"]==profile
    if phase=="post":
        assert [x["id"] for x in old["results"]]==[x["id"] for x in effective[:boundary]]
        assert all(x["status"]=="PASS" for x in old["results"])
    else:assert not old["results"]
    for row in rows:
        issues=core.verify_snapshot(ROOT,report["input_binding"])
        if issues:raise ValueError("input drift before command: "+repr(issues))
        t=time.monotonic()
        argv=row.get("argv") or ["bash","-eo","pipefail","-c",row["shell"]]
        print("TEST01_START "+row["id"],flush=True)
        try:
            code=subprocess.run(argv,cwd=ROOT/row["cwd"],timeout=900).returncode
        except subprocess.TimeoutExpired:code=124
        result={"id":row["id"],"cwd":row["cwd"],"seconds":round(time.monotonic()-t,3),"exit_code":code,"status":"PASS" if code==0 else "FAIL"}
        issues=core.verify_snapshot(ROOT,report["input_binding"])
        if issues:
            result.update(status="FAIL",input_drift=issues)
        old["results"].append(result);write(path,old)
        print("TEST01_RESULT "+json.dumps(result),flush=True)
        if issues:raise ValueError("input drift during command: "+repr(issues))
        if code:raise SystemExit(code if code>0 else 1)
def finish(out):
    ep=out/"effective-plan.json"
    if not ep.exists():
        print("No operational plan available; no completion claim");return
    plan=json.loads(ep.read_text())
    execution=out/"execution.json"
    result=json.loads(execution.read_text()) if execution.exists() else {"head":plan["head"],"profile":plan["profile"],"results":[]}
    seen={x["id"] for x in result["results"]}
    for row in plan["effective_commands"]:
        if row["id"] not in seen:
            result["results"].append({"id":row["id"],"status":"SKIP","reason":"not reached, prerequisite failure, cancellation or phase not executed"})
    result["complete_pass"]=all(x["status"]=="PASS" for x in result["results"])
    result["net_seconds"]=round(sum(x.get("seconds",0) for x in result["results"]),3)
    write(out/"execution-final.json",result)
    print("TEST01_FINAL "+json.dumps({"complete_pass":result["complete_pass"],"net_seconds":result["net_seconds"],"count":len(result["results"])}),flush=True)
def core_self_test():
    """Exercise the real executor gates with harmless synthetic commands, never game tests."""
    global ROOT,commands
    import tempfile
    core=module("test01_core","core-inputs.py");original_root,original_commands=ROOT,commands
    with core.fixture_repository() as root, tempfile.TemporaryDirectory(prefix="test01-operation-evidence-") as temp:
        out=Path(temp);helper=root/"helper.py";helper.write_text("value=1\n")
        core.git(root,"add",".");core.git(root,"commit","-qm","synthetic executor input");base=core.git(root,"rev-parse","HEAD").decode().strip()
        rows=[{"id":"reference.synthetic_pre","cwd":".","argv":[sys.executable,"-c","from pathlib import Path;Path("+repr(str(out/"executed"))+").write_text('one')"]},
              {"id":"reference.laboratorio_canonico_synthetic_post","cwd":".","argv":[sys.executable,"-c","from pathlib import Path;Path("+repr(str(helper))+").write_text('changed by synthetic operation')"]}]
        ROOT=root;commands=lambda profile:rows
        try:
            plan("full",base,out);stored=json.loads((out/"effective-plan.json").read_text())
            altered=json.loads(json.dumps(stored));altered["effective_commands"]=[];write(out/"effective-plan.json",altered)
            try:run("full","pre",out)
            except AssertionError:pass
            else:raise AssertionError("tampered execution list accepted")
            assert not (out/"executed").exists();print("PASS F2-06 executor rejects altered command list before operation")
            write(out/"effective-plan.json",stored);helper.write_text("dirty before use\n")
            try:run("full","pre",out)
            except ValueError as exc:assert "blocked stale" in str(exc)
            else:raise AssertionError("stale helper executed")
            assert not (out/"executed").exists();helper.write_text("value=1\n");print("PASS F2-01 executor rejects stale helper before operation")
            run("full","pre",out);assert (out/"executed").read_text()=="one";print("PASS CORE executor valid bounded synthetic command")
            try:run("full","post",out)
            except ValueError as exc:assert "input drift during command" in str(exc)
            else:raise AssertionError("input drift during operation accepted")
            records=json.loads((out/"execution.json").read_text())["results"]
            assert [x["status"] for x in records]==["PASS","FAIL"] and records[1]["input_drift"]
            print("PASS F2-04 executor records drift during operation and stops")
        finally:ROOT,commands=original_root,original_commands
    return {"checks":4,"scope":"real executor, synthetic temp Git and harmless Python only, zero game commands"}

def self_test():
    assert len(commands("integrita"))==3
    # Seven explicit targeted checks plus the three integrity commands.
    efg=commands("ricerca03-efg")
    assert len(efg)==10 and len({x["id"] for x in efg})==10
    assert [x["id"] for x in efg]==[
        "reference.build_strict","fase5.test_integrita","fase5.audit_dipendenze",
        "fase5.test_ricerca03_efg_p3","fase5.test_ricerca03_efg_p2",
        "fase5.test_ricerca03_progressiva","fase5.test_ricerca03_blocco_c",
        "fase5.test_associazioni_annunci_atlante","fase5.test_feedback_conservazione",
        "fase5.test_diario01"]
    assert len(commands("ricerca03-c"))==8
    assert len(commands("territorio"))==4
    assert len(commands("persistenza"))==6
    full=commands("full")
    assert len(full)==39 and len({x["id"] for x in full})==39
    assert any(x["id"]=="fase5.test_ricerca03_efg_p2" for x in full)
    assert any(x["id"]=="fase5.test_cronologia_sintetica_dev" for x in full)
    print("PASS C.4 effective profile contracts; no game tests executed")
    core_self_test()
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("action",choices=("plan","pre","post","finish","self-test"))
    parser.add_argument("--profile",choices=(*PROFILES,"full"),default="full")
    parser.add_argument("--base",default="origin/main")
    parser.add_argument("--out",type=Path,default=Path("test01-operative"))
    a=parser.parse_args();out=a.out.resolve()
    if a.action=="self-test":self_test()
    elif a.action=="plan":plan(a.profile,a.base,out)
    elif a.action=="finish":finish(out)
    else:run(a.profile,a.action,out)
if __name__=="__main__":main()
