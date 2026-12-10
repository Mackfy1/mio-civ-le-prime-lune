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

def create(case,context='mirato',empty=False,failing=False,browser=False,minimal_target=False):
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
  browser_argv=[sys.executable,'-c','from playwright.sync_api import sync_playwright\nwith sync_playwright() as p:\n b=p.chromium.launch();page=b.new_page();page.set_content("<div id=probe>F6-H01</div>");assert page.locator("#probe").inner_text()=="F6-H01";b.close();print("F6_MINIMAL_DOM_PASS")']
  dom=case/'cache-evidence'/'dom-result.json';dom.parent.mkdir(parents=True,exist_ok=True)
  browser_argv[2]=browser_argv[2].replace('b.close();print(', 'b.close();import json;from pathlib import Path;f=Path('+repr(str(dom))+').open("x");json.dump({"status":"PASS","marker":"F6-H01","context":'+repr(context)+'},f);f.close();print(')
  if minimal_target:
   rows=[noop('reference.fixture_pre_'+str(i)) for i in range(3)]+[{'id':'reference.fixture_browser','cwd':'.','argv':browser_argv}];defs=[];boundary=3
  else:rows[-1]['argv']=browser_argv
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
 if stage=='post' and config.get('browser_probe'):
  return watch_cache(Path(config['root']).parent,'post',lambda:R.run(config['profile'],stage,out))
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

def browser_inventory(cache):
 return cache_inventory(Path(cache))

def resolve_browser(case,inventory_before=None):
 c=json.loads((case/'fixture.json').read_text());out=activate(c);report=json.loads((out/'effective-plan.json').read_text());R._validate_plan(report,C,out)
 contract=report['phase_contract'];assert contract['requires_browser']
 ready=C.check_browser_input(contract,True);assert ready['ready'];cache_before=inventory_before if inventory_before is not None else browser_inventory(contract['cache_root'])
 # Independently validate the legitimate setup transition before any child driver runs.
 C.validate_post_binding(report['input_binding'],R._bound_snapshot(report,out,C),contract)
 command=report['effective_commands'][report['phase_boundary']];env=R._output_module().command_environment(R.ROOT,report,out,command,C)
 code='from playwright.sync_api import sync_playwright;import json,sys,importlib.metadata\nwith sync_playwright() as p: print(json.dumps({"chromium":p.chromium.executable_path,"python":sys.executable,"package":importlib.metadata.version("playwright")}))'
 api=subprocess.run([command['argv'][0] if 'argv' in command else sys.executable,'-c',code],env=env,cwd=R.ROOT,capture_output=True,text=True,check=True)
 (case/'RESOLVER_API.log').write_text(api.stdout+api.stderr);observed=json.loads(api.stdout)
 import importlib.metadata
 driver=Path(importlib.metadata.distribution('playwright').locate_file('playwright/driver/package/lib/server/registry/index.js'))
 js='const r=require('+json.dumps(str(driver))+').registry; console.log(JSON.stringify({chromium:r.findExecutable("chromium").executablePath(),headless:r.findExecutable("chromium-headless-shell").executablePath()}));'
 registry=subprocess.run(['node','-e',js],env=env,cwd=R.ROOT,capture_output=True,text=True,check=True)
 (case/'RESOLVER_REGISTRY.log').write_text(registry.stdout+registry.stderr);paths=json.loads(registry.stdout)
 assert observed['package']=='1.56.0' and observed['python']==sys.executable
 assert observed['chromium']==paths['chromium']==ready['executables']['chromium']['path']
 assert paths['headless']==ready['executables']['headless']['path']
 assert env['PLAYWRIGHT_BROWSERS_PATH']==contract['cache_root'] and env['XDG_CACHE_HOME']!=str(Path(contract['cache_root']).parent)
 C.check_browser_input(contract,True)
 result={'status':'PASS_NO_LAUNCH','cache_inventory_before':cache_before,'permissions':{k:Path(v['path']).stat().st_mode for k,v in ready['executables'].items()},'API':observed,'registry':paths,'registry_source_sha256':hashlib.sha256(driver.read_bytes()).hexdigest(),'qualified_input':ready,'child_PLAYWRIGHT_BROWSERS_PATH':env['PLAYWRIGHT_BROWSERS_PATH'],'child_XDG_CACHE_HOME':env['XDG_CACHE_HOME'],'launches':0,'downloads':0,'installs':0,'method':'real sync Playwright Chromium API and pinned1.56 registry executablePath; same child environment as actual runner command'}
 cache_write(case/'BROWSER_RESOLUTION.json',result);return result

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

