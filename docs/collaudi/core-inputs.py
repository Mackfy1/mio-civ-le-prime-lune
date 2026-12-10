#!/usr/bin/env python3
"""TEST-01 core input identity. Shadow only; never authorizes exclusions or executes game tests."""
import contextlib,hashlib,importlib.metadata,json,os,platform,subprocess,sys,tempfile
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
            "path_sha256":digest(os.getenv("PATH","").encode())}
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
