"""FIX-02 EP02–EP10: canonical alert fixtures, logical dawn parity and native IDB rollback.
EP01 is acquired from the unchanged canonical test_save01c23b_time.py.
No campaign, changed production RNG or changed historical assertion.
"""
import ast,json,os,subprocess,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
from browser_operation_wait import OPERATION_WAIT_JS
R=Path(__file__).resolve().parents[1];E=Path(os.environ['P053_EP_EVIDENCE']);E.mkdir(parents=True,exist_ok=True)
checks=[];started=time.monotonic()
def check(name,condition):
 if not condition:raise AssertionError(name)
 checks.append(name);(E/'results.json').write_text(json.dumps({'checks':checks,'seconds':time.monotonic()-started},indent=2)+'\n');print('PASS',name,flush=True)
# Reuse the established VM fixture verbatim; do not execute its historical groups again.
header=(R/'tools/test_ui01_p05_3_alerts.cjs').read_text().split("check('AV01",1)[0]
vm=header+r"""
let observations=0;const projectSnapshot=ctx.ProjectCenter.snapshot;
ctx.ProjectCenter.snapshot=()=>{observations++;return projectSnapshot();};
function day(s,mutate){const leave=A.beginDay();try{mutate(s);A.prepare(s,'decision-commit');A.finishDay(s);A.finishDay(s);}finally{leave();}return s;}
function pathRun(initial,steps,async){let s=structuredClone(initial);for(const step of steps){day(s,step);if(async){const p=A.prepare(s,'alba',true);A.publish(s,p,'alba',true);}}if(!async){const p=A.prepare(s,'save',false);A.publish(s,p,'save',false);}return s;}
function parity(initial,steps){const a=pathRun(initial,steps,false),b=pathRun(initial,steps,true);assert.equal(JSON.stringify(a),JSON.stringify(b));return b;}
const active=s=>{s.day++;s.regions.r1.civ.last.lastAlba=s.day;s.regions.r1.food=20;};
const unknown=s=>{s.day++;};
const resolved=s=>{s.day++;s.regions.r1.civ.last.lastAlba=s.day;s.regions.r1.food=100;};
check('EP02 active episode parity across three logical dawns',()=>{const s=base();s.regions.r1.food=20;const n=parity(s,[active,active,active]);assert.equal(n.alertEpisodes.serial,1);assert.equal(Object.values(n.alertEpisodes.items)[0].revision,1);});
check('EP03 uncertain episode preserves identity and acknowledgement',()=>{const s=base();s.regions.r1.food=20;persist(s);const k=Object.keys(s.alertEpisodes.items)[0];s.alertEpisodes.items[k].ack=1;const n=parity(s,[unknown,unknown,active]);assert.equal(n.alertEpisodes.items[k].id,s.alertEpisodes.items[k].id);assert.equal(n.alertEpisodes.items[k].ack,1);assert.equal(n.alertEpisodes.items[k].status,'active');});
check('EP04 attested resolution, bounded terminal marker and recurrence parity',()=>{const s=base();s.regions.r1.food=20;persist(s);const n=parity(s,[resolved,resolved,active]);assert.equal(n.alertEpisodes.serial,2);const item=Object.values(n.alertEpisodes.items)[0];assert.equal(item.startDay,13);assert.equal(item.revision,1);assert.equal(item.ack,0);});
check('EP05 episode IDs, serials and transitions remain identical at each boundary',()=>{let a=base(),b=base();a.regions.r1.food=b.regions.r1.food=20;for(const step of [active,unknown,active,resolved,resolved,active]){day(a,step);day(b,step);A.publish(a,A.prepare(a,'save',false),'save',false);A.publish(b,A.prepare(b,'alba',true),'alba',true);assert.equal(JSON.stringify(a),JSON.stringify(b));}});
check('EP06 exactly one reconciliation per dawn, including intermediate and final commits',()=>{const s=base();const start=observations;day(s,active);A.prepare(s,'alba',true);A.prepare(s,'alba',true);A.prepare(s,'save',true);assert.equal(observations-start,1);});
check('EP09 ordinary save, retry and reload do not reconcile or invent metadata',()=>{const s=base();const before=JSON.stringify(s),start=observations;for(const operation of ['save','retry','inizializzazione'])assert.equal(A.prepare(s,operation),s);assert.equal(JSON.stringify(s),before);assert.equal(observations,start);});
check('EP10 isolated RAM grave notices never enter authoritative publication',()=>{const s=base();day(s,n=>{active(n);n.regions.r1.food=0;n.regions.r1.civ.last.rationShortfall=true;});assert.equal(Object.values(s.alertEpisodes.items)[0].severity,'grave');A.publish(s,A.prepare(s,'save',false),'save',false);const clean=base();A.publish(clean,A.prepare(clean,'ordinary-command',true),'ordinary-command',true);});
console.log(JSON.stringify({pass:true,groups:checks,observations}));
"""
(E/'vm-fixture.cjs').write_text(vm)
r=subprocess.run(['node','-e',vm],cwd=R/'tools',capture_output=True,text=True,timeout=60);(E/'vm.log').write_text(r.stdout+r.stderr);assert r.returncode==0,r.stderr[-2500:]
for line in r.stdout.splitlines():
 if line.startswith('PASS'):check(line[5:],True)
