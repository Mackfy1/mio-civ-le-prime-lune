#!/usr/bin/env python3
"""TEST-01 core input identity. Shadow only; never authorizes exclusions or executes game tests."""
import contextlib,hashlib,importlib.metadata,json,os,platform,subprocess,sys,tempfile
import functools,math,sysconfig
from pathlib import Path

def digest(value):
    if not isinstance(value,bytes): value=json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(",",":")).encode()
    return hashlib.sha256(value).hexdigest()
def git(root,*args,input=None):
    return subprocess.check_output(["git","-C",str(root),*args],input=input,stderr=subprocess.PIPE)
def clean(root):
    # Includes index, unstaged changes and all non-ignored untracked paths.
    raw=git(root,"status","--porcelain=v1","-z","--untracked-files=all")
    return {"clean":not raw,"status_sha256":digest(raw),"status":raw.decode("utf-8","backslashreplace").split("\0")[:-1]}
def environment():
    packages={}
    for name in ("playwright","PyYAML"):
        try:packages[name]=importlib.metadata.version(name)
        except importlib.metadata.PackageNotFoundError:packages[name]=None
    try:node=subprocess.check_output(["node","--version"],text=True).strip()
    except (OSError,subprocess.CalledProcessError):node=None
    return {"python":platform.python_version(),"implementation":platform.python_implementation(),"node":node,"packages":packages,
            "system":platform.system(),"machine":platform.machine(),"kernel":platform.release(),
            "variables":{k:os.getenv(k) for k in ("TZ","LANG","LC_ALL","PYTHONHASHSEED","PLAYWRIGHT_BROWSERS_PATH","SOURCE_DATE_EPOCH")},
            "path_sha256":digest(os.getenv("PATH","").encode()),"python_executable":str(Path(sys.executable).resolve()),
            "python_prefix":sys.prefix,"browser_readiness":browser_readiness()}
def snapshot(root):
    files={}
    for raw in git(root,"ls-files","-z").split(b"\0"):
        if not raw:continue
        path=raw.decode("utf-8","strict");p=Path(root)/path
        if p.is_symlink():data=os.readlink(p).encode();kind="symlink"
        elif p.is_file():data=p.read_bytes();kind="file"
        else:raise ValueError("missing tracked input: "+path)
        files[path]={"sha256":digest(data),"kind":kind,"executable":bool(p.lstat().st_mode&0o111)}
    value={"head":git(root,"rev-parse","HEAD").decode().strip(),"tree":git(root,"rev-parse","HEAD^{tree}").decode().strip(),
           "working":clean(root),"files":files,"environment":environment()}
    return {**value,"fingerprint":digest(value)}
def verify_snapshot(root,expected):
    actual=snapshot(root);issues=[]
    if not actual["working"]["clean"]:issues.append("working tree/index/untracked inputs not clean")
    for key in ("head","tree","files","environment"):
        if actual[key]!=expected.get(key):issues.append("input drift: "+key)
    if expected.get("fingerprint")!=digest({k:v for k,v in expected.items() if k!="fingerprint"}):issues.append("invalid binding fingerprint")
    return issues

def contract(root):
    try:return json.loads((Path(root)/"docs/collaudi/regole-selezione.json").read_text())["core_input_contract"]
    except (OSError,KeyError,ValueError):return None

def accepted_base(root,base,head,proof=None):
    proof=proof if proof is not None else contract(root)
    if not isinstance(proof,dict):raise ValueError("no reviewed input-base evidence")
    if proof.get("base_commit")!=base:raise ValueError("cumulative base is not the reviewed input base")
    tree=git(root,"rev-parse",base+"^{tree}").decode().strip()
    if tree!=proof.get("base_tree"):raise ValueError("stale accepted base tree")
    git(root,"merge-base","--is-ancestor",base,head)
    e=proof["evidence"];blob=git(root,"show",e["commit"]+":"+e["path"])
    if digest(blob)!=e["sha256"] or base.encode() not in blob:raise ValueError("accepted base evidence missing/stale")
    if proof.get("kind")!="accepted_input_not_adaptive_certification":raise ValueError("unsupported base evidence contract")
    return {"commit":base,"tree":tree,"evidence":e,"adaptive_certification":False}
def mode(root,commit,path):
    raw=git(root,"ls-tree","-z",commit,"--",path)
    return raw.split(b" ",1)[0].decode() if raw else None

