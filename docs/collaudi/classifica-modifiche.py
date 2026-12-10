#!/usr/bin/env python3
"""TEST-01C.2: conservative read-only Git diff classification; never executes tests."""
import argparse
import difflib
import json
import re
import subprocess
import tempfile
import importlib.util
def _core():
    spec=importlib.util.spec_from_file_location("test01_core",Path(__file__).with_name("core-inputs.py"))
    value=importlib.util.module_from_spec(spec);spec.loader.exec_module(value);return value
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
F5 = "ModularizzazioneFase5/"
INFRA = ("docs/collaudi/", ".github/workflows/", "ModularizzazioneFase5/tools/")
TEXT_FIELDS = {"researchIntro", "researchPractice", "researchMature", "chronicle"}
MANIFEST_METADATA = {"release_sha256", "release_bytes", "release_status", "release_note", "output"}
STRUCTURAL = re.compile(r"SaveManager|PersistenceFlow|IndexedDB|indexedDB|OperationGate|MioCivOperations|resolveEventAsync|acknowledgeDiscoveryFlow|commitAsync|normalizeSave|baseState|localStorage|dispatcher|Web Locks", re.I)
MOTOR = re.compile(r"TechnologyEngine|TechnologyAttemptEngine|SaltEvaporationEngine|FoodLotEngine|CivEngine|WorkCohorts|EnvironmentEngine|research-model|ExpeditionEngine|TerritorialCrops|ConstructionEngine|threshold|prerequisites|probability|chanceGrowth|workRequired", re.I)
UI = re.compile(r"render|show[A-Z]|modal|document\.|querySelector|ProjectCenter|data-[\w-]+|atlas-ui", re.I)
AREAS = {
    "ricerca": r"research|ricerca|technolog|projectcenter|abitazioni",
    "conservazione": r"preservation|conservazione|foodlot|salatura|essiccazione|affumicatura",
    "sale": r"salt|salatura|evaporation|evaporazione",
    "territorio": r"region|territor|expedition|migrazion|relocat",
    "lavoro": r"work|civengine|costruzion|construction|priorit",
    "eventi": r"event|cronaca|chronicle|popup",
    "atlante": r"atlas|atlante",
    "dev": r"devmode|developer|dev_|eventtest",
    "persistenza": r"save|persist|indexeddb|journal|storage|operationgate",
    "interfaccia": r"render|modal|document\.|data-|\.css|style|htmlfrag|projectcenter",
    "build": r"manifest|build|dist/",
}
def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], stderr=subprocess.PIPE)
def resolve(root, ref):
    if not ref or ref.startswith("-") or re.fullmatch(r"0+", ref):
        raise ValueError("base/head absent or invalid")
    return git(root, "rev-parse", "--verify", ref + "^{commit}").decode().strip()
def blob(root, commit, path):
    return git(root, "show", commit + ":" + path)
def parse_names(raw):
    parts = raw.split(b"\0")
    if parts[-1:] != [b""]:
        raise ValueError("incomplete NUL diff")
    parts.pop()
    result = []
    i = 0
    while i < len(parts):
        status = parts[i].decode("ascii"); i += 1
        if not re.fullmatch(r"[AMDTUXB]|[RC][0-9]{1,3}", status):
            raise ValueError("unsupported status: " + status)
        n = 2 if status[0] in "RC" else 1
        if i+n > len(parts):
            raise ValueError("truncated path list")
        names = [p.decode("utf-8", "strict") for p in parts[i:i+n]]
        i += n
        result.append((status, names[0], names[-1]))
    return result
def strict_json(text):
    def pairs(items):
        result={}
        for key,value in items:
            if key in result:raise ValueError("duplicate JSON key: "+key)
            result[key]=value
        return result
    def invalid(value):raise ValueError("nonfinite JSON value: "+value)
    import math
    def finite(value):
        if not math.isfinite(float(value)):raise ValueError("nonfinite JSON float")
        return float(value)
    return json.loads(text,object_pairs_hook=pairs,parse_constant=invalid,parse_float=finite)
