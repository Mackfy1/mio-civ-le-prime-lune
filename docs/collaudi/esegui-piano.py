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
import math,re,uuid,contextlib
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
F5="ModularizzazioneFase5"
PROFILES={
    "certification":[],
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
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2,allow_nan=False)+"\n",encoding="utf-8")
def _redirect_commands(rows):
    for row in rows:
        if row["id"] in ("fase5.test_territorio_regressioni","fase5.test_migrazione01_trasferimenti","fase5.test_dev_avanzamento_ordinario_ui","fase5.test_dev_ripari_interfaccia","fase5.test_ricerca03_naturale"):
            row["env"]={"MIOCIV_TEST_REPORT_DIR":"${RUNNER_TEMP}/reports"}
    return rows

def commands(profile):
    if profile=="certification":return module("f5_gates","f5-gates.py").commands(ROOT)
    if profile=="full":
        ref=json.loads((ROOT/"docs/collaudi/riferimento-cert.json").read_text())
        if (ROOT/ref["workflow"]).read_text()!=ref["workflow_source"]:
            raise ValueError("canonical workflow differs from reviewed reference")
        return _redirect_commands([{"id":x["id"],"cwd":x["cwd"],"shell":x["shell"]} for x in ref["steps"]])
    result=[{"id":("reference.build_strict" if i==0 else "fase5."+Path(argv[1]).stem),"cwd":F5,"argv":argv} for i,argv in enumerate(BASE)]
    for name in PROFILES[profile]:
        result.append({"id":"fase5."+Path(name).stem,"cwd":F5,"argv":["node" if name.endswith(".cjs") else "python3","tools/"+name]})
    # Never infer equivalence across differing cwd/argv.
    seen=set();unique=[]
    for row in result:
        key=(row["cwd"],tuple(row["argv"]))
        if key not in seen:seen.add(key);unique.append(row)
    return _redirect_commands(unique)
class PlanValidationError(AssertionError,ValueError):
    """Closed failure; compatible with the existing assertion/value-error guard callers."""

def _require(value,message):
    if not value:raise PlanValidationError(message)

def _core():return module("test01_core","core-inputs.py")
def _read(path,core):return core.strict_json(path.read_text(encoding="utf-8"))
def _sealed(core,value,key):return core.digest({k:v for k,v in value.items() if k!=key})
def _immutable_write(path,value):
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open("x",encoding="utf-8") as f:
        f.write(json.dumps(value,ensure_ascii=False,indent=2,allow_nan=False)+"\n");f.flush();os.fsync(f.fileno())

@contextlib.contextmanager
def _lock(out):
    out.mkdir(parents=True,exist_ok=True);path=out/"operation.lock"
    try:
        with path.open("x") as f:f.write(str(os.getpid()))
    except FileExistsError:raise PlanValidationError("operation in progress or stale lock; no automatic recovery")
    try:yield
    finally:path.unlink()

def _boundary(profile,effective):
    if profile in ("full","certification"):
        rows=[i for i,x in enumerate(effective) if x["id"].startswith("reference.laboratorio_canonico")]
        _require(len(rows)==1,"missing/ambiguous PRE/POST boundary");return rows[0]
    return len(BASE)

def _validate_commands(effective):
    _require(isinstance(effective,list) and bool(effective),"empty/unapproved effective command plan")
    ids=[]
    for row in effective:
        _require(isinstance(row,dict) and isinstance(row.get("id"),str) and bool(row["id"]),"invalid command ID")
        ids.append(row["id"]);cwd=row.get("cwd")
        _require(isinstance(cwd,str) and not Path(cwd).is_absolute() and ".." not in Path(cwd).parts,"invalid command cwd")
        _require(("argv" in row) != ("shell" in row),"command needs exactly argv or shell")
        if "argv" in row:_require(isinstance(row["argv"],list) and bool(row["argv"]) and all(isinstance(x,str) and x for x in row["argv"]),"invalid exact argv")
        else:_require(isinstance(row["shell"],str) and bool(row["shell"]),"invalid exact shell")
    _require(len(ids)==len(set(ids)),"duplicate effective command IDs")

def _output_module():return module("generated_outputs","generated-outputs.py")
def _bound_snapshot(report,out,core,pending=None):
    if out is None:return core.snapshot(ROOT)
    return _output_module().snapshot(ROOT,report,out,_receipts(out,report,core),core,pending)
def _verify_bound(report,out,core,binding,pending=None):
    try:
        actual=_bound_snapshot(report,out,core,pending);issues=[]
        for key in ("head","tree","files","working","environment"):
            if actual[key]!=binding.get(key):issues.append("input drift: "+key)
        if binding.get("fingerprint")!=_sealed(core,binding,"fingerprint"):issues.append("invalid binding fingerprint")
        return issues
    except Exception as exc:return [str(exc)]

