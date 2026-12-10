#!/usr/bin/env python3
"""CERT pilot: actual current checkout, additive tests only, no exclusion authorization."""
import argparse
import copy
import hashlib
import importlib.util
import json
import re
import subprocess
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CAT = "ModularizzazioneFase5/src/02-script.htmlpart"
def module(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(filename))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m
C = module("classifier", "classifica-modifiche.py")
P = module("planner", "seleziona-test.py")

def consumers():
    result = []
    for path in sorted((ROOT/"ModularizzazioneFase5/src").rglob("*")):
        if not path.is_file() or path.suffix not in {".jsfrag",".htmlfrag",".htmlpart",".js",".mjs"}:
            continue
        if path.relative_to(ROOT).as_posix() == CAT:
            continue
        text = path.read_text(encoding="utf-8")
        for no, line in enumerate(text.splitlines(),1):
            fields = sorted(set(re.findall(r"\b(?:researchIntro|researchPractice|researchMature|chronicle)\b",line)))
            if fields:
                result.append({"path":path.relative_to(ROOT).as_posix(),"line":no,"fields":fields,
                               "context":line[:400]})
    return result

def fixture_checks():
    original = (ROOT/CAT).read_text(encoding="utf-8")
    payload = C.json_payload(original)
    assert payload and payload[0]=="embedded", "canonical payload missing"
    _,prefix,data,suffix=payload
    techs=data["technologies"]["technologies"]
    i=next(i for i,t in enumerate(techs) if t["id"]=="prime-abitazioni")
    def serialize(d):
        return prefix+json.dumps(d,ensure_ascii=False,separators=(",",":"))+suffix
    results=[]
    for field in ("researchIntro","researchPractice","researchMature","chronicle"):
        d=copy.deepcopy(data)
        d["technologies"]["technologies"][i][field]+=" Prova temporanea."
        c=C.classify(CAT,"M",original,serialize(d))
        assert c["level"]==1 and c["fields"]==[f"technologies/technologies/{i}/{field}"],c
        # Independently restore exactly one permitted leaf and compare the entire object.
        d["technologies"]["technologies"][i][field]=techs[i][field]
        assert d==data
        results.append({"case":field,"expected":1,"actual":c["level"]})
    for label,mutate in [
        ("id",lambda d:d["technologies"]["technologies"][i].update(id="invalid-id")),
        ("added-field",lambda d:d["technologies"]["technologies"][i].update(threshold=999)),
        ("catalog-removal",lambda d:d["catalog"]["events"].pop()),
        ("markup",lambda d:d["technologies"]["technologies"][i].update(researchIntro="<b>unsafe</b>")),
        ("reordered",lambda d:d["technologies"]["technologies"].reverse()),
    ]:
        d=copy.deepcopy(data);mutate(d)
        c=C.classify(CAT,"M",original,serialize(d))
        assert c["level"]>=2,(label,c)
        results.append({"case":label,"expected_min":2,"actual":c["level"]})
    c={"base":"synthetic-pilot","head":"synthetic-pilot","level":1,"warnings":[],
       "selection_authorized":False,"requires_full_regression":False,
       "changes":[{"path":CAT,"old_path":CAT,"status":"M","category":"narrativa","level":1,
                   "fields":[f"technologies/technologies/{i}/researchIntro"],"requires_build_check":True}]}
    plan=P.plan(c,P.load(P.REG),P.load(P.POL)) # closed in-memory classification fixture, not current execution eligibility
    assert not plan["execution_authorized"] and not plan["exclusion_authorized"]
    assert not plan["fallback_required"],plan["warnings"]
    return results,plan

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--execute-pilot",action="store_true")
    args=parser.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    cases,plan=fixture_checks()
    refs=consumers()
    report={"head":subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip(),
            "fixture_cases":cases,"consumer_references":refs,"proposed_ids":[x["id"] for x in plan["proposed_tests"]],
            "results":[],"exclusion_authorized":False,"coverage_equivalence_certified":False,
            "note":"Fixture mutations are in memory. Commands run on unchanged checkout; not a differential run on a mutated compiled candidate."}
    def save():
        (args.out/"certificazione-narrativa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    save()
    print("PASS narrative classification fixtures:",len(cases),"consumer references:",len(refs),flush=True)
    print("Pilot commands:",len(plan["proposed_tests"]),flush=True)
    if not args.execute_pilot:return
    # Explicit, additive certification only. No shell, no execution of arbitrary report input.
    policy=P.load(P.POL)
    order=sorted(plan["proposed_tests"],key=lambda x:(x["id"] not in policy["baseline"],x["command"]["browser"],x["id"]))
    for item in order:
        ident=item["id"];cmd=policy["commands"][ident]
        assert cmd==item["command"]
        source=ROOT/cmd["cwd"]/cmd["argv"][1]
        assert hashlib.sha256(source.read_bytes()).hexdigest()==cmd["source_sha256"]
        start=time.monotonic()
        try:
            completed=subprocess.run(cmd["argv"],cwd=ROOT/cmd["cwd"],timeout=240)
            code=completed.returncode
        except subprocess.TimeoutExpired:
            code=124
        row={"id":ident,"argv":cmd["argv"],"cwd":cmd["cwd"],"source_sha256":cmd["source_sha256"],
             "seconds":round(time.monotonic()-start,3),"status":"PASS" if code==0 else "FAIL","exit_code":code}
        report["results"].append(row);save()
        print("CERT_RESULT "+json.dumps(row,separators=(",",":")),flush=True)
        if code: raise SystemExit(code if code>0 else 1)
    report["pilot_execution_complete"]=True;save()
    print("PASS pilot commands",len(order),flush=True)
if __name__=="__main__":
    main()