def json_payload(text):
    # Only a complete JSON document or precisely bounded canonical script content.
    try:
        return ("json", "", strict_json(text), "")
    except ValueError:
        match = re.fullmatch(r'(?s)(.*?<script\b[^>]*\bid="canonicalInitialProject"[^>]*>)(.*?)(</script>.*)', text)
        if not match:
            return None
        try:
            return ("embedded", match[1], strict_json(match[2]), match[3])
        except ValueError:
            return None
def narrative_diffs(a, b, path=()):
    if type(a) is not type(b):
        return None
    if isinstance(a, dict):
        if a.keys() != b.keys():
            return None
        result = []
        for k in a:
            child = narrative_diffs(a[k], b[k], path+(k,))
            if child is None:
                return None
            result.extend(child)
        return result
    if isinstance(a, list):
        if len(a) != len(b):
            return None
        result = []
        for i, (x, y) in enumerate(zip(a,b)):
            child = narrative_diffs(x,y,path+(str(i),))
            if child is None:
                return None
            result.extend(child)
        return result
    if a == b:
        return []
    # Narrow explicit allowlist, no generic title/text fields used by dispatchers.
    if isinstance(a,str) and len(path)==4 and path[:2]==("technologies","technologies") and path[2].isdigit() and path[-1] in TEXT_FIELDS and all(
        not re.search(r"[<>{}\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]|https?://", x,re.I) for x in (a,b)):
        return ["/".join(path)]
    return None
def changed_lines(old, new):
    a,b=old.splitlines(),new.splitlines()
    result=[]
    for tag,i,j,k,l in difflib.SequenceMatcher(None,a,b).get_opcodes():
        if tag!="equal":result.extend(a[i:j]);result.extend(b[k:l])
    return "\n".join(result)
def decision(level, category, reason, path, evidence="", **extra):
    return {"level": level, "category": category, "reason": reason,
            "areas": sorted(k for k, pattern in AREAS.items()
                            if re.search(pattern,path+"\n"+evidence,re.I)), **extra}
def classify(path, status, old, new, paired_source=False):
    if status != "M":
        return decision(4,"strutturale","aggiunta, rimozione, copia, rinomina o tipo modificato",path)
    if old is None or new is None:
        return decision(4,"incerta","contenuto non disponibile o binario",path)
    if path.startswith("docs/") and path.endswith(".md") and not path.startswith(("docs/collaudi/","docs/specifiche/")):
        return decision(0,"documentazione","documentazione ordinaria; nessun sorgente eseguibile",path)
    if path.startswith(INFRA) or path.startswith("docs/specifiche/"):
        return decision(4,"infrastruttura","contratti, strumenti o workflow: non ridurre la copertura",path)
    if old is None or new is None:
        return decision(4,"incerta","contenuto non disponibile o binario",path)
    if path == F5+"manifest.json":
        try:
            a,b=strict_json(old),strict_json(new)
            if not isinstance(a,dict) or not isinstance(b,dict):raise ValueError('manifest not object')
            keys={k for k in a.keys()|b.keys() if a.get(k)!=b.get(k) or (k in a)!=(k in b)}
            if keys and keys <= MANIFEST_METADATA and paired_source:
                return decision(1,"metadati-build","metadati di rilascio accompagnati da sorgenti; verifica build obbligatoria",path,fields=sorted(keys),requires_build_check=True)
        except (ValueError,TypeError):
            pass
        return decision(4,"strutturale","manifest strutturale, isolato o non interpretabile",path)
    if path.startswith(F5+"dist/"):
        return decision(1 if paired_source else 4,"generato","HTML derivato: verifica contro manifest obbligatoria; non prova di equivalenza",path,requires_build_check=True)
    if path.startswith(F5+"src/"):
        if path == F5+"src/02-script.htmlpart":
            a,b=json_payload(old),json_payload(new)
            if a and b and a[:2]==b[:2] and a[3]==b[3]:
                diffs=narrative_diffs(a[2],b[2])
                if diffs and isinstance(a[2],dict) and isinstance(b[2],dict):
                    # Only the actual canonical technology array, with stable unique IDs.
                    try:
                        rows=a[2]["technologies"]["technologies"]
                        ids=[t["id"] for t in rows]
                        valid=all(isinstance(i,str) and i for i in ids) and len(ids)==len(set(ids))
                        valid=valid and all(int(f.split("/")[2])<len(ids) for f in diffs)
                    except (KeyError,TypeError,IndexError,ValueError):
                        valid=False
                    if not valid:return decision(4,"incerta","identità delle tecnologie non verificabili",path)
                    return decision(1,"narrativa","solo campi narrativi esplicitamente ammessi; struttura JSON immutata",path," ".join(diffs),fields=diffs,requires_build_check=True)
        delta=changed_lines(old,new)
        if STRUCTURAL.search(path+"\n"+delta):
            return decision(4,"strutturale","segnali di persistenza, dispatcher o coordinamento",path,delta)
        if path.endswith((".css",".cssfrag")) or path==F5+"src/00-style.htmlpart":
            # CSS is not assumed decorative: visibility, hit-testing, layout and selectors affect interaction.
            return decision(2,"grafica","stile modificato; verificare rendering e interazione",path,delta)
        if MOTOR.search(path+"\n"+delta):
            return decision(3,"funzionale-motore","segnali di regole, motori o parametri",path,delta)
        if UI.search(path+"\n"+delta) or path.endswith(".htmlfrag"):
            return decision(2,"funzionale-ui","segnali UI; confini semantici da confermare in C.3",path,delta)
        return decision(4,"incerta","frammento non classificato con sufficiente evidenza",path,delta)
    if path.startswith("Strumenti/LaboratorioRicerca/"):
        return decision(3,"laboratorio","modello o strumenti tecnologici",path,changed_lines(old,new))
    return decision(4,"incerta","percorso non classificato",path)
