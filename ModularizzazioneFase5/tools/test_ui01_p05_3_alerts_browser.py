"""P05.3 AV10–AV12: one bounded native IndexedDB/Chromium integration, synthetic fixtures."""
import os,json,time,traceback,argparse,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
R=Path(__file__).resolve().parents[1];E=Path(os.environ['P053_EVIDENCE']);E.mkdir(parents=True,exist_ok=True)
m,html=compile_html();assert html==(R/m['output']).read_bytes()
parser=argparse.ArgumentParser();parser.add_argument('--residual-only',action='store_true');parser.add_argument('--reuse-report',type=Path);args=parser.parse_args()
reused=[]
if args.residual_only:
 assert args.reuse_report, 'Le ricevute precedenti sono obbligatorie'
 prior=json.loads(args.reuse_report.read_text())
 assert prior['artifact']==m['release_sha256']==hashlib.sha256(html).hexdigest(), 'Riuso rifiutato: artefatto differente'
 assert len(prior['checks'])==16 and prior['pageErrors']==[], 'Ricevute precedenti incomplete'
 reused=prior['checks']
checks=[];errors=[];measures={};started=time.monotonic()
def save(): (E/'browser-results.json').write_text(json.dumps({'checks':checks,'reused':reused,'pageErrors':errors,'measurements':measures,'seconds':time.monotonic()-started,'artifact':m['release_sha256']},ensure_ascii=False,indent=2)+'\n')
def check(n,x):
 if not x: save();raise AssertionError(n)
 checks.append(n);print('PASS',n,flush=True);save()
