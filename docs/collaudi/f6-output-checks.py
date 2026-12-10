#!/usr/bin/env python3
"""F6 FIX infrastructure microproofs. Never invokes a game or functional test."""
import argparse,contextlib,copy,hashlib,importlib.util,io,json,os,shutil,subprocess,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
def module(file):
 s=importlib.util.spec_from_file_location('f6_'+file.replace('-','_'),ROOT/'docs/collaudi'/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
R=module('esegui-piano.py');C=R._core();R._core=lambda:C
D=json.loads((ROOT/'docs/collaudi/generated-outputs.json').read_text())
def write(p,d):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(d,indent=2)+'\n')
def git(root,*args):return C.git(root,*args).decode().strip()
def static(out):
 real={};old=json.loads(subprocess.check_output(['git','-C',str(ROOT),'show','48b4867841a5c87e5b647afe808703e594f558dd:docs/collaudi/riferimento-cert.json']))
 for name in ['certification','full','integrita','ricerca03-c','ricerca03-efg','territorio','persistenza']:
  rows=R.commands(name);p=D['profiles'][name];assert p['commands_sha256']==C.digest(rows) and p['phase_boundary']==R._boundary(name,rows)
  outputs=[D['outputs'][i] for i in p['output_indices']];pos={x['id']:i for i,x in enumerate(rows)}
  assert all(x['producer'] in pos and x['phase']==('pre' if pos[x['producer']]<p['phase_boundary'] else 'post') for x in outputs)
  assert p['output_indices']==[i for i,x in enumerate(D['outputs']) if x['producer'] in pos]
  if name=='full':assert [{k:x[k] for k in ('id','cwd','shell')} for x in rows]==old['steps']
  if name=='certification':assert len(rows)==76
  real[name]={'commands':rows,'outputs':outputs,'boundary':p['phase_boundary'],'status':'PASS_STATIC_NOT_FUNCTIONAL_EXECUTION'}
 assert set(real)==set(R.PROFILES)|{'full'}
 for wf in C.SETUP_WORKFLOWS:assert C.digest((ROOT/wf).read_bytes())==C.SETUP_WORKFLOWS[wf]
 write(out/'seven-profile-contracts.json',real);return real

def create(case,context='mirato',empty=False,failing=False,browser=False):
 if case.exists():
  n=2;original=case
  while case.exists():case=original.with_name(original.name+'-attempt'+str(n));n+=1
 case.mkdir(parents=True,exist_ok=False);root=case/'workspace';root.mkdir();operative=case/'operative';outputs=case/'outputs';logs=case/'logs'
 outputs.mkdir();logs.mkdir();operative.mkdir()
 git(root,'init','-q');git(root,'config','user.name','TEST-01 infrastructure fixture');git(root,'config','user.email','fixture@example.invalid')
 for path in C.SETUP_WORKFLOWS:
  target=root/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((ROOT/path).read_bytes())
 (root/'.gitignore').write_text('*.pyc\n__pycache__/\n');(root/'input.txt').write_text('bounded synthetic infrastructure fixture\n')
 profile='certification' if context=='certification' else 'full' if context=='full' else 'integrita' if empty else 'territorio'
 audit=next(copy.deepcopy(x) for x in D['outputs'] if x['producer']=='fase5.audit_dipendenze')
 territory=next(copy.deepcopy(x) for x in D['outputs'] if x['producer']=='fase5.test_territorio_regressioni')
 def producer(item):
  body={k:[] if k in ['checks','errors','dependency_examples','ordered_parts'] else 0 for k in item['required_keys']}
  path='Path('+repr(item['path'])+')' if item['scope']=='checkout' else 'Path(os.environ["RUNNER_TEMP"])/'+repr(item['path'])
  code='import json,os;from pathlib import Path;p='+path+';p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps('+repr(body)+')+"\\n")'
  return {'id':item['producer'],'cwd':'.','argv':[sys.executable,'-c',code],**({'env':{'MIOCIV_TEST_REPORT_DIR':'${RUNNER_TEMP}/reports'}} if item.get('redirect') else {})}
 noop=lambda ident:{'id':ident,'cwd':'.','argv':[sys.executable,'-c','print("bounded infrastructure command")']}
 if profile in ('full','certification'):
  rows=[producer(audit),noop('reference.laboratorio_canonico_fixture')];defs=[audit];boundary=1
  if context=='certification':
   repeat=copy.deepcopy(audit);repeat['producer']='gate.ui01.step_5';repeat['phase']='post';rows.append(producer(repeat));defs.append(repeat)
 else:
  rows=[noop('reference.fixture_build'),noop('reference.fixture_integrity'),noop('fase5.audit_dipendenze') if empty else producer(audit)];defs=[] if empty else [audit];boundary=3
  if not empty:rows.append(producer(territory));defs.append(territory)
 if failing:rows[-1]['argv']=[sys.executable,'-c','raise SystemExit(7)']
 if browser:
  rows[-1]['argv']=[sys.executable,'-c','from playwright.sync_api import sync_playwright\nwith sync_playwright() as p:\n b=p.chromium.launch();page=b.new_page();page.set_content("<div id=probe>F6-H01</div>");assert page.locator("#probe").inner_text()=="F6-H01";b.close();print("F6_MINIMAL_DOM_PASS")']
 # Fixture contracts openly replace functional commands; production command tables are separately verified by static().
 definition=copy.deepcopy(D);definition['outputs']=defs;definition['profiles']={profile:{'commands_sha256':C.digest(rows),'phase_boundary':boundary,'output_indices':list(range(len(defs))),'log_files':['collaudo-mirato.log'] if profile not in ('full','certification') else []}}
 write(root/'docs/collaudi/generated-outputs.json',definition)
 git(root,'add','.');git(root,'commit','-qm','F6 bounded synthetic infrastructure inputs')
 config={'profile':profile,'root':str(root),'operative':str(operative),'outputs':str(outputs),'logs':str(logs),'rows':rows,'base':git(root,'rev-parse','HEAD'),'context':context,'browser_probe':browser,'functional_commands':0}
 write(case/'fixture.json',config);return config

