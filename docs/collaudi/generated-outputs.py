"""Fail-closed generated output adapter; raw CORE guards remain unchanged."""
import json,os,stat,subprocess
from pathlib import Path

def require(ok,message):
    if not ok:raise ValueError('generated outputs: '+message)
def safe(root,path):
    root=Path(root).resolve();rel=Path(path)
    require(isinstance(path,str) and not rel.is_absolute() and bool(rel.parts) and all(x not in ('..','.') for x in rel.parts),'unsafe relative path')
    target=root/rel
    for p in [target,*target.parents]:
        if p==root:break
        require(not p.is_symlink(),'symlink/escape: '+path)
    require(target.resolve().is_relative_to(root),'path escape')
    return target

def contract(root,core):
    require(os.getenv('MIOCIV_TEST_REPORT_DIR') is None,'inherited report destination override forbidden')
    root=Path(root);path=root/'docs/collaudi/generated-outputs.json';d=core.strict_json(path.read_text());require(d['schema']==1,'schema')
    env={k:os.getenv(k) for k in d['environment_paths']};base=Path(env.get('RUNNER_TEMP') or '')
    require(base.is_absolute() and base.exists() and not base.resolve().is_relative_to(root.resolve()),'dedicated external RUNNER_TEMP required')
    require(not base.is_symlink(),'symlink evidence root')
    for key,value in env.items():
        p=Path(value or '');require(p.is_absolute() and p.exists() and (p==base or p.resolve().is_relative_to(base.resolve())) and not p.is_symlink(),'unbound external environment path '+key)
    for item in d['outputs']:
        safe(root if item['scope']=='checkout' else env[item['scope']],item['path'])
        if item['scope']=='checkout':require(not core.git(root,'ls-files','--',item['path']).strip(),'declared output is a tracked input')
    return {'definition_sha256':core.digest(path.read_bytes()),'environment':env,'definition':d}

def untracked(root):
    # Deliberately includes ignored files. Ignore rules are not an output authorization.
    return {p.decode() for p in subprocess.check_output(['git','-C',str(root),'ls-files','--others','-z']).split(b'\0') if p}

def initial(root,core):
    c=contract(root,core);require(not untracked(root),'preexisting untracked/ignored output')
    for d in c['definition']['outputs']:
        p=safe(root if d['scope']=='checkout' else c['environment'][d['scope']],d['path']);require(not p.exists(),'preexisting declared output')
    return c

def identity(path,definition,core):
    require(path.is_file() and not path.is_symlink(),'missing/nonregular output')
    data=path.read_bytes();require((0 if definition['format']=='text' else 1)<=len(data)<=definition['max_bytes'],'invalid size')
    if definition['format']=='json':
        value=core.strict_json(data.decode('utf-8'))
        require(type(value) is (dict if definition['type']=='object' else list),'JSON root type')
        require(all(k in value for k in definition['required_keys']),'JSON keys')
    elif definition['format']=='png':require(data.startswith(b'\x89PNG\r\n\x1a\n'),'PNG signature')
    else:data.decode('utf-8')
    return {'sha256':core.digest(data),'bytes':len(data),'mode':stat.S_IMODE(path.stat().st_mode),'type':definition['type']}

def state(root,report,out,rows,core,pending=None):
    declared=contract(root,core);require(declared==report.get('generated_output_contract'),'contract/environment drift')
    outputs=declared['definition']['outputs'];latest={}
    results=[x['result'] for x in rows if x.get('kind')=='command-result']
    if pending is not None:results.append(pending)
    for result in results:
        captures=result.get('generated_outputs',[])
        expected=[x for x in outputs if x['producer']==result['id'] and x['phase']==result['phase']]
        if result.get('status')=='PASS':require({(x['scope'],x['path']) for x in captures}>={(x['scope'],x['path']) for x in expected if x['required']},'missing output capture for successful producer')
        require(len({(x['scope'],x['path']) for x in captures})==len(captures),'duplicate capture')
        for capture in captures:
            definition=next((x for x in expected if x['path']==capture['path'] and x['scope']==capture['scope']),None);require(definition is not None,'foreign producer/phase/output')
            require(capture.get('producer')==result['id'] and capture.get('phase')==result['phase'],'producer/phase binding')
            require(capture.get('plan_id')==report['plan_id'] and capture.get('head')==report['head'] and capture.get('tree')==report['tree'],'foreign capture identity')
            archived=safe(out,capture['archive']);require(identity(archived,definition,core)==capture['identity'],'archived output drift')
            latest[(capture['scope'],capture['path'])]=capture,definition
    return latest

