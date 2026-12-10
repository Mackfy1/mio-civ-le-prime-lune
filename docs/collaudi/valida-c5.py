#!/usr/bin/env python3
"""C.5 bounded acceptance evidence. No adaptive exclusions."""
import importlib.util
import json
import re
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
def module(name,file):
    spec=importlib.util.spec_from_file_location(name,Path(__file__).with_name(file))
    m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);return m
C=module("classify","classifica-modifiche.py")
P=module("select","seleziona-test.py")
N=module("narrative","certifica-narrativa.py")
R=module("runner","esegui-piano.py")
def new_catalog_fixture():
    # Existing canonical association function; synthetic new technology/event.
    js = """
const fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const s=fs.readFileSync('ModularizzazioneFase5/src/atlante/061-part.jsfrag','utf8');
const src=s.slice(s.indexOf('function linkedEvents('),s.indexOf('function renderDetails('));
let events=[];const linked=vm.runInNewContext(src+';linkedEvents',{window:{AtlasStudioTechnologyBridge:{events:()=>events}}});
const ids=['prime-abitazioni','test-c5-new-technology'];
const event=id=>({id:'discovery-'+id,title:'Test '+id,delivery:'discovery',conditions:[{op:'state.check',param:'civ.tecnologia_conosciuta',compare:'eq',value:true,context:id}],choices:[]});
events=[event(ids[0])];a.equal(linked(ids[1]).length,0);
events.push(event(ids[1]));
for(const id of ids){const rows=linked(id);a.equal(rows.length,1);a.equal(rows[0].id,'discovery-'+id);a.equal(rows[0].roles[0],'Annuncio della scoperta già acquisita');}
events[1].conditions[0].value=false;
a.equal(linked(ids[1]).length,0);a.equal(linked(ids[0]).length,1);
console.log('PASS TEST-R03 synthetic added technology and event, positive/negative');
"""
    subprocess.run(["node","-e",js],cwd=ROOT,check=True)
def verify_green_base():
    import hashlib
    baseline=json.loads((ROOT/"docs/collaudi/evidenze/regressione-6483b46.json").read_text())
    sha=baseline["baseline_commit"]
    def git(*args):
        return subprocess.check_output(["git","-C",str(ROOT),*args],text=True).strip()
    git("merge-base","--is-ancestor",sha,"HEAD")
    assert git("rev-parse",sha+"^{tree}")==baseline["baseline_tree"]
    old=baseline["runs"][0]
    assert old["head"]==sha and old["conclusion"]=="success"
    rows=[json.loads(line.split(" ",1)[1]) for j in old["jobs"] for line in j["records"] if line.startswith("TEST01_RESULT ")]
    assert len(rows)==39 and len({r["id"] for r in rows})==39 and all(r["exit_code"]==0 for r in rows)
    changed=git("diff","--name-only",sha,"HEAD","--","ModularizzazioneFase5","Strumenti/LaboratorioRicerca").splitlines()
    assert not changed,changed
    manifest=json.loads((ROOT/"ModularizzazioneFase5/manifest.json").read_text())
    output=ROOT/"ModularizzazioneFase5"/manifest["output"]
    assert hashlib.sha256(output.read_bytes()).hexdigest()==baseline["canonical_candidate_sha256"]
    return {"base":sha,"green_run":old["id"],"candidate_sha256":baseline["canonical_candidate_sha256"],"gameplay_sources_unchanged":True}

def main():
    new_catalog_fixture()
    C.self_test()
    P.self_test(P.load(P.REG),P.load(P.POL))
    R.self_test()
    cases,proposal=N.fixture_checks()
    assert not proposal["exclusion_authorized"] and not proposal["execution_authorized"]
    # Independently validate the real checkout; historical fixture success never authorizes its reduction.
    head=subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip()
    base="99f904212dca1a9bbfcdc9bf9e254e3632cc4a91"
    actual_classification=C.report(ROOT,base,head)
    actual_plan=P.plan(actual_classification,P.load(P.REG),P.load(P.POL),ROOT)
    assert actual_plan["fallback_required"] and actual_plan["proposed_level"]==4
    assert not actual_plan["execution_authorized"] and not actual_plan["exclusion_authorized"]
    assert actual_plan["input_binding"]["working"]["clean"]
    print("PASS CORE actual input binding, complete gate inventory, shadow fallback L4",flush=True)
    original=json.loads((ROOT/"docs/collaudi/evidenze/45971732140.json").read_text())
    recovery=json.loads((ROOT/"docs/collaudi/evidenze/recuperi-45971732140.json").read_text())
    assert original["conclusion"]=="failure" and sum(r["status"]=="PASS" for s in original["scenarios"] for r in s["results"])==79
    assert all(r["exit_code"]==0 for run in recovery["recovery_runs"] for r in run["results"])
    assert len(R.commands("full"))==39
    # Actual source and independent acceptance evidence, not proof of semantic closure.
    f5=ROOT/"ModularizzazioneFase5/tools"
    diary=(f5/"test_diario01.py").read_text()
    tail=(f5/"test_ricerca01_coda.py").read_text()
    mono=(f5/"test_cronologia_sintetica_dev.py").read_text()
    p2=(f5/"test_ricerca03_efg_p2.py").read_text()
    assoc=(f5/"test_associazioni_annunci_atlante.py").read_text()
    assert 'data-project-compare="first"' in diary and 'data-project-compare="second"' in diary
    assert "from test_diario01 import verify_diary" in mono and "from test_ricerca01_coda import verify_deposits, verify_travel" in mono
    assert "verify_diary(page,game,errors,reload_candidate)" in mono and "verify_deposits(page,game,errors,reload_candidate)" in mono and "verify_travel(page,game,errors,reload_candidate)" in mono
    assert "def verify_deposits" in tail and "def verify_travel" in tail
    assert "researchIntro" in p2 and "researchPractice" in p2 and "researchMature" in p2
    assert "technologies" in assoc and "associated" in assoc
    legal,broken=original["scenarios"]
    assert legal["id"]=="narrativa_lecita" and broken["id"]=="regressione_testo_vuoto"
    def p2_result(s):
        return next(r for r in s["results"] if r["id"]=="fase5.test_ricerca03_efg_p2")["exit_code"]
    assert p2_result(legal)==0 and p2_result(broken)!=0
    evidence={"R01":"stable diary selectors observed in actual tests; broad adoption not certified",
              "R02":"shared diary and two tail functions; six isolated CI passes with exact candidate hashes",
              "R03":"synthetic new ID covered by canonical association function; full catalog rendering not certified",
              "R04":"actual nonempty narrative mutation rejected by P2; independent numeric oracle exists in LAB-08, broader proof pending",
              "R05":"original assertion bodies retained except approved diary contract correction; full chained regression pending",
              "legal_edit_no_test_rewrite":True,"new_catalog_element_demonstrated":True,
              "new_behavior_specific_case":"EFG P2 historical evidence; no new feature introduced here",
              "full_coverage_preserved":"pending full canonical run",
              "exclusion_authorized":False,"semantic_equivalence_certified":False}
    import sys
    if "--green-base" in sys.argv:
        evidence["green_base"]=verify_green_base()
        evidence["full_coverage_preserved"]="39/39 reference checks PASS on identical gameplay/test sources"
        evidence["R05"]="shared assertions and complete chained reference validated on green baseline"
    print("C5_EVIDENCE "+json.dumps(evidence,ensure_ascii=False),flush=True)
    print("PASS C.5 bounded evidence checks; unresolved criteria remain explicit",flush=True)
if __name__=="__main__":main()