def _validate_plan(report,core,out=None):
    _require(isinstance(report,dict) and report.get("schema")==3,"unsupported execution plan schema")
    _require(report.get("profile") in (*PROFILES,"full"),"invalid plan profile")
    _require(isinstance(report.get("plan_id"),str) and re.fullmatch("[0-9a-f]{32}",report["plan_id"]),"invalid plan identity")
    _require(report.get("plan_fingerprint")==_sealed(core,report,"plan_fingerprint"),"altered plan fingerprint")
    _require(report.get("execution_authorized") is False and report.get("exclusion_authorized") is False and report.get("adaptive_exclusion_authorized") is False,"adaptive execution/exclusion is not authorized")
    effective=commands(report["profile"]);_validate_commands(effective)
    _require(report.get("effective_commands")==effective,"effective command IDs/order/cwd/argv/shell differ from trusted profile")
    _require(type(report.get("phase_boundary")) is int and report["phase_boundary"]==_boundary(report["profile"],effective),"phase boundary mismatch")
    _require(0<report["phase_boundary"]<=len(effective),"empty/unapproved PRE phase")
    binding=report.get("input_binding",{})
    _require(binding.get("fingerprint")==_sealed(core,binding,"fingerprint"),"invalid plan snapshot fingerprint")
    _require(report.get("head")==binding.get("head") and report.get("tree")==binding.get("tree"),"plan head/tree snapshot mismatch")
    _require(core.phase_contract(ROOT,report["profile"],report["effective_browser"])==report.get("phase_contract"),"profile/workflow setup contract mismatch")
    actual=_bound_snapshot(report,out,core)
    for key in ("head","tree","files","working"):_require(actual[key]==binding.get(key),"blocked stale or untrusted operational plan: "+key)
    _require(actual["working"]["clean"],"blocked stale or untrusted operational plan: dirty inputs")
    _require(core.gate_inventory(ROOT)["fingerprint"]==report.get("gate_fingerprint"),"gate contract drift")
    return effective

def _header(report):
    return {k:report[k] for k in ("plan_id","plan_fingerprint","head","tree","profile")}

def _receipts(out,report,core):
    paths=sorted((out/"receipts").glob("*.json"));_require(bool(paths),"missing executor receipts")
    rows=[];previous=None
    for i,path in enumerate(paths):
        _require(path.name==f"{i:06d}.json","missing/foreign receipt sequence")
        row=_read(path,core);_require(isinstance(row,dict) and row.get("schema")==1,"invalid receipt schema")
        _require(type(row.get("sequence")) is int and row["sequence"]==i and row.get("previous_digest")==previous,"receipt chain/order mismatch")
        _require(all(row.get(k)==v for k,v in _header(report).items()),"receipt belongs to foreign plan/head/profile")
        _require(row.get("record_digest")==_sealed(core,row,"record_digest"),"altered executor receipt")
        previous=row["record_digest"];rows.append(row)
    _require(rows[0].get("kind")=="plan","missing executor plan anchor")
    return rows

def _append(out,report,core,kind,**payload):
    paths=sorted((out/"receipts").glob("*.json"))
    previous=_read(paths[-1],core)["record_digest"] if paths else None
    row={"schema":1,**_header(report),"sequence":len(paths),"previous_digest":previous,"kind":kind,**payload}
    row["record_digest"]=_sealed(core,row,"record_digest");_immutable_write(out/"receipts"/f"{len(paths):06d}.json",row);return row

def _view(report,receipts):
    return {"schema":3,**_header(report),"results":[r["result"] for r in receipts if r.get("kind")=="command-result"],
            "phases":[{"kind":r["kind"],"phase":r.get("phase"),"status":r.get("status"),"record_digest":r["record_digest"]} for r in receipts if r.get("kind") in ("phase-start","phase-end","rejected-operation")]}

def _save_view(out,report,core):
    receipts=_receipts(out,report,core);value=_view(report,receipts)
    _immutable_write(out/"execution-views"/(uuid.uuid4().hex+".json"),value)
    temporary=out/("execution."+uuid.uuid4().hex+".tmp");write(temporary,value);os.replace(temporary,out/"execution.json");return value

def _number(value):return type(value) in (int,float) and math.isfinite(value) and value>=0

def _trace(report,rows,core):
    effective=report["effective_commands"];boundary=report["phase_boundary"];results=[];phases={};active=None;issues=[]
    for row in rows[1:]:
        kind=row.get("kind");phase=row.get("phase")
        if kind=="rejected-operation":issues.append("executor rejected operation: "+row.get("reason","unspecified"));continue
        _require(phase in ("pre","post"),"invalid receipt phase")
        expected=effective[:boundary] if phase=="pre" else effective[boundary:]
        if kind=="phase-start":
            _require(active is None and phase not in phases,"duplicate/out-of-order phase start")
            if phase=="post":_require(phases.get("pre",{}).get("status")=="PASS","POST before completed PRE")
            else:_require(not phases,"PRE out of order")
            binding=row.get("binding",{})
            _require(binding.get("fingerprint")==_sealed(core,binding,"fingerprint"),"invalid phase snapshot fingerprint")
            if phase=="pre":
                _require(binding==report["input_binding"],"PRE snapshot changed")
                _require(not core.base_environment_issues(binding["environment"]),"PRE prerequisites missing")
            else:
                constrained,transition=core.validate_post_binding(report["input_binding"],binding,report["phase_contract"])
                _require(constrained==binding and row.get("transition")==transition,"unproven POST environment binding")
            phases[phase]={"status":"RUNNING","binding":binding,"results":[]};active=phase
        elif kind=="command-result":
            _require(active==phase,"result outside active phase")
            position=len(phases[phase]["results"]);_require(position<len(expected),"extra/duplicate result")
            result=row.get("result");_require(isinstance(result,dict) and type(result.get("schema")) is int and result["schema"]==1,"invalid result schema")
            _require(result.get("command")==expected[position] and result.get("id")==expected[position]["id"] and result.get("cwd")==expected[position]["cwd"],"result command identity/order mismatch")
            _require(all(result.get(k)==v for k,v in _header(report).items()) and result.get("phase")==phase,"result head/profile/plan/phase mismatch")
            _require(result.get("phase_binding_fingerprint")==phases[phase]["binding"]["fingerprint"],"result phase binding mismatch")
            _require(result.get("executed") is True and _number(result.get("seconds")),"invalid executed flag or nonfinite/negative time")
            _require(type(result.get("exit_code")) is int and result.get("status") in ("PASS","FAIL"),"invalid result status/exit_code")
            expected_status="PASS" if result["exit_code"]==0 and not result.get("input_drift") and not result.get("error") else "FAIL"
            _require(result["status"]==expected_status,"inconsistent PASS/FAIL vs exit_code/drift")
            _require(not any(x["id"]==result["id"] for x in results),"duplicate result ID")
            results.append(result);phases[phase]["results"].append(result)
        elif kind=="phase-end":
            _require(active==phase,"phase end without matching start")
            completed=phases[phase]["results"]
            valid=len(completed)==len(expected) and all(x["status"]=="PASS" for x in completed)
            status=row.get("status");_require(status in ("PASS","FAIL"),"invalid phase status")
            _require(status!="PASS" or valid,"incomplete/failed phase claimed PASS")
            _require(status!="FAIL" or row.get("reason") or not valid,"phase FAIL needs reason")
            phases[phase]["status"]=status;active=None
        else:raise PlanValidationError("unknown receipt kind")
    return results,phases,issues