def activate(config):
 R.ROOT=Path(config['root']);R.commands=lambda profile:copy.deepcopy(config['rows'])
 os.environ['TEST01_OUTPUT_ROOT']=config['outputs'];os.environ['TEST01_LOG_ROOT']=config['logs']
 return Path(config['operative'])
def phase(config,stage):
 out=activate(config)
 if stage=='plan':return R.plan(config['profile'],config['base'],out)
 if stage=='finish':return R.finish(out)
 return R.run(config['profile'],stage,out)
def tee(config,failing=False):
 case=Path(config['root']).parent;log=Path(config['logs'])/'collaudo-mirato.log'
 cmd=[sys.executable,str(Path(__file__).resolve()),'phase','--out',str(case),'--stage','post']
 import shlex
 done=subprocess.run(['bash','-o','pipefail','-c',shlex.join(cmd)+' 2>&1 | tee '+shlex.quote(str(log))],capture_output=True,text=True)
 (case/'tee-console.log').write_text(done.stdout+done.stderr)
 assert log.read_text()==done.stdout
 assert done.returncode==(1 if failing else 0) or (failing and done.returncode==7)
 return done.returncode

def local(out,resume=False):
 out.mkdir(exist_ok=True,parents=True);static(out);original_root,original_commands=R.ROOT,R.commands;original_env=dict(os.environ);cases=json.loads((out/"results.json").read_text()) if resume else []
 def check(name,run):
  if resume and any(x['id']==name and x['status']=='PASS' for x in cases):return
  start=time.monotonic();buf=io.StringIO();row={'id':name,'status':'RUNNING'}
  try:
   with contextlib.redirect_stdout(buf):row['result']=run()
   row['status']='PASS'
  except BaseException as e:row.update(status='FAIL',error=str(e));raise
  finally:
   row['seconds']=round(time.monotonic()-start,3);(out/(name+'.log')).write_text(buf.getvalue());cases.append(row);write(out/'results.json',cases)
 def positive(name,context,empty=False):
  c=create(out/name,context,empty);phase(c,'plan');phase(c,'pre')
  # Simulate GitHub-managed file in RUNNER_TEMP but outside owned output root.
  outside=out/'github-owned-file';outside.write_text('runner-managed file, not trusted input or owned output')
  if context=='mirato' and not empty:tee(c)
  else:phase(c,'post')
  f=phase(c,'finish');assert f['complete_pass']
  return {'complete_pass':True,'commands':len(c['rows']),'receipts':len(list((Path(c['operative'])/'receipts').glob('*.json'))),'captures':sum(len(x.get('generated_outputs',[])) for x in f['results']),'synthetic_only':True}
 for name,ctx,empty in [('full-audit','full',False),('mirato-tee-territorio','mirato',False),('certification-repeat','certification',False),('empty-contract','mirato',True)]:check(name,lambda name=name,ctx=ctx,empty=empty:positive(name,ctx,empty))
 def negative(name,mutate,stage='post',before_plan=False):
  c=create(out/name);e=activate(c)
  if not before_plan:phase(c,'plan');phase(c,'pre')
  mutate(c)
  rejected=False;error=None
  try:phase(c,'plan' if before_plan else stage)
  except (Exception,SystemExit) as ex:rejected=True;error=str(ex)
  assert rejected,'negative accepted: '+name
  if not before_plan:
   f=phase(c,'finish');assert not f['complete_pass']
  return {'expected_rejection':True,'error':error,'synthetic_only':True}
 def file(c,name,text='foreign'):p=Path(c['outputs'])/name;p.write_text(text)
 checks=[('preexisting-output',lambda c:file(c,'foreign'),True),('overlap',lambda c:c.update(outputs=c['operative']),True),('symlink-root',lambda c:(Path(c['root']).parent/'linked').symlink_to(c['outputs']) or c.update(outputs=str(Path(c['root']).parent/'linked')),True),('root-drift',lambda c:c.update(outputs=c['logs']),False),('foreign-output',lambda c:file(c,'foreign'),False),('untracked',lambda c:(Path(c['root'])/'foreign').write_text('x'),False),('ignored-untracked',lambda c:(Path(c['root'])/'foreign.pyc').write_text('x'),False),('tracked',lambda c:(Path(c['root'])/'input.txt').write_text('changed'),False),('mode',lambda c:(Path(c['root'])/'input.txt').chmod(0o755),False),('index',lambda c:git(Path(c['root']),'update-index','--chmod=+x','input.txt'),False),('schema',lambda c:(Path(c['root'])/'ModularizzazioneFase5/reports/audit_dipendenze.json').write_text('[]'),False),('substitution',lambda c:(Path(c['root'])/'ModularizzazioneFase5/reports/audit_dipendenze.json').write_text('{}'),False),('incomplete-receipts',lambda c:sorted((Path(c['operative'])/'receipts').glob('*.json'))[-1].unlink(),False)]
 for name,mut,before in checks:check(name,lambda name=name,mut=mut,before=before:negative(name,mut,before_plan=before))
 def bad_phase():
  c=create(out/'wrong-phase');p=Path(c['root'])/'docs/collaudi/generated-outputs.json';d=json.loads(p.read_text());d['outputs'][0]['phase']='post';write(p,d);git(Path(c['root']),'add','.');git(Path(c['root']),'commit','-qm','invalid phase fixture');c['base']=git(Path(c['root']),'rev-parse','HEAD')
  try:phase(c,'plan')
  except ValueError as ex:assert 'producer/phase' in str(ex);return {'expected_rejection':True,'error':str(ex)}
  raise AssertionError('wrong phase accepted')
 check('wrong-phase',bad_phase)
 def bad_capture():
  c=create(out/'wrong-capture');phase(c,'plan');phase(c,'pre');e=activate(c);p=json.loads((e/'effective-plan.json').read_text());rows=R._receipts(e,p,C);result=next(copy.deepcopy(x['result']) for x in rows if x.get('kind')=='command-result' and x['result'].get('generated_outputs'));result['generated_outputs'][0]['producer']='foreign'
  try:R._output_module().state(R.ROOT,p,e,[],C,result)
  except ValueError as ex:return {'expected_rejection':True,'error':str(ex)}
  raise AssertionError('foreign capture accepted')
 check('wrong-capture',bad_capture)
 def failing_tee():
  c=create(out/'failing-tee',failing=True);phase(c,'plan');phase(c,'pre');code=tee(c,True);f=phase(c,'finish');assert code!=0 and not f['complete_pass'];return {'exit_code':code,'complete_pass':False}
 check('failing-tee',failing_tee)

 def invalid_producer(name,stale=False):
  c=create(out/name,'certification' if stale else 'full');idx=-1 if stale else 0
  c['rows'][idx]['argv']=[sys.executable,'-c','print("no output rewrite")' if stale else 'from pathlib import Path;p=Path("ModularizzazioneFase5/reports/audit_dipendenze.json");p.parent.mkdir(parents=True,exist_ok=True);p.write_text("[]")']
  root=Path(c['root']);p=root/'docs/collaudi/generated-outputs.json';d=json.loads(p.read_text());d['profiles'][c['profile']]['commands_sha256']=C.digest(c['rows']);write(p,d);git(root,'add','.');git(root,'commit','-qm','explicit negative producer');c['base']=git(root,'rev-parse','HEAD');phase(c,'plan')
  if stale:phase(c,'pre')
  try:phase(c,'post' if stale else 'pre')
  except (Exception,SystemExit):pass
  else:raise AssertionError('invalid producer accepted')
  f=phase(c,'finish');assert not f['complete_pass'];assert any(('freshly' if stale else 'JSON root type') in str(x) for x in f['results']);return {'expected_rejection':True,'complete_pass':False}
 check('invalid-json-producer',lambda:invalid_producer('invalid-json-producer'))
 check('stale-producer',lambda:invalid_producer('stale-producer',True))
 def changed_environment():
  c=create(out/'environment-drift');phase(c,'plan');phase(c,'pre');new=Path(c['outputs']).with_name('different-output-root');new.mkdir();c['outputs']=str(new)
  try:phase(c,'post')
  except ValueError as ex:assert 'contract/environment drift' in str(ex);return {'expected_rejection':True,'error':str(ex)}
  raise AssertionError('environment drift accepted')
 check('environment-drift',changed_environment)
 def tamper():
  c=create(out/'tampered-plan');phase(c,'plan');p=Path(c['operative'])/'effective-plan.json';d=json.loads(p.read_text());d['effective_commands'].pop();write(p,d)
  try:phase(c,'pre')
  except ValueError as ex:assert 'fingerprint' in str(ex);f=phase(c,'finish');assert not f['complete_pass'];return {'expected_rejection':True,'error':str(ex),'complete_pass':False}
  raise AssertionError('tampered plan accepted')
 check('tampered-plan',tamper)
 R.ROOT,R.commands=original_root,original_commands;os.environ.clear();os.environ.update(original_env)
 latest={x['id']:x for x in cases};assert all(x['status']=='PASS' for x in latest.values());print(json.dumps({'checks':len(latest),'PASS':len(latest),'historical_attempt_rows':len(cases),'game_commands':0,'browser_launches':0,'seconds':round(sum(x['seconds'] for x in cases),3)}))

