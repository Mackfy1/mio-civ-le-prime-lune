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
def main():
    C.self_test()
    P.self_test(P.load(P.REG),P.load(P.POL))
    R.self_test()
    cases,proposal=N.fixture_checks()
    assert not proposal["exclusion_authorized"] and not proposal["execution_authorized"]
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
              "R03":"catalog association test exists; new element automatic coverage not yet demonstrated",
              "R04":"actual nonempty narrative mutation rejected by P2; independent numeric oracle exists in LAB-08, broader proof pending",
              "R05":"original assertion bodies retained except approved diary contract correction; full chained regression pending",
              "legal_edit_no_test_rewrite":True,"new_catalog_element_demonstrated":False,
              "new_behavior_specific_case":"EFG P2 historical evidence; no new feature introduced here",
              "full_coverage_preserved":"pending full canonical run",
              "exclusion_authorized":False,"semantic_equivalence_certified":False}
    print("C5_EVIDENCE "+json.dumps(evidence,ensure_ascii=False),flush=True)
    print("PASS C.5 bounded evidence checks; unresolved criteria remain explicit",flush=True)
if __name__=="__main__":main()