def resume_local(out):
 out.mkdir(exist_ok=False,parents=True);original_env=dict(os.environ);original_root,original_commands=R.ROOT,R.commands;results=[]
 default_cache=C.browser_cache_root()
 def check(name,call):
  start=time.monotonic();buf=io.StringIO();row={'id':name,'status':'RUNNING'}
  try:
   os.environ.clear();os.environ.update(original_env)
   with contextlib.redirect_stdout(buf):row['result']=call()
   row['status']='PASS'
  except BaseException as e:row.update(status='FAIL',error=str(e));raise
  finally:
   row['seconds']=round(time.monotonic()-start,3);(out/(name+'.log')).write_text(buf.getvalue());results.append(row);write(out/'results.json',results)
 def positive(name,context,explicit=False,empty=False):
  if explicit:os.environ['PLAYWRIGHT_BROWSERS_PATH']=default_cache
  c=create(out/name,context,empty=empty,browser=False);phase(c,'plan');phase(c,'pre')
  if not empty:resolved=resolve_browser(Path(c['root']).parent)
  else:
   e=activate(c);p=json.loads((e/'effective-plan.json').read_text());env=R._output_module().command_environment(R.ROOT,p,e,p['effective_commands'][0],C);assert env.get('PLAYWRIGHT_BROWSERS_PATH')==os.getenv('PLAYWRIGHT_BROWSERS_PATH');resolved={'status':'nonbrowser unchanged'}
  phase(c,'post');f=phase(c,'finish');assert f['complete_pass'];return {'complete_pass':True,'resolver':resolved['status'],'browser_launches':0}
 for name,ctx,explicit,empty in [('full-default','full',False,False),('mirato-explicit','mirato',True,False),('certification-compatibility','certification',False,False),('nonbrowser-unchanged','mirato',False,True)]:check(name,lambda name=name,ctx=ctx,explicit=explicit,empty=empty:positive(name,ctx,explicit,empty))
 def invalid_setting(value):
  c=create(out/('setting-'+str(value).replace('/','_')),'full');os.environ['PLAYWRIGHT_BROWSERS_PATH']=value
  try:phase(c,'plan')
  except ValueError as ex:assert 'unsupported' in str(ex);return {'expected_rejection':True,'setting':value,'error':str(ex)}
  raise AssertionError('unsupported setting accepted')
 for value in ['relative/path','-1','0','']:check('setting-'+(value or 'empty').replace('/','_'),lambda value=value:invalid_setting(value))
 def missing():
  c=create(out/'missing-cache','full');fake=Path(c['outputs']).with_name('not-yet-installed-cache');os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(fake);phase(c,'plan');phase(c,'pre')
  try:phase(c,'post')
  except ValueError as ex:assert 'browser' in str(ex);f=phase(c,'finish');assert not f['complete_pass'];return {'pre_allowed_before_setup':True,'post_rejected':True,'error':str(ex)}
  raise AssertionError('missing installed browser accepted')
 check('missing-after-pre',missing)
 def cache_negative(name,kind):
  c=create(out/name,'full');fake=Path(c['outputs']).with_name('cache-input')
  if kind=='overlap':fake=Path(c['outputs'])
  elif kind=='alias':fake.symlink_to(default_cache)
  else:
   p=fake/'chromium-1194/chrome-linux/chrome';p.parent.mkdir(parents=True);p.write_text('mutated executable identity');p.chmod(0o644 if kind=='permission' else 0o755)
  os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(fake)
  try:phase(c,'plan')
  except ValueError as ex:return {'expected_rejection':True,'kind':kind,'error':str(ex)}
  raise AssertionError('invalid cache accepted')
 for name,kind in [('overlap-cache','overlap'),('alias-cache','alias'),('mutated-identity','identity'),('missing-execute-permission','permission')]:check(name,lambda name=name,kind=kind:cache_negative(name,kind))
 def capture_drift():
  c=create(out/'capture-environment-drift','full');phase(c,'plan');phase(c,'pre');e=activate(c);p=json.loads((e/'effective-plan.json').read_text());os.environ['PLAYWRIGHT_BROWSERS_PATH']=default_cache # parent default -> explicit is a declared-input drift even if same canonical cache
  for call in [lambda:R._output_module().before_command(R.ROOT,p,e,p['effective_commands'][0],'pre',C),lambda:R._output_module().capture(R.ROOT,p,e,p['effective_commands'][0],'pre',99,C,True)]:
   try:call()
   except ValueError:pass
   else:raise AssertionError('browser environment drift ignored at capture/before-command')
  return {'both_capture_boundaries_rejected':True}
 check('capture-environment-drift',capture_drift)
 def nonbrowser_transition():
  c=create(out/'nonbrowser-transition','mirato',empty=True);phase(c,'plan');phase(c,'pre');e=activate(c);p=json.loads((e/'effective-plan.json').read_text());before=p['input_binding'];after=copy.deepcopy(before);after['environment']['packages']['playwright']='different';after['fingerprint']=C.digest({k:v for k,v in after.items() if k!='fingerprint'})
  try:C.validate_post_binding(before,after,p['phase_contract'])
  except ValueError as ex:assert 'non-browser' in str(ex);return {'expected_rejection':True,'error':str(ex)}
  raise AssertionError('nonbrowser setup transition accepted')
 check('nonbrowser-transition',nonbrowser_transition)
 def conflict():
  c=create(out/'conflicting-contract','full');phase(c,'plan');phase(c,'pre');e=activate(c);p=json.loads((e/'effective-plan.json').read_text());p['phase_contract']['cache_root']=c['outputs']
  try:R._output_module().command_environment(R.ROOT,p,e,p['effective_commands'][-1],C)
  except ValueError as ex:return {'expected_rejection':True,'error':str(ex)}
  raise AssertionError('conflicting browser pointer accepted')
 check('conflicting-contract',conflict)
 def negative_resolver():
  c=create(out/'old-c5-divergence','full');phase(c,'plan');phase(c,'pre');e=activate(c);p=json.loads((e/'effective-plan.json').read_text());env=R._output_module().command_environment(R.ROOT,p,e,p['effective_commands'][-1],C);env.pop('PLAYWRIGHT_BROWSERS_PATH',None)
  import importlib.metadata
  driver=Path(importlib.metadata.distribution('playwright').locate_file('playwright/driver/package/lib/server/registry/index.js'));js='const r=require('+json.dumps(str(driver))+').registry;console.log(JSON.stringify({chromium:r.findExecutable("chromium").executablePath(),headless:r.findExecutable("chromium-headless-shell").executablePath()}))'
  done=subprocess.run(['node','-e',js],env=env,capture_output=True,text=True,check=True);paths=json.loads(done.stdout);assert all(str(Path(c['outputs'])/'xdg-cache') in value and default_cache not in value for value in paths.values());return {'actual_registry_paths_without_fix':paths,'launches':0,'divergence_demonstrated':True}
 check('old-c5-child-divergence',negative_resolver)
 # Relevant output/receipt safeguards only, not the24-case suite.
 def output_receipts():
  c=create(out/'output-receipt-guards','full');phase(c,'plan');phase(c,'pre');e=activate(c);p=json.loads((e/'effective-plan.json').read_text());bad=Path(c['outputs'])/'foreign';bad.write_text('not declared')
  try:
   try:R._validate_plan(p,C,e)
   except ValueError:pass
   else:raise AssertionError('foreign output accepted')
  finally:bad.unlink()
  final=phase(c,'finish');assert not final['complete_pass'];return {'foreign_output_rejected':True,'incomplete_finish_false':True}
 check('output-receipt-guards',output_receipts)
 os.environ.clear();os.environ.update(original_env);R.ROOT,R.commands=original_root,original_commands
 print(json.dumps({'delta_cases':len(results),'PASS':sum(x['status']=='PASS' for x in results),'seconds':round(sum(x['seconds'] for x in results),3),'browser_launches':0,'full24_replayed':False}))