READY='window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !window.MioCivOperations.status().busy'
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True);ctx=b.new_context(viewport={'width':1366,'height':800});p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
 try:
  p.goto((R/m['output']).as_uri(),wait_until='commit');p.wait_for_function(READY);g=p.frame(name='gameFrame')
  if not args.residual_only:
   check('AV10 native IndexedDB and original 99-event catalogue',g.evaluate('SaveManager.status().backend==="indexedDB" && S.unifiedCatalog.events.length===99'))
   g.evaluate('''async()=>{
    pause(false);mainMenuHide();if(!document.getElementById('overlay').hidden)closeModal();PauseCoordinator.cancelResume();
    ui.pendingConsultation=false;ui.decisionChainActive=false;ui.reportOpen=false;
    await Operations.async('av-fixture',async lease=>{
     const n=baseState('excel');n.unifiedCatalog=structuredClone(S.unifiedCatalog);n.technologyCatalog=structuredClone(S.technologyCatalog);n.origin.seen=true;n.speed=0;n.day=260;n.morale=80;n.pending=null;n.expeditions=[];
     GameInitialization.withCandidate(n,()=>{const r=n.regions.r1;CivEngine.ensure(r);r.food=1000;r.protectedFood=0;r.medicinal=100;r.civ.last={...r.civ.last,lastAlba:n.day,rationShortfall:false,hungerDeaths:0};});
     if(!await SaveManager.commitAsync(n,'av-fixture',undefined,lease))throw Error('fixture commit');S=n;
    });ui.tab='avvisi';renderAll();
    window.alertPauseCalls=0;window.originalAlertPause=pause;pause=function(...a){alertPauseCalls++;return originalAlertPause(...a)};
   }''')
   oldraw=g.evaluate('SaveManager.readRaw()');before=g.evaluate('JSON.stringify(S)')
   g.evaluate('()=>{AlertEpisodes.observe(S);AlertEpisodes.current();renderRight();renderRight();}')
   check('AV10 readers and rendering preserve live/raw/RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==oldraw)
   # Expected storage fault on the real SAVE-01 async seam; no live publication/toast.
   p.evaluate('''()=>{window.avBackend=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:k=>avBackend.read(k),write(){throw new DOMException('AV10 quota fixture','QuotaExceededError')}})}''')
   result=g.evaluate('''async()=>Operations.async('av-grave',async lease=>{
    const n=structuredClone(S);n.regions.r1.food=0;n.regions.r1.medicinal=0;n.regions.r1.civ.last.rationShortfall=true;
    GameInitialization.withCandidate(n,()=>HealthEngine.add(n.regions.r1,'grave','fixture AV10'));
    window.failedAlertCandidate=n;
    const ok=await SaveManager.commitAsync(n,'av-grave',undefined,lease);if(ok)S=n;return ok;
   })''')
   check('AV10 failed commit preserves authoritative data and episode metadata',result is False and g.evaluate('SaveManager.status().blocked && !S.regions.r1.civ.last.rationShortfall') and g.evaluate('SaveManager.readRaw()')==oldraw)
   check('AV12 failure produces no grave toast',g.locator('#alertEpisodeToast').count()==0)
   p.evaluate('MioCivSaveManager.useAsyncAdapter(null)');g.locator('[data-save-retry]').click();p.wait_for_function(READY)
   check('AV10 retry publishes complete candidate once',g.evaluate('S.regions.r1.food===0 && S.regions.r1.civ.last.rationShortfall && JSON.stringify(S.alertEpisodes)===JSON.stringify(JSON.parse(SaveManager.readRaw()).alertEpisodes)'))
   g.locator('#alertEpisodeToast').wait_for(state='visible');t=time.monotonic()
   check('AV12 aggregate toast only after verified commit',g.locator('#alertEpisodeToast').count()==1 and 'situazioni gravi' in g.locator('#alertEpisodeToast').inner_text())
   check('AV12 bottom-right, non-modal and no automatic consultation',g.evaluate('''()=>{const r=$('alertEpisodeToast').getBoundingClientRect();return innerWidth-r.right<=25&&innerHeight-r.bottom<=25&&!PauseCoordinator.autoConsultation}'''))
   g.locator('#alertEpisodeToast').wait_for(state='hidden',timeout=10000);measures['toastRemainingSeconds']=time.monotonic()-t
   check('AV12 real 8-second timer expires without acknowledgement',measures['toastRemainingSeconds']>=7 and g.evaluate('Object.values(S.alertEpisodes.items).filter(x=>x.status==="active").every(x=>x.ack!==x.revision)'))
   # Finish AV11 in the same committed state; actual user clicks, no force.
   g.locator('.tab[data-tab="avvisi"]').click();p.wait_for_function('!MioCivOperations.status().busy')
   active=g.evaluate('AlertEpisodes.current().length');check('AV11 active counter reflects active conditions',int(g.locator('#countWarnings').inner_text())==active)
   snapshot=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');g.locator('[data-alert-filter="grave"]').click();g.locator('.mc-alert summary').first.click()
   check('AV11 filtering and inline expansion are pure',g.evaluate('JSON.stringify(S)')==snapshot and g.evaluate('SaveManager.readRaw()')==raw)
   beforeack=g.evaluate('JSON.stringify(S)');g.locator('[data-alert-ack]').first.click();p.wait_for_function(READY)
   check('AV11 explicit acknowledgement does not reduce active count',g.evaluate('AlertEpisodes.current().length')==active and int(g.locator('#countWarnings').inner_text())==active and g.evaluate('AlertEpisodes.current().some(x=>x.seen)'))
   check('AV10 acknowledgement changes episode metadata only',g.evaluate('''old=>{const a=JSON.parse(old),z=structuredClone(S);delete a.alertEpisodes;delete z.alertEpisodes;return JSON.stringify(a)===JSON.stringify(z)}''',beforeack))
   ackmeta=g.evaluate('JSON.stringify(S.alertEpisodes)');p.reload(wait_until='commit');p.wait_for_function(READY);g=p.frame(name='gameFrame')
   check('AV10 reload preserves acknowledgement and emits no new toast',g.evaluate('JSON.stringify(S.alertEpisodes)')==ackmeta and g.locator('#alertEpisodeToast').count()==0)
   g.evaluate('()=>{mainMenuHide();pause(false);PauseCoordinator.cancelResume();ui.tab="avvisi";ui.alertSeverity="all";renderAll()}')
   # Open exact canonical route through the actual button at each speed; pause is inherited.
   for speed in [1,3,5]:
    
    if not g.locator('.mc-alert details').first.evaluate('(e)=>e.open'):g.locator('.mc-alert summary').first.click()
    g.evaluate('s=>setSpeed(s)',speed);g.locator('[data-alert-open]').first.click()
    g.wait_for_function('S.speed===0 && !document.getElementById("overlay").hidden')
    check('AV11 canonical alert navigation/autopause x'+str(speed),g.evaluate('ui.selected==="r1" && ui.previousSpeed')==speed)
    g.locator('#closeModal').click();g.locator('#pauseBtn').click();p.wait_for_function(READY)
  else:
   g.evaluate('''async()=>{
    pause(false);mainMenuHide();if(!document.getElementById('overlay').hidden)closeModal();PauseCoordinator.cancelResume();
    ui.pendingConsultation=false;ui.decisionChainActive=false;ui.reportOpen=false;
    await Operations.async('av-fixture',async lease=>{
     const n=baseState('excel');n.unifiedCatalog=structuredClone(S.unifiedCatalog);n.technologyCatalog=structuredClone(S.technologyCatalog);n.origin.seen=true;n.speed=0;n.day=260;n.morale=80;n.pending=null;n.expeditions=[];
     GameInitialization.withCandidate(n,()=>{const r=n.regions.r1;CivEngine.ensure(r);r.food=1000;r.protectedFood=0;r.medicinal=100;r.civ.last={...r.civ.last,lastAlba:n.day,rationShortfall:false,hungerDeaths:0};});
     if(!await SaveManager.commitAsync(n,'av-fixture',undefined,lease))throw Error('fixture commit');S=n;
    });ui.tab='avvisi';renderAll();
    window.alertPauseCalls=0;window.originalAlertPause=pause;pause=function(...a){alertPauseCalls++;return originalAlertPause(...a)};
   }''')
   g.evaluate("""async()=>Operations.async('av-residual-fixture',async lease=>{
    const n=structuredClone(S);n.regions.r1.food=0;n.regions.r1.medicinal=0;n.regions.r1.civ.last.rationShortfall=true;
    GameInitialization.withCandidate(n,()=>HealthEngine.add(n.regions.r1,'grave','fixture AV10'));
    if(!await SaveManager.commitAsync(n,'av-residual-fixture',undefined,lease))throw Error('Residual fixture commit');S=n;renderRight();
   })""")
  # All eight adapter families over real canonical sources; fixtures are explicit.
  families=g.evaluate('''async()=>Operations.async('av-eight-families',async lease=>{
   const n=structuredClone(S);n.speed=0;n.day=260;n.morale=20;n.expeditions=[{id:'av-exp-1',region:'r2',from:'r1',crew:4,survivors:4,food:0,hungerDays:1,injured:0,travelDays:3,phaseDay:0,phase:'outbound',mode:'ordinaria',duration:3,log:[],started:258}];
   GameInitialization.withCandidate(n,()=>{
    const r=n.regions.r1;r.food=0;r.civ.last.lastAlba=n.day;r.civ.last.workByActivity={...r.civ.last.workByActivity,caccia:1};
    const species=Object.keys(EXCEL_FAUNA_MODEL.species).find(x=>Number(EXCEL_FAUNA_MODEL.species[x].resaCibo)>0);n.hunt={[species]:1};r.local=null;r.faunaKnowledge[species]='avvistamento';r.huntWatch={[species]:{missed:HuntingWatch.threshold,lastAttempt:n.day,notified:true}};
    const tech=Object.keys(TechnologyEngine.progressive.configs)[0];if(!TechnologyEngine.unlockExperiment(tech,n)||!TechnologyEngine.authorize(tech,true,n))throw Error('Canonical progressive fixture initialization failed');r.wood=0;
    r.technologyAttempts={...(r.technologyAttempts||{}),'conservazione-alimenti':{active:{id:'av-attempt-1',status:'active',workRequired:5,workDone:0}}};n.priorities.artigianato=0;
   });
   if(!await SaveManager.commitAsync(n,'av-eight-families',undefined,lease))throw Error('eight-family fixture commit');S=n;renderRight();return AlertEpisodes.current().map(x=>x.family);
  })''')
  check('AV01–04 canonical browser sources cover all eight families',set(families)=={'food','health','morale','expedition','hunting','winter','research','attempt'})
  snapshot=g.evaluate('JSON.stringify(S)');g.evaluate('()=>{AlertEpisodes.observe(S);AlertEpisodes.markup();renderRight()}');check('AV01–04 all eight projections remain pure',g.evaluate('JSON.stringify(S)')==snapshot)
  toast=g.locator('#alertEpisodeToast');toast.wait_for(state='visible');beforeclose=g.evaluate('JSON.stringify(S)');toast.locator('button').click()
  check('AV12 explicit X closes notification without acknowledgement or resolution',not toast.is_visible() and g.evaluate('JSON.stringify(S)')==beforeclose)
  p.screenshot(path=str(E/'alerts-desktop.png'),full_page=False)
  ctx.set_default_timeout(30000);p.set_viewport_size({'width':1024,'height':768});p.screenshot(path=str(E/'alerts-tablet.png'),full_page=False)
  check('AV11 desktop/tablet no horizontal document overflow',g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
  check('no uncaught JavaScript errors',not errors);save()
 except Exception:
  (E/'browser-failure.txt').write_text(traceback.format_exc(),encoding='utf-8');save();raise
 finally:b.close()
print('PASS P05.3 integration',len(checks),'checks',flush=True)