def derived_check(root):
    compiler=Path(root)/"ModularizzazioneFase5/tools/build.py"
    if not compiler.is_file():return {"ok":False,"reason":"canonical strict compiler unavailable"}
    done=subprocess.run([sys.executable,"tools/build.py","--strict-release","--check"],cwd=compiler.parent.parent,capture_output=True,timeout=120)
    return {"ok":done.returncode==0,"exit_code":done.returncode,"log_sha256":digest(done.stdout+done.stderr),"command":["python3","tools/build.py","--strict-release","--check"]}

def gate_inventory(root):
    import yaml
    rows=[]
    for raw in git(root,"ls-files","-z","--",".github/workflows").split(b"\0"):
        if not raw:continue
        path=raw.decode();p=Path(root)/path
        if p.suffix not in (".yml",".yaml"):continue
        data=p.read_bytes();doc=yaml.load(data.decode(),Loader=yaml.BaseLoader)
        # Complete source preserves setup, env, uses, cwd, order, matrix and conditions.
        rows.append({"path":path,"sha256":digest(data),"source":data.decode(),"contract":doc,
                     "applicability":"as declared by triggers/jobs/conditions; not unconditionally required"})
    ref=Path(root)/"docs/collaudi/riferimento-cert.json"
    reference=json.loads(ref.read_text()) if ref.is_file() else None
    if reference and (Path(root)/reference["workflow"]).read_text()!=reference["workflow_source"]:raise ValueError("historical reference workflow drift")
    return {"workflows":rows,"historical_reference_steps":reference.get("steps",[]) if reference else [],
            "policy":"union inventory only; no automatic execution, basename deduplication or exclusion",
            "fingerprint":digest({"workflows":[(x["path"],x["sha256"]) for x in rows],"reference":reference})}

@contextlib.contextmanager
def fixture_repository():
    with tempfile.TemporaryDirectory(prefix="test01-core-fixture-") as temp:
        root=Path(temp);git(root,"init","-q");git(root,"config","user.name","TEST-01 synthetic fixture");git(root,"config","user.email","fixture@example.invalid")
        yield root

def fixture_acceptance(root,base):
    """Immutable Git object for a synthetic self-test, never a real green certificate."""
    body=json.dumps({"synthetic":True,"accepted_input":base,"tree":git(root,"rev-parse",base+"^{tree}").decode().strip()}).encode()
    blob=git(root,"hash-object","-w","--stdin",input=body).decode().strip()
    tree=git(root,"mktree",input=("100644 blob "+blob+"\taccepted-base.json\n").encode()).decode().strip()
    commit=git(root,"commit-tree",tree,"-p",base,"-m","synthetic input acceptance, not game evidence").decode().strip()
    return {"kind":"accepted_input_not_adaptive_certification","base_commit":base,"base_tree":git(root,"rev-parse",base+"^{tree}").decode().strip(),"evidence":{"commit":commit,"path":"accepted-base.json","sha256":digest(body)}}


# Pinned identities of the already qualified Linux x86_64 Playwright 1.56.0 payload.
# No download, installation or browser launch is performed by these checks.
BROWSER_TARGET={"package":"1.56.0","manifest_sha256":"1387ec667390e31e49040aa2c81d27720b38d32c7892d1a50c7f85b187e926c1",
 "revision":"1194","browserVersion":"141.0.7390.37","executables":{
 "chromium":{"sha256":"85918a9937192b78da8edb51c38a7af4920ac6bd9ba19939ecb0bb724d5a1a95","bytes":463227992},
 "headless":{"sha256":"6c82af1bb96955970f0ff50884bcbd75f200222414dc136076ada667bf4628d1","bytes":305768840}}}
SETUP_WORKFLOWS={'.github/workflows/verifica-fase5-modulare.yml': 'f1308c9124bc76bf996926b4b8816662cc3b7d9d38101761f42f19d3939b2951', '.github/workflows/collaudo-mirato-miociv.yml': '287a0a881e3d68f72eb9ac3a8aad5de92c15fc1c2122656a6420d28945f277b5'}

def strict_json(text):
    def pairs(items):
        data={}
        for k,v in items:
            if k in data:raise ValueError("duplicate JSON key: "+k)
            data[k]=v
        return data
    def invalid(value):raise ValueError("nonfinite JSON value: "+value)
    def floating(value):
        x=float(value)
        if not math.isfinite(x):raise ValueError("nonfinite JSON float")
        return x
    return json.loads(text,object_pairs_hook=pairs,parse_constant=invalid,parse_float=floating)