# C01-C05: cache evidence lives beside (never inside) output/cache/receipt roots.
PINNED_SOURCES={
 'lib/server/registry/index.js':'e97061f231b28f6cedcb795e0e24dd40d2f7e55453e19d61cff59e53532204cd',
 'lib/cli/program.js':'fde515cd25deece60ad39d2924773528b5b15c3a9804d0264f36ceeddc8dfcaf',
 'lib/server/browserType.js':'79a831a557bf2a96d2d5315e8a0acb1ae206dc3b59d7ff45157514adfc00329d'}

def cache_write(path,value):
 import uuid
 path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
 temporary=path.with_name(path.name+'.tmp-'+uuid.uuid4().hex)
 try:
  with temporary.open('x') as f:
   f.write(json.dumps(value,ensure_ascii=False,indent=2,allow_nan=False)+'\n');f.flush();os.fsync(f.fileno())
  os.link(temporary,path) # Atomic create without overwriting existing evidence.
 finally:
  if temporary.exists():temporary.unlink()

def regular_digest(path,expected):
 import stat
 fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW)
 try:
  before=os.fstat(fd)
  def signature(st):return (st.st_dev,st.st_ino,st.st_mode,st.st_size,st.st_mtime_ns,st.st_ctime_ns)
  if not stat.S_ISREG(before.st_mode) or signature(before)!=signature(expected):raise ValueError('file changed before open')
  digest=hashlib.sha256();total=0
  while True:
   block=os.read(fd,1024*1024)
   if not block:break
   digest.update(block);total+=len(block)
  if total!=before.st_size or signature(os.fstat(fd))!=signature(before):raise ValueError('incomplete or changing file read')
  return digest.hexdigest()
 finally:os.close(fd)