def report(root, base, head, *, mode="cumulative", floor=0, release=False, certified_base=False, base_evidence=None):
    result={"schema":2,"requested_floor":floor,"release":release,"mode":mode,"requested_base":base,"requested_head":head,
            "base":None,"head":None,"changes":[],"warnings":[],"selection_authorized":False,
            "requires_full_regression":True,"level":4}
    try:
        h=resolve(root,head); b=resolve(root,base)
        result["head"]=h
        if mode=="cumulative":
            b=git(root,"merge-base",b,h).decode().strip()
        elif mode=="push" and not certified_base:
            raise ValueError("push base not certified; use cumulative mode")
        result["base"]=b
        core=_core(); working=core.clean(root)
        if not working["clean"]:raise ValueError("dirty tracked/index/untracked inputs: "+repr(working["status"]))
        result["base_binding"]=core.accepted_base(root,b,h,base_evidence)
        result["head_tree"]=git(root,"rev-parse",h+"^{tree}").decode().strip()
        git(root,"merge-base","--is-ancestor",b,h)
        changes=parse_names(git(root,"diff","--name-status","-z","-M","-C",b,h,"--"))
        paired=any(p.startswith(F5+"src/") and st in ("M","A") for st,_,p in changes)
        for st,p,q in changes:
            old=new=None
            if st=="M":
                try:
                    old,new=(blob(root,c,q).decode("utf-8","strict") for c in (b,h))
                    if "\0" in old or "\0" in new:
                        old=new=None
                except (UnicodeError,subprocess.CalledProcessError):
                    pass
            old_mode,new_mode=core.mode(root,b,p),core.mode(root,h,q)
            item=classify(q,st,old,new,paired)
            if old_mode!=new_mode or old_mode not in ("100644","100755") or new_mode not in ("100644","100755"):
                item=decision(4,"strutturale","Git mode/type change or unsupported object type",q)
            item.update(old_mode=old_mode,new_mode=new_mode)
            result["changes"].append({"status":st,"old_path":p,"path":q,**item})
        if any(c.get("requires_build_check") for c in result["changes"]):
            result["derived_integrity"]=core.derived_check(root)
            if not result["derived_integrity"]["ok"]:raise ValueError("derived source/manifest/output not verified by strict compiler")
        result["level"]=max([floor,4 if release else 0]+[c["level"] for c in result["changes"]])
        result["requires_full_regression"]=result["level"]==4
        if release: result["warnings"].append("consolidamento: L4 obbligatorio")
    except (ValueError,TypeError,KeyError,UnicodeError,subprocess.CalledProcessError,OSError) as exc:
        result.update(level=4,requires_full_regression=True)
        result["warnings"].append("fallback L4: "+str(exc))
    result["areas"]=sorted({a for c in result["changes"] for a in c["areas"]})
    result["requires_build_check"]=result["level"]==4 or any(c.get("requires_build_check") for c in result["changes"]) or any(c["path"].startswith(F5) for c in result["changes"])
    return result
