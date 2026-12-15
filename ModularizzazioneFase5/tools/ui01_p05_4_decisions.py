"""P05.4 integrated DEC01-12. Controlled fixtures; original catalogue and resolvers.
No dawn simulation, browser flags, sleeps, forced clicks or projected same-version state.
Invoked by the existing P01.3 canonical browser command, not a new workflow.
"""
import hashlib,json,os,time
from pathlib import Path

READY="window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy"
FIXTURE=r"""async speed=>{
 const cat=MioCivUnifiedGame.currentProject();pause();S=normalizeSave(baseState('excel'));S.speed=0;
 // Initialize the prologue before advancing the controlled prerequisites.
 OriginEngine.activate();OriginEngine.show();
 S.unifiedCatalog=structuredClone(cat.events);S.technologyCatalog=structuredClone(cat.technologies);
 // Controlled prerequisites only. EventLab checks the catalogue conditions,
 // chooses the occurrence and commits the ledger and notification itself.
 S.day=12;S.eventLab.enabled=true;
 S.morale=20;for(const r of Object.values(S.regions))if(r.civ)r.civ.morale=20;
 mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;
 PauseCoordinator.cancelResume();NavigationRouter.reset();closeModal();
 AlertEpisodes.finishDay(S);MetricsEngine.capture();renderAll();
 const audit=(phase,items)=>{
  const rows=Object.entries(items).map(([field,[expected,observed]])=>({field,expected,observed}));
  console.info('FIX06 '+JSON.stringify({phase,speed,rows}));
  const bad=rows.filter(x=>x.expected!==x.observed);
  if(bad.length)throw Error(JSON.stringify(bad));
 };
 audit('pre-activation',{operational:[true,MioCivInitialization.status().operational],idle:[false,Operations.status().busy],
  origin:[true,S.origin.activated],seen:[true,S.origin.seen],originEntries:[1,S.social.memory.filter(x=>x.kind==='origine').length],
  noPending:[false,!!S.pending],day:[12,S.day],speed:[0,S.speed],catalogue:[99,S.unifiedCatalog.events.length],
  institutionalPilot:[true,EventLab.institutionPilotReady()],blocked:[false,SaveManager.status().blocked],backend:['indexedDB',SaveManager.status().backend]});
 if(speed)document.querySelector('[data-speed="'+speed+'"]').click();
 const target={id:'governo-fondazione'};
 const activated=await EventLab.evaluateNowAsync(null,target);
 if(!activated)throw Error('EventLab rejected foundation: '+JSON.stringify(target));
 modalEvent();renderAll();
 if(!await saveAsync(true))throw Error('canonical fixture commit failed');
 const native=await SaveManager.exportPersistedAsync(),row=S.eventLab.ledger[S.pending.ledgerId];
 audit('registered',{kind:['registry-lab',S.pending.kind],event:[target.id,S.pending.eventId],key:[row.key,S.pending.occurrenceKey],
  pending:['pending',row.status],live:[true,native===JSON.stringify(S)],cache:[true,native===SaveManager.readRaw()],speed:[0,S.speed]});
 window.decInitial=JSON.stringify(S);window.decRaw=SaveManager.readRaw();
 window.decLedgerIds=[S.pending.ledgerId];
 window.decRngCalls=0;window.decRandom=Math.random;Math.random=()=>{decRngCalls++;return decRandom();};
 return {catalog:S.unifiedCatalog.events.length,pending:structuredClone(S.pending),speed:S.speed,auto:({previous:ui.previousSpeed,resume:ui.resumeOnClose,auto:PauseCoordinator.autoConsultation})};
}"""

def decision_snapshot(frame,out,stage):
 data=frame.evaluate("""async()=>{
  const current=await Operations.async('dec09-read',async lease=>{
   const a=await SaveManager.assertAuthorityRevisionAsync(lease);
   return {rev:a.revision,raw:a.current.raw,native:await SaveManager.exportPersistedAsync(lease)}
  });
  const p=S.pending,e=S.unifiedCatalog.events.find(x=>x.id===p?.eventId);
  return {...current,cache:SaveManager.readRaw(),live:JSON.stringify(S),status:SaveManager.status(),
    pending:p,ledger:S.eventLab.ledger[p?.ledgerId],catalogue:e,options:p?pendingEventData()?.choices:null,
    available:e?EventLab.availableChoices(e,p).map(x=>x.id):[],rng:window.decRngCalls||0,randomCalls:window.decRandomTrace||[],
    feed:S.feed.filter(f=>f.occurrenceKey===p?.occurrenceKey),speed:S.speed,day:S.day,lease:Operations.status()}
 }""")
 (out/(stage+'.json')).write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
 return data