def cache_inventory(root,allow_absent=False):
 import stat
 root=Path(root);values={};errors=[]
 def visit(p,key):
  try:
   st=p.lstat();kind='file' if stat.S_ISREG(st.st_mode) else 'directory' if stat.S_ISDIR(st.st_mode) else 'symlink' if stat.S_ISLNK(st.st_mode) else 'unsupported'
   row={'type':kind,'mode':st.st_mode,'size':st.st_size,'mtime_ns':st.st_mtime_ns,'ctime_ns':st.st_ctime_ns,'symlink':os.readlink(p) if kind=='symlink' else None,'sha256':None};values[key]=row
   if kind=='file':row['sha256']=regular_digest(p,st)
   elif kind=='directory':
    with os.scandir(p) as scan:children=sorted(scan,key=lambda item:item.name)
    for child in children:visit(p/child.name,child.name if key=='.' else key+'/'+child.name)
    end=p.lstat()
    if (st.st_mode,st.st_size,st.st_mtime_ns,st.st_ctime_ns)!=(end.st_mode,end.st_size,end.st_mtime_ns,end.st_ctime_ns):raise ValueError('directory changed during inventory')
   elif kind!='symlink':raise ValueError('unsupported file type')
  except (OSError,ValueError) as ex:errors.append({'path':key,'error':str(ex)})
 missing=not root.exists() and not root.is_symlink()
 if missing:
  if not allow_absent:errors.append({'path':'.','error':'cache root missing'})
 else:
  visit(root,'.')
  if values.get('.',{}).get('type')!='directory':errors.append({'path':'.','error':'root not a regular directory; not followed'})
 return {'schema':2,'root':str(root),'entries':len(values),'map':values,'metadata_sha256':C.digest(values),'complete':not errors,'errors':errors,'absent_before_declared_setup':missing and allow_absent}

