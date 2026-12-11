#!/usr/bin/env python3
"""R08–R10 only: geometry, safe tabs, local feedback and temporal smoke."""
import importlib.util,json,hashlib,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1];E=Path(os.environ['P052_RESUME02_EVIDENCE'])
spec=importlib.util.spec_from_file_location('input_probe',E/'input_probe.py');q=importlib.util.module_from_spec(spec);spec.loader.exec_module(q)
m,html=compile_html();assert html==(ROOT/m['output']).read_bytes() and hashlib.sha256(html).hexdigest()==m['release_sha256']
data=json.loads((E/'inputs/manual-day61.json').read_text());baseline=json.loads((E/'baseline-R08-R09.json').read_text());checks=[];cases=[];geometry=[];errors=[]
def check(n,x):assert x,n;checks.append(n)
def save():
 (E/'results.json').write_text(json.dumps({'checks':checks,'cases':cases,'geometry':geometry,'pageErrors':errors,'artifact':m['release_sha256'],'native_budget':6,'scope':'R08-R10 only; synthetic native IDB contention, real input'},indent=2,ensure_ascii=False)+'\n')
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 def open_game():
  ctx=browser.new_context(viewport={'width':1280,'height':800});p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.goto((ROOT/m['output']).as_uri(),wait_until='commit');p.wait_for_function(q.READY);g=p.frame(name='gameFrame');assert g.evaluate('x=>GameInitialization.importGame(x)',data);g.evaluate('()=>{pause(false);mainMenuHide();ui.modal=null;document.getElementById("overlay").hidden=true;PauseCoordinator.cancelResume();}');return ctx,p,g
 ctx,p,g=open_game();original=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()')
 for width in [1280,900]:
  p.set_viewport_size({'width':width,'height':800})
  for kind in g.evaluate('allowedActions()'):
   g.evaluate('k=>showUnifiedDirective(k)',kind);panel=g.locator('[data-unified-directive]')
   for summary in panel.locator('details>summary').all():
    if summary.is_visible():summary.click()
   button=g.locator('#modalContent>.btn-main[data-close]');button.scroll_into_view_if_needed()
   dims=button.evaluate('e=>{const b=e.getBoundingClientRect(),r=document.querySelector("[data-unified-directive]").getBoundingClientRect();return {width:b.width,panelWidth:r.width,centerError:Math.abs((b.left+b.right-r.left-r.right)/2),parent:e.parentElement.id}}')
   check(kind+' Confirm proportion '+str(width),dims['width']<=240.5 and dims['width']<=dims['panelWidth'] and dims['centerError']<2)
   geometry.append({'kind':kind,'viewport':width,**dims})
   if kind in ['raccolta','artigianato']:g.locator('.modal').screenshot(path=str(E/(kind+'-confirm-'+str(width)+'.png')))
   button.click();check(kind+' original close handler '+str(width),g.evaluate('ui.modal===null && $("overlay").hidden'))
 check('geometry/close no state change',g.evaluate('JSON.stringify(S)')==original and g.evaluate('SaveManager.readRaw()')==raw);ctx.close();save()
 for speed in [1,3,5]:
  ctx,p,g=open_game();held=False
  try:
   g.evaluate(q.TRACE)
   g.evaluate('''()=>{window.toastMessages=[];new MutationObserver(records=>{for(const r of records)if(r.type==='childList')toastMessages.push(document.getElementById('toast').textContent)}).observe(document.getElementById('toast'),{childList:true,subtree:true});}''')
   p.evaluate(q.LOCK);held=True;q.click(p,g,'[data-speed="'+str(speed)+'"]');g.wait_for_function('Operations.status().operation==="timer-asincrono" && SaveManager.status().authority.storage.activeTransactions>0')
   check('native persist phase x'+str(speed),g.evaluate('Operations.status().busy && SaveManager.status().authority.storage.activeTransactions>0'))
   if speed==5:
    before=g.evaluate('JSON.stringify(S)');rawBefore=g.evaluate('SaveManager.readRaw()')
    for tab in ['avvisi','decisioni','cronaca']:
     tabsel='[data-tab="'+tab+'"]';g.locator(tabsel).scroll_into_view_if_needed();q.click(p,g,tabsel);check('safe tab '+tab+' received',g.evaluate('ui.tab')==tab)
    check('safe tabs do not mutate live or persisted state',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==rawBefore)
    check('safe tabs do not show blocked hint',not g.evaluate('MioCivBusyFeedback.status().visible'))
    q.click(p,g,'#dayBtn');one=g.evaluate('MioCivBusyFeedback.status()')
    q.click(p,g,'#dayBtn');q.click(p,g,'#dayBtn');g.evaluate('()=>{renderRight();renderRight()}');many=g.evaluate('MioCivBusyFeedback.status()')
    check('blocked action has one local hint, no flood',one['visible'] and many['shows']==one['shows']==1 and many['updates']==one['updates']==1)
    check('local hint non-interactive',g.locator('#busyInputFeedback').evaluate('e=>getComputedStyle(e).pointerEvents==="none"'))
    check('blocked step did not queue or mutate',g.evaluate('startedAlbe.length===1 && JSON.stringify(S)')==before)
    check('no global busy toast flood',g.evaluate('toastMessages.length===0'))
    p.screenshot(path=str(E/'busy-local-x5.png'))
    g.locator('[data-memory-archive]').scroll_into_view_if_needed();q.click(p,g,'[data-memory-archive]')
    check('modal action explicitly deferred for repeat, not queued',g.evaluate('ui.modal===null && S.speed===0 && Operations.status().stopRequested'))
    check('modal feedback explicit', 'riapri la scheda' in g.evaluate('MioCivBusyFeedback.status().text'))
   else:
    q.click(p,g,'[data-speed="5"]');check('qualified speed intent retained x'+str(speed),g.evaluate('MioCivTimeInput.status().requestedSpeed===5'))
    q.click(p,g,'#pauseBtn')
   check('qualified pause x'+str(speed),g.evaluate('S.speed===0 && Operations.status().stopRequested && MioCivTimeInput.status().requestedSpeed===null'))
   p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone');held=False;g.wait_for_function('!Operations.status().busy && !MioCivBusyFeedback.status().visible')
   check('local feedback clears at boundary x'+str(speed),not g.evaluate('MioCivBusyFeedback.status().visible'))
   check('one atomic day, raw/RNG exact x'+str(speed),g.evaluate('S.day===62 && S.speed===0 && ticker===null && startedAlbe.length===1') and g.evaluate('SaveManager.readRaw()')==baseline['raw'])
   p.wait_for_timeout(1100/speed+20);check('no next day after pause x'+str(speed),g.evaluate('S.day===62 && startedAlbe.length===1'))
   if speed==5:
    q.click(p,g,'[data-memory-archive]');check('explicit repeat opens archive safely',g.locator('.memory-archive').count()==1);g.locator('#closeModal').click()
   cases.append(g.evaluate('()=>({day:S.day,speed:S.speed,trace:inputTrace,starts:startedAlbe,feedback:MioCivBusyFeedback.status(),toastMessages,raw:SaveManager.readRaw(),operation:Operations.status()})'));save()
  finally:
   if held:
    g.evaluate('()=>{pause(false)}');p.evaluate('()=>{keepTestLock=false}');p.evaluate('testLockDone');g.wait_for_function('!Operations.status().busy')
   save();ctx.close()
 browser.close()
check('no page errors',not errors);save();print('RESUME02_MICRO_PASS',len(checks),'nativeDays3')