def browser_cache_root():
    value=os.getenv("PLAYWRIGHT_BROWSERS_PATH")
    if value=="-1":return str(Path(sysconfig.get_paths()["purelib"])/"playwright/driver/package/.local-browsers")
    if value:return str(Path(value).expanduser().resolve())
    return str(Path(os.getenv("XDG_CACHE_HOME",str(Path.home()/".cache")))/"ms-playwright")

@functools.lru_cache(maxsize=32)
def _binary_identity(path,dev,ino,size,mtime,ctime):
    # Cache only within this process, keyed by filesystem identity/change metadata.
    # This is accidental-drift protection, not defense against a privileged filesystem adversary.
    return {"sha256":digest(Path(path).read_bytes()),"bytes":size}

def browser_readiness():
    cache=browser_cache_root();result={"ready":False,"cache_root":cache}
    try:
        d=importlib.metadata.distribution("playwright");version=d.version
        result["package_version"]=version
        manifest=Path(d.locate_file("playwright/driver/package/browsers.json"))
        result["manifest_sha256"]=digest(manifest.read_bytes())
        data=strict_json(manifest.read_text());row=next(x for x in data["browsers"] if x["name"]=="chromium")
        result.update(revision=row["revision"],browserVersion=row["browserVersion"],executables={})
        for key,relative in {"chromium":"chromium-1194/chrome-linux/chrome","headless":"chromium_headless_shell-1194/chrome-linux/headless_shell"}.items():
            target=Path(cache)/relative
            if not target.is_file() or not os.access(target,os.X_OK):raise ValueError("browser executable missing/not executable: "+key)
            st=target.stat();result["executables"][key]={**_binary_identity(str(target),st.st_dev,st.st_ino,st.st_size,st.st_mtime_ns,st.st_ctime_ns),"path":str(target)}
        issues=browser_identity_issues(result,cache)
        result["ready"]=not issues
        if issues:result["reason"]=", ".join(issues)
    except (OSError,ValueError,KeyError,StopIteration,importlib.metadata.PackageNotFoundError) as exc:result["reason"]=str(exc)
    return result

def browser_identity_issues(info,cache):
    issues=[]
    if platform.system()!="Linux" or platform.machine()!="x86_64":issues.append("browser identity not qualified on this platform")
    for key,value in [("package_version",BROWSER_TARGET["package"]),("manifest_sha256",BROWSER_TARGET["manifest_sha256"]),("revision",BROWSER_TARGET["revision"]),("browserVersion",BROWSER_TARGET["browserVersion"]),("cache_root",cache)]:
        if info.get(key)!=value:issues.append("browser identity mismatch: "+key)
    for key,expected in BROWSER_TARGET["executables"].items():
        actual=info.get("executables",{}).get(key,{})
        for field in ("bytes","sha256"):
            if actual.get(field)!=expected[field]:issues.append("browser executable identity mismatch: "+key+"/"+field)
        rel="chromium-1194/chrome-linux/chrome" if key=="chromium" else "chromium_headless_shell-1194/chrome-linux/headless_shell"
        if actual.get("path")!=str(Path(cache)/rel):issues.append("browser executable path mismatch: "+key)
    return issues

def base_environment_issues(env):
    issues=[]
    if not str(env.get("python","")).startswith("3.11."):issues.append("Python 3.11 prerequisite missing")
    if not str(env.get("node","")).startswith("v22."):issues.append("Node22 prerequisite missing")
    if env.get("packages",{}).get("PyYAML")!="6.0.2":issues.append("PyYAML6.0.2 prerequisite missing")
    return issues

def browser_path_policy(cache,required):
    """Interpret only the already-qualified phase cache; no child-derived fallback."""
    if not required:return {"mode":"not_used_nonbrowser"}
    raw=os.getenv("PLAYWRIGHT_BROWSERS_PATH")
    if raw is not None:
        if raw in ("", "-1", "0") or not Path(raw).is_absolute():raise ValueError("unsupported qualified PLAYWRIGHT_BROWSERS_PATH setting")
        if str(Path(raw))!=raw or Path(raw).resolve()!=Path(raw):raise ValueError("noncanonical browser path setting")
    target=Path(cache)
    if not target.is_absolute() or target.resolve()!=target:raise ValueError("noncanonical phase browser cache")
    for path in (target,*target.parents):
        if path.is_symlink():raise ValueError("browser cache symlink/alias")
    return {"mode":"default" if raw is None else "explicit_absolute","parent_setting":raw,"child_source":"phase_contract.cache_root","access":"read-only contract, not OS-enforced isolation"}