def cache_delta(before,after):
 a,b=before['map'],after['map'];added={k:b[k] for k in b.keys()-a.keys()};removed={k:a[k] for k in a.keys()-b.keys()};changed={}
 for key in a.keys()&b.keys():
  delta={f:{'before':a[key].get(f),'after':b[key].get(f)} for f in set(a[key])|set(b[key]) if a[key].get(f)!=b[key].get(f)}
  if delta:changed[key]=delta
 return {'added':added,'removed':removed,'changed':changed,'root_changed':before['root']!=after['root'],'acquisition_errors':before['errors']+after['errors'],'identical':before['complete'] and after['complete'] and before['root']==after['root'] and not added and not removed and not changed}

def cache_snapshot(case,label,allow_absent=False):
 c=json.loads((case/'fixture.json').read_text());out=activate(c);report=json.loads((out/'effective-plan.json').read_text());phase=report['phase_contract'];inventory=cache_inventory(Path(phase['cache_root']),allow_absent)
 info={'plan_id':report['plan_id'],'plan_fingerprint':report['plan_fingerprint'],'fixture_head':report['head'],'fixture_tree':report['tree'],'profile':report['profile'],'phase_contract_sha256':C.digest(phase),'source_commit':git(ROOT,'rev-parse','HEAD')}
 try:ready=C.browser_readiness()
 except Exception as ex:ready={'ready':False,'error':str(ex)}
 snapshot={'identity':info,'stage':label,'inventory':inventory,'executables':ready}
 cache_write(case/'cache-evidence'/(label+'.json'),snapshot);return snapshot

def watch_cache(case,stage,operation):
 before=cache_snapshot(case,stage+'-before');failure=None;value=None;baseline=None;setup=None
 try:
  baseline=C.strict_json((case/'cache-evidence/setup-after.json').read_text());setup=C.strict_json((case/'cache-evidence/setup-validation.json').read_text())
  if setup['status']!='PASS' or baseline['identity']!=before['identity'] or not cache_delta(baseline['inventory'],before['inventory'])['identical']:raise ValueError('setup/freeze prerequisite missing, failed or drifted before operation')
  value=operation(before['inventory']) if stage=='no-launch' else operation()
 except BaseException as ex:failure={'type':type(ex).__name__,'error':str(ex)}
 finally:
  after=cache_snapshot(case,stage+'-after');delta=cache_delta(before['inventory'],after['inventory'])
  from_freeze_before=cache_delta(baseline['inventory'],before['inventory']) if baseline else {'identical':False,'error':'freeze unavailable'}
  from_freeze_after=cache_delta(baseline['inventory'],after['inventory']) if baseline else {'identical':False,'error':'freeze unavailable'}
  valid=not failure and setup is not None and setup['status']=='PASS' and delta['identical'] and from_freeze_before['identical'] and from_freeze_after['identical']
  result={'status':'PASS' if valid else 'FAIL','identity':before['identity'],'operation_error':failure,'delta':delta,'freeze_to_before':from_freeze_before,'freeze_to_after':from_freeze_after}
  cache_write(case/'cache-evidence'/(stage+'-comparison.json'),result)
 if not valid:raise AssertionError('cache '+stage+' failed; full after map and analytical deltas preserved')
 return value

