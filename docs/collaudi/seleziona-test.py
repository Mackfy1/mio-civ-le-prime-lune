#!/usr/bin/env python3
"""TEST-01C.3 shadow planner: registry + classifier, no game test execution."""
import argparse
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
F5 = "ModularizzazioneFase5/"
REG = ROOT / "docs/collaudi/registro-test.json"
POL = ROOT / "docs/collaudi/regole-selezione.json"
NARRATIVE = F5+"src/02-script.htmlpart"
NARRATIVE_FIELD = re.compile(r"technologies/technologies/[0-9]+/(researchIntro|researchPractice|researchMature|chronicle)")
def load(path):
    return json.loads(path.read_text(encoding="utf-8"))
def validate(reg, pol, root=None):
    entries = {e["id"]:e for e in reg["entries"]}
    if len(entries)!=len(reg["entries"]): raise ValueError("duplicate IDs")
    if len({e["path"] for e in entries.values()})!=len(entries): raise ValueError("duplicate paths")
    if pol["status"]!="shadow_only": raise ValueError("C.3 cannot authorize execution")
    if set(pol["group_dependencies"])!=set(pol["groups"]): raise ValueError("missing group dependency declaration")
    for group, deps in pol["group_dependencies"].items():
        if not set(deps)<=set(pol["groups"]): raise ValueError("unknown group dependency "+group)
    for area, groups in pol["area_groups"].items():
        if not set(groups)<=set(pol["groups"]): raise ValueError("unknown area group "+area)
    ids=set(pol["baseline"])
    for group in pol["groups"].values(): ids.update(group)
    if ids!=set(pol["commands"]): raise ValueError("group/command ID mismatch")
    for ident,c in pol["commands"].items():
        e=entries.get(ident)
        if not e: raise ValueError("unregistered command "+ident)
        if e.get("selection_eligible"): raise ValueError("unexpected adaptive authorization "+ident)
        if c["cwd"]!=F5.rstrip("/") or c["argv"] not in (["node","tools/"+Path(e["path"]).name],["python3","tools/"+Path(e["path"]).name]):
            raise ValueError("unsafe argv "+ident)
        if c["argv"][0]=="node" and not e["path"].endswith((".cjs",".mjs",".js")): raise ValueError("runtime mismatch "+ident)
        if c["argv"][0]=="python3" and not e["path"].endswith(".py"): raise ValueError("runtime mismatch "+ident)
        if c["cwd"]+"/"+c["argv"][1]!=e["path"]: raise ValueError("path mismatch "+ident)
        if not isinstance(c["browser"],bool): raise ValueError("browser unknown "+ident)
        if c.get("source_sha256")!=e.get("source_sha256"): raise ValueError("registry/policy hash mismatch "+ident)
        if root is not None and not (root/e["path"]).is_file(): raise ValueError("missing source "+ident)
    workflows={e["path"] for e in reg["workflows"]}
    if not set(pol["fallback_workflows"])<=workflows: raise ValueError("missing fallback workflow")
    return entries
def closure(groups, pol):
    result=set(groups); pending=list(groups)
    while pending:
        for dep in pol["group_dependencies"][pending.pop()]:
            if dep not in result: result.add(dep);pending.append(dep)
    return result
