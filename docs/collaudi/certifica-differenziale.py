#!/usr/bin/env python3
"""CERT-03/04: differential evidence on disposable compiled candidates, no skip authorization."""
import argparse
import copy
import hashlib
import importlib.util
import json
import os
import subprocess
import tempfile
import time
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
F5="ModularizzazioneFase5"
CAT=F5+"/src/02-script.htmlpart"
def module(name, filename):
    spec=importlib.util.spec_from_file_location(name,Path(__file__).with_name(filename))
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
C=module("classify","classifica-modifiche.py")
P=module("select","seleziona-test.py")
N=module("narrative","certifica-narrativa.py")
def git(root,*args):
    return subprocess.check_output(["git","-C",str(root),*args],text=True).strip()
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--execute",action="store_true")
    args=parser.parse_args()
    args.out=args.out.resolve();args.out.mkdir(parents=True,exist_ok=True)
    reference=json.loads(Path(__file__).with_name("riferimento-cert.json").read_text())
    # Freeze exact reviewed workflow bytes; a changed reference requires explicit re-audit.
    assert (ROOT/reference["workflow"]).read_text()==reference["workflow_source"],"reference workflow drift"
    _,pilot=N.fixture_checks()
    policy=P.load(P.POL)
    subset={x["id"]:x["command"] for x in pilot["proposed_tests"]}
    assert len(subset)==9 and all(subset.values())
    commands=[]
    # Construct union by canonical script path; preserve CI working directories and the LAB bundle.
    for step in reference["steps"]:
        commands.append({"id":step["id"],"cwd":step["cwd"],"shell":step["shell"],"reference":True})
    covered={x["id"] for x in commands}
    assert len(covered)==len(commands)
    for ident,cmd in subset.items():
        if ident not in covered:
            commands.append({"id":ident,"cwd":cmd["cwd"],"argv":cmd["argv"],"reference":False})
    # Execute each check once per candidate, pilot first; results shared for both comparisons.
    # Reference-only compound steps keep their original commands and order.
    byid={c["id"]:c for c in commands}
    ordered=[byid[i] for i in subset]+[c for c in commands if c["id"] not in subset]
    report={"head":git(ROOT,"rev-parse","HEAD"),"reference_workflow":reference["workflow"],
            "reference_steps":len(reference["steps"]),"pilot_count":len(subset),
            "union_count":len(ordered),"scenarios":[],"exclusion_authorized":False,
            "coverage_equivalence_certified":False,
            "scope":"Actual Fase5 regression workflow commands plus pilot-only checks; excludes legacy workflow, runner installation and artifact publication. Finite scenarios do not prove universal equivalence."}
    def save():
        (args.out/"certificazione-differenziale.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    save()
    if not args.execute:
        print("PASS differential configuration",len(ordered),"unique checks")
        return
    original=(ROOT/CAT).read_text()
    _,prefix,data,suffix=C.json_payload(original)
    idx=next(i for i,t in enumerate(data["technologies"]["technologies"]) if t["id"]=="prime-abitazioni")
    scenarios=[("narrativa_lecita",lambda t:t.update(researchIntro=t["researchIntro"]+" La comunità continua a osservare."),False),
               ("regressione_testo_vuoto",lambda t:t.update(researchIntro=""),True)]
    start_tree=git(ROOT,"status","--porcelain","--untracked-files=no")
    for label,mutate,fault in scenarios:
        scenario={"id":label,"intentional_fault":fault,"results":[]}
        report["scenarios"].append(scenario);save()
        with tempfile.TemporaryDirectory(prefix="miociv-cert-") as temp:
            work=Path(temp)/"checkout"
            git(ROOT,"worktree","add","--detach",str(work),report["head"])
            try:
                payload=copy.deepcopy(data);mutate(payload["technologies"]["technologies"][idx])
                # Keep the canonical JSON safe for inline HTML.
                serialized=json.dumps(payload,ensure_ascii=False,separators=(",",":")).replace("<",r"\u003c").replace(">",r"\u003e").replace("&",r"\u0026")
                modified=prefix+serialized+suffix
                (work/CAT).write_text(modified,encoding="utf-8")
                classification=C.classify(CAT,"M",original,modified)
                assert classification["level"]==1,classification
                scenario["classification"]=classification
                manifest_path=work/F5/"manifest.json"
                manifest=json.loads(manifest_path.read_text())
                # Compile actual altered canonical fragments, then update only derived metadata.
                subprocess.run(["python3","tools/build.py"],cwd=work/F5,check=True)
                output=work/F5/manifest["output"]
                scenario["candidate_sha256"]=sha(output)
                scenario["candidate_bytes"]=output.stat().st_size
                assert scenario["candidate_sha256"]!=manifest["release_sha256"]
                manifest.update(release_sha256=sha(output),release_bytes=output.stat().st_size)
                manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
                subprocess.run(["python3","tools/build.py","--strict-release","--check"],cwd=work/F5,check=True)
                # Independent check: no functional JSON leaf changed beyond the chosen field.
                actual=C.json_payload((work/CAT).read_text())[2]
                actual["technologies"]["technologies"][idx]["researchIntro"]=data["technologies"]["technologies"][idx]["researchIntro"]
                assert actual==data
                env=os.environ.copy()
                runtime=Path(temp)/"runtime";runtime.mkdir()
                env["RUNNER_TEMP"]=str(runtime)
                # Keep outputs for each check in short-lived diagnostic text files.
                for cmd in ordered:
                    ident=cmd["id"];beg=time.monotonic()
                    argv=cmd.get("argv") or ["bash","-eo","pipefail","-c",cmd["shell"]]
                    log=args.out/(label+"-"+ident.replace("/","_")+".log")
                    with log.open("w",encoding="utf-8") as handle:
                        try:
                            result=subprocess.run(argv,cwd=work/cmd["cwd"],env=env,stdout=handle,stderr=subprocess.STDOUT,timeout=600)
                            code=result.returncode
                        except subprocess.TimeoutExpired:
                            code=124
                    row={"id":ident,"in_pilot":ident in subset,"in_reference":cmd["reference"],
                         "exit_code":code,"seconds":round(time.monotonic()-beg,3),
                         "status":"PASS" if code==0 else "FAIL"}
                    scenario["results"].append(row);save()
                    print("DIFF_RESULT "+json.dumps({"scenario":label,**row},separators=(",",":")),flush=True)
                    if code==0:log.unlink()
                rows=scenario["results"]
                scenario["pilot_failures"]=[r["id"] for r in rows if r["in_pilot"] and r["exit_code"]]
                scenario["reference_failures"]=[r["id"] for r in rows if r["in_reference"] and r["exit_code"]]
                scenario["union_failures"]=[r["id"] for r in rows if r["exit_code"]]
                scenario["pilot_seconds"]=round(sum(r["seconds"] for r in rows if r["in_pilot"]),3)
                scenario["reference_seconds"]=round(sum(r["seconds"] for r in rows if r["in_reference"]),3)
                scenario["agreement"]=bool(scenario["pilot_failures"])==bool(scenario["reference_failures"])
                scenario["expected_outcome_met"]=bool(scenario["pilot_failures"])==fault and bool(scenario["reference_failures"])==fault
                save()
            finally:
                git(ROOT,"worktree","remove","--force",str(work))
    assert git(ROOT,"status","--porcelain","--untracked-files=no")==start_tree,"tracked checkout mutated"
    report["complete"]=True
    report["sample_agreement"]=all(s["agreement"] and s["expected_outcome_met"] for s in report["scenarios"])
    save()
    print("DIFF_SUMMARY "+json.dumps({k:v for k,v in report.items() if k!="scenarios"},separators=(",",":")),flush=True)
    if not report["sample_agreement"]:
        raise SystemExit("Differential disagreement or unexpected result; no exclusions authorized")
if __name__=="__main__":
    main()