def native_setup(case):
 # This operation can write official validation markers and is never permitted locally.
 if os.getenv('GITHUB_ACTIONS')!='true' or os.getenv('TEST01_NATIVE_SETUP_ALLOWED')!='hosted_C02':raise ValueError('native setup validation allowed only in explicitly authorized hosted setup')
 c=json.loads((case/'fixture.json').read_text());out=activate(c);report=json.loads((out/'effective-plan.json').read_text());phase=report['phase_contract'];C.check_browser_input(phase,True)
 import importlib.metadata
 package=Path(importlib.metadata.distribution('playwright').locate_file('playwright/driver/package'));sources={}
 if importlib.metadata.version('playwright')!='1.56.0' or os.getenv('PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS'):raise ValueError('unqualified package or forbidden dependency validation override')
 for rel,expected in PINNED_SOURCES.items():
  path=package/rel;actual=hashlib.sha256(path.read_bytes()).hexdigest()
  if actual!=expected:raise ValueError('pinned native source drift: '+rel)
  sources[rel]={'path':str(path),'sha256':actual}
 before=cache_snapshot(case,'setup-before');error=None;records=[]
 pre_install=C.strict_json((case/'cache-evidence/pre-install.json').read_text())
 cache_write(case/'cache-evidence/install-comparison.json',{'status':'PASS' if before['inventory']['complete'] and pre_install['inventory']['complete'] else 'FAIL','identity':before['identity'],'delta':cache_delta(pre_install['inventory'],before['inventory']),'scope':'Declared pinned pip/Playwright install --with-deps, before readonly freeze; all differences recorded, binary identities independently required.'})
 try:
  env=R._output_module().command_environment(R.ROOT,report,out,report['effective_commands'][0],C)
  js='''const registry=require(REGISTRY).registry;const fs=require('fs');const path=require('path');
(async()=>{for(const name of ['chromium','chromium-headless-shell']){const executable=registry.findExecutable(name);if(!executable)throw Error('missing registry executable '+name);await executable._validateHostRequirements('python');await registry.validateHostRequirementsForExecutablesIfNeeded([executable],'python');console.log(JSON.stringify({name,directory:executable.directory,executable:executable.executablePath(),nativeValidation:'PASS',marker:path.join(executable.directory,'DEPENDENCIES_VALIDATED'),mechanism:'official pinned native validation plus official conditional validation cache'}));}})().catch(e=>{console.error(e);process.exitCode=1;});'''
  js=js.replace('REGISTRY',json.dumps(str(package/'lib/server/registry/index.js')))
  completed=subprocess.run(['node','-e',js],env=env,cwd=R.ROOT,capture_output=True,text=True)
  cache_write(case/'cache-evidence/native-command.json',{'exit_code':completed.returncode,'stdout':completed.stdout,'stderr':completed.stderr,'sources':sources,'setup_original':['python3 -m pip install playwright==1.56.0','python3 -m playwright install --with-deps chromium'],'no_browser_launch':True,'no_marker_written_by_harness':True})
  records=[json.loads(line) for line in completed.stdout.splitlines() if line.startswith('{')]
  if completed.returncode or [x['name'] for x in records]!=['chromium','chromium-headless-shell']:raise ValueError('native dependency validation failed or incomplete')
  C.check_browser_input(phase,True)
 except BaseException as ex:error={'type':type(ex).__name__,'error':str(ex)}
 finally:
  after=cache_snapshot(case,'setup-after');delta=cache_delta(before['inventory'],after['inventory']);attribution=setup_changes(delta,after['inventory'],records)
  valid=not error and before['inventory']['complete'] and after['inventory']['complete'] and attribution['valid']
  cache_write(case/'cache-evidence/setup-validation.json',{'status':'PASS' if valid else 'FAIL','identity':before['identity'],'error':error,'native_records':records,'sources':sources,'delta':delta,'attribution':attribution,'freeze_source':'setup-after.json if and only if this result PASS'})
 if not valid:raise AssertionError('setup native validation/attribution failed; maps and deltas preserved')