def plan(classification, reg, pol, root=None):
    entries=validate(reg,pol,root)
    reasons=defaultdict(set); warnings=[]; groups=set()
    level=classification["level"]
    changes=classification.get("changes",[])
    if not isinstance(level,int) or level not in range(5): raise ValueError("invalid level")
    if classification.get("selection_authorized") is not False: raise ValueError("unexpected upstream authorization")
    if not classification.get("base") or not classification.get("head") or classification.get("warnings") or classification.get("requires_full_regression") or level==4:
        warnings.append("C.2 requires full regression or diff/base is uncertain")
    if any(c.get("level",4)>level for c in changes): warnings.append("inconsistent classification level")
    if level==0 and any(c.get("category")!="documentazione" or c.get("status")!="M" for c in changes):
        warnings.append("L0 is only permitted for ordinary unchanged-scope documents")
    for c in changes:
        path=c["path"]
        cat=c["category"]
        if cat=="documentazione": continue
        if cat in ("generato","metadati-build"):
            if not c.get("requires_build_check"): warnings.append("derived file without build check: "+path)
            continue
        if cat=="narrativa":
            if path!=NARRATIVE or not c.get("fields") or not all(NARRATIVE_FIELD.fullmatch(f) for f in c["fields"]):
                warnings.append("narrative outside reviewed canonical field family: "+path)
            else: groups.add("narrative")
        elif cat in ("funzionale-ui","grafica","funzionale-motore","laboratorio"):
            mapped=set()
            for area in c.get("areas",[]):
                if area not in pol["area_groups"]: warnings.append("unknown area: "+area)
                mapped.update(pol["area_groups"].get(area,[]))
            if cat in ("funzionale-ui","grafica"): mapped.add("ui")
            if cat=="laboratorio": mapped.add("research")
            if not mapped: warnings.append("no scope mapping: "+path)
            groups.update(mapped)
            # Lexical classification is not enough to prove an exclusion.
            warnings.append("semantic dependency closure not certified for "+path)
        else: warnings.append("unsupported or structural category: "+cat)
    if level>0:
        for ident in pol["baseline"]: reasons[ident].add("canonical build/integrity baseline")
    for group in sorted(closure(groups,pol)):
        for ident in pol["groups"][group]: reasons[ident].add("group/dependency: "+group)
    # Direct evidence can expand proposals, never authorize exclusion.
    changed={p for c in changes for p in (c["path"],c.get("old_path",c["path"]))}
    for ident,e in entries.items():
        evidence=e.get("static_evidence",{})
        refs=set(e.get("dependencies",{}).get("direct",[]))|set(evidence.get("literal_dependency_candidates",[]))|set(evidence.get("local_import_candidates",[]))
        overlap=changed & refs
        if overlap and e["domain"] in ("fase5","laboratorio"):
            reasons[ident].update("direct evidence: "+p for p in overlap)
    selected=[]
    for ident in sorted(reasons):
        command=pol["commands"].get(ident)
        if not command:
            warnings.append("selected test lacks reviewed execution record: "+ident)
        elif root is not None:
            e=entries[ident]
            digest=hashlib.sha256((root/e["path"]).read_bytes()).hexdigest()
            if not command.get("source_sha256") or digest!=command["source_sha256"]:
                warnings.append("stale command evidence: "+ident)
        selected.append({"id":ident,"reasons":sorted(reasons[ident]),"command":command})
    if level>0 and not groups and any(c.get("category") not in ("documentazione","generato","metadati-build") for c in changes):
        warnings.append("no supported narrow scope")
    # Conservative effective plan: existing CI remains authoritative even if narrow proposal exists.
    fallback=bool(warnings)
    if level>0 and not fallback:
        warnings.append("shadow mode: semantic coverage and command execution must be certified before activation")
    excluded=[]
    for ident,e in sorted(entries.items()):
        if ident not in reasons:
            excluded.append({"id":ident,"reason":"outside proposed scope; not authorized to skip" if level else "no game source change proposed; existing gate unchanged","status":"not_selected_in_shadow"})
    return {"schema":1,"base":classification.get("base"),"head":classification.get("head"),"classified_level":level,
        "proposed_level":4 if fallback else level,"proposed_groups":sorted(closure(groups,pol)),
        "proposed_tests":selected,"not_selected":excluded,"warnings":sorted(set(warnings)),
        "proposed_browser":any(x["command"] is None or x["command"]["browser"] for x in selected),
        "requires_build_check":bool(level>0 or classification.get("requires_build_check")),
        "fallback_required":fallback,"fallback_browser":True if fallback else None,"fallback_workflows":pol["fallback_workflows"] if fallback else [],
        "fallback_profiles":pol["fallback_profiles"] if fallback else [],
        "execution_authorized":False,"exclusion_authorized":False,
        "effective_policy":"existing CI unchanged; do not execute or skip based on this report"}
