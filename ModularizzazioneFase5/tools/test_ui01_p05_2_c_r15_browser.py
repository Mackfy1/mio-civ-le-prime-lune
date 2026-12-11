#!/usr/bin/env python3
"""R15 bounded file:// UI micro-suite; no historical/cumulative replay."""
from pathlib import Path
import os,json,importlib.util,hashlib
from playwright.sync_api import sync_playwright
from build import compile_html
R=Path(__file__).resolve().parents[1];E=Path(os.environ['P052_R15_EVIDENCE']);sp=importlib.util.spec_from_file_location('q',E/'input_probe.py');q=importlib.util.module_from_spec(sp);sp.loader.exec_module(q)
m,html=compile_html();assert html==(R/m['output']).read_bytes() and hashlib.sha256(html).hexdigest()==m['release_sha256'];data=json.loads((E/'inputs/manual-day61.json').read_text());gold=json.loads((E/'golden-day62.json').read_text())['raw'];checks=[];rows=[];errors=[];native=0
TRACE='''()=>{window.resumeTrace=[];window.timerTrace=[];const st=window.setTimeout;window.setTimeout=function(fn,ms,...a){if(typeof fn==='function'&&fn.name==='run'&&String(fn).includes('advanceAsync'))timerTrace.push({t:performance.now(),ms,day:S.day,generation:autoGeneration});return st.call(this,fn,ms,...a)};const speed=setSpeed;setSpeed=function(...a){const before=performance.now(),busy=Operations.status();const r=speed(...a);if(S.speed>0){resumeTrace.push({t:before,speed:S.speed,day:S.day,before:busy,after:Operations.status(),generation:autoGeneration});window.lastResumeSnapshot=JSON.stringify(S);}return r;};}'''
resume=os.environ.get('P052_R15_RESUME')=='negative'
if resume:
 prior=json.loads((E/'results.json').read_text());checks=prior['checks'];rows=prior['cases'];errors=prior['pageErrors'];native=prior['nativeObserved']

