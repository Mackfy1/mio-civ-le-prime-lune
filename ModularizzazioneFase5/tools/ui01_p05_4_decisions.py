"""P05.4 integrated DEC01-12. Controlled fixtures; original catalogue and resolvers.
No dawn simulation, browser flags, sleeps, forced clicks or projected same-version state.
Invoked by the existing P01.3 canonical browser command, not a new workflow.
"""
import hashlib,json,os,time
from pathlib import Path

READY="window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy"
FIXTURE=r"""async speed=>{
 const cat=MioCivUnifiedGame.currentProject();pause();S=normalizeSave(baseState('excel'));S.speed=0;S.origin.seen=true;
 S.unifiedCatalog=structuredClone(cat.events);S.technologyCatalog=structuredClone(cat.technologies);
 S.morale=20;for(const r of Object.values(S.regions))if(r.civ)r.civ.morale=20;
 mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;
 PauseCoordinator.cancelResume();NavigationRouter.reset();closeModal();
 AlertEpisodes.finishDay(S);MetricsEngine.capture();renderAll();
 if(speed)document.querySelector('[data-speed="'+speed+'"]').click();
 S.pending={kind:'social',eventId:'first-voice'};modalEvent();renderAll();
 if(!await saveAsync(true))throw Error('canonical fixture commit failed');
 window.decInitial=JSON.stringify(S);window.decRaw=SaveManager.readRaw();
 window.decNativeIds=[NativeSlots.eventId(S.pending)];
 window.decRngCalls=0;window.decRandom=Math.random;Math.random=()=>{decRngCalls++;return decRandom();};
 return {catalog:S.unifiedCatalog.events.length,pending:structuredClone(S.pending),speed:S.speed,auto:({previous:ui.previousSpeed,resume:ui.resumeOnClose,auto:PauseCoordinator.autoConsultation})};
}"""

