#!/usr/bin/env python3
"""R11–R14 one integrated micro-suite; real file UI, bounded native commit cases."""
import importlib.util,json,hashlib,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1];E=Path(os.environ['P052_AUTO_EVIDENCE'])
spec=importlib.util.spec_from_file_location('probe',E/'input_probe.py');q=importlib.util.module_from_spec(spec);spec.loader.exec_module(q)
m,html=compile_html();assert html==(ROOT/m['output']).read_bytes() and hashlib.sha256(html).hexdigest()==m['release_sha256']
data=json.loads((E/'inputs/manual-day61.json').read_text());gold=json.loads((E/'golden-day62.json').read_text())['raw'];checks=[];rows=[];geometry=[];errors=[];native=0

resume=os.environ.get('P052_AUTO_RESUME')=='remaining'
if resume:
 prior=json.loads((E/'results.json').read_text());checks=prior['checks'];rows=prior['cases'];geometry=prior['geometry'];errors=prior['pageErrors'];native=prior['nativeObserved']

def check(n,x):assert x,n;checks.append(n)
def checkpoint():
 (E/'results.json').write_text(json.dumps({'checks':checks,'cases':rows,'geometry':geometry,'pageErrors':errors,'nativeObserved':native,'nativeBudget':10,'artifact':m['release_sha256']},indent=2,ensure_ascii=False)+'\n')
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 def open_game(baseline=False):
  ctx=browser.new_context(viewport={'width':1280,'height':800});p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));path=E/'inputs/baseline.html' if baseline else ROOT/m['output'];p.goto(path.as_uri(),wait_until='commit');p.wait_for_function(q.READY);g=p.frame(name='gameFrame');assert g.evaluate('x=>GameInitialization.importGame(x)',data);g.evaluate('()=>{pause(false);mainMenuHide();ui.modal=null;document.getElementById("overlay").hidden=true;PauseCoordinator.cancelResume();document.getElementById("toast").classList.remove("visible");}');return ctx,p,g
 def click(p,g,selector):
  g.locator(selector).scroll_into_view_if_needed();return q.click(p,g,selector)
 def close_view(g):
  if g.evaluate('ui.modal')=='navigation-map':g.locator('#regionClose').click()
  else:g.locator('#closeModal').click()
 def dims(g):
  return g.locator('.modal').evaluate('e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height,scroll:e.scrollHeight,client:e.clientHeight}}')
 def hold(p,g,speed):
  p.evaluate(q.LOCK);click(p,g,'[data-speed="'+str(speed)+'"]');g.wait_for_function('Operations.status().operation==="timer-asincrono" && SaveManager.status().authority.storage.activeTransactions>0')
 def release(p,g):
  p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone');g.wait_for_function('!Operations.status().busy')
 def record(g,name):
  global native
  out=g.evaluate('()=>({day:S.day,speed:S.speed,raw:SaveManager.readRaw(),nav:MioCivAutoPause.status(),trace:inputTrace,starts:startedAlbe,operation:Operations.status(),timerPresent:ticker!==null})');native+=out['day']-61;rows.append({'case':name,**out});checkpoint();return out
 if not resume:
  # Baseline sizes for non-directive isolation only, no ticks or old suite replay.
  ctx,p,g=open_game(True);baselineSizes={}
  for key,sel in [('community','#communityBtn'),('archive','[data-memory-archive]')]:
   click(p,g,sel);baselineSizes[key]=dims(g);close_view(g)
  ctx.close()
  # Idle route families and compact directives; actual click paths.
  ctx,p,g=open_game();before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');g.evaluate(q.TRACE)
  for sel in ['#communityBtn','#resourcesBtn','#populationBtn','#foodBtn','#materialsPanel','#workBtn','#moraleBtn','#societyBtn','#projectsBtn','#policiesBtn','#expeditionsBtn','#settingsBtn','[data-memory-archive]']:
   old=g.evaluate('MioCivAutoPause.status().opened');click(p,g,sel);check('idle open '+sel,g.evaluate('ui.modal')=='action' and g.evaluate('MioCivAutoPause.status().opened')==old+1)
   if sel in ['#communityBtn','[data-memory-archive]']:
    key='community' if sel=='#communityBtn' else 'archive';d=dims(g);check('unchanged non-directive geometry '+key,abs(d['width']-baselineSizes[key]['width'])<1 and abs(d['height']-baselineSizes[key]['height'])<1)
   close_view(g);check('idle close remains paused '+sel,g.evaluate('S.speed===0 && ticker===null'))
  for w in [1280,900]:
   p.set_viewport_size({'width':w,'height':800})
   for kind in g.evaluate('allowedActions()'):
    click(p,g,'#globalPriorities [data-open="'+kind+'"]');d=dims(g)
    check(kind+' compact width '+str(w),680<=d['width']<=720 and d['height']<=776)
    for summary in g.locator('[data-unified-directive] details>summary').all():
     if summary.is_visible():summary.click()
    g.locator('#modalContent>.btn-main[data-close]').scroll_into_view_if_needed()
    geo=g.locator('#modalContent').evaluate('e=>{const modal=e.closest(".modal").getBoundingClientRect(),b=e.querySelector(".btn-main[data-close]").getBoundingClientRect(),x=document.getElementById("closeModal").getBoundingClientRect();return {modalWidth:modal.width,modalHeight:modal.height,confirmWidth:b.width,xTop:x.top,xRight:x.right,scroll:e.scrollWidth,client:e.clientWidth}}')
    check(kind+' expanded scroll and X '+str(w),geo['confirmWidth']<=240.5 and geo['xTop']>=0 and geo['xRight']<=w and geo['scroll']<=geo['client']+1);geometry.append({'kind':kind,'viewport':w,'collapsed':d,**geo})
    if kind in ['caccia','artigianato']:g.locator('.modal').screenshot(path=str(E/(kind+'-'+str(w)+'.png')))
    g.locator('#modalContent>.btn-main[data-close]').click();check(kind+' Confirm stays paused '+str(w),g.evaluate('S.speed===0 && ticker===null'))
  check('idle views do not mutate state/raw',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw);ctx.close();checkpoint()
 # Native positive routes: one held commit each, no second click after release.
 for name,speed in [('directive-keyboard',1),('community',3),('archive',5),('region',5),('latest-story',5)]:
  if resume and any(x['case']==name for x in rows):continue
  ctx,p,g=open_game();held=False
  try:
   g.evaluate(q.TRACE);hold(p,g,speed);held=True;initial=g.evaluate('MioCivAutoPause.status().opened')
   if name=='directive-keyboard':
    g.locator('#globalPriorities [data-open="raccolta"]').focus();p.keyboard.press('Enter')
   elif name=='community':click(p,g,'#communityBtn')
   elif name=='archive':click(p,g,'[data-memory-archive]')
   elif name=='region':
    # Zoom and real pan remain layout only during the actual commit.
    rawBefore=g.evaluate('JSON.stringify(S)');click(p,g,'#zoomIn');click(p,g,'#zoomOut');box=g.locator('#worldSvg').bounding_box();cx=box['x']+box['width']/2;cy=box['y']+box['height']/2;p.mouse.move(cx,cy);p.mouse.down();p.mouse.move(cx+28,cy+18,steps=3);p.mouse.up()
    check('zoom/pan no pause or request',g.evaluate('S.speed===5 && !Operations.status().stopRequested && !MioCivAutoPause.status().pending'));check('zoom/pan state pure',g.evaluate('JSON.stringify(S)')==rawBefore)
    p.mouse.click(cx,cy,button='right');g.wait_for_function('!document.getElementById("contextMenu").hidden');click(p,g,'#contextMenu [data-action="observe"]')
   else:
    click(p,g,'#resourcesBtn');click(p,g,'#projectsBtn');recordId=g.locator('#feed [data-memory-id]').first.get_attribute('data-memory-id');click(p,g,'#feed [data-memory-id] >> nth=0')
    check('last valid request replaces previous',g.evaluate('MioCivAutoPause.status().pending.kind')=='record' and g.evaluate('MioCivAutoPause.status().pending.target')==recordId)
   intent=g.evaluate('MioCivAutoPause.status().pending');check(name+' stop requested before open',intent is not None and g.evaluate('S.speed===0 && Operations.status().stopRequested && ui.modal===null'))
   click(p,g,'[data-speed="3"]');check(name+' speed conflict cannot restart',g.evaluate('S.speed===0 && MioCivTimeInput.status().requestedSpeed===null'))
   release(p,g);held=False;g.wait_for_function('MioCivAutoPause.status().opened>0 && !MioCivAutoPause.status().pending')
   check(name+' one open after lease',g.evaluate('MioCivAutoPause.status().opened')==initial+1 and g.evaluate('!Operations.status().busy && S.day===62 && S.speed===0 && ticker===null && startedAlbe.length===1'))
   if name=='region':check('region target preserved',g.evaluate('ui.selected')==intent['target'] and g.evaluate('ui.modal')=='navigation-map')
   if name=='latest-story':check('full story not prior management screen',g.locator('.memory-story').count()==1)
   check(name+' exact raw/RNG differential',g.evaluate('SaveManager.readRaw()')==gold)
   close_view(g);check(name+' close remains paused',g.evaluate('S.speed===0 && ticker===null'));p.wait_for_timeout(1100/speed+20);check(name+' no next day',g.evaluate('S.day===62 && startedAlbe.length===1'));record(g,name)
  finally:
   if held:
    g.evaluate('()=>{pause(false)}');p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone')
   checkpoint();ctx.close()
 # Actual native commit error: cancel navigation and never reopen after retry.
 ctx,p,g=open_game();held=False
 try:
  g.evaluate(q.TRACE);raw=g.evaluate('SaveManager.readRaw()');p.evaluate('()=>{window.originalPut=IDBObjectStore.prototype.put;window.failNextPut=true;IDBObjectStore.prototype.put=function(...a){if(failNextPut){failNextPut=false;throw new DOMException("auto-pause-test quota","QuotaExceededError")}return originalPut.apply(this,a)};}');hold(p,g,5);held=True;click(p,g,'[data-memory-archive]');check('error case intent accepted',g.evaluate('!!MioCivAutoPause.status().pending'))
  release(p,g);held=False;g.wait_for_function('SaveManager.status().blocked && !Operations.status().busy');check('commit error cancels without open',g.evaluate('!MioCivAutoPause.status().pending && MioCivAutoPause.status().opened===0 && S.speed===0'));check('failed commit preserves authoritative raw',g.evaluate('SaveManager.readRaw()')==raw)
 finally:
  p.evaluate('()=>{IDBObjectStore.prototype.put=originalPut}')
  if held:
   g.evaluate('()=>{pause(false)}');p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone')
 g.locator('[data-save-retry]').click();g.wait_for_function('!SaveManager.status().blocked && !Operations.status().busy');check('retry no late navigation or duplicate day',g.evaluate('S.day===62 && !MioCivAutoPause.status().pending && MioCivAutoPause.status().opened===0 && S.speed===0'));record(g,'commit-error-retry');ctx.close()
 # Negative boundaries on a controlled coordinator owner, zero game ticks.
 for kind in ['escape','session','invalid-target','decision','other-owner']:
  ctx,p,g=open_game();g.evaluate(q.TRACE);raw=g.evaluate('SaveManager.readRaw()')
  operation='other-operation' if kind=='other-owner' else 'timer-asincrono';g.evaluate('op=>{window.negativePromise=Operations.async(op,async owner=>await new Promise(resolve=>window.releaseNegative=resolve))}',operation)
  click(p,g,'#globalPriorities [data-open="raccolta"]');check(kind+' request classification',g.evaluate('!!MioCivAutoPause.status().pending')==(kind!='other-owner'))
  if kind=='escape':p.keyboard.press('Escape')
  elif kind=='session':g.evaluate('()=>MioCivAutoPause.invalidateSession()')
  elif kind=='invalid-target':g.evaluate('()=>{window.originalAllowed=allowedActions;allowedActions=()=>[]}')
  elif kind=='decision':g.evaluate('()=>{S.pending={kind:"registry-lab",eventId:"synthetic-guard-only",occurrenceKey:"synthetic-negative"}}')
  g.evaluate('()=>{releaseNegative()}');g.wait_for_function('!Operations.status().busy');g.evaluate('()=>MioCivAutoPause.finish()')
  check(kind+' no late opening',g.evaluate('!MioCivAutoPause.status().pending && MioCivAutoPause.status().opened===0 && S.speed===0 && ticker===null'));check(kind+' persisted data unchanged',g.evaluate('SaveManager.readRaw()')==raw)
  if kind=='decision':g.evaluate('()=>{S.pending=null}')
  if kind=='invalid-target':g.evaluate('()=>{allowedActions=originalAllowed}')
  record(g,'synthetic-'+kind);ctx.close()
 # Timer exception before a tick: cancel the pending read, no automatic retry.
 ctx,p,g=open_game();g.evaluate(q.TRACE);g.evaluate('()=>{window.timerFaultCalls=0;window.timerErrorLogged=false;const log=console.error;console.error=function(...a){if(String(a[0]).includes("Mio Civ: avanzamento interrotto"))timerErrorLogged=true;return log.apply(this,a)};advanceAsync=()=>Operations.async("timer-asincrono",async owner=>{timerFaultCalls++;return await new Promise((resolve,reject)=>window.rejectTimer=reject);});}')
 click(p,g,'[data-speed="5"]');g.wait_for_function('Operations.status().operation==="timer-asincrono"');click(p,g,'#communityBtn');g.evaluate('()=>{rejectTimer(new Error("controlled-auto-pause-error"))}');g.wait_for_function('timerErrorLogged && !Operations.status().busy');check('timer exception cancels request',g.evaluate('!MioCivAutoPause.status().pending && MioCivAutoPause.status().opened===0 && ticker===null && S.speed===0 && timerFaultCalls===1'));record(g,'synthetic-error');ctx.close()
 browser.close()
check('no uncaught page errors',not errors);check('native budget respected',native<=10);checkpoint();print('AUTO_PAUSE_MICRO_PASS',len(checks),'nativeDays',native)