def _validate_view(out,report,rows,core):
    _require((out/"execution.json").is_file(),"missing execution report")
    actual=_read(out/"execution.json",core);_require(isinstance(actual,dict) and actual.get("schema")==3,"invalid execution report schema")
    _require(all(actual.get(k)==v for k,v in _header(report).items()),"execution report identity mismatch (head/tree/profile/plan)")
    _require(core.digest(actual)==core.digest(_view(report,rows)),"execution results/phases altered, foreign, duplicated or incomplete vs executor receipts")
    return actual

def plan(profile,base,out):
    core=_core();out=Path(out)
    with _lock(out):
        _require(not (out/"effective-plan.json").exists() and not (out/"receipts").exists(),"existing operation evidence; use a new output directory")
        head=git("rev-parse","HEAD");effective=commands(profile);_validate_commands(effective);boundary=_boundary(profile,effective)
        _require(0<boundary<=len(effective),"empty/unapproved PRE phase")
        bound=core.snapshot(ROOT);_require(bound["working"]["clean"],"operation plan requires clean tracked/index/untracked inputs")
        gates=core.gate_inventory(ROOT)
        try:
            C=module("classify","classifica-modifiche.py");P=module("select","seleziona-test.py")
            c=C.report(ROOT,base,head,release=profile in ("full","certification"));p=P.plan(c,P.load(P.REG),P.load(P.POL),ROOT)
        except Exception as exc:
            c={"head":head,"requested_base":base,"level":4,"warnings":[str(exc)],"requires_full_regression":True}
            p={"proposed_level":4,"fallback_required":True,"proposed_tests":[],"not_selected":[],"warnings":[str(exc)],"execution_authorized":False,"exclusion_authorized":False}
        _require(p["execution_authorized"] is False and p["exclusion_authorized"] is False,"shadow only")
        write(out/"classification.json",c);write(out/"shadow-plan.json",p)
        selected={x["id"] for x in p["proposed_tests"]};actual={x["id"] for x in effective};browser=profile!="integrita"
        report={"schema":3,"plan_id":uuid.uuid4().hex,"execution_authorized":False,"exclusion_authorized":False,"explicit_profile_execution_only":True,
                "input_binding":bound,"gate_fingerprint":gates["fingerprint"],"head":head,"tree":bound["tree"],"requested_base":base,"resolved_base":c.get("base"),
                "profile":profile,"effective_commands":effective,"phase_boundary":boundary,"phase_contract":core.phase_contract(ROOT,profile,browser),"effective_browser":browser,
                "shadow_level":p["proposed_level"],"fallback_required":p["fallback_required"],"full_required_before_consolidation":True,
                "shadow_only_not_executed":sorted(selected-actual),"effective_not_proposed":sorted(actual-selected),"adaptive_exclusion_authorized":False,
                "effective_policy":"Explicit canonical reference plus mandatory reviewed UI/legacy gates; no adaptive authorization" if profile=="certification" else "Full reference unchanged" if profile=="full" else "Existing explicit targeted profile; not a full regression or release approval","warnings":p["warnings"]}
        report["generated_output_contract"]=_output_module().initial(ROOT,core,profile,effective,out)
        report["plan_fingerprint"]=_sealed(core,report,"plan_fingerprint");_immutable_write(out/"effective-plan.json",report)
        _append(out,report,core,"plan");_save_view(out,report,core)
        print("TEST01_EFFECTIVE "+json.dumps({k:v for k,v in report.items() if k not in ("effective_commands","input_binding","phase_contract")},ensure_ascii=False),flush=True)
        if os.environ.get("GITHUB_OUTPUT"):
            with open(os.environ["GITHUB_OUTPUT"],"a") as f:print("browser="+str(browser).lower(),file=f)
        if os.environ.get("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:
                print("### TEST-01C.4 — piano osservativo",file=f);print("- Profilo effettivo: "+profile,file=f);print("- Esclusioni adattive: disabilitate; consolidamento completo obbligatorio.",file=f)
    return report

def run(profile,phase,out):
    core=_core();out=Path(out)
    with _lock(out):
        report=_read(out/"effective-plan.json",core)
        try:
            effective=_validate_plan(report,core,out);_require(report["profile"]==profile and phase in ("pre","post"),"phase/profile mismatch")
            rows=_receipts(out,report,core);_validate_view(out,report,rows,core);results,phases,issues=_trace(report,rows,core)
            # Guard refusals are preserved for finish; a fresh explicit attempt may start only if no phase/effects started.
            _require(phase not in phases,"phase already started; no automatic repeat")
            if phase=="pre":
                _require(not phases and not results,"PRE out of order")
                problems=_verify_bound(report,out,core,report["input_binding"])+core.base_environment_issues(report["input_binding"]["environment"])
                _require(not problems,"blocked stale or untrusted operational plan: "+repr(problems));binding=report["input_binding"];transition={"kind":"initial"}
            else:
                _require(phases.get("pre",{}).get("status")=="PASS","POST requires complete successful PRE")
                binding,transition=core.validate_post_binding(report["input_binding"],_bound_snapshot(report,out,core),report["phase_contract"])
            _append(out,report,core,"phase-start",phase=phase,binding=binding,transition=transition);_save_view(out,report,core)
        except Exception as exc:
            # Preserve a refusal without trusting malformed foreign plan identity.
            try:
                _receipts(out,report,core);_append(out,report,core,"rejected-operation",phase=phase,reason=str(exc));_save_view(out,report,core)
            except Exception:pass
            raise
        boundary=report["phase_boundary"];commands_phase=effective[:boundary] if phase=="pre" else effective[boundary:]
        for command in commands_phase:
            problems=_verify_bound(report,out,core,binding)
            if problems:
                _append(out,report,core,"phase-end",phase=phase,status="FAIL",reason="input drift before command: "+repr(problems));_save_view(out,report,core)
                raise PlanValidationError("input drift before command: "+repr(problems))
            started=time.monotonic();error=None;before_outputs={}
            print("TEST01_START "+command["id"],flush=True)
            argv=command.get("argv") or ["bash","-eo","pipefail","-c",command["shell"]]
            try:
                command_env=_output_module().command_environment(ROOT,report,out,command,core)
                before_outputs=_output_module().before_command(ROOT,report,out,command,phase,core)
                code=subprocess.run(argv,cwd=ROOT/command["cwd"],env=command_env,timeout=900).returncode
            except subprocess.TimeoutExpired:code=124;error="command timeout"
            except OSError as exc:code=127;error=str(exc)
            result={"schema":1,**_header(report),"phase":phase,"phase_binding_fingerprint":binding["fingerprint"],"id":command["id"],"cwd":command["cwd"],"command":command,
                    "executed":True,"seconds":round(time.monotonic()-started,3),"exit_code":code,"status":"PASS" if code==0 and not error else "FAIL"}
            if error:result["error"]=error
            try:result["generated_outputs"]=_output_module().capture(ROOT,report,out,command,phase,len(_receipts(out,report,core)),core,code==0 and not error,before_outputs)
            except Exception as exc:result.update(status="FAIL",error=str(exc))
            try:problems=_verify_bound(report,out,core,binding,pending=result)
            except Exception as exc:problems=["input state unavailable after operation: "+str(exc)]
            if problems:result.update(status="FAIL",input_drift=problems)
            _append(out,report,core,"command-result",phase=phase,result=result);_save_view(out,report,core)
            print("TEST01_RESULT "+json.dumps({k:result[k] for k in ("id","cwd","seconds","exit_code","status","phase","plan_id")}),flush=True)
            if result["status"]!="PASS":
                _append(out,report,core,"phase-end",phase=phase,status="FAIL",reason="command failed or inputs drifted");_save_view(out,report,core)
                if problems:raise PlanValidationError("input drift during command: "+repr(problems))
                raise SystemExit(code if code>0 else 1)
        _append(out,report,core,"phase-end",phase=phase,status="PASS");_save_view(out,report,core)

def finish(out):
    core=_core();out=Path(out);out.mkdir(parents=True,exist_ok=True);issues=[];report=None;original=None;rows=[];results=[];phases={};expected=[]
    try:
        report=_read(out/"effective-plan.json",core);_require(isinstance(report,dict),"invalid plan object")
        if report.get("profile") in (*PROFILES,"full"):
            expected=commands(report["profile"]);_validate_commands(expected)
        _validate_plan(report,core,out)
    except Exception as exc:issues.append("plan validation failed: "+str(exc))
    try:original=_read(out/"execution.json",core)
    except Exception as exc:issues.append("execution report unavailable/invalid: "+str(exc))
    if isinstance(report,dict):
        try:
            rows=_receipts(out,report,core);results,phases,trace_issues=_trace(report,rows,core);issues.extend(trace_issues);_validate_view(out,report,rows,core)
        except Exception as exc:issues.append("execution identity/completeness failed: "+str(exc))
        try:
            binding=phases.get("post",phases.get("pre",{})).get("binding",report.get("input_binding",{}))
            issues.extend(_verify_bound(report,out,core,binding))
        except Exception as exc:issues.append("final input state unavailable: "+str(exc))
    if (out/"operation.lock").exists():issues.append("operation still active or interrupted lock")
    if not expected:issues.append("empty/unapproved expected test plan")
    if not all(phases.get(phase,{}).get("status")=="PASS" for phase in ("pre","post")):issues.append("PRE/POST not both completed successfully")
    valid_ids=[x["id"] for x in results];expected_ids=[x["id"] for x in expected]
    if valid_ids!=expected_ids:issues.append("missing/foreign/duplicate/out-of-order command results")
    if not all(x.get("status")=="PASS" for x in results):issues.append("failed command results")
    final_rows=list(results)
    for command in expected:
        if command["id"] not in valid_ids:final_rows.append({"id":command["id"],"status":"SKIP","executed":False,"reason":"not reached, prerequisite failure, cancellation, phase incomplete or invalid evidence"})
    seconds=sum(x.get("seconds",0) for x in results if _number(x.get("seconds")))
    if not math.isfinite(seconds):issues.append("nonfinite total duration");seconds=None
    issues=list(dict.fromkeys(issues));complete=bool(expected) and not issues and len(results)==len(expected) and all(x["status"]=="PASS" for x in results)
    final={"schema":3,"finalization_id":uuid.uuid4().hex,"head":report.get("head") if isinstance(report,dict) else None,"profile":report.get("profile") if isinstance(report,dict) else None,
           "plan_id":report.get("plan_id") if isinstance(report,dict) else None,"results":final_rows,"reported_execution":original,"validation_errors":issues,
           "complete_pass":complete,"net_seconds":round(seconds,3) if seconds is not None else None,"count":len(final_rows),"pass_scope":"fixed explicit profile only; not release/cumulative/adaptive certification",
           "execution_authorized":False,"exclusion_authorized":False,"release_approved":False,
           "trust_boundary":"Receipts and hashes bind executor evidence against stale/accidental alteration. No authenticity against an adversary able to rewrite all local files."}
    path=out/"execution-final.json"
    if path.exists():path=out/("execution-final-"+final["finalization_id"]+".json")
    _immutable_write(path,final);final["artifact"]=path.name
    print("TEST01_FINAL "+json.dumps({k:final[k] for k in ("complete_pass","net_seconds","count","artifact")}),flush=True)
    return final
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

def fix01_self_test(evidence=None):
    """X01-X04: real runner, temporary Git and harmless commands; no game/browser/setup."""
    global ROOT,commands,module
    import tempfile,shutil,copy,io
    original_root,original_commands,original_module=ROOT,commands,module
    core=_core();real_env=core.environment();problems=core.base_environment_issues(real_env)
    problems+=core.browser_identity_issues(real_env.get("browser_readiness",{}),core.browser_cache_root())
    _require(not problems,"GAP actual qualified prerequisites unavailable: "+repr(problems))
    original_environment=core.environment;current_env=copy.deepcopy(real_env);cases=[]
    temporary=tempfile.TemporaryDirectory(prefix="test01-fix01-evidence-") if evidence is None else None
    output=Path(temporary.name) if temporary else Path(evidence);output.mkdir(parents=True,exist_ok=True)
    (output/"ACTUAL_PREREQUISITES.json").write_text(json.dumps(real_env,indent=2))
    core.environment=lambda:copy.deepcopy(current_env)
    module=lambda name,file:core if file=="core-inputs.py" else original_module(name,file)
    def save():write(output/"X01_X04_CASES.json",cases)
    def observed(label,call,oracle):
        start=time.monotonic();buf=io.StringIO();row={"id":label,"status":"RUNNING"}
        try:
            with contextlib.redirect_stdout(buf):value=call()
            _require(oracle(value),"independent oracle failed: "+label);row.update(status="PASS",result=value)
        except BaseException as exc:
            row.update(status="FAIL",error=str(exc));raise
        finally:
            row["seconds"]=time.monotonic()-start;(output/(label+".log")).write_text(buf.getvalue());cases.append(row);save()
    try:
      with core.fixture_repository() as root:
        for path in core.SETUP_WORKFLOWS:
            target=root/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((original_root/path).read_bytes())
        helper=root/"helper.py";helper.write_text("value=1\n");core.git(root,"add",".");core.git(root,"commit","-qm","synthetic FIX01 inputs")
        base=core.git(root,"rev-parse","HEAD").decode().strip();ROOT=root
        full=[{"id":"reference.fixture_pre","cwd":".","argv":[sys.executable,"-c","print('synthetic PRE')"]},
              {"id":"reference.laboratorio_canonico_fixture_post","cwd":".","shell":"python3 -c \"print('synthetic POST')\""}]
        integrity=[{"id":"reference.fixture_integrity_"+str(i),"cwd":".","argv":[sys.executable,"-c","print('synthetic integrity')"]} for i in range(3)]
        active_full=full;commands=lambda profile:integrity if profile=="integrita" else active_full
        baseline=output/"nominal"
        def nominal():
            plan("full",base,baseline);run("full","pre",baseline);run("full","post",baseline);f=finish(baseline)
            _require([x["id"] for x in f["results"]]==["reference.fixture_pre","reference.laboratorio_canonico_fixture_post"],"nominal command identities")
            return {"complete_pass":f["complete_pass"],"count":f["count"],"receiptCount":len(list((baseline/"receipts").glob("*.json"))),"scope":f["pass_scope"]}
        observed("X01-nominal",nominal,lambda x:x["complete_pass"] and x["count"]==2 and x["receiptCount"]==7)
        def negative(label,mutate,contains):
            child=output/label;shutil.copytree(baseline,child,ignore=shutil.ignore_patterns("execution-final*.json"))
            mutate(child);before={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (child/"effective-plan.json",child/"execution.json") if p.exists()}
            f=finish(child)
            after={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in (child/"effective-plan.json",child/"execution.json") if p.exists()}
            _require(before==after,"finish overwrote original evidence")
            return {"complete_pass":f["complete_pass"],"errors":f["validation_errors"],"originalEvidencePreserved":True,"expectedError":contains}
        def change_view(child,fn):
            path=child/"execution.json";data=_read(path,core);fn(data);path.write_text(json.dumps(data,allow_nan=True))
        mutations=[
          ("X01-cross-head",lambda c:change_view(c,lambda d:d.update(head="0"*40)),"identity mismatch"),
          ("X01-cross-profile",lambda c:change_view(c,lambda d:d.update(profile="territorio")),"identity mismatch"),
          ("X01-cross-plan",lambda c:change_view(c,lambda d:d.update(plan_id="f"*32)),"identity mismatch"),
          ("X01-command-order",lambda c:change_view(c,lambda d:d["results"].reverse()),"altered"),
          ("X01-command-cwd",lambda c:change_view(c,lambda d:d["results"][0].update(cwd="other")),"altered"),
          ("X01-command-argv",lambda c:change_view(c,lambda d:d["results"][0]["command"].update(argv=["python3","-c","print('foreign')"])),"altered"),
          ("X01-cross-phase",lambda c:change_view(c,lambda d:d["results"][0].update(phase="post")),"altered"),
          ("X02-duplicate",lambda c:change_view(c,lambda d:d["results"].append(copy.deepcopy(d["results"][0]))),"altered"),
          ("X02-foreign",lambda c:change_view(c,lambda d:d["results"][0].update(id="foreign")),"altered"),
          ("X02-incomplete",lambda c:change_view(c,lambda d:d["results"].pop()),"incomplete"),
          ("X02-empty-results",lambda c:change_view(c,lambda d:d.update(results=[])),"incomplete"),
          ("X02-failed-claim",lambda c:change_view(c,lambda d:d["results"][0].update(status="FAIL",exit_code=2)),"altered"),
          ("X02-skipped-claim",lambda c:change_view(c,lambda d:d["results"][0].update(status="SKIP",executed=False,reason="synthetic")),"altered"),
          ("X02-negative-time",lambda c:change_view(c,lambda d:d["results"][0].update(seconds=-1)),"altered"),
          ("X02-nonfinite-time",lambda c:change_view(c,lambda d:d["results"][0].update(seconds=float('nan'))),"nonfinite"),
          ("X02-inconsistent-exit",lambda c:change_view(c,lambda d:d["results"][0].update(exit_code=1,status="PASS")),"altered"),
          ("X02-schema",lambda c:change_view(c,lambda d:d.update(schema=999)),"schema"),
          ("X02-missing-plan",lambda c:(c/"effective-plan.json").unlink(),"plan validation failed"),
          ("X02-malformed-plan",lambda c:(c/"effective-plan.json").write_text('{broken'),"plan validation failed"),
          ("X02-G13-empty-plan",lambda c:(c/"effective-plan.json").write_text(json.dumps({"head":base,"profile":"full","effective_commands":[]})),"plan validation failed"),
          ("X02-missing-report",lambda c:(c/"execution.json").unlink(),"missing execution report")]
        for label,mutation,expected in mutations:
            observed(label,lambda l=label,m=mutation,e=expected:negative(l,m,e),lambda v:not v["complete_pass"] and any(v["expectedError"] in x for x in v["errors"]))
        def interrupted(child):
            for path in (child/"receipts").glob("*.json"):
                if int(path.stem)>2:path.unlink()
            write(child/"execution.json",_view(_read(child/"effective-plan.json",core),_receipts(child,_read(child/"effective-plan.json",core),core)))
        observed("X02-interrupted-PRE",lambda:negative("X02-interrupted-PRE",interrupted,"not both completed"),lambda v:not v["complete_pass"] and any(v["expectedError"] in x for x in v["errors"]))
        def zero_missing():
            f=finish(output/"no-plan-no-tests");return {"complete_pass":f["complete_pass"],"count":f["count"]}
        observed("X02-G13-vacuous-zero",zero_missing,lambda v:v=={"complete_pass":False,"count":0})
        def raw_receipt_changed(child):
            path=child/"receipts/000002.json";data=_read(path,core);data["result"]["seconds"]=999;path.write_text(json.dumps(data))
        observed("X01-altered-receipt",lambda:negative("X01-altered-receipt",raw_receipt_changed,"altered executor receipt"),lambda v:not v["complete_pass"] and any(v["expectedError"] in x for x in v["errors"]))
        # True executor failure, not an edited PASS report.
        original_full=active_full;active_full=[{**full[0],"argv":[sys.executable,"-c","raise SystemExit(2)"]},full[1]]
        def real_failure():
            dest=output/"real-failure";plan("full",base,dest)
            try:run("full","pre",dest)
            except SystemExit as exc:_require(exc.code==2,"unexpected synthetic exit")
            f=finish(dest);return {"complete_pass":f["complete_pass"],"statuses":[x["status"] for x in f["results"]]}
        observed("X02-real-FAIL-SKIP",real_failure,lambda v:not v["complete_pass"] and v["statuses"]==["FAIL","SKIP"]);active_full=original_full
        active_full=[{**full[0],"argv":[sys.executable,"-c","from pathlib import Path;Path("+repr(str(helper))+").write_text('drifted by synthetic command')"]},full[1]]
        def real_zero_exit_drift():
            dest=output/"real-zero-exit-drift";plan("full",base,dest)
            try:run("full","pre",dest)
            except ValueError as exc:_require("input drift during command" in str(exc),"wrong drift refusal")
            f=finish(dest);first=f["results"][0]
            return {"complete_pass":f["complete_pass"],"statuses":[x["status"] for x in f["results"]],"exit":first.get("exit_code"),"drift":bool(first.get("input_drift"))}
        try:observed("X02-real-exit0-drift",real_zero_exit_drift,lambda v:not v["complete_pass"] and v["statuses"]==["FAIL","SKIP"] and v["exit"]==0 and v["drift"])
        finally:helper.write_text("value=1\n");active_full=original_full
        # Setup tests inject metadata only; real prerequisites above must actually exist.
        missing=copy.deepcopy(real_env);missing["packages"]["playwright"]=None;missing["browser_readiness"]={"ready":False,"cache_root":core.browser_cache_root(),"reason":"synthetic missing before setup"}
        current_env=copy.deepcopy(missing)
        def declared_setup():
            nonlocal current_env
            dest=output/"declared-setup";plan("full",base,dest);run("full","pre",dest);current_env=copy.deepcopy(real_env);run("full","post",dest);f=finish(dest)
            rr=_receipts(dest,_read(dest/"effective-plan.json",core),core);starts=[x for x in rr if x["kind"]=="phase-start"]
            return {"complete_pass":f["complete_pass"],"prePackage":starts[0]["binding"]["environment"]["packages"]["playwright"],"postPackage":starts[1]["binding"]["environment"]["packages"]["playwright"],"transition":starts[1]["transition"]["kind"],"syntheticMetadataNotCISetupProof":True}
        observed("X03-declared-setup",declared_setup,lambda v:v["complete_pass"] and v["prePackage"] is None and v["postPackage"]=="1.56.0" and v["transition"]=="declared-setup")
        def denied(label,alter,profile="full",before_pre=False,unreviewed=False):
            nonlocal current_env
            current_env=copy.deepcopy(missing if profile!="integrita" else real_env);dest=output/label
            pin=core.SETUP_WORKFLOWS[".github/workflows/verifica-fase5-modulare.yml"]
            if unreviewed:core.SETUP_WORKFLOWS[".github/workflows/verifica-fase5-modulare.yml"]="0"*64
            try:
                plan(profile,base,dest)
                if not before_pre:run(profile,"pre",dest)
                current_env=copy.deepcopy(real_env);alter(current_env)
                try:run(profile,"pre" if before_pre else "post",dest)
                except (ValueError,AssertionError):pass
                else:raise AssertionError("unexpected accepted transition")
                f=finish(dest);return {"complete_pass":f["complete_pass"],"executedIds":[x["id"] for x in f["results"] if x.get("executed")],"errors":f["validation_errors"]}
            finally:core.SETUP_WORKFLOWS[".github/workflows/verifica-fase5-modulare.yml"]=pin;current_env=copy.deepcopy(real_env)
        denial_cases=[("X03-PATH",lambda e:e.update(path_sha256="0"*64),"full",False,False),
          ("X03-Node",lambda e:e.update(node="v24.0.0"),"full",False,False),
          ("X03-PyYAML",lambda e:e["packages"].update(PyYAML=None),"full",False,False),
          ("X03-browser-identity",lambda e:e["browser_readiness"]["executables"]["chromium"].update(sha256="0"*64),"full",False,False),
          ("X03-before-PRE",lambda e:None,"full",True,False),
          ("X03-no-browser",lambda e:e.update(path_sha256="0"*64),"integrita",False,False),
          ("X03-unreviewed-workflow",lambda e:None,"full",False,True)]
        for label,alter,profile,early,unreviewed in denial_cases:
            observed(label,lambda l=label,a=alter,p=profile,b=early,u=unreviewed:denied(l,a,p,b,u),lambda v:not v["complete_pass"] and not any(x=="reference.laboratorio_canonico_fixture_post" for x in v["executedIds"]))
        current_env=copy.deepcopy(real_env)
        def no_browser_unchanged():
            dest=output/"no-browser-invariant";plan("integrita",base,dest);run("integrita","pre",dest);run("integrita","post",dest);f=finish(dest)
            return {"complete_pass":f["complete_pass"],"count":f["count"]}
        observed("X03-no-browser-invariant",no_browser_unchanged,lambda v:v=={"complete_pass":True,"count":3})
        current_env=copy.deepcopy(real_env);current_env["path_sha256"]="f"*64
        observed("X03-after-POST",lambda:negative("X03-after-POST",lambda c:None,"input drift: environment"),lambda v:not v["complete_pass"] and any(v["expectedError"] in x for x in v["errors"]));current_env=copy.deepcopy(real_env)
        def repeated_finish():
            first=(baseline/"execution-final.json").read_bytes();f=finish(baseline)
            return {"complete_pass":f["complete_pass"],"originalPreserved":(baseline/"execution-final.json").read_bytes()==first,"newArtifact":f["artifact"]!="execution-final.json"}
        observed("X02-final-evidence-preserved",repeated_finish,lambda v:v["complete_pass"] and v["originalPreserved"] and v["newArtifact"])
        def cli_roundtrip():
            original_argv=sys.argv;dest=output/"cli-roundtrip"
            try:
                for action in ("plan","pre","post","finish"):
                    sys.argv=["esegui-piano.py",action,"--profile","full","--base",base,"--out",str(dest)];main()
                f=_read(dest/"execution-final.json",core)
                return {"complete_pass":f["complete_pass"],"count":f["count"],"actions":["plan","pre","post","finish"]}
            finally:sys.argv=original_argv
        observed("X04-cli-roundtrip",cli_roundtrip,lambda v:v["complete_pass"] and v["count"]==2)
        def cli_reject_empty():
            previous=sys.argv
            try:
                sys.argv=["esegui-piano.py","finish","--out",str(output/"cli-empty")]
                try:main()
                except SystemExit as exc:return {"exit":exc.code,"complete_pass":_read(output/"cli-empty/execution-final.json",core)["complete_pass"]}
                raise AssertionError("CLI accepted empty final report")
            finally:sys.argv=previous
        observed("X04-cli-reject-empty",cli_reject_empty,lambda v:v=={"exit":1,"complete_pass":False})
        fix01_record_self_test(baseline,output/"record-validation")

    finally:
        ROOT,commands,module=original_root,original_commands,original_module;core.environment=original_environment
        if temporary:temporary.cleanup()
    print("PASS FIX01 "+str(len(cases))+" synthetic cases; zero game/browser/setup",flush=True)
    return {"cases":len(cases),"status":"PASS","scope":"synthetic executor evidence; metadata setup injection, not hosted CI proof"}

def fix01_record_self_test(baseline,evidence,only=None):
    """Independent pure record validators; baseline receipts were produced by the real fixture executor."""
    import copy
    core=_core();baseline=Path(baseline);evidence=Path(evidence);evidence.mkdir(parents=True,exist_ok=True)
    report=_read(baseline/"effective-plan.json",core);source=_receipts(baseline,report,core);rows=[]
    def checked(label,call,error=None):
        if only is not None and label not in only:return
        start=time.monotonic();row={"id":label}
        try:
            value=call()
        except (ValueError,AssertionError) as exc:
            if error is None or error not in str(exc):
                row.update(status="FAIL",error=str(exc));raise
            row.update(status="PASS",rejected=str(exc))
        else:
            if error is not None:
                row.update(status="FAIL",error="invalid record accepted: "+label)
                raise PlanValidationError(row["error"])
            row.update(status="PASS",result=value)
        finally:
            row["seconds"]=time.monotonic()-start;rows.append(row);write(evidence/"RECORD_VALIDATION_CASES.json",rows)
    def positive():
        results,phases,issues=_trace(report,source,core)
        _require([r["id"] for r in results]==["reference.fixture_pre","reference.laboratorio_canonico_fixture_post"],"baseline IDs")
        _require(not issues and phases["pre"]["status"]==phases["post"]["status"]=="PASS","baseline phases")
        return {"validatedResults":2,"baseline":"real executor-produced receipts, no new command execution"}
    checked("record-baseline",positive)
    def mutate(fn):
        records=copy.deepcopy(source);result=next(r["result"] for r in records if r["kind"]=="command-result");fn(result);_trace(report,records,core)
    tests=[("record-negative-time",lambda x:x.update(seconds=-1),"time"),
           ("record-nan-time",lambda x:x.update(seconds=float('nan')),"time"),
           ("record-inf-time",lambda x:x.update(seconds=float('inf')),"time"),
           ("record-bool-time",lambda x:x.update(seconds=True),"time"),
           ("record-inner-schema",lambda x:x.update(schema=999),"schema"),
           ("record-bool-schema",lambda x:x.update(schema=True),"schema"),
           ("record-float-schema",lambda x:x.update(schema=1.0),"schema"),
           ("record-bool-exit",lambda x:x.update(exit_code=False),"status/exit_code"),
           ("record-PASS-nonzero",lambda x:x.update(exit_code=1,status="PASS"),"inconsistent"),
           ("record-FAIL-no-cause",lambda x:x.update(exit_code=0,status="FAIL"),"inconsistent"),
           ("record-head",lambda x:x.update(head="0"*40),"head/profile/plan/phase"),
           ("record-phase",lambda x:x.update(phase="post"),"head/profile/plan/phase"),
           ("record-command",lambda x:x.update(cwd="foreign"),"command identity")]
    for label,mutation,error in tests:checked(label,lambda fn=mutation:mutate(fn),error)
    def bool_exit_view():
        import tempfile
        with tempfile.TemporaryDirectory(prefix="test01-typed-view-") as temp:
            path=Path(temp);value=copy.deepcopy(_view(report,source));value["results"][0]["exit_code"]=False
            write(path/"execution.json",value);_validate_view(path,report,source,core)
    checked("view-bool-exit",bool_exit_view,"altered")
    for label,text in [("json-duplicate-key",'{"a":1,"a":2}'),("json-nonfinite",'{"a":NaN}'),("json-overflow",'{"a":1e999}')]:
        checked(label,lambda t=text:core.strict_json(t),"duplicate" if label=="json-duplicate-key" else "nonfinite")
    print("PASS FIX01 record/schema validators "+str(len(rows))+"; no commands executed",flush=True)
    return {"status":"PASS","cases":len(rows),"scope":"pure validators only, independently specified negative invariants"}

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
    fix01_self_test()
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("action",choices=("plan","pre","post","finish","self-test"))
    parser.add_argument("--profile",choices=(*PROFILES,"full"),default="full")
    parser.add_argument("--base",default="origin/main")
    parser.add_argument("--out",type=Path,default=Path("test01-operative"))
    a=parser.parse_args();out=a.out.resolve()
    if a.action=="self-test":self_test()
    elif a.action=="plan":plan(a.profile,a.base,out)
    elif a.action=="finish":
        result=finish(out)
        if not result["complete_pass"]:raise SystemExit(1)
    else:run(a.profile,a.action,out)
if __name__=="__main__":main()