def check(n,x):assert x,n;checks.append(n)
def save(): (E/'results.json').write_text(json.dumps({'checks':checks,'cases':rows,'pageErrors':errors,'nativeObserved':native,'nativeBudget':6,'artifact':m['release_sha256']},indent=2,ensure_ascii=False)+'\n')
with sync_playwright() as pw:
 b=pw.chromium.launch()
 def open_game():
  ctx=b.new_context(viewport={'width':1280,'height':800});p=ctx.new_page();p.on('pageerror',lambda x:errors.append(str(x)));p.goto((R/m['output']).as_uri(),wait_until='commit');p.wait_for_function(q.READY);g=p.frame(name='gameFrame');assert g.evaluate('x=>GameInitialization.importGame(x)',data);g.evaluate('()=>{pause(false);mainMenuHide();ui.modal=null;document.getElementById("overlay").hidden=true;PauseCoordinator.cancelResume();document.getElementById("toast").classList.remove("visible");}');g.evaluate(q.TRACE);g.evaluate(TRACE);return ctx,p,g
 def click(p,g,s):g.locator(s).scroll_into_view_if_needed();q.click(p,g,s)
 def lock(p):p.evaluate(q.LOCK)
 def unlock(p,g):p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone');g.wait_for_function('!Operations.status().busy')
 def snapshot(g):return g.evaluate('()=>({day:S.day,speed:S.speed,previousSpeed:ui.previousSpeed,auto:PauseCoordinator.autoConsultation,waiting:PauseCoordinator.resumeWhenIdle,pending:MioCivAutoPause.status(),owner:Operations.status(),timer:ticker!==null,raw:SaveManager.readRaw(),trace:inputTrace,starts:startedAlbe,resumes:resumeTrace,timers:timerTrace})')
 def record(g,name):
  global native
  out=snapshot(g);native+=out['day']-61;rows.append({'case':name,**out});save()
 if not resume:
  # Idle0 does not derive speed from lastManualSpeed; Confirm is a pure canonical close.
  ctx,p,g=open_game();raw=g.evaluate('SaveManager.readRaw()');g.evaluate('()=>{ui.lastManualSpeed=5}');click(p,g,'#globalPriorities [data-open="raccolta"]');check('idle0 captured zero',g.evaluate('ui.previousSpeed===0 && PauseCoordinator.autoConsultation && S.speed===0'));click(p,g,'#modalContent>.btn-main[data-close]');check('idle0 confirm stays stopped',g.evaluate('S.speed===0 && ticker===null && !PauseCoordinator.autoConsultation'));check('idle0 raw unchanged',g.evaluate('SaveManager.readRaw()')==raw);record(g,'idle-zero');ctx.close()
  # Idle3 -> nested consultation/back -> Escape final. No extra tick needed.
  ctx,p,g=open_game();click(p,g,'[data-speed="3"]');click(p,g,'#communityBtn');check('idle3 preserves effective speed',g.evaluate('S.day===61 && S.speed===0 && ui.previousSpeed===3'));sel=g.locator('[data-ui-section]').first;sel.scroll_into_view_if_needed();sel.click();check('nested view retains speed',g.evaluate('S.speed===0 && ui.previousSpeed===3 && NavigationRouter.history.length>0'));click(p,g,'#navigationBack');check('back is not final close',g.evaluate('S.speed===0 && ui.previousSpeed===3 && PauseCoordinator.autoConsultation'));p.keyboard.press('Escape');check('Escape restores idle3',g.evaluate('S.speed===3 && ticker!==null && !PauseCoordinator.autoConsultation'));click(p,g,'#pauseBtn');check('idle3 no native tick',g.evaluate('S.day===61 && startedAlbe.length===0'));record(g,'idle-nested-back-escape');ctx.close()
  # Real native commit held by read-only test transaction at each original speed.
  for speed in [1,3,5]:
   ctx,p,g=open_game();held=False
   try:
    lock(p);held=True;click(p,g,'[data-speed="'+str(speed)+'"]');g.wait_for_function('Operations.status().operation==="timer-asincrono" && SaveManager.status().authority.storage.activeTransactions>0');click(p,g,'#communityBtn');check(str(speed)+' request preserves speed under lease',g.evaluate('S.speed===0 && ui.previousSpeed')==speed and g.evaluate('Operations.status().stopRequested && !!MioCivAutoPause.status().pending'))
    if speed==5:click(p,g,'[data-speed="3"]');check('conflicting speed does not replace captured5',g.evaluate('ui.previousSpeed===5 && S.speed===0 && MioCivTimeInput.status().requestedSpeed===null'))
    unlock(p,g);held=False;g.wait_for_function('MioCivAutoPause.status().opened===1 && ui.modal==="action"');check(str(speed)+' no resume during view',g.evaluate('S.speed===0 && ticker===null && ui.previousSpeed')==speed and g.evaluate('S.day===62 && startedAlbe.length===1'));check(str(speed)+' exact golden raw/RNG',g.evaluate('SaveManager.readRaw()')==gold)
    g.evaluate('()=>{window.viewSnapshot=JSON.stringify(S);window.closeStart=performance.now();window.timersBeforeClose=timerTrace.length;}')
    if speed==5:lock(p);held=True
    click(p,g,'#closeModal');check(str(speed)+' final X resumes',g.evaluate('S.speed')==speed and g.evaluate('ticker!==null && !PauseCoordinator.autoConsultation && ui.modal===null'))
    check(str(speed)+' snapshot changes speed only',g.evaluate('()=>{const a=JSON.parse(viewSnapshot),z=JSON.parse(lastResumeSnapshot);const expected=z.speed;z.speed=a.speed;return expected>0 && JSON.stringify(a)===JSON.stringify(z)}'))
    check(str(speed)+' one timer after close',g.evaluate('timerTrace.length===timersBeforeClose+1 && timerTrace.at(-1).ms===1100/S.speed'));p.keyboard.press('Escape');check(str(speed)+' duplicate close no extra timer',g.evaluate('timerTrace.length===timersBeforeClose+1'))
    if speed==5:
     g.wait_for_function('Operations.status().operation==="timer-asincrono" && SaveManager.status().authority.storage.activeTransactions>0');click(p,g,'#pauseBtn');check('next native starts at ordinary interval',g.evaluate('startedAlbe.length===2 && startedAlbe[1].t>=resumeTrace.at(-1).t+210'));unlock(p,g);held=False;check('manual stop during resumed commit stays stopped',g.evaluate('S.speed===0 && ticker===null && S.day===63 && !PauseCoordinator.autoConsultation'))
    else:click(p,g,'#pauseBtn');check(str(speed)+' only initial native day',g.evaluate('S.day===62 && startedAlbe.length===1'))
    record(g,'native-'+str(speed))
   finally:
    if held:g.evaluate('()=>{pause(false)}');p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone')
    save();ctx.close()
  # Real player rename: close precedes persist in original flow, but resume must not.
  for failure in [False,True]:
   ctx,p,g=open_game();held=False
   try:
    click(p,g,'[data-speed="3"]');click(p,g,'#worldSvg .region-group[data-region="r1"]');check('region captures3 '+str(failure),g.evaluate('S.speed===0 && ui.previousSpeed===3'));click(p,g,'#regionDrawer [data-action="rename"]');g.locator('#newRegionName').fill('R15 prova locale');raw=g.evaluate('SaveManager.readRaw()')
    if failure:p.evaluate('()=>{window.nativePut=IDBObjectStore.prototype.put;window.failPut=true;IDBObjectStore.prototype.put=function(...a){if(failPut){failPut=false;throw new DOMException("R15 quota fixture","QuotaExceededError")}return nativePut.apply(this,a)};}')
    lock(p);held=True;click(p,g,'#confirmRename');g.wait_for_function('Operations.status().busy && SaveManager.status().authority.storage.activeTransactions>0');check('confirm waits for commit/lease '+str(failure),g.evaluate('S.speed===0 && ticker===null && ui.modal===null && PauseCoordinator.resumeWhenIdle'));check('confirm old authoritative raw '+str(failure),g.evaluate('SaveManager.readRaw()')==raw)
    unlock(p,g);held=False
    if failure:
     g.wait_for_function('SaveManager.status().blocked');check('failed confirm no resume',g.evaluate('S.speed===0 && ticker===null && !PauseCoordinator.autoConsultation'));check('failed confirm raw preserved',g.evaluate('SaveManager.readRaw()')==raw);p.evaluate('()=>{IDBObjectStore.prototype.put=nativePut}');click(p,g,'[data-save-retry]');g.wait_for_function('!SaveManager.status().blocked && !Operations.status().busy');check('retry cannot revive automatic resume',g.evaluate('S.speed===0 && ticker===null && !PauseCoordinator.autoConsultation && S.regions.r1.customName==="R15 prova locale"'))
    else:
     g.wait_for_function('S.speed===3');check('successful confirm resumes only idle',g.evaluate('!Operations.status().busy && S.regions.r1.customName==="R15 prova locale" && resumeTrace.at(-1).before.busy===false'));click(p,g,'#pauseBtn')
    check('rename persisted exactly once '+str(failure),g.evaluate('JSON.parse(SaveManager.readRaw()).regions.r1.customName==="R15 prova locale" && S.day===61 && startedAlbe.length===0'));record(g,'confirm-'+('failure-retry' if failure else 'success'))
   finally:
    if failure:p.evaluate('()=>{if(window.nativePut)IDBObjectStore.prototype.put=nativePut}')
    if held:g.evaluate('()=>{pause(false)}');p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone')
    save();ctx.close()
 # Negative boundaries: synthetic owner/state guards, no fabricated authentic history.
 for kind in ['manual-open','manual-pending','decision','report','menu','session','invalid-target','other-owner','command-refused','command-error']:
  ctx,p,g=open_game();raw=g.evaluate('SaveManager.readRaw()');g.evaluate('()=>{S.speed=5}')
  if kind in ['manual-pending','invalid-target']:
   g.evaluate('()=>{window.guardPromise=Operations.async("timer-asincrono",async owner=>await new Promise(r=>window.releaseGuard=r))}');click(p,g,'#communityBtn' if kind=='manual-pending' else '#globalPriorities [data-open="raccolta"]')
   if kind=='manual-pending':click(p,g,'#pauseBtn')
   else:g.evaluate('()=>{window.realAllowed=allowedActions;allowedActions=()=>[]}')
   g.evaluate('()=>{releaseGuard()}');g.wait_for_function('!Operations.status().busy');g.evaluate('()=>MioCivAutoPause.finish()')
   if kind=='manual-pending':click(p,g,'#closeModal')
   else:g.evaluate('()=>{allowedActions=realAllowed}')
  else:
   click(p,g,'#settingsBtn' if kind=='menu' else '#communityBtn')
   if kind=='manual-open':click(p,g,'#managementTitle>h2');p.keyboard.press('Space');check('Space explicitly cancels autopause intent',g.evaluate('!PauseCoordinator.autoConsultation && ui.previousSpeed===null'));click(p,g,'#closeModal')
   elif kind in ['decision','report']:
    g.evaluate('k=>{if(k==="decision")S.pending={kind:"synthetic-negative-only"};else S.expeditionReports=[{synthetic:true}];PauseCoordinator.resume();if(k==="decision")S.pending=null;else S.expeditionReports=[]}',kind);click(p,g,'#closeModal')
   elif kind=='menu':click(p,g,'#goMainMenu')
   elif kind=='session':g.evaluate('()=>MioCivAutoPause.invalidateSession()');click(p,g,'#closeModal')
   elif kind=='other-owner':
    g.evaluate('()=>{window.guardPromise=Operations.async("other-owner",async owner=>await new Promise(r=>window.releaseGuard=r))}');click(p,g,'#closeModal');check('other owner close blocked with feedback',g.evaluate('ui.modal==="action" && S.speed===0 && MioCivBusyFeedback.status().visible'));g.evaluate('()=>{releaseGuard()}');g.wait_for_function('!Operations.status().busy');click(p,g,'#managementTitle>h2');p.keyboard.press('Space');click(p,g,'#closeModal')
   elif kind=='command-refused':g.evaluate('()=>OrdinaryCommands.run("synthetic-refusal",function*(){return false})');click(p,g,'#closeModal')
   elif kind=='command-error':g.evaluate('async()=>{try{await OrdinaryCommands.run("synthetic-error",function*(){yield {call:()=>closeModal(),async:owner=>closeModal(owner)};throw Error("controlled-R15")})}catch(e){window.expectedR15Error=e.message}}');check('command exception retained',g.evaluate('expectedR15Error==="controlled-R15"'))
  check(kind+' cannot resume late',g.evaluate('S.speed===0 && ticker===null && !PauseCoordinator.autoConsultation && startedAlbe.length===0'));check(kind+' raw remains unchanged',g.evaluate('SaveManager.readRaw()')==raw);record(g,'synthetic-'+kind);ctx.close()
 b.close()
check('no uncaught page errors',not errors);check('native budget respected',native<=6);save();print('R15_MICRO_PASS',len(checks),'nativeDays',native)