def check_browser_input(contract,require_ready=False):
    if not contract["requires_browser"]:return None
    cache=contract["cache_root"]
    if browser_path_policy(cache,True)!=contract["browser_path_policy"]:raise ValueError("browser path policy drift")
    if browser_cache_root()!=cache:raise ValueError("browser cache path drift")
    for key,rel in {"chromium":"chromium-1194/chrome-linux/chrome","headless":"chromium_headless_shell-1194/chrome-linux/headless_shell"}.items():
        path=Path(cache)/rel
        for node in (path,*path.parents):
            if node.is_symlink():raise ValueError("browser executable symlink/alias")
        if path.exists():
            if not path.is_file() or not os.access(path,os.X_OK):raise ValueError("browser executable not executable")
            st=path.stat();observed=_binary_identity(str(path),st.st_dev,st.st_ino,st.st_size,st.st_mtime_ns,st.st_ctime_ns)
            if observed!=BROWSER_TARGET["executables"][key]:raise ValueError("browser executable content identity drift: "+key)
        elif require_ready:raise ValueError("browser executable missing: "+key)
    if require_ready:
        info=browser_readiness();issues=browser_identity_issues(info,cache)
        if issues or not info.get("ready"):raise ValueError("qualified browser readiness failed: "+repr(issues))
        return info
    return None

def phase_contract(root,profile,browser):
    path=".github/workflows/verifica-fase5-modulare.yml" if profile in ("full","certification") else ".github/workflows/collaudo-mirato-miociv.yml"
    target=Path(root)/path;actual=digest(target.read_bytes()) if target.is_file() else None
    known=actual==SETUP_WORKFLOWS[path]
    cache=browser_cache_root();path_policy=browser_path_policy(cache,browser)
    return {"schema":1,"profile":profile,"requires_browser":browser,"workflow":path,
            "workflow_sha256":actual,"reviewed_workflow_sha256":SETUP_WORKFLOWS[path],
            "allow_setup_between_completed_pre_and_post":bool(browser and known),
            "setup_commands":["python3 -m pip install playwright==1.56.0","python3 -m playwright install --with-deps chromium"],
            "allowed_environment_paths":["packages.playwright","browser_readiness"],
            "cache_root":cache,"browser_target":BROWSER_TARGET,"browser_path_policy":path_policy,
            "trust":"Pinned workflow declaration and qualified local identities; not proof that hosted setup executed"}

def validate_post_binding(pre,actual,contract):
    issues=[]
    for key in ("head","tree","files","working"):
        if actual[key]!=pre.get(key):issues.append("immutable PRE input drift: "+key)
    if pre.get("fingerprint")!=digest({k:v for k,v in pre.items() if k!="fingerprint"}):issues.append("invalid PRE fingerprint")
    before=pre.get("environment",{});after=actual["environment"]
    issues.extend(base_environment_issues(after))
    # No wildcard PATH/environment acceptance. Only two independently checked setup paths may change.
    stripped_before=json.loads(json.dumps(before));stripped_after=json.loads(json.dumps(after))
    for value in (stripped_before,stripped_after):
        value.get("packages",{}).pop("playwright",None);value.pop("browser_readiness",None)
    if stripped_before!=stripped_after:issues.append("undeclared base environment/PATH drift")
    changed=before!=after
    if changed and not contract["allow_setup_between_completed_pre_and_post"]:issues.append("setup transition not declared for this profile/workflow")
    if contract["requires_browser"]:
        if after.get("packages",{}).get("playwright")!=BROWSER_TARGET["package"]:issues.append("Playwright1.56.0 prerequisite missing")
        issues.extend(browser_identity_issues(after.get("browser_readiness",{}),contract["cache_root"]))
        if after.get("browser_readiness",{}).get("ready") is not True:issues.append("browser readiness missing (not launched)")
    elif changed:issues.append("non-browser profile forbids environment transition")
    if issues:raise ValueError("blocked PRE/POST binding: "+repr(issues))
    expected=json.loads(json.dumps(pre))
    if changed:
        expected["environment"]["packages"]["playwright"]=BROWSER_TARGET["package"]
        expected["environment"]["browser_readiness"]=after["browser_readiness"]
    expected["fingerprint"]=digest({k:v for k,v in expected.items() if k!="fingerprint"})
    if expected!=actual:raise ValueError("POST does not equal independently constrained expected binding")
    return expected,{"kind":"declared-setup" if changed else "unchanged","contract_fingerprint":digest(contract),"pre_fingerprint":pre["fingerprint"],"post_fingerprint":expected["fingerprint"]}

def post_phase_binding(root,pre,contract):
    return validate_post_binding(pre,snapshot(root),contract)