# Real tick/IDB fault and retry; fresh() is extracted from the canonical time test.
t=ast.parse((R/'tools/test_save01c23b_time.py').read_text());fresh=next(x for x in ast.walk(t) if isinstance(x,ast.FunctionDef) and x.name=='fresh');calls=[x.value.args[0].value for x in fresh.body if isinstance(x,ast.Expr) and isinstance(x.value,ast.Call)]
m,html=compile_html();assert html==(R/m['output']).read_bytes();errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True);ctx=b.new_context();ctx.add_init_script(OPERATION_WAIT_JS);ctx.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/time' else r.abort());p=ctx.new_page();p.set_default_timeout(10000);p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
 try:
  ready='window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !window.MioCivOperations.status().busy'
  p.goto('http://127.0.0.1/time',wait_until='commit');p.wait_for_function(ready);g=p.frame(name='gameFrame');g.evaluate('window.timeCatalog=structuredClone(S.unifiedCatalog);window.timeTech=structuredClone(S.technologyCatalog);window.trueRandom=Math.random');p.evaluate('window.localTimeBackend=MioCivSaveManager.backend()');p.evaluate(calls[0]);g.evaluate(calls[1]);before=g.evaluate('JSON.stringify(S)');disk=p.evaluate('MioCivSaveManager.exportPersistedAsync()');revision=p.evaluate('localTimeBackend.status().session.revision')
  p.evaluate("""()=>{window.epWrites=[];MioCivSaveManager.useAsyncAdapter({read:k=>localTimeBackend.read(k),async write(k,v){epWrites.push(v);throw new DOMException('EP07 controlled fault','QuotaExceededError');}})}""")
  ok=g.evaluate('async()=>await tickAsync()');candidate=p.evaluate('epWrites[0]');(E/'before.json').write_text(before);(E/'failed-candidate.json').write_text(candidate)
  check('EP07 failed native dawn leaves live state and authoritative IDB unchanged',ok is False and g.evaluate('JSON.stringify(S)')==before and p.evaluate('MioCivSaveManager.exportPersistedAsync()')==disk and p.evaluate('localTimeBackend.status().session.revision')==revision and g.evaluate('SaveManager.status().blocked') and g.locator('#alertEpisodeToast').count()==0)
  p.evaluate("""()=>MioCivSaveManager.useAsyncAdapter({read:k=>localTimeBackend.read(k),async write(k,v){epWrites.push(v);await localTimeBackend.write(k,v);}})""");g.locator('[data-save-retry]').click();p.wait_for_function(ready)
  raw=p.evaluate('MioCivSaveManager.exportPersistedAsync()');(E/'after-retry.json').write_text(raw)
  check('EP08 retry publishes the already prepared dawn exactly, without another revision or episode',raw==candidate and g.evaluate('JSON.stringify(S)')==candidate and p.evaluate('localTimeBackend.status().session.revision')==revision+1 and p.evaluate('epWrites.length')==2)
  g.evaluate('async()=>{await SaveManager.retryAsync();await saveAsync(true);await saveAsync(true);}');check('EP09 ordinary saves and redundant retry create no extra write or toast',p.evaluate('localTimeBackend.status().session.revision')==revision+1 and p.evaluate('epWrites.length')==2 and g.locator('#alertEpisodeToast').count()==0)
  p.evaluate('MioCivSaveManager.useAsyncAdapter(null)');p.reload(wait_until='commit');p.wait_for_function(ready);g=p.frame(name='gameFrame')
  check('EP09 real reload preserves episode metadata without a new notification',g.evaluate('JSON.stringify(S.alertEpisodes)')==json.dumps(json.loads(candidate)['alertEpisodes'],separators=(',',':')) and g.locator('#alertEpisodeToast').count()==0)
  check('EP07–EP10 no browser JavaScript errors',not errors)
 finally:b.close()
(E/'results.json').write_text(json.dumps({'checks':checks,'pageErrors':errors,'artifact':m['release_sha256'],'seconds':time.monotonic()-started,'EP01':'acquire from unchanged canonical time test; not repeated here','new_native_dawns':1},indent=2)+'\n')