def hosted_checks(case,incomplete=False):
 c=json.loads((case/'fixture.json').read_text());out=activate(c);report=json.loads((out/'effective-plan.json').read_text());results=[]
 if incomplete:
  f=R.finish(out);assert not f['complete_pass'];assert any('PRE/POST' in e for e in f['validation_errors']);write(case/'EXPECTED_INCOMPLETE.json',{'complete_pass':False,'artifact':f['artifact'],'status':'PASS_expected_rejection'});return
 R._validate_plan(report,C,out)
 foreign=Path(c['outputs'])/'undeclared-hosted-file';foreign.write_text('owned synthetic negative probe')
 try:
  try:R._validate_plan(report,C,out)
  except ValueError as ex:results.append({'id':'foreign-output','status':'PASS_expected_rejection','error':str(ex)})
  else:raise AssertionError('foreign output accepted')
 finally:foreign.unlink()
 live=Path(c['root'])/'input.txt';before=live.read_bytes();live.write_text('intentional synthetic drift')
 try:
  try:R._validate_plan(report,C,out)
  except ValueError as ex:results.append({'id':'tracked-drift','status':'PASS_expected_rejection','error':str(ex)})
  else:raise AssertionError('tracked drift accepted')
 finally:live.write_bytes(before)
 rows=R._receipts(out,report,C);_,phases,_=R._trace(report,rows,C);binding=phases['post']['binding'];lang=os.environ.get('LANG');os.environ['LANG']='F6_deliberate_drift'
 try:assert R._verify_bound(report,out,C,binding);results.append({'id':'environment-drift','status':'PASS_expected_rejection'})
 finally:
  if lang is None:os.environ.pop('LANG',None)
  else:os.environ['LANG']=lang
 R._validate_plan(report,C,out);assert not R._verify_bound(report,out,C,binding)
 write(case/'HOSTED_NEGATIVE_CHECKS.json',results)

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('action',choices=['local','static','prepare','phase','incomplete','hosted-checks']);p.add_argument('--out',required=True,type=Path);p.add_argument('--context',choices=['full','mirato'],default='full');p.add_argument('--resume',action='store_true');p.add_argument('--stage',choices=['plan','pre','post','finish']);a=p.parse_args()
 if a.action=='local':local(a.out,a.resume)
 elif a.action=='static':a.out.mkdir(parents=True,exist_ok=True);static(a.out)
 elif a.action in ('incomplete','hosted-checks'):hosted_checks(a.out,a.action=='incomplete')
 elif a.action=='prepare':
  a.out.parent.mkdir(parents=True,exist_ok=True);c=create(a.out,a.context,browser=a.context=='full');phase(c,'plan')
 else:
  c=json.loads((a.out/'fixture.json').read_text());f=phase(c,a.stage)
  if a.stage=='finish':
   write(a.out/'HOSTED_CONTEXT_RESULT.json',{'complete_pass':f['complete_pass'],'final_artifact':f['artifact'],'functional_commands':0,'minimal_browser':c['browser_probe'],'source_runner_sha256':hashlib.sha256((ROOT/'docs/collaudi/esegui-piano.py').read_bytes()).hexdigest()})
   if not f['complete_pass']:raise SystemExit(1)