def self_test(reg,pol):
    n=0
    def check(label, actual, expected):
        nonlocal n
        assert actual==expected,(label,actual,expected);n+=1
    def c(level, changes, **extra):
        return {"base":"a","head":"b","level":level,"changes":changes,"warnings":[],"selection_authorized":False,"requires_full_regression":level==4,**extra}
    def change(path,cat,level,**kw):
        return {"path":path,"old_path":path,"status":"M","category":cat,"level":level,**kw}
    a=plan(c(0,[change("docs/guide.md","documentazione",0)]),reg,pol)
    check("docs no proposed tests",len(a["proposed_tests"]),0)
    check("docs no proposed browser",a["proposed_browser"],False)
    b=plan(c(1,[change(NARRATIVE,"narrativa",1,fields=["technologies/technologies/7/researchIntro"])]),reg,pol)
    ids=[t["id"] for t in b["proposed_tests"]]
    check("narrative baseline",set(pol["baseline"])<=set(ids),True)
    check("narrative family","fase5.test_ricerca03_efg_p2" in ids,True)
    check("deduplication",len(ids),len(set(ids)))
    check("shadow never executes",b["execution_authorized"],False)
    check("shadow never excludes",b["exclusion_authorized"],False)
    check("canonical narrative proposal level",b["proposed_level"],1)
    check("narrative browser",b["proposed_browser"],True)
    check("direct catalog dependencies included",{"fase5.test_evaporazione_sale","fase5.test_ricerca03_blocco_c_contract"}<=set(ids),True)
    import copy
    incomplete=copy.deepcopy(reg)
    for e in incomplete["entries"]:
        if e["id"]=="fase5.test_salatura_mirato":
            e.setdefault("static_evidence",{}).setdefault("literal_dependency_candidates",[]).append(NARRATIVE)
    check("unmapped direct dependency requires fallback",plan(c(1,[change(NARRATIVE,"narrativa",1,fields=["technologies/technologies/7/chronicle"])]),incomplete,pol)["fallback_required"],True)
    bad=plan(c(1,[change(NARRATIVE,"narrativa",1,fields=["catalog/events/0/chronicle"])]),reg,pol)
    check("unknown field fallback",bad["fallback_required"],True)
    mix=plan(c(3,[change(F5+"src/x.jsfrag","funzionale-motore",3,areas=["ricerca","territorio","sale"])]),reg,pol)
    check("mixed scope",set(["research","territory","food","events","persistence"])<=set(mix["proposed_groups"]),True)
    check("semantic fallback",mix["proposed_level"],4)
    check("full fallback",len(mix["fallback_workflows"]),3)
    check("missing base",plan({**c(0,[]),"base":None},reg,pol)["fallback_required"],True)
    check("structural",plan(c(4,[]),reg,pol)["fallback_required"],True)
    check("derived without check",plan(c(1,[change(F5+"dist/x.html","generato",1)]),reg,pol)["fallback_required"],True)
    check("unknown area",plan(c(2,[change(F5+"src/x.jsfrag","funzionale-ui",2,areas=["unknown"])]),reg,pol)["fallback_required"],True)
    check("all registered explained",len(mix["proposed_tests"])+len(mix["not_selected"]),len(reg["entries"]))
    # Reject unsafe commands and invalid graph; no subprocess or shell invocation.
    import copy
    p=copy.deepcopy(pol);p["commands"][pol["baseline"][0]]["argv"].append(";evil")
    try: validate(reg,p)
    except ValueError: n+=1
    else: raise AssertionError("unsafe command accepted")
    p=copy.deepcopy(pol);p["group_dependencies"]["research"].append("missing")
    try: validate(reg,p)
    except ValueError: n+=1
    else: raise AssertionError("missing group accepted")
    print("PASS C.3",n,"planning assertions")
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--classification",type=Path)
    parser.add_argument("--out",type=Path)
    parser.add_argument("--self-test",action="store_true")
    args=parser.parse_args()
    reg,pol=load(REG),load(POL)
    self_test(reg,pol)
    if args.self_test:return
    if not args.classification:parser.error("--classification required")
    result=plan(load(args.classification),reg,pol,ROOT)
    if args.out:
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in result.items() if k not in ("proposed_tests","not_selected")},ensure_ascii=False,indent=2))
    print("Proposed tests:",len(result["proposed_tests"]),"outside proposal:",len(result["not_selected"]))
if __name__=="__main__":
    main()