def setup_changes(delta,after,records):
 # Only exact directories returned by the qualified pinned registry may receive its documented writeFile(empty) marker.
 root=Path(after['root']);markers={}
 try:
  if {x['name'] for x in records}!={'chromium','chromium-headless-shell'} or len(records)!=2:raise ValueError('qualified native executable set missing')
  for record in records:
   if record['nativeValidation']!='PASS':raise ValueError('native validation not successful')
   key='chromium' if record['name']=='chromium' else 'headless';executable=Path(record['executable']);directory=Path(record['directory'])
   expected_component=('chromium-' if key=='chromium' else 'chromium_headless_shell-')+C.BROWSER_TARGET['revision']
   if directory!=root/expected_component or executable.parent.parent!=directory or Path(record['marker'])!=directory/'DEPENDENCIES_VALIDATED':raise ValueError('native marker/executable directory not qualified')
   executable_row=after['map'][str(executable.relative_to(root))]
   if executable_row['sha256']!=C.BROWSER_TARGET['executables'][key]['sha256'] or executable_row['size']!=C.BROWSER_TARGET['executables'][key]['bytes']:raise ValueError('native executable identity mismatch')
   marker=Path(record['marker']);relative=str(marker.relative_to(root));parent=str(marker.parent.relative_to(root));row=after['map'][relative]
   if row['type']!='file' or row['size']!=0 or row['sha256']!=hashlib.sha256(b'').hexdigest():raise ValueError('official validation marker absent or not empty regular file')
   markers[relative]=parent
  if len(markers)!=2:raise ValueError('two qualified native validations required')
  if delta['removed'] or delta['root_changed'] or delta['acquisition_errors']:raise ValueError('unexpected removed/root/error setup difference')
  if not set(delta['added'])<=set(markers):raise ValueError('unexpected setup-added path')
  parents={markers[k] for k in delta['added']}
  for path,fields in delta['changed'].items():
   if path in markers:
    if not set(fields)<={'size','mtime_ns','ctime_ns','sha256'}:raise ValueError('unexpected marker metadata change')
   elif path in parents:
    if not set(fields)<={'size','mtime_ns','ctime_ns'}:raise ValueError('unexpected parent directory metadata change')
   else:raise ValueError('unattributed setup change: '+path)
  return {'valid':True,'official_marker_paths':markers,'reason':'Exact native registry writes and direct parent-directory changes during declared setup only; nothing is ignored after freeze.'}
 except (ValueError,KeyError) as ex:return {'valid':False,'error':str(ex)}

def aggregate_decision(context,checks,errors):
 required={'runner','snapshot_identity','snapshots_complete','native_setup','install','no-launch_cache','post_cache','DOM','resolution'}
 if context=='full':required|={'full_negatives','incomplete_rejected'}
 elif context=='mirato':required|={'targeted_previous_negatives_reused'}
 else:return False
 return set(checks)==required and all(checks[k] is True for k in required) and not errors

