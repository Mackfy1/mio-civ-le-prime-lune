#!/usr/bin/env python3
"""R01–R07 micro-suite. Real file://, actual native IDB contention and input.
LOCK makes the commit window deterministic; it never changes stored data.
Each native case stops before unlocking; incremental receipts survive failures.
"""
import importlib.util,json,os,time,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1];E=Path(os.environ['P052_RESUME_EVIDENCE'])
spec=importlib.util.spec_from_file_location('input_probe',E/'input_probe.py');probe=importlib.util.module_from_spec(spec);spec.loader.exec_module(probe)
m,html=compile_html();assert html==(ROOT/m['output']).read_bytes() and hashlib.sha256(html).hexdigest()==m['release_sha256']
data=json.loads((E/'inputs/manual-day61.json').read_text());checks=[];rows=[];errors=[];native=0
baseline=json.loads((E/'R01-baseline.json').read_text())
def check(name,condition):
 assert condition,name
 checks.append(name)
def checkpoint():
 (E/'resume-browser.json').write_text(json.dumps({'checks':checks,'cases':rows,'errors':errors,'nativeDaysObserved':native,'scope':'controlled native commit contention; real input, not ordinary-latency benchmark'},indent=2,ensure_ascii=False)+'\n')
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 def open_game():
  ctx=browser.new_context(viewport={'width':1280,'height':800});page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto((ROOT/m['output']).as_uri(),wait_until='commit');page.wait_for_function(probe.READY);g=page.frame(name='gameFrame');assert g.evaluate('x=>GameInitialization.importGame(x)',data)
  g.evaluate('()=>{pause(false);mainMenuHide();ui.modal=null;document.getElementById("overlay").hidden=true;PauseCoordinator.cancelResume();}')
  g.evaluate(probe.TRACE);return ctx,page,g
 def start_hold(page,g,speed):
  page.evaluate(probe.LOCK);probe.click(page,g,'[data-speed="'+str(speed)+'"]');g.wait_for_function('Operations.status().operation==="timer-asincrono" && SaveManager.status().authority.storage.activeTransactions>0')
  check('native commit genuinely held',g.evaluate('Operations.status().busy && SaveManager.status().authority.storage.activeTransactions>0'))
 def release(page,g):
  page.evaluate('()=>{keepTestLock=false}');page.evaluate('testLockDone');g.wait_for_function('!Operations.status().busy')
 def receipt(g,name,extra=None):
  global native
  out=g.evaluate('()=>({day:S.day,speed:S.speed,raw:SaveManager.readRaw(),trace:inputTrace,starts:startedAlbe,timeInput:MioCivTimeInput.status(),operation:Operations.status(),save:SaveManager.status(),generation:autoGeneration,timerPresent:ticker!==null})')
  native+=out['day']-61;row={'case':name,**out,**(extra or {})};rows.append(row);checkpoint();return out
 for speed in [1,3,5]:
  for method in ['mouse','keyboard']:
   name='pause-'+method+'-x'+str(speed);ctx,page,g=open_game();held=False
   try:
    start_hold(page,g,speed);held=True
    if speed==5 and method=='mouse':
     previous=g.evaluate('JSON.stringify(S.priorities)');sel=g.locator('#globalPriorities [data-p]').first;sel.select_option('4')
     check('concurrent priority mutation rejected',g.evaluate('JSON.stringify(S.priorities)')==previous)
     probe.click(page,g,'#dayBtn');check('manual step not queued during automatic lease',g.evaluate('startedAlbe.length')==1)
     check('blocked feedback has no internal owner name','timer-asincrono' not in g.locator('#toast').inner_text())
    if method=='keyboard':
     g.locator('#pauseBtn').focus();issued=time.monotonic();page.keyboard.press('Space');elapsed=(time.monotonic()-issued)*1000
    else:elapsed=probe.click(page,g,'#pauseBtn')
    check(name+' applied during persistence',g.evaluate('S.speed===0 && Operations.status().stopRequested && MioCivTimeInput.status().requestedSpeed===null'))
    release(page,g);held=False;g.wait_for_function('inputTrace.some(x=>x.stage==="feedback" && x.target==="pauseBtn")')
    out=receipt(g,name,{'inputRoundtripMs':elapsed});check(name+' one atomic day and no active timer',out['day']==62 and not out['timerPresent'] and len(out['starts'])==1 and not out['save']['blocked'])
    check(name+' exact persisted differential',out['raw']==baseline['raw'])
    # Wait one unchanged nominal interval to prove no following native day starts.
    page.wait_for_timeout(1100/speed+20);check(name+' no next day',g.evaluate('S.day===62 && startedAlbe.length===1 && S.speed===0'))
   finally:
    if held:
     g.evaluate('()=>{pause(false)}');page.evaluate('()=>{keepTestLock=false}');page.evaluate('testLockDone')
    checkpoint();ctx.close()
 # Last speed intent wins, applied once only after the actual automatic lease.
 for speed in [1,3,5]:
  ctx,page,g=open_game();held=False
  try:
   start_hold(page,g,speed);held=True
   for requested in [1,3,5]:
    probe.click(page,g,'[data-speed="'+str(requested)+'"]');check('deferred speed '+str(requested)+' x'+str(speed),g.evaluate('MioCivTimeInput.status().requestedSpeed')==requested)
   g.locator('[data-speed="3"]').focus();page.keyboard.press('2')
   check('keyboard latest speed retained',g.evaluate('MioCivTimeInput.status().requestedSpeed===3'))
   check('speed intent visible','×3' in g.locator('#autoLabel').inner_text())
   release(page,g);held=False;g.wait_for_function('S.speed===3 && !Operations.status().busy && MioCivTimeInput.status().requestedSpeed===null')
   check('single resumed timer at boundary',g.evaluate('ticker!==null && startedAlbe.length===1'))
   probe.click(page,g,'#pauseBtn');out=receipt(g,'speed-boundary-x'+str(speed));check('pause cancels resumed timer',out['speed']==0 and not out['timerPresent'] and out['day']==62)
  finally:
   if held:
    g.evaluate('()=>{pause(false)}');page.evaluate('()=>{keepTestLock=false}');page.evaluate('testLockDone')
   checkpoint();ctx.close()
 # Pure layout stays available; a modal request stops time and asks explicit retry.
 ctx,page,g=open_game();held=False
 try:
  start_hold(page,g,5);held=True;old=g.locator('#toggleRight').get_attribute('aria-expanded');probe.click(page,g,'#toggleRight');check('pure layout consultation allowed during commit',g.locator('#toggleRight').get_attribute('aria-expanded')!=old);probe.click(page,g,'#toggleRight')
  g.locator('[data-memory-archive]').scroll_into_view_if_needed()
  probe.click(page,g,'[data-memory-archive]');check('modal does not read interrupted candidate',g.evaluate('ui.modal===null && S.speed===0 && Operations.status().stopRequested'))
  check('explicit retry feedback','riapri la scheda' in g.locator('#toast').inner_text())
  release(page,g);held=False;probe.click(page,g,'[data-memory-archive]');check('archive accessible after safe boundary',g.locator('.memory-archive').count()==1);g.locator('#closeModal').click();receipt(g,'consult-safe-boundary')
 finally:
  if held:
   g.evaluate('()=>{pause(false)}');page.evaluate('()=>{keepTestLock=false}');page.evaluate('testLockDone')
  ctx.close()
 # Other owners: no deferred speed or management command accepted.
 ctx,page,g=open_game();before=g.evaluate('JSON.stringify(S)');g.evaluate('()=>{window.otherPromise=Operations.async("resume-negative",async owner=>{await new Promise(resolve=>window.finishOther=resolve);return true;});}')
 probe.click(page,g,'[data-speed="5"]');check('non-timer busy rejects speed without queue',g.evaluate('S.speed===0 && MioCivTimeInput.status().requestedSpeed===null'))
 probe.click(page,g,'#dayBtn');check('non-timer busy rejects advance',g.evaluate('startedAlbe.length===0'))
 check('other owner state remains exact',g.evaluate('JSON.stringify(S)')==before);g.evaluate('()=>{finishOther()}');g.wait_for_function('!Operations.status().busy');receipt(g,'negative-other-owner');ctx.close()
 # Persistence failure: actual native put rejection, restore native API before retry.
 ctx,page,g=open_game();raw=g.evaluate('SaveManager.readRaw()');page.evaluate('()=>{window.originalPut=IDBObjectStore.prototype.put;window.failNextPut=true;IDBObjectStore.prototype.put=function(...a){if(failNextPut){failNextPut=false;throw new DOMException("resume-test quota","QuotaExceededError")}return originalPut.apply(this,a)};}')
 try:
  probe.click(page,g,'#dayBtn');g.wait_for_function('SaveManager.status().blocked && !Operations.status().busy')
  check('failed commit leaves authoritative raw unchanged',g.evaluate('SaveManager.readRaw()')==raw)
  # Recovery overlay legitimately covers the toolbar: test actual keyboard, no forced click.
  g.locator('body').evaluate('e=>{e.tabIndex=-1;e.focus()}');page.keyboard.press('3');check('blocked save cannot restart time',g.evaluate('S.speed===0 && MioCivTimeInput.status().requestedSpeed===null'))
 finally:page.evaluate('()=>{IDBObjectStore.prototype.put=originalPut}')
 g.locator('[data-save-retry]').click();g.wait_for_function('!SaveManager.status().blocked && !Operations.status().busy');check('retry publishes one day only',g.evaluate('S.day===62 && JSON.parse(SaveManager.readRaw()).day===62 && S.speed===0'));receipt(g,'negative-persistence-retry');ctx.close()
 # A failed automatic operation must discard an accepted speed intent, not retry.
 ctx,page,g=open_game();raw=g.evaluate('SaveManager.readRaw()')
 g.evaluate("""()=>{window.timerFaultCalls=0;window.timerErrorLogged=false;const log=console.error;console.error=function(...a){if(String(a[0]).includes('Mio Civ: avanzamento interrotto'))timerErrorLogged=true;return log.apply(this,a)};advanceAsync=()=>Operations.async('timer-asincrono',async owner=>{timerFaultCalls++;return await new Promise((resolve,reject)=>window.rejectTimer=reject);});}""")
 probe.click(page,g,'[data-speed="5"]');g.wait_for_function('Operations.status().operation==="timer-asincrono" && timerFaultCalls===1');probe.click(page,g,'[data-speed="3"]');check('speed intent accepted before controlled error',g.evaluate('MioCivTimeInput.status().requestedSpeed===3'))
 g.evaluate("()=>{rejectTimer(new Error('controlled-resume-timer-error'))}");g.wait_for_function('timerErrorLogged && !Operations.status().busy');check('unexpected timer error clears intent and timer',g.evaluate('S.speed===0 && ticker===null && MioCivTimeInput.status().requestedSpeed===null'));page.wait_for_timeout(240);check('unexpected timer error not retried',g.evaluate('timerFaultCalls===1 && S.day===61'));check('error path leaves raw unchanged',g.evaluate('SaveManager.readRaw()')==raw);receipt(g,'negative-timer-error');ctx.close()
 # R06: all five available professions, including expanded Artigianato subsections.
 ctx,page,g=open_game();geometry=[]
 for width in [1280,900]:
  page.set_viewport_size({'width':width,'height':800})
  for kind in g.evaluate('allowedActions()'):
   g.evaluate('k=>showUnifiedDirective(k)',kind);panel=g.locator('[data-unified-directive]')
   for summary in panel.locator('details>summary').all():
    if summary.is_visible():summary.click()
   dims=panel.evaluate('e=>{const b=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return {width:b.width,centerError:Math.abs((b.left+b.right-p.left-p.right)/2),scroll:e.scrollWidth,client:e.clientWidth,labels:[...e.querySelectorAll("label")].map(n=>getComputedStyle(n).textAlign)}}')
   check(kind+' centered compact '+str(width),dims['width']<=641 and dims['centerError']<2 and dims['scroll']<=dims['client']+1)
   check(kind+' labels not centered '+str(width),all(x!='center' for x in dims['labels']))
   geometry.append({'kind':kind,'viewport':width,**dims})
   if kind in ['raccolta','artigianato']:g.locator('.modal').screenshot(path=str(E/(kind+'-'+str(width)+'.png')))
   g.locator('#closeModal').click()
 # Actual reload keeps manual save knowledge, priorities and narrative archive unchanged.
 persisted=g.evaluate('SaveManager.readRaw()');page.reload(wait_until='commit');page.wait_for_function(probe.READY);g=page.frame(name='gameFrame');check('reload preserves exact raw',g.evaluate('SaveManager.readRaw()')==persisted)
 ctx.close();browser.close()
check('no uncaught page errors',not errors);check('bounded native cases',native<=16)
checkpoint();(E/'geometry.json').write_text(json.dumps(geometry,indent=2)+'\n');print('P052_RESUME_BROWSER_PASS',len(checks),'nativeDays',native)