def self_test():
    count=0
    core=_core()
    def fixture_report(root,base,head,**kw):
        proof=core.fixture_acceptance(root,resolve(root,base)) if base!="missing" else None
        return report(root,base,head,base_evidence=proof,**kw)
    def check(label, actual, expected):
        nonlocal count
        assert actual==expected,(label,actual,expected)
        count+=1
    src=F5+"src/02-script.htmlpart"
    a='{"technologies":{"technologies":[{"id":"prime-abitazioni","researchIntro":"prima","threshold":8}]}}'
    b=a.replace("prima","dopo")
    check("narrative",classify(src,"M",a,b)["level"],1)
    check("embedded",classify(src,"M",'<script id="canonicalInitialProject">'+a+'</script>','<script id="canonicalInitialProject">'+b+'</script>')["level"],1)
    check("mixed formula",classify(src,"M",a,b.replace(":8",":9"))["level"],3)
    check("markup not narrative",classify(src,"M",a,b.replace("dopo","<b>dopo</b>"))["level"],3)
    check("duplicate key rejected",json_payload('{"a":1,"a":2}'),None)
    check("nonfinite rejected",json_payload('{"a":NaN}'),None)
    check("overflow rejected",json_payload('{"a":1e999}'),None)
    check("wrong path",narrative_diffs({"researchIntro":"a"},{"researchIntro":"b"}),None)
    check("binary docs",classify("docs/guide.md","M",None,None)["level"],4)
    check("manifest list",classify(F5+"manifest.json","M","[]","[1]",True)["level"],4)
    check("diff prefix preserved",changed_lines("++SaveManager","--SaveManager"),"++SaveManager\n--SaveManager")
    check("unknown technology id",classify(src,"M",a.replace('"id":"prime-abitazioni",',''),b.replace('"id":"prime-abitazioni",',''))["level"],4)
    check("docs",classify("docs/guide.md","M","a","b")["level"],0)
    check("spec",classify("docs/specifiche/x.md","M","a","b")["level"],4)
    check("style",classify(F5+"src/00-style.htmlpart","M","a{color:red}","a{color:blue}")["level"],2)
    check("UI",classify(F5+"src/gioco/runtime/198-projectcenter.jsfrag","M","renderCard(1)","renderCard(2)")["level"],2)
    check("save",classify(F5+"src/x.jsfrag","M","SaveManager.read()","SaveManager.write()")["level"],4)
    check("unknown",classify(F5+"src/x.jsfrag","M","foo()","bar()")["level"],4)
    check("rename",classify(F5+"src/x.jsfrag","R100",None,None)["level"],4)
    check("delete",classify(F5+"src/x.jsfrag","D",None,None)["level"],4)
    check("binary",classify(F5+"src/x.jsfrag","M",None,None)["level"],4)
    check("manifest paired",classify(F5+"manifest.json","M",'{"release_bytes":1}','{"release_bytes":2}',True)["level"],1)
    check("manifest isolated",classify(F5+"manifest.json","M",'{"release_bytes":1}','{"release_bytes":2}')["level"],4)
    check("manifest structural",classify(F5+"manifest.json","M",'{"parts":[]}','{"parts":["a"]}',True)["level"],4)
    check("generated isolated",classify(F5+"dist/x.html","M","a","b")["level"],4)
    check("generated paired",classify(F5+"dist/x.html","M","a","b",True)["requires_build_check"],True)
    check("rename parse",parse_names(b"R100\0old\0new\0M\0other\0"),[("R100","old","new"),("M","other","other")])
    with tempfile.TemporaryDirectory() as tmp:
        root=Path(tmp)
        git(root,"init","-q");git(root,"config","user.email","test@example.invalid");git(root,"config","user.name","Test")
        (root/"docs").mkdir(); (root/"docs/guide.md").write_text("a")
        git(root,"add",".");git(root,"commit","-qm","base")
        first=resolve(root,"HEAD")
        (root/"docs/guide.md").write_text("b");git(root,"commit","-qam","docs")
        second=resolve(root,"HEAD")
        check("real docs diff",fixture_report(root,first,second)["level"],0)
        check("no diff",fixture_report(root,second,second)["level"],0)
        check("floor",fixture_report(root,first,second,floor=3)["level"],3)
        check("release",fixture_report(root,first,second,release=True)["level"],4)
        check("missing base",fixture_report(root,"missing",second)["level"],4)
        check("uncertified push",fixture_report(root,first,second,mode="push")["level"],4)
        check("certified push",fixture_report(root,first,second,mode="push",certified_base=True)["level"],0)
        (root/"unknown.bin").write_bytes(b"\0x");git(root,"add",".");git(root,"commit","-qm","mixed")
        check("mixed maximum",fixture_report(root,first,"HEAD")["level"],4)
        git(root,"mv","docs/guide.md","docs/new.md");git(root,"commit","-qm","rename")
        check("actual rename",fixture_report(root,"HEAD^","HEAD")["changes"][0]["status"],"R100")
        check("dry run",fixture_report(root,first,"HEAD")["selection_authorized"],False)
    print("PASS C.2 historical",count,"classification assertions")
    assert count==37
    with core.fixture_repository() as root:
        (root/"docs").mkdir();doc=root/"docs/guide.md";doc.write_text("accepted\n")
        git(root,"add",".");git(root,"commit","-qm","base");base=resolve(root,"HEAD");proof=core.fixture_acceptance(root,base)
        def guarded(**kw):return report(root,base,"HEAD",base_evidence=proof,**kw)
        doc.write_text("dirty\n");check("F1-01 dirty tracked",guarded()["level"],4);doc.write_text("accepted\n")
        unknown=root/"untracked.js";unknown.write_text("synthetic");check("F1-02 relevant untracked",guarded()["level"],4);unknown.unlink()
        doc.write_text("index\n");git(root,"add","docs/guide.md");check("F1-03 index mismatch",guarded()["level"],4);git(root,"restore","--staged","docs/guide.md");doc.write_text("accepted\n")
        doc.chmod(0o755);git(root,"add","docs/guide.md");git(root,"commit","-qm","mode only");check("F1-04 raw mode",guarded()["level"],4)
        doc.unlink();doc.symlink_to("missing-target");git(root,"add","docs/guide.md");git(root,"commit","-qm","type change");check("F1-05 symlink type",guarded()["level"],4)
        check("F1-06 unvalidated cumulative base",report(root,base,"HEAD")["level"],4)
        stale={**proof,"base_tree":"0"*40};check("F1-07 stale base/tree",report(root,base,"HEAD",base_evidence=stale)["level"],4)
        doc.unlink();doc.write_text("accepted\n");doc.chmod(0o644);src=root/"ModularizzazioneFase5/src";dist=root/"ModularizzazioneFase5/dist";src.mkdir(parents=True);dist.mkdir();(src/"x.jsfrag").write_text("render(1)");(dist/"x.html").write_text("old")
        git(root,"add",".");git(root,"commit","-qm","synthetic generated base");base=resolve(root,"HEAD");proof=core.fixture_acceptance(root,base)
        (src/"x.jsfrag").write_text("render(2)");(dist/"x.html").write_text("inconsistent output");git(root,"commit","-qam","incoherent derived output")
        check("F1-08 derived integrity",guarded()["level"],4)
    print("PASS F1 8 input-integrity cases; C.2 total",count)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--base",default="origin/main");p.add_argument("--head",default="HEAD")
    p.add_argument("--mode",choices=("cumulative","push"),default="cumulative")
    p.add_argument("--certified-base",action="store_true",help="Only use with independently verified base; not a certification mechanism")
    p.add_argument("--release",action="store_true");p.add_argument("--floor",type=int,choices=range(5),default=0)
    p.add_argument("--out",type=Path);p.add_argument("--self-test",action="store_true")
    args=p.parse_args()
    self_test()
    if args.self_test:return
    r=report(ROOT,args.base,args.head,mode=args.mode,floor=args.floor,release=args.release,certified_base=args.certified_base)
    if args.out:
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in r.items() if k!="changes"},ensure_ascii=False,indent=2))
    print("Changed paths:",len(r["changes"]))
if __name__=="__main__":
    main()