def aggregate_h01(case):
 c=json.loads((case/'fixture.json').read_text());out=activate(c);checks={};errors=[]
 def read(path):return C.strict_json(path.read_text())
 try:
  report=read(out/'effective-plan.json');final=read(case/'HOSTED_CONTEXT_RESULT.json');runner=read(out/final['final_artifact']);rows=R._receipts(out,report,C);_,phases,issues=R._trace(report,rows,C)
  checks['runner']=final['complete_pass'] is True and runner['complete_pass'] is True and not issues and all(phases.get(k,{}).get('status')=='PASS' for k in ('pre','post'))
  evidence=case/'cache-evidence';snapshots={k:read(evidence/(k+'.json')) for k in ('pre-install','setup-before','setup-after','no-launch-before','no-launch-after','post-before','post-after')}
  identity=next(iter(snapshots.values()))['identity'];checks['snapshot_identity']=identity['phase_contract_sha256']==C.digest(report['phase_contract']) and report['plan_fingerprint']==R._sealed(C,report,'plan_fingerprint') and identity['plan_id']==report['plan_id'] and identity['plan_fingerprint']==report['plan_fingerprint'] and all(s['identity']==identity for s in snapshots.values())
  checks['snapshots_complete']=all(s['inventory']['complete'] and s['inventory']['metadata_sha256']==C.digest(s['inventory']['map']) for s in snapshots.values())
  setup=read(evidence/'setup-validation.json');native=read(evidence/'native-command.json');computed_setup=cache_delta(snapshots['setup-before']['inventory'],snapshots['setup-after']['inventory']);checks['native_setup']=setup['status']=='PASS' and native['exit_code']==0 and setup['delta']==computed_setup and setup_changes(computed_setup,snapshots['setup-after']['inventory'],setup['native_records'])['valid'] and all(native['sources'][k]['sha256']==v for k,v in PINNED_SOURCES.items());installed=read(evidence/'install-comparison.json');checks['install']=installed['status']=='PASS' and installed['delta']==cache_delta(snapshots['pre-install']['inventory'],snapshots['setup-before']['inventory'])
  for stage in ('no-launch','post'):
   stored=read(evidence/(stage+'-comparison.json'));computed=cache_delta(snapshots[stage+'-before']['inventory'],snapshots[stage+'-after']['inventory']);checks[stage+'_cache']=stored['status']=='PASS' and stored['delta']==computed and computed['identical'] and cache_delta(snapshots['setup-after']['inventory'],snapshots[stage+'-after']['inventory'])['identical']
  checks['DOM']=read(evidence/'dom-result.json')=={'status':'PASS','marker':'F6-H01','context':c['context']}
  checks['resolution']=read(case/'BROWSER_RESOLUTION.json')['status']=='PASS_NO_LAUNCH'
  if c['context']=='full':checks['incomplete_rejected']=read(case/'EXPECTED_INCOMPLETE.json')['complete_pass'] is False;checks['full_negatives']=all(x['status']=='PASS_expected_rejection' for x in read(case/'HOSTED_NEGATIVE_CHECKS.json')) and len(read(case/'HOSTED_NEGATIVE_CHECKS.json'))==3
  else:checks['targeted_previous_negatives_reused']=True # Ratified scope on c5; no global or browser equivalence inferred.
 except BaseException as ex:errors.append({'type':type(ex).__name__,'error':str(ex)})
 result={'scope':'H01 supplementary native/cache/DOM/guards and real runner, not functional profiles','complete_pass':aggregate_decision(c['context'],checks,errors),'context':c['context'],'checks':checks,'errors':errors,'runner_reports_unchanged':True,'reused_checks':{'targeted_negatives':'REUSED from ratified c5 run48627256844/job149441243011; underlying input/output/receipt guards unchanged, browser binding separately verified'} if c['context']=='mirato' else {},'release_approved':False,'adaptive_permission':False}
 cache_write(case/'H01_AGGREGATE.json',result)
 return result

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('action',choices=['local','static','prepare','phase','incomplete','hosted-checks','resolve-browser','resume-local','cache-pre-install','native-setup','aggregate-h01']);p.add_argument('--out',required=True,type=Path);p.add_argument('--context',choices=['full','mirato'],default='full');p.add_argument('--resume',action='store_true');p.add_argument('--stage',choices=['plan','pre','post','finish']);a=p.parse_args()
 if a.action=='resume-local':resume_local(a.out)
 elif a.action=='local':local(a.out,a.resume)
 elif a.action=='static':a.out.mkdir(parents=True,exist_ok=True);static(a.out)
 elif a.action=='cache-pre-install':cache_snapshot(a.out,'pre-install',True)
 elif a.action=='native-setup':native_setup(a.out)
 elif a.action=='aggregate-h01':
  if not aggregate_h01(a.out)['complete_pass']:raise SystemExit(1)
 elif a.action=='resolve-browser':watch_cache(a.out,'no-launch',lambda before:resolve_browser(a.out,before))
 elif a.action in ('incomplete','hosted-checks'):hosted_checks(a.out,a.action=='incomplete')
 elif a.action=='prepare':
  a.out.parent.mkdir(parents=True,exist_ok=True);c=create(a.out,a.context,browser=True,minimal_target=a.context=='mirato');phase(c,'plan')
 else:
  c=json.loads((a.out/'fixture.json').read_text());f=phase(c,a.stage)
  if a.stage=='finish':
   write(a.out/'HOSTED_CONTEXT_RESULT.json',{'complete_pass':f['complete_pass'],'final_artifact':f['artifact'],'functional_commands':0,'minimal_browser':c['browser_probe'],'source_runner_sha256':hashlib.sha256((ROOT/'docs/collaudi/esegui-piano.py').read_bytes()).hexdigest()})
   if not f['complete_pass']:raise SystemExit(1)
