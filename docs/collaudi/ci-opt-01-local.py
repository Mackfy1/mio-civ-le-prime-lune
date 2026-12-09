#!/usr/bin/env python3
"""Explicit local execution. No automatic dispatch, push, credentials or cloud fallback."""
import argparse,hashlib,importlib.metadata,json,os,platform,subprocess,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
WF=ROOT/".github/workflows/collaudo-ui01-p01-2.yml"
def git(*a):
    return subprocess.check_output(["git","-C",str(ROOT),*a],text=True).strip()
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--profile",choices=["qualification","cumulative"],required=True)
    p.add_argument("--sha",required=True)
    p.add_argument("--out",type=Path,required=True)
    a=p.parse_args()
    if platform.system()!="Linux":raise SystemExit("Use isolated Linux/WSL environment; no Windows-native equivalence claimed.")
    if sys.version_info[:2]!=(3,11):raise SystemExit("Python 3.11 required")
    node=subprocess.check_output(["node","--version"],text=True).strip()
    if not node.startswith("v22."):raise SystemExit("Node 22 required")
    if importlib.metadata.version("playwright")!="1.56.0":raise SystemExit("Playwright 1.56.0 required")
    if git("rev-parse","HEAD")!=a.sha or git("status","--porcelain","--untracked-files=no"):raise SystemExit("Checkout exact reviewed SHA with no tracked modifications")
    out=a.out.resolve()
    if out==ROOT or ROOT in out.parents:raise SystemExit("Output must be outside repository")
    out.mkdir(parents=True,exist_ok=False)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True);chromium=browser.version;browser.close()
    report={"schema":1,"profile":a.profile,"sha":a.sha,"workflow_sha256":sha(WF),
      "python":platform.python_version(),"node":node,"playwright":"1.56.0","chromium":chromium,
      "platform":platform.platform(),"cpu":platform.processor(),"logicalCpus":os.cpu_count(),
      "environment":"local Linux; not same-runner performance comparison","steps":[],"status":"RUNNING"}
    env=dict(os.environ,RUNNER_TEMP=str(out),EXPECTED_SHA=a.sha)
    def run(name,command,cwd=ROOT):
        i=len(report["steps"])+1;log=out/f"{i:02d}.log";start=time.perf_counter()
        print(f"[{i}] {name}",flush=True)
        with log.open("w",encoding="utf-8") as f:
            proc=subprocess.Popen(["bash","-e","-o","pipefail","-c",command],cwd=cwd,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,errors="replace")
            for line in proc.stdout:
                f.write(line);f.flush();print(line,end="",flush=True)
            rc=proc.wait()
        report["steps"].append({"name":name,"command":command,"cwd":str(cwd.relative_to(ROOT)),"returncode":rc,"seconds":time.perf_counter()-start,"log":log.name,"sha256":sha(log)})
        if rc:raise RuntimeError(name+" failed")
    try:
        if a.profile=="qualification":
            run("CI policy contract","python3 docs/collaudi/test_ci_opt_01.py")
            run("TEST-01","python3 docs/collaudi/analizza-registro.py --out \"$RUNNER_TEMP/ui01-registry\"")
            run("Strict release","python3 tools/build.py --strict-release --check",ROOT/"ModularizzazioneFase5")
            run("P045 actual browser smoke","python3 ModularizzazioneFase5/tools/test_ui01_p04_2_smoke.py")
        else:
            import yaml
            # Only the reviewed workflow is executed, not external YAML or
            # dynamically selected commands. Setup actions are preprovisioned.
            steps=yaml.safe_load(WF.read_text())["jobs"]["p01-2"]["steps"]
            for step in steps:
                if "run" not in step:continue
                if step.get("name")=="Installa Chromium Playwright":
                    report["provisioning"]={"step":step["name"],"status":"preinstalled and browser launch verified"};continue
                if "if" in step or "shell" in step or "${{" in step["run"]:
                    raise RuntimeError("unreviewed shell condition or expression")
                cwd=(ROOT/step.get("working-directory",".")).resolve()
                if cwd!=ROOT and ROOT not in cwd.parents:raise RuntimeError("invalid cwd")
                if step.get("env") and set(step["env"])!={"EXPECTED_SHA"}:raise RuntimeError("unreviewed step environment")
                run(step["name"],step["run"],cwd)
        if git("rev-parse","HEAD")!=a.sha or git("status","--porcelain","--untracked-files=no"):raise RuntimeError("tracked input changed")
        report["status"]="PASS"
    except BaseException as e:
        report["status"]="FAIL";report["error"]=str(e);raise
    finally:
        (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
    print("CI_OPT_01_LOCAL_PASS "+json.dumps({"profile":a.profile,"sha":a.sha,"steps":len(report["steps"])}),flush=True)
if __name__=="__main__":main()