def external_guard(contract,latest,results):
    env=contract['environment'];base=Path(env['RUNNER_TEMP']).resolve()
    ephemeral={str(Path(env[k]).resolve()) for k in ('TEMP','TMP','TMPDIR','XDG_CONFIG_HOME','XDG_CACHE_HOME','XDG_RUNTIME_DIR')}
    authorized={str(safe(env[scope],path)) for scope,path in latest if scope!='checkout'}
    producers={r['id'] for r in results}
    # Native temporary/cache internals are external environmental outputs, never Git exceptions.
    legacy=[]
    for job in ('verifica-build','prova-browser'):
        if 'gate.legacy.'+job in producers:
            legacy += [str(base/'legacy-gates'/job),str(base/'legacy-gates'/('bin-'+job))]
    for directory,dirs,files in os.walk(base,followlinks=False):
        keep=[]
        for name in dirs:
            p=Path(directory)/name
            if str(p) in ephemeral or str(p) in legacy:continue
            require(not p.is_symlink(),'unexpected external directory symlink')
            keep.append(name)
        dirs[:]=keep
        for name in files:require(str(Path(directory)/name) in authorized,'foreign external persistent output: '+str(Path(directory)/name))

def snapshot(root,report,out,rows,core,pending=None):
    latest=state(root,report,out,rows,core,pending)
    require(untracked(root)=={path for scope,path in latest if scope=='checkout'},'foreign/preexisting/missing untracked or ignored output')
    for (scope,path),(capture,definition) in latest.items():
        base=root if scope=='checkout' else report['generated_output_contract']['environment'][scope]
        require(identity(safe(base,path),definition,core)==capture['identity'],'live output drift: '+path)
    for d in report['generated_output_contract']['definition']['outputs']:
        p=safe(root if d['scope']=='checkout' else report['generated_output_contract']['environment'][d['scope']],d['path'])
        require(not p.exists() or (d['scope'],d['path']) in latest,'output created outside producer/phase')
    results=[x['result'] for x in rows if x.get('kind')=='command-result']
    if pending is not None:results.append(pending)
    external_guard(report['generated_output_contract'],latest,results)
    actual=core.snapshot(root)
    expected_status={'?? '+p for scope,p in latest if scope=='checkout'}
    require(set(actual['working']['status'])==expected_status,'tracked/index/mode/unexpected Git change')
    # Normalize only the exactly receipted generated artifacts; all input/index/mode checks above remain active.
    actual['working']=report['input_binding']['working'];actual['fingerprint']=core.digest({k:v for k,v in actual.items() if k!='fingerprint'})
    return actual

def capture(root,report,out,command,phase,sequence,core,success):
    c=contract(root,core);require(c==report['generated_output_contract'],'contract/environment drift')
    captures=[]
    for d in c['definition']['outputs']:
        if d['producer']!=command['id'] or d['phase']!=phase:continue
        path=safe(root if d['scope']=='checkout' else c['environment'][d['scope']],d['path'])
        if not path.exists():
            require(not success or not d['required'],'expected output missing: '+d['path']);continue
        info=identity(path,d,core);archive='generated/'+str(sequence)+'/'+d['scope']+'/'+d['path'];target=safe(out,archive);target.parent.mkdir(parents=True,exist_ok=True)
        with target.open('xb') as f:f.write(path.read_bytes());f.flush();os.fsync(f.fileno())
        # Preserve mode as part of identity, not merely bytes.
        target.chmod(info['mode']);require(identity(target,d,core)==info,'archive mismatch')
        captures.append({'scope':d['scope'],'path':d['path'],'producer':command['id'],'phase':phase,'plan_id':report['plan_id'],'head':report['head'],'tree':report['tree'],'archive':archive,'identity':info})
    return captures


def command_environment(root,report,command,core):
    c=contract(root,core);require(c==report['generated_output_contract'],'contract/environment drift')
    redirect=any(x.get('redirect') and x['producer']==command['id'] for x in c['definition']['outputs'])
    expected={'MIOCIV_TEST_REPORT_DIR':'${RUNNER_TEMP}/reports'} if redirect else {}
    require(command.get('env',{})==expected,'unauthorized command environment')
    env=dict(os.environ)
    if redirect:env['MIOCIV_TEST_REPORT_DIR']=str(safe(c['environment']['RUNNER_TEMP'],'reports'))
    return env