def qualify_p054(browser,html):
 out=Path(os.environ.get('P054_EVIDENCE',str(Path(os.environ.get('RUNNER_TEMP','/tmp'))/'ui01-fp01/screens/p054')))
 out.mkdir(parents=True,exist_ok=True);results=[];errors=[];started=time.monotonic()
 def check(name,value):
  ok=value is True
  row={'name':name,'pass':ok,'evidence':value};results.append(row)
  (out/'results.json').write_text(json.dumps({'checks':results,'pageErrors':errors,'seconds':time.monotonic()-started},ensure_ascii=False,indent=2))
  print(('PASS' if ok else 'FAIL')+' P054 '+name,flush=True)
  assert ok,(name,value)
 def open_fixture(speed=0):
  context=browser.new_context(accept_downloads=True,viewport={'width':1280,'height':720})
  page=context.new_page();page.set_default_timeout(30000);page.on('pageerror',lambda e: errors.append(str(e)));page.on('dialog',lambda d:d.accept())
  page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.url=='http://127.0.0.1/p054' else route.abort())
  page.goto('http://127.0.0.1/p054',wait_until='commit');page.wait_for_function(READY)
  g=page.frame(name='gameFrame');data=g.evaluate(FIXTURE,speed)
  (out/f'fixture-{speed}.json').write_text(g.evaluate('JSON.stringify(S)'))
  return context,page,g,data
 def idle(page):page.wait_for_function(READY)
 def equal(g):return g.evaluate('JSON.stringify(S)===decInitial&&SaveManager.readRaw()===decRaw&&decRngCalls===0')
 def close(g):
  if g.locator('#overlay').is_visible():g.locator('#closeModal').click()
 def consult(g):
  close(g)
  if not g.locator('#overlay').is_visible():g.locator('#communityBtn').click()
 def snapshot(g,name):
  data=g.evaluate('async()=>({live:S,cache:SaveManager.readRaw(),native:await SaveManager.exportPersistedAsync(),status:SaveManager.status(),pause:({previous:ui.previousSpeed,resume:ui.resumeOnClose,auto:PauseCoordinator.autoConsultation}),pending:S.pending,rng:decRngCalls})')
  (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2));return data
 c,p,g,d=open_fixture(3)
 check('DEC01 canonical pending and coherent counters',g.evaluate("S.unifiedCatalog.events.length===99&&S.pending.eventId==='first-voice'&&S.speed===0&&$('countDecisions').textContent==='1'&&$('shellDecisionCount').textContent==='1'"))
 consult(g)
 check('DEC08 X consults without consuming the decision',g.evaluate("ui.pendingConsultation&&S.pending.eventId==='first-voice'&&!!document.querySelector('.mc-decision-consultation')") and equal(g))
 for button in ['resourcesBtn','populationBtn','projectsBtn','policiesBtn']:
  g.locator('#'+button).click()
  check('DEC02-05 read-only '+button,equal(g) and g.locator('.mc-decision-consultation').is_visible())
 check('DEC07 mutations visibly protected',g.evaluate("[...$('modalContent').querySelectorAll('[data-policy],[data-ration],[data-stock-open]')].every(x=>x.disabled)"))
 check('DEC06 direct time and mutation remain rejected',g.evaluate("async()=>{let entered=false;const day=S.day;setSpeed(5);await advanceAsync(1);const value=await MioCivOrdinaryCommands.run('p054-negative',()=>{entered=true;return(function*(){S.regions.r1.wood+=1;})();});return !entered&&value===false&&S.day===day&&S.speed===0;}") and equal(g))
 close(g);g.locator('#zoomReset').click();g.locator('[data-hit="r1"]').click()
 check('DEC02 actual known territory consultation',g.locator('#regionContent .mc-decision-consultation').is_visible() and equal(g))
 g.locator('#settingsBtn').click();g.locator('#saveGameCheckpoint').click();idle(p)
 check('DEC09 stable save is idempotent',equal(g))
 before=snapshot(g,'stable-checkpoint')
 with p.expect_download() as downloaded:g.locator('#exportBtn').click()
 file=out/'pending-export.json';downloaded.value.save_as(file);idle(p)
 check('DEC09 exact authoritative export',file.read_text()==before['native']==before['cache'] and json.loads(before['native'])==before['live'])
 check('DEC07 import and reset still disabled',g.locator('#importBtn').is_disabled() and g.locator('#resetBtn').is_disabled())
 for width,height in [(1280,720),(1920,1080)]:
  p.set_viewport_size({'width':width,'height':height});p.screenshot(path=str(out/f'protected-settings-{width}.png'))
  check('DEC12 protected dialog fits '+str(width),g.evaluate("document.documentElement.scrollWidth<=innerWidth&&$('modalContent').getBoundingClientRect().right<=innerWidth+1"))
 close(g);g.locator('[data-tab="avvisi"]').click()
 check('DEC05 genuine morale alert available',g.locator('[data-alert-ack]').count()>0)
 card=g.locator('[data-alert-key]').filter(has=g.locator('[data-alert-ack]')).first;card.locator('summary').click()
 key=card.get_attribute('data-alert-key');ack_before=g.evaluate('structuredClone(S)');active_before=g.evaluate('AlertEpisodes.current().length')
 card.locator('[data-alert-ack]').click();idle(p)
 ack_after=snapshot(g,'alert-ack')
 expected=ack_before;expected['alertEpisodes']['items'][key]['ack']=expected['alertEpisodes']['items'][key]['revision']
 check('DEC05 acknowledgement changes only its own metadata',ack_after['live']==expected and g.evaluate('AlertEpisodes.current().length')==active_before)
 check('DEC09 acknowledgement live/native parity',ack_after['cache']==ack_after['native'] and json.loads(ack_after['native'])==ack_after['live'])
 g.locator('#pendingDecisionShortcut').click()
 check('DEC08 same decision and keyboard focus restored',g.evaluate("S.pending.eventId==='first-voice'&&document.activeElement?.hasAttribute('data-choice')"))
 # A reload is a real recovery boundary: it must forget volatile speed intention.
 reload_pending=g.evaluate('structuredClone(S.pending)');p.reload(wait_until='commit');idle(p);g=p.frame(name='gameFrame')
 check('DEC09 reload retains pending and remains paused',g.evaluate('S.pending')==reload_pending and g.evaluate('S.speed===0'))
 g.evaluate('window.decNativeIds=[NativeSlots.eventId(S.pending)];window.decRngCalls=0;window.decRandom=Math.random;Math.random=()=>{decRngCalls++;return decRandom();};')
 g.locator('#pendingDecisionShortcut').click();g.locator('[data-choice="0"]').click();idle(p)
 check('DEC10 first canonical choice opens consecutive decision',g.evaluate("S.pending?.eventId==='institution-selection'&&S.social.institution.id==='chief'&&S.speed===0"))
 g.evaluate('decNativeIds.push(NativeSlots.eventId(S.pending))');close(g);g.locator('[data-tab="cronaca"]').click();g.locator('[data-memory-archive]').click()
 check('DEC05 Archive retains protected consultation',g.locator('.memory-archive').is_visible() and g.locator('.mc-decision-consultation').is_visible())
 g.locator('[data-event]').filter(visible=True).first.click() if False else None
 g.locator('#modalContent [data-event]').click();g.locator('[data-choice="0"]').click();idle(p)
 check('DEC10 canonical sequence completes once after reload',g.evaluate("!S.pending&&S.social.formative.institutionSelection&&decNativeIds.every(id=>EventSchedule59.count(S.eventLab.ledger[id])===1)&&S.speed===0") is True)
 g.locator('[data-tab="decisioni"]').click()
 check('DEC01 resolved history is retained outside pending-only panel',g.evaluate("$('countDecisions').textContent==='0'&&$('shellDecisionCount').textContent==='0'&&S.feed.some(x=>x.type==='decisioni'&&x.choice)&&!$('feed').querySelector('[data-event]')"))
 p.screenshot(path=str(out/'decisions-resolved.png'));snapshot(g,'resolved-sequence');c.close()
 # Each speed uses the same canonical native two-decision chain, no extra dawn.
 for speed in [1,3,5]:
  c,p,g,d=open_fixture(speed);day=g.evaluate('S.day');consult(g);g.locator('#modalContent [data-event]').click();g.locator('[data-choice="0"]').click();idle(p)
  check('DEC11 no resume between mandatory decisions x'+str(speed),g.evaluate("S.pending?.eventId==='institution-selection'&&S.speed===0"))
  close(g);g.locator('#communityBtn').click();g.locator('#modalContent [data-event]').click();g.locator('[data-choice="0"]').click();idle(p)
  if g.locator('#overlay').is_visible():g.locator('#closeModal').click()
  restored=g.evaluate('()=>{const out={speed:S.speed,day:S.day,operations:MioCivOperations.status()};pause();return out;}')
  check('DEC11 resume original speed after last window x'+str(speed),restored['speed']==speed and restored['day']==day)
  c.close()
 c,p,g,d=open_fixture(3);consult(g);g.locator('#pauseBtn').click();g.locator('#modalContent [data-event]').click();g.locator('[data-choice="0"]').click();idle(p);g.locator('[data-choice="0"]').click();idle(p);close(g)
 check('DEC11 manual pause supersedes auto-resume',g.evaluate('!S.pending&&S.speed===0'));c.close()
 # Rejected exceptions must not mutate live/cache/native or acquire another lease.
 c,p,g,d=open_fixture();consult(g)
 g.evaluate("window.decHold=MioCivOperations.async('p054-held',()=>new Promise(resolve=>window.decRelease=resolve));")
 check('DEC07 busy exception rejected',g.evaluate("async()=>{const s=JSON.stringify(S),raw=SaveManager.readRaw();const a=await saveAsync(false),b=await exportGame(),c=await AlertEpisodes.acknowledge(AlertEpisodes.current()[0].key);return a===false&&b===false&&c===false&&JSON.stringify(S)===s&&SaveManager.readRaw()===raw;}") is True)
 g.evaluate('decRelease(true);decHold');idle(p)
 g.evaluate('ui.decisionChainActive=true')
 check('DEC07 critical chain rejects exceptions',g.evaluate("async()=>!(await saveAsync(false))&&!(await exportGame())&&JSON.stringify(S)===decInitial&&SaveManager.readRaw()===decRaw"));g.evaluate('ui.decisionChainActive=false')
 g.evaluate('S.regions.r1.wood+=0.25')
 check('DEC09 non-authoritative live state rejects save/export',g.evaluate("async()=>!(await saveAsync(false))&&!(await exportGame())&&SaveManager.readRaw()===decRaw"));g.evaluate('S.regions.r1.wood-=0.25')
 # Real SaveManager fault injection, retrying its saved candidate, never the choice.
 g.locator('#modalContent [data-event]').click()
 g.evaluate("SaveManager.useAsyncAdapter({read:async()=>SaveManager.readRaw(),write:async()=>{throw new DOMException('P054 quota fault','QuotaExceededError')}})")
 g.locator('[data-choice="0"]').click();idle(p)
 check('DEC09 failed commit preserves original authoritative state',g.evaluate("SaveManager.status().blocked&&JSON.stringify(S)===decInitial&&SaveManager.readRaw()===decRaw&&S.pending.eventId==='first-voice'"))
 g.evaluate('SaveManager.useAsyncAdapter(null)');g.locator('[data-save-retry]').click();idle(p)
 check('DEC09 retry publishes prepared canonical consequence once',g.evaluate("!SaveManager.status().blocked&&S.pending?.eventId==='institution-selection'&&S.social.institution.id==='chief'&&EventSchedule59.count(S.eventLab.ledger[decNativeIds[0]])===1&&S.speed===0"))
 retry=snapshot(g,'retry');check('DEC09 retry full live/native parity',json.loads(retry['native'])==retry['live'] and retry['cache']==retry['native']);c.close()
 check('DEC12 no uncaught browser errors',not errors)
 print(json.dumps({'P054':len(results),'pass':all(x['pass'] for x in results),'seconds':time.monotonic()-started}),flush=True)
