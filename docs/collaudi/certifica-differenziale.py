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
def verify_l1_dom(out):
    """Independent literal DOM oracle, bounded to Prime abitazioni researchIntro.
    Each case uses a fresh compiled worktree and a new browser context.
    An empty text must be detected specifically as a missing narrative paragraph.
    """
    from playwright.sync_api import sync_playwright
    original=(ROOT/CAT).read_text(encoding="utf-8")
    _,prefix,data,suffix=C.json_payload(original)
    idx=next(i for i,t in enumerate(data["technologies"]["technologies"]) if t["id"]=="prime-abitazioni")
    source=data["technologies"]["technologies"][idx]
    baseline=source["researchIntro"]
    positive="La comunità osserva nuove possibilità per migliorare i propri ripari."
    assert baseline and baseline!=positive
    report={"head":git(ROOT,"rev-parse","HEAD"),"field":"prime-abitazioni.researchIntro",
            "oracle":"exact visible direct paragraph in the real project card; expectations from original canonical JSON and an independent literal",
            "exclusion_authorized":False,"coverage_equivalence_certified":False,"complete":False,"scenarios":[]}
    def save():
        (out/"certificazione-l1-dom.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    save()
    original_status=git(ROOT,"status","--porcelain","--untracked-files=no")
    with sync_playwright() as pw:
        with pw.chromium.launch() as browser:
            for label,value,expected in [("baseline",baseline,baseline),("mutazione_positiva",positive,positive),("mutazione_vuota","",baseline)]:
                row={"case":label,"expected_intro":expected,"actual_intro":None,"checks":{},"status":"RUNNING"}
                report["scenarios"].append(row);save()
                with tempfile.TemporaryDirectory(prefix="miociv-l1-dom-") as temp:
                    work=Path(temp)/"checkout"
                    git(ROOT,"worktree","add","--detach",str(work),report["head"])
                    context=None
                    try:
                        if label!="baseline":
                            payload=copy.deepcopy(data)
                            payload["technologies"]["technologies"][idx]["researchIntro"]=value
                            serialized=json.dumps(payload,ensure_ascii=False,separators=(",",":")).replace("<",r"\u003c").replace(">",r"\u003e").replace("&",r"\u0026")
                            modified=prefix+serialized+suffix
                            assert C.classify(CAT,"M",original,modified)["level"]==1
                            (work/CAT).write_text(modified,encoding="utf-8")
                            actual=C.json_payload((work/CAT).read_text(encoding="utf-8"))[2]
                            assert actual["technologies"]["technologies"][idx]["researchIntro"]==value
                            actual["technologies"]["technologies"][idx]["researchIntro"]=baseline
                            assert actual==data
                        manifest_path=work/F5/"manifest.json"
                        manifest=json.loads(manifest_path.read_text())
                        output=work/F5/manifest["output"]
                        if label!="baseline":
                            subprocess.run(["python3","tools/build.py"],cwd=work/F5,check=True)
                            assert sha(output)!=manifest["release_sha256"]
                            manifest.update(release_sha256=sha(output),release_bytes=output.stat().st_size)
                            manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
                        subprocess.run(["python3","tools/build.py","--strict-release","--check"],cwd=work/F5,check=True)
                        row["candidate_sha256"]=sha(output)
                        context=browser.new_context()
                        page=context.new_page()
                        errors=[]
                        page.on("pageerror",lambda e: errors.append(str(e)))
                        page.goto(output.as_uri())
                        page.wait_for_function("() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady;}catch(e){return false;}}",timeout=30000)
                        game=page.frame(name="gameFrame")
                        assert game is not None
                        game.evaluate("""()=>{const catalog=S.unifiedCatalog,tech=S.technologyCatalog;
                          S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=tech;
                          S.origin.seen=true;mainMenuHide();closeModal();S.settings.technical=false;S.devMode=false;
                          const t=TechnologyEngine.ensure('prime-abitazioni',S);t.experimentAvailable=true;t.experimentEnabled=false;
                          TechnologyEngine.progressive.ensure('prime-abitazioni',S);
                          window.__l1State=JSON.stringify(S);ProjectCenter.show('suspended');}""")
                        card=game.locator('[data-progressive-project="prime-abitazioni"]')
                        assert card.count()==1 and card.is_visible(),"L1 fixture did not open the project card"
                        def observe():
                            # Stable semantic structure; do not call the narrative generator as an oracle.
                            paragraphs=card.locator(":scope > p").all_text_contents()
                            assert paragraphs[0]=="Ricerca progressiva",paragraphs
                            state_index=next(i for i,p in enumerate(paragraphs) if p.startswith("Stato:"))
                            assert state_index in (1,2),paragraphs
                            if state_index==2:
                                assert card.locator(":scope > p").nth(1).is_visible()
                            return paragraphs[1] if state_index==2 else None
                        actual_intro=observe()
                        row["actual_intro"]=actual_intro
                        assert game.evaluate("()=>JSON.stringify(S)===window.__l1State"),"Project consultation mutated state"
                        row["checks"]["intro_nonmutating"]=True
                        if label=="mutazione_vuota":
                            assert actual_intro is None,"Negative control did not remove the required paragraph"
                            assert actual_intro!=expected
                            row["checks"]["intentional_missing_intro_detected"]=True
                        else:
                            assert actual_intro==expected,(label,expected,actual_intro)
                            row["checks"]["exact_intro"]=True
                        # Only the initial text was changed. Later phases must remain exact.
                        for phase,field in [("practice","researchPractice"),("mature","researchMature")]:
                            game.evaluate("""phase=>{const t=S.technologyProgress['prime-abitazioni'];
                              t.progressive={paidProgress:phase==='practice'?.01:TechnologyEngine.progressive.configs['prime-abitazioni'].threshold};
                              window.__l1State=JSON.stringify(S);ProjectCenter.show('suspended');}""",phase)
                            observed=observe()
                            assert observed==source[field],(label,phase,observed)
                            assert game.evaluate("()=>JSON.stringify(S)===window.__l1State")
                            row["checks"][phase]={"expected":source[field],"actual":observed,"nonmutating":True}
                        assert not errors,errors
                        row["status"]="PASS"
                        print("L1_DOM_RESULT "+json.dumps(row,ensure_ascii=False),flush=True)
                    except Exception as exc:
                        row.update(status="FAIL",error=str(exc));raise
                    finally:
                        if context is not None:context.close()
                        git(ROOT,"worktree","remove","--force",str(work))
                        save()
    assert git(ROOT,"status","--porcelain","--untracked-files=no")==original_status
    assert len({r["candidate_sha256"] for r in report["scenarios"]})==3
    assert all(r["status"]=="PASS" for r in report["scenarios"])
    report["complete"]=True
    save()
    print("PASS L1 independent DOM oracle: 3 compiled candidates; no exclusions authorized",flush=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,required=True)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument("--execute",action="store_true")
    mode.add_argument("--verify-l1-dom",action="store_true")
    mode.add_argument("--recheck-diario01",action="store_true")
    mode.add_argument("--recheck-coda",action="store_true")
    mode.add_argument("--recheck-matrix",action="store_true")
    args=parser.parse_args()
    args.out=args.out.resolve();args.out.mkdir(parents=True,exist_ok=True)
    if args.verify_l1_dom:
        verify_l1_dom(args.out);return
    reference=json.loads(Path(__file__).with_name("riferimento-cert.json").read_text())
    # Freeze exact reviewed workflow bytes; a changed reference requires explicit re-audit.
    assert (ROOT/reference["workflow"]).read_text()==reference["workflow_source"],"reference workflow drift"
    _,pilot=N.fixture_checks()
    policy=P.load(P.POL)
    subset={x["id"]:x["command"] for x in pilot["proposed_tests"]}
    # Exact isolated proposal already reviewed in F3; not an activation authorization.
    expected_isolated={'fase5.test_integrita', 'fase5.test_ricerca03_progressiva', 'fase5.test_ricerca03_blocco_c', 'fase5.test_ui01_p05_2_a_classifier', 'fase5.test_associazioni_annunci_atlante', 'fase5.test_ricerca03_efg_p2', 'fase5.test_ricerca03_efg_p3', 'fase5.audit_dipendenze', 'fase5.test_ricerca03_blocco_c_contract', 'fase5.test_ui01_p05_2_a_residual', 'fase5.test_ui01_p05_2_a_final', 'fase5.test_ui01_p01_readonly', 'fase5.test_evaporazione_sale'}
    assert set(subset)==expected_isolated and all(subset.values())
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
    previous=None
    targeted=args.recheck_diario01 or args.recheck_coda or args.recheck_matrix
    if targeted:
        previous=json.loads((ROOT/"docs/collaudi/evidenze/45971732140.json").read_text())
        assert previous["run_id"]==45971732140 and len(previous["scenarios"])==2
        ordered=[{"id":"fase5.test_diario01","cwd":F5,"argv":["python3","tools/test_diario01.py"],"reference":False}]
    if args.recheck_coda:
        ordered=[{"id":"fase5.test_ricerca01_coda."+g,"cwd":F5,"argv":["python3","tools/test_ricerca01_coda.py","--group",g],"reference":False} for g in ("deposits","travel")]
    if args.recheck_matrix:
        ordered=[{"id":"fase5.test_cronologia_sintetica_dev.matrix","cwd":F5,"argv":["python3","tools/test_cronologia_sintetica_dev.py","--matrix-only"],"reference":False}]
    report={"head":git(ROOT,"rev-parse","HEAD"),"reference_workflow":reference["workflow"],
            "reference_steps":len(reference["steps"]),"pilot_count":len(subset),
            "union_count":len(ordered),"scenarios":[],"exclusion_authorized":False,
            "coverage_equivalence_certified":False,
            "scope":"Actual Fase5 regression workflow commands plus pilot-only checks; excludes legacy workflow, runner installation and artifact publication. Finite scenarios do not prove universal equivalence."}
    if args.recheck_diario01:
        report.update(mode="diario01-recheck",prior_run=previous["run_id"],reference_executed=False,
                      scope="Only extracted DIARIO-01 on identical compiled candidates; previous monolith remains FAIL and its tail unverified.")
    if args.recheck_coda:
        report.update(mode="coda-recheck",prior_run=previous["run_id"],reference_executed=False,
                      scope="Extracted RICERCA-01 tail on identical compiled candidates; fresh independent fixtures. Original monolith remains FAIL; coverage matrix final invocation not re-executed.")
    if args.recheck_matrix:
        report.update(mode="matrix-recheck",prior_run=previous["run_id"],reference_executed=False,
                      scope="Matrix inventory and declared coverage only; E2E replay not repeated. Original monolith remains FAIL.")
    def save():
        (args.out/("matrix-risultati.json" if args.recheck_matrix else "coda-risultati.json" if args.recheck_coda else "diario01-risultati.json" if args.recheck_diario01 else "certificazione-differenziale.json")).write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    save()
    if not (args.execute or targeted):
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
                if previous is not None:
                    prior=next(s for s in previous["scenarios"] if s["id"]==label)
                    assert scenario["candidate_sha256"]==prior["candidate_sha256"] and scenario["candidate_bytes"]==prior["candidate_bytes"],"candidate differs from prior experiment"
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
                            result=subprocess.run(argv,cwd=work/cmd["cwd"],env=env,stdout=handle,stderr=subprocess.STDOUT,timeout=120 if targeted else 600)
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
                if targeted:
                    scenario["targeted_pass"]=not scenario["union_failures"]
                else:
                    scenario["agreement"]=bool(scenario["pilot_failures"])==bool(scenario["reference_failures"])
                    scenario["expected_outcome_met"]=bool(scenario["pilot_failures"])==fault and bool(scenario["reference_failures"])==fault
                save()
            finally:
                git(ROOT,"worktree","remove","--force",str(work))
    assert git(ROOT,"status","--porcelain","--untracked-files=no")==start_tree,"tracked checkout mutated"
    report["complete"]=True
    if targeted:
        report["targeted_recheck_pass"]=all(s["targeted_pass"] for s in report["scenarios"])
        save()
        print(("MATRIX_SUMMARY " if args.recheck_matrix else "CODA_SUMMARY " if args.recheck_coda else "DIARIO01_SUMMARY ")+json.dumps({k:v for k,v in report.items() if k!="scenarios"},separators=(",",":")),flush=True)
        if not report["targeted_recheck_pass"]:raise SystemExit(1)
        return
    report["sample_agreement"]=all(s["agreement"] and s["expected_outcome_met"] for s in report["scenarios"])
    save()
    print("DIFF_SUMMARY "+json.dumps({k:v for k,v in report.items() if k!="scenarios"},separators=(",",":")),flush=True)
    if not report["sample_agreement"]:
        raise SystemExit("Differential disagreement or unexpected result; no exclusions authorized")
if __name__=="__main__":
    main()