def verify_restore(out,before,after,key):
 a=json.loads(before['native']);z=json.loads(after['native'])
 rows=[]
 def add(field,expected,observed):rows.append(dict(field=field,expected=expected,observed=observed))
 for stage,v in [('before',before),('after',after)]:
  for field in ['live','cache','raw']:
   add(stage+'.'+field,hashlib.sha256(v['native'].encode()).hexdigest(),hashlib.sha256(v[field].encode()).hexdigest())
  add(stage+'.busy',False,v['lease']['busy'])
  add(stage+'.speed',0,v['speed'])
  add(stage+'.rng',0,v['rng'])
  add(stage+'.feedCount',1,len(v['feed']))
  add(stage+'.automaticChoices',[],[f.get('choice') for f in v['feed'] if f.get('choice')])
  add(stage+'.revisionPositive',True,v['rev']>0)
 p=before['pending']
 for field,value in [('kind','registry-lab'),('eventId','governo-fondazione'),('ledgerId','governo-fondazione'),('occurrenceKey','registry:governo-fondazione:1')]:
  add('producer.'+field,value,p.get(field))
 add('status','pending',before['ledger']['status'])
 add('key',p['occurrenceKey'],before['ledger']['key'])
 add('choiceIds',before['available'],[c[2] for c in before['options']])
 add('firstChoice','chief',before['available'][0])
 for field in ['day','pending','ledger','catalogue','options','available','feed']:
  add(field,before.get(field),after.get(field))
 for field in ['eventLab','alertEpisodes','feed','narrativeMemories','social','iteration','legacyPendingToResolve']:
  add('state.'+field,a.get(field),z.get(field))
 for field in set(a)|set(z):
  if 'rng' in field.lower() or 'seed' in field.lower():add('random.'+field,a.get(field),z.get(field))
 add('ack',a['alertEpisodes']['items'][key]['revision'],z['alertEpisodes']['items'][key]['ack'])
 # loadOwned commits exactly once if normalization changed the serialized state.
 add('revision',before['rev']+int(before['native']!=after['native']),after['rev'])
 add('reloadDecisionDraws',[],[x for x in after['randomCalls'] if any(w in x for w in ('evaluateNowFlow','commitFlow','chooseEvent','EventSchedule59','modalEvent','pendingEventData'))])
 report={'checks':rows,'changedKeys':sorted(k for k in set(a)|set(z) if a.get(k)!=z.get(k))}
 (out/'restore-values.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
 bad=[r['field'] for r in rows if r['expected']!=r['observed']]
 print('DEC09',len(rows),'diff',bad,'changedKeys',report['changedKeys'],flush=True)
 assert not bad,bad

def qualify_p054(browser,html):
 out=Path(os.environ.get('P054_EVIDENCE',str(Path(os.environ.get('RUNNER_TEMP','/tmp'))/'ui01-fp01/screens/p054')))
 out.mkdir(parents=True,exist_ok=True);results=[];errors=[];started=time.monotonic()
 def check(name,value):
  ok=value is True
  row={'name':name,'pass':ok,'evidence':value};results.append(row)
  (out/'results.json').write_text(json.dumps({'checks':results,'pageErrors':errors,'seconds':time.monotonic()-started},ensure_ascii=False,indent=2))
  print(('PASS' if ok else 'FAIL')+' P054 '+name,flush=True)
  assert ok,(name,value)
 def write_preflight(text):
  with (out/'preflight.jsonl').open('a',encoding='utf8') as f:
   print(text[6:],file=f,flush=True);os.fsync(f.fileno())
 def preflight(page,frame,speed,fixture):
  phase='fixture' if fixture else 'bootstrap'
  def measure():
   return frame.evaluate("""()=>({state:JSON.stringify(S),cache:SaveManager.readRaw(),op:Operations.status(),status:SaveManager.status(),rng:window.decRngCalls??null,modal:ui.modal,speed:S.speed,day:S.day})""")
  before=measure()
  root=page.evaluate("""()=>({top:window===window.top,ready:MioCivShell.status().gameReady,editor:MioCivShell.status().editorReady,op:MioCivOperations.status(),async:typeof MioCivOperations.async})""")
  probe=frame.evaluate("""()=>{
   const methods={pause,baseState,normalizeSave,OriginActivate:OriginEngine.activate,OriginShow:OriginEngine.show,
    loadProject:MioCivUnifiedGame.currentProject,renderAll,closeModal,modalEvent,saveAsync,
    status:Operations.status,async:Operations.async,read:SaveManager.readRaw,persisted:SaveManager.exportPersistedAsync,
    fault:SaveManager.useAsyncAdapter,retry:SaveManager.retryAsync,storage:SaveManager.status,
    ledgerCount:EventSchedule59.count,activate:EventLab.evaluateNowAsync,pilot:EventLab.institutionPilotReady,
    finish:AlertEpisodes.finishDay,metrics:MetricsEngine.capture,reset:NavigationRouter.reset,cancel:PauseCoordinator.cancelResume,
    init:MioCivInitialization.status,dom:DOMException,choose:pendingEventData};
   return {frame:window!==window.top,same:Operations===window.parent.MioCivOperations,
    methods:Object.fromEntries(Object.entries(methods).map(([k,v])=>[k,typeof v])),
    operational:MioCivInitialization.status().operational,
    probe:{speed:S.speed,day:S.day,operations:Operations.status(),previous:ui.previousSpeed??null,resume:ui.resumeOnClose??null,auto:PauseCoordinator.autoConsultation??null,modal:ui.modal??null},
    state:{blocked:SaveManager.status().blocked,live:typeof JSON.stringify(S),cache:typeof SaveManager.readRaw(),ledger:typeof S.eventLab.ledger,origin:typeof S.origin,social:typeof S.social},
    recovery:document.querySelectorAll('[data-save-retry]').length,
    pauseButton:document.querySelectorAll('#pauseBtn').length,
    speedControls:[1,3,5].map(n=>document.querySelectorAll('[data-speed="'+n+'"]').length)};
  }""")
  pairs={k:(True,root[k]) for k in ('ready','editor','top')}
  pairs.update({k:(True,probe[k]) for k in ('frame','same','operational')})
  pairs.update({'root.async':('function',root['async']),'op':(root['op'],probe['probe']['operations']),'busy':(False,root['op']['busy']),'speed':(before['speed'],probe['probe']['speed']),'day':(before['day'],probe['probe']['day']),'controls':([1,1,1],probe['speedControls']),'pauseButton':(1,probe['pauseButton']),'recovery':(1,probe['recovery'])})
  pairs.update({'method.'+k:('function',v) for k,v in probe['methods'].items()})
  for k,v in dict(blocked=False,live='string',cache='string',ledger='object',origin='object',social='object').items():pairs['state.'+k]=(v,probe['state'].get(k))
  if fixture:
   details=frame.evaluate("""()=>({event:S.pending?.eventId??null,ledger:decLedgerIds[0],entry:S.eventLab.ledger[decLedgerIds[0]].status,key:S.eventLab.ledger[decLedgerIds[0]].key,occurrence:S.pending?.occurrenceKey,live:JSON.stringify(S)===decInitial,cache:SaveManager.readRaw()===decRaw,choice:document.querySelectorAll('[data-choice="0"]').length,rng:decRngCalls,day:S.day,speed:S.speed})""")
   for k,v in dict(event='governo-fondazione',ledger='governo-fondazione',entry='pending',key=details['occurrence'],live=True,cache=True,choice=1,rng=0,day=12,speed=0).items():pairs['fixture.'+k]=(v,details.get(k))
  after=measure()
  for k,v in before.items():pairs['unchanged.'+k]=(True,v==after[k])
  rows=[dict(field=k,expected=e,observed=v) for k,(e,v) in pairs.items()]
  write_preflight('FIX06 '+json.dumps(dict(phase=phase,speed=speed,root=root,probe=probe,rows=rows)))
  bad=[x for x in rows if x['expected']!=x['observed']]
  if bad:raise RuntimeError(('probe context',phase,bad))

 def open_fixture(speed=0):
  context=browser.new_context(accept_downloads=True,viewport={'width':1280,'height':720})
  page=context.new_page();page.set_default_timeout(30000);page.on('pageerror',lambda e: errors.append(str(e)));page.on('dialog',lambda d:d.accept())
  page.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.url=='http://127.0.0.1/p054' else route.abort())
  page.goto('http://127.0.0.1/p054',wait_until='commit');page.wait_for_function(READY)
  g=page.frame(name='gameFrame')
  page.on('console',lambda msg:write_preflight(msg.text) if msg.text.startswith('FIX06 ') else None)
  preflight(page,g,speed,False)
  data=g.evaluate(FIXTURE,speed)
  preflight(page,g,speed,True)
  (out/f'fixture-{speed}-{len(results)}.json').write_text(g.evaluate('JSON.stringify(S)'))
  return context,page,g,data
 def idle(page):page.wait_for_function(READY)
 def equal(g):return g.evaluate('JSON.stringify(S)===decInitial&&SaveManager.readRaw()===decRaw&&decRngCalls===0')
 def ui_action(frame,selector):
  node=frame.locator(selector)
  def record(phase):
   info=frame.evaluate("""()=>({modal:ui.modal,overlay:!$('overlay').hidden,consult:ui.pendingConsultation,
     event:S.pending?.eventId??null,key:S.pending?.occurrenceKey??null,day:S.day,speed:S.speed,previous:ui.previousSpeed,
     resume:ui.resumeOnClose,auto:PauseCoordinator.autoConsultation,gate:Operations.status(),blocked:SaveManager.status().blocked})""")
   info.update(phase=phase,selector=selector,frame=frame.name,count=node.count())
   if info['count']==1:
    info.update(visible=node.is_visible(),enabled=node.is_enabled())
    info.update(node.evaluate("""el=>{const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return {hit:!!at&&el.contains(at),top:at?.outerHTML.slice(0,170),box:[r.left,r.top,r.width,r.height]}}"""))
   with (out/'actions.jsonl').open('a',encoding='utf8') as f:
    print(json.dumps(info,ensure_ascii=False),file=f,flush=True);os.fsync(f.fileno())
   return info
  record('before')
  try:node.click(trial=True)
  except Exception:
   record('unavailable');raise
  obs=record('actionable')
  if obs['frame']!='gameFrame':raise RuntimeError('invalid game frame')
  node.click()
  return obs
 def close(g):
  if g.locator('#overlay').is_visible():ui_action(g,'#closeModal')
 def consult(g):
  close(g)
  if not g.locator('#overlay').is_visible():ui_action(g,'#communityBtn')
 def snapshot(g,name):
  data=g.evaluate('async()=>({live:S,cache:SaveManager.readRaw(),native:await SaveManager.exportPersistedAsync(),status:SaveManager.status(),pause:({previous:ui.previousSpeed,resume:ui.resumeOnClose,auto:PauseCoordinator.autoConsultation}),pending:S.pending,rng:decRngCalls})')
  (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2));return data
 c,p,g,d=open_fixture(3)
 check('DEC01 canonical pending and coherent counters',g.evaluate("S.unifiedCatalog.events.length===99&&S.pending.eventId==='governo-fondazione'&&S.speed===0&&$('countDecisions').textContent==='1'&&$('shellDecisionCount').textContent==='1'"))
 consult(g)
 check('DEC08 X consults without consuming the decision',g.evaluate("ui.pendingConsultation&&S.pending.eventId==='governo-fondazione'&&!!document.querySelector('.mc-decision-consultation')") and equal(g))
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
 check('DEC08 same decision and keyboard focus restored',g.evaluate("S.pending.eventId==='governo-fondazione'&&document.activeElement?.hasAttribute('data-choice')"))
 # A reload is a real recovery boundary: it must forget volatile speed intention.
 before_reload=decision_snapshot(g,out,'before-reload')
 p.add_init_script("window.decRandomTrace=[];const randomForRestore=Math.random;Math.random=function(){window.decRandomTrace.push(new Error().stack);return randomForRestore.apply(this,arguments)}")
 reload_pending=g.evaluate('structuredClone(S.pending)');p.reload(wait_until='commit');idle(p);g=p.frame(name='gameFrame')
 after_reload=decision_snapshot(g,out,'after-reload')
 verify_restore(out,before_reload,after_reload,key)
 check('DEC09 reload retains pending and remains paused',g.evaluate('S.pending')==reload_pending and g.evaluate('S.speed===0'))
 g.evaluate('window.decLedgerIds=[S.pending.ledgerId];window.decRngCalls=0;window.decRandom=Math.random;Math.random=()=>{decRngCalls++;return decRandom();};')
 close(g);g.locator('#pendingDecisionShortcut').click();g.locator('[data-choice="0"]').click();idle(p)
 check('DEC10 first canonical choice opens consecutive decision',g.evaluate("S.pending?.eventId==='governo-riconoscimento'&&S.social.institution.id==='chief'&&S.speed===0"))
 g.evaluate('decLedgerIds.push(S.pending.ledgerId)');close(g);g.locator('[data-tab="cronaca"]').click();g.locator('[data-memory-archive]').click()
 check('DEC05 Archive retains protected consultation',g.locator('.memory-archive').is_visible() and g.locator('.mc-decision-consultation').is_visible())
 g.locator('#modalContent [data-event]').click();g.locator('[data-choice="0"]').click();idle(p)
 check('DEC10 canonical sequence completes once after reload',g.evaluate("!S.pending&&S.social.formative.institutionSelection&&decLedgerIds.every(id=>EventSchedule59.count(S.eventLab.ledger[id])===1)&&S.speed===0") is True)
 before_tab=g.evaluate("()=>({modal:ui.modal,route:NavigationRouter.current?.key??null,overlay:!$('overlay').hidden,pending:S.pending,day:S.day,speed:S.speed,report:ui.reportOpen,blocked:SaveManager.status().blocked,gate:Operations.status(),title:($('modalTitle')||$('managementTitle'))?.textContent??null,archive:!!document.querySelector('.memory-archive')})")
 (out/'before-decisions-tab.json').write_text(json.dumps(before_tab,ensure_ascii=False,indent=2),encoding='utf8')
 close(g);ui_action(g,'[data-tab="decisioni"]')
 check('DEC01 resolved history is retained outside pending-only panel',g.evaluate("$('countDecisions').textContent==='0'&&$('shellDecisionCount').textContent==='0'&&S.feed.some(x=>x.type==='decisioni'&&x.choice)&&!$('feed').querySelector('[data-event]')"))
 p.screenshot(path=str(out/'decisions-resolved.png'));snapshot(g,'resolved-sequence');c.close()
 # Each speed uses the same canonical native two-decision chain, no extra dawn.
 for speed in [1,3,5]:
  c,p,g,d=open_fixture(speed);day=g.evaluate('S.day');consult(g);ui_action(g,'#modalContent [data-event]');ui_action(g,'[data-choice="0"]');idle(p)
  check('DEC11 no resume between mandatory decisions x'+str(speed),g.evaluate("S.pending?.eventId==='governo-riconoscimento'&&S.speed===0"))
  close(g);ui_action(g,'#communityBtn');ui_action(g,'#modalContent [data-event]');ui_action(g,'[data-choice="0"]');idle(p)
  if g.locator('#overlay').is_visible():ui_action(g,'#closeModal')
  restored=g.evaluate('()=>{const out={speed:S.speed,day:S.day,operations:Operations.status()};pause();return out;}')
  check('DEC11 resume original speed after last window x'+str(speed),restored['speed']==speed and restored['day']==day)
  c.close()
 def manual_route(frame,via_community):
  key=frame.evaluate('S.pending.occurrenceKey')
  ui_action(frame,'#closeModal')
  if via_community:
   if not frame.locator('#overlay').is_visible():ui_action(frame,'#communityBtn')
   ui_action(frame,'#closeModal')
  before=ui_action(frame,'#pauseBtn')
  after=frame.evaluate("()=>({key:S.pending?.occurrenceKey??null,day:S.day,speed:S.speed,resume:ui.resumeOnClose,overlay:!$('overlay').hidden,previous:ui.previousSpeed,live:JSON.stringify(S)===decInitial,cache:SaveManager.readRaw()===decRaw})")
  compare('DEC11 manual input '+str(via_community),beforeKey=(key,before['key']),afterKey=(key,after['key']),day=(before['day'],after['day']),speed=(0,after['speed']),resume=(False,after['resume']),overlay=(False,after['overlay']),live=(True,after['live']),cache=(True,after['cache']))
  ui_action(frame,'#pendingDecisionShortcut')
  js('DEC08 manual return','key:S.pending?.occurrenceKey??null,focus:document.activeElement?.hasAttribute("data-choice"),speed:S.speed',key=key,focus=True,speed=0)
  return before
 def compare(name,**pairs):
  rows=[dict(field=k,expected=e,observed=v) for k,(e,v) in pairs.items()]
  with (out/'values.jsonl').open('a',encoding='utf8') as f:
   print(json.dumps(dict(name=name,rows=rows),ensure_ascii=False),file=f,flush=True);os.fsync(f.fileno())
  bad=[x for x in rows if x['expected']!=x['observed']]
  if bad:print('DIFF',bad,flush=True)
  check(name,not bad)
 def js(name,expr,**expected):
  value=g.evaluate('()=>({'+expr+'})')
  if set(value)!=set(expected):raise RuntimeError(('incomplete probe',name,value,list(expected)))
  compare(name,**{k:(v,value.get(k)) for k,v in expected.items()})
 def parity(name,data):
  compare(name,cacheNative=(True,data['cache']==data['native']),liveNative=(True,json.loads(data['native'])==data['live']))
 def choice():
  ui_action(g,'[data-choice="0"]');idle(p)
 c,p,g,d=open_fixture(3)
 intent=manual_route(g,True)
 if not intent['resume']:
  # Closing a consultation can itself cancel resume. Isolate the actual pause command.
  c.close();c,p,g,d=open_fixture(3)
  intent=manual_route(g,False)
 compare('DEC11 intent before pause',previous=(3,intent['previous']),resume=(True,intent['resume']))
 choice();choice()
 if g.locator('#overlay').is_visible():ui_action(g,'#closeModal')
 js('DEC11 manual pause','pending:!!S.pending,speed:S.speed',pending=False,speed=0);c.close()
 c,p,g,d=open_fixture();ui_action(g,'#closeModal')
 if not g.locator('#overlay').is_visible():ui_action(g,'#communityBtn')

 held=g.evaluate("()=>{window.decHold=Operations.async('p054-held',()=>new Promise(resolve=>window.decRelease=resolve));return {busy:Operations.status().busy,operation:Operations.status().operation,resolver:typeof window.decRelease,alertKey:AlertEpisodes.current()[0]?.key??null};}")
 (out/'busy-preflight.json').write_text(json.dumps(held,ensure_ascii=False,indent=2),encoding='utf8')
 if not(held['busy'] is True and held['operation']=='p054-held' and held['resolver']=='function' and held['alertKey']):raise RuntimeError(('invalid busy fixture',held))
 check('DEC07 busy exception rejected',g.evaluate("async()=>{const s=JSON.stringify(S),raw=SaveManager.readRaw();const a=await saveAsync(false),b=await exportGame(),c=await AlertEpisodes.acknowledge(AlertEpisodes.current()[0].key);return a===false&&b===false&&c===false&&JSON.stringify(S)===s&&SaveManager.readRaw()===raw;}") is True)
 g.evaluate('async()=>{decRelease(true);return await decHold;}');idle(p)
 g.evaluate('ui.decisionChainActive=true')
 check('DEC07 critical chain rejects exceptions',g.evaluate("async()=>!(await saveAsync(false))&&!(await exportGame())&&JSON.stringify(S)===decInitial&&SaveManager.readRaw()===decRaw"));g.evaluate('ui.decisionChainActive=false')
 g.evaluate('S.regions.r1.wood+=0.25')
 check('DEC09 non-authoritative live state rejects save/export',g.evaluate("async()=>!(await saveAsync(false))&&!(await exportGame())&&SaveManager.readRaw()===decRaw"));g.evaluate('S.regions.r1.wood-=0.25')
 # Real SaveManager fault injection, retrying its saved candidate, never the choice.
 ui_action(g,'#modalContent [data-event]')
 g.evaluate("SaveManager.useAsyncAdapter({read:async()=>SaveManager.readRaw(),write:async()=>{throw new DOMException('P054 quota fault','QuotaExceededError')}})")
 choice()
 check('DEC09 failed commit preserves original authoritative state',g.evaluate("SaveManager.status().blocked&&JSON.stringify(S)===decInitial&&SaveManager.readRaw()===decRaw&&S.pending.eventId==='governo-fondazione'"))
 g.evaluate('SaveManager.useAsyncAdapter(null)');ui_action(g,'[data-save-retry]');idle(p)
 check('DEC09 retry publishes prepared canonical consequence once',g.evaluate("!SaveManager.status().blocked&&S.pending?.eventId==='governo-riconoscimento'&&S.social.institution.id==='chief'&&EventSchedule59.count(S.eventLab.ledger[decLedgerIds[0]])===1&&S.speed===0"))
 retry=snapshot(g,'retry');check('DEC09 retry full live/native parity',json.loads(retry['native'])==retry['live'] and retry['cache']==retry['native']);c.close()
 check('DEC12 no uncaught browser errors',not errors)
 print(json.dumps({'P054':len(results),'pass':all(x['pass'] for x in results),'seconds':time.monotonic()-started}),flush=True)
