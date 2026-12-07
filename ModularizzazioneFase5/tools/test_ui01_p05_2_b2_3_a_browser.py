#!/usr/bin/env python3
"""B2.3-A: actual start and return producers, controlled journeys, authoritative tick."""
import hashlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P05_2_B2_3_SIMPLIFICATION_01_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='f5612476ba289da8796811c3b9c532a6c735b101a53a3dfcf522244cb1605ff9'
m,HTML=compile_html()
assert hashlib.sha256(HTML).hexdigest()==m['release_sha256'] and HTML==(ROOT/m['output']).read_bytes()
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
checks=[];errors=[]
def check(name,condition):
    assert condition,name
    checks.append(name);print('PASS',name,flush=True)
def archive(s):return s['narrativeMemories']
def expedition_memories(s):return [r for r in archive(s)['recent'] if r['kind']=='expedition-outcome']
def operational(s):return {k:v for k,v in s.items() if k!='narrativeMemories'}
def snapshot(g,p):
    x=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:structuredClone(window.b23Rng),status:SaveManager.status()})""")
    x['authority']=p.evaluate('MioCivSaveManager.exportPersistedAsync()')
    return x
def exact(s):return s['live']==s['raw']==s['authority']
def set_rng(g):
    g.evaluate("""()=>{window.b23Rng={seed:19,calls:0};Math.random=()=>{b23Rng.seed=(Math.imul(b23Rng.seed,1664525)+1013904223)>>>0;b23Rng.calls++;return b23Rng.seed/4294967296};}""")
def reset(g,initial):
    ok=g.evaluate("""async initial=>{pause();closeModal();if(initial){S=structuredClone(initial);}else{
      const events=structuredClone(S.unifiedCatalog),technologies=structuredClone(S.technologyCatalog);
      S=normalizeSave(baseState('excel'));S.unifiedCatalog=events;S.technologyCatalog=technologies;
      for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
      S.day=10;NarrativeMemoryEngine.migrate(S);
      S.eventLab={enabled:false,ledger:{}};S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.id==='resoconto-spedizione');
      S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='raccolta'?1:0]));
      const home=S.regions.r1;home.foodLots=[];FoodLotEngine.add(home,'gathering','seedsGrains',2000);FoodLotEngine.sync(home);home.wood=50;home.material=50;home.fibers=10;
      S.origin.seen=true;S.origin.activated=true;S.pending=null;S.expeditionReports=[];S.devMode=false;
    }
    WorldGen.install(S.world);S.speed=0;ui.selected='r1';mainMenuHide();closeModal();
    return await saveAsync(true)}""",initial)
    assert ok
    set_rng(g)
    assert g.evaluate("""()=>REGION_DEFS.length===Object.keys(S.regions).length&&REGION_DEFS.every(d=>S.regions[d.id])""")
def make_fixture(g,p):
    reset(g,None)
    target=g.evaluate("""()=>Object.values(S.regions).find(r=>r.id!=='r1'&&r.pop===0&&canExplore(r.id))?.id""")
    assert target,'no reachable uninhabited region in controlled Excel world'
    g.evaluate("""id=>{ui.selected=id;showExplore();$('objectiveExp').value='materiali';$('supplyExp').value='copiose';updateExpeditionPreview();}""",target)
    g.evaluate('async()=>await startExpeditionAsync()')
    check('actual ordinary departure no new memory',g.evaluate("""()=>S.expeditions.length===1&&S.expeditions[0].phase==='outbound'&&!S.narrativeMemories.recent.some(r=>r.kind==='expedition-outcome')"""))
    check('departure authoritative exact',exact(snapshot(g,p)))
    # Prepare the last return step, not a forged report or effect. Canonical
    # producer and tick calculate the name, population, report, effects and save.
    assert g.evaluate("""async()=>{const e=S.expeditions[0],d=reg(e.region);
      e.phase='return';e.phaseProgress=e.travelDays-1;e.delay=0;e.searchProgress=0;
      e.discoveries=[];e.eventObservations=[];e.triggered=Object.keys(EXP_EVENTS);e.eventDecisionCount=99;
      d.nameKnown=false;delete d.customName;delete d.discoveredName;
      const k=ensureKnowledge(d).territorio;k.level=1;k.progress=Math.max(12,k.progress||0);
      closeModal();return await saveAsync(true)}""")
    set_rng(g)
    return json.loads(g.evaluate('JSON.stringify(S)'))
def variant(initial,mode):
    s=json.loads(json.dumps(initial));e=s['expeditions'][0];d=s['regions'][e['region']]
    if mode=='known':d['nameKnown']=True;d['discoveredName']='Valle di prova'
    if mode=='dev':s['devMode']=True
    return s
def prepare_loss(g,p,label):
    # Controlled prior incident, executed through the real loss producer.
    # Choose deterministic lethal salts from the existing event PRNG; no
    # monkeypatch, direct death counter edit, synthetic census or RNG advance.
    info=g.evaluate("""async()=>{const e=S.expeditions[0],before=DemographySeasonEngine.snapshot(),
      previous=structuredClone(S.demographySeason),rng=structuredClone(window.b23Rng),crew=e.survivors;
      const deathsBefore=e.eventDeaths||0,reason='contatto con animali potenzialmente aggressivi';
      if(!Number.isSafeInteger(crew)||crew<=0||previous.lastSnapshot.total!==before.total)throw Error('loss fixture initial census');
      const salts=[];
      while(e.survivors>0){
        const protection=clamp(.30*(e.departureSkill||0)/100+.22*(e.departureEquipment||0)+.07*Math.max(0,e.survivors-2),0,.54);
        const hazard=clamp((Number(e.riskLastIndex)||0)/100,.05,1);
        const deathChance=clamp(.13*(.5+.5*hazard)*(1-protection),0,.35);
        let salt=1;
        while(salt<=4096&&expeditionEventRand(e,200+salt)>=deathChance)salt++;
        if(salt>4096)throw Error('no deterministic lethal salt in fixture');
        const prior=e.survivors;
        expeditionLoss(e,reason,.13,.38,salt);
        if(e.survivors!==prior-1)throw Error('canonical loss did not occur');
        salts.push(salt);
      }
      const after=DemographySeasonEngine.snapshot(),ledger=S.demographySeason,
        events=ledger.events.slice(previous.events.length);
      const valid=after.total===before.total-crew&&after.expeditions===before.expeditions-crew&&
        after.camps===before.camps&&e.eventDeaths===deathsBefore+crew&&
        ledger.deaths.journey===previous.deaths.journey+crew&&events.length===crew&&
        events.every(x=>x.type==='journey'&&x.count===1&&x.day===S.day&&x.regionId===e.from&&
          x.context.expeditionId===e.id&&x.context.region===e.region&&x.context.reason===reason)&&
        ledger.lastEventIndex===previous.lastEventIndex&&JSON.stringify(ledger.lastSnapshot)===JSON.stringify(previous.lastSnapshot)&&
        JSON.stringify(rng)===JSON.stringify(window.b23Rng);
      if(!valid)throw Error('loss fixture causal ledger mismatch');
      if(!await saveAsync(true))throw Error('loss fixture save');
      return {crew,expeditionId:e.id,day:S.day,before:before.total,after:after.total,salts,events,
        journeyDeaths:ledger.deaths.journey,unknownIncrease:ledger.unknownIncrease,unknownDecrease:ledger.unknownDecrease,
        rngExact:JSON.stringify(rng)===JSON.stringify(window.b23Rng)};
    }""")
    print('P052_B23A_FIX01_LOSS '+json.dumps({'build':label,**info}),flush=True)
    check(label+' canonical loss fixture persisted with exact causal ledger',exact(snapshot(g,p)) and info['before']-info['after']==info['crew'] and info['rngExact'])
    return info
def tick(g,p):
    day=g.evaluate('S.day')
    g.evaluate('async()=>await tickAsync()')
    p.wait_for_function('!MioCivOperations.status().busy')
    x=snapshot(g,p)
    assert not x['status']['blocked'] and json.loads(x['live'])['day']==day+1,'tick failed'
    assert exact(x),'live/raw/authority divergence'
    return x
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def boot(data):
        c=browser.new_context()
        c.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui052b23a' else r.abort())
        p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept());p.set_default_timeout(30000)
        p.goto('http://127.0.0.1/ui052b23a',wait_until='commit');p.wait_for_function(READY)
        return c,p,p.frame(name='gameFrame')
    bc,bp,bg=boot(BASE);cc,cp,cg=boot(HTML)
    initial=make_fixture(bg,bp)
    expedition=initial['expeditions'][0];eid=expedition['id'];region=expedition['region']
    success={}
    for mode in ['new-name','known','lost','dev']:
        start=variant(initial,mode)
        reset(bg,start);reset(cg,start)
        loss=None
        if mode=='lost':
            lb=prepare_loss(bg,bp,'baseline');lc=prepare_loss(cg,cp,'candidate')
            check('identical canonical loss preparation',lb==lc)
            loss=lc
        before_b=snapshot(bg,bp);before_c=snapshot(cg,cp)
        check(mode+' identical initial live/raw/authority/RNG',exact(before_b) and exact(before_c) and before_b['live']==before_c['live'] and before_b['rng']==before_c['rng'])
        b=tick(bg,bp);c=tick(cg,cp)
        bs=json.loads(b['live']);cs=json.loads(c['live'])
        check(mode+' actual expedition resolved with report and feed',not bs['expeditions'] and not cs['expeditions'] and len(cs['expeditionReports'])==1 and any(x['id']==cs['expeditionReports'][0]['feedId'] and x['expeditionData']==cs['expeditionReports'][0]['data'] for x in cs['feed']))
        check(mode+' differential all operational fields and RNG',operational(bs)==operational(cs) and b['rng']==c['rng'])
        if loss:
            for label,state in [('baseline',bs),('candidate',cs)]:
                ledger=state['demographySeason'];report=state['expeditionReports'][0]['data']
                events=[x for x in ledger['events'] if x['type']=='journey' and x['context'].get('expeditionId')==loss['expeditionId']]
                check(label+' lost expedition canonically reconciled without unknown deaths',
                      events==loss['events'] and ledger['deaths']['journey']==loss['journeyDeaths'] and
                      ledger['unknownIncrease']==loss['unknownIncrease']==0 and ledger['unknownDecrease']==loss['unknownDecrease']==0 and
                      ledger['lastEventIndex']==len(ledger['events']) and ledger['lastSnapshot']['total']==ledger['endingPopulation'] and
                      report['crew']==loss['crew'] and report['survivors']==0 and report['eventDeaths']==loss['crew'] and
                      not report['discoveries'] and not report['knowledgeChanges'] and not report['newFauna'] and not report['newTracks'])
        memories=expedition_memories(cs)
        expected=1 if mode=='new-name' else 0
        check(mode+' expected memory count',len(memories)==expected and not expedition_memories(bs))
        normalized=json.loads(json.dumps(cs['narrativeMemories']));normalized['recent']=[r for r in normalized['recent'] if r['kind']!='expedition-outcome']
        check(mode+' all other archive fields exact',normalized==bs['narrativeMemories'])
        if expected:
            row=memories[0];report=cs['expeditionReports'][0]
            check('actual report fact identity, date and known name',json.loads(row['id'])==['expedition-outcome',eid] and json.loads(row['sourceRef'])==['expeditionReports',report['feedId'],eid] and row['day']==cs['day'] and row['region']=={'id':region,'name':cs['regions'][region]['discoveredName']} and report['data']['nameIntroduced'] is True and row['region']['name'] in row['text'])
            success=c
        print('P052_B23A_DIFFERENTIAL '+json.dumps({'mode':mode,'memoryCount':len(memories),'rng':c['rng'],'day':cs['day'],'report':cs['expeditionReports'][0]['feedId']}),flush=True)
    # Two distinct returns in one dawn. The second fixture is deliberately
    # prepared from the first real departure, with an actual coorte removal.
    reset(cg,initial)
    assert cg.evaluate("""async()=>{const e=S.expeditions[0],second=structuredClone(e);second.id=e.id+'-fixture-second';second.ageManifest=CivEngine.takePeople(reg(e.from),second.crew,'adult');S.expeditions.push(second);return await saveAsync(true)}""")
    simultaneous=json.loads(cg.evaluate('JSON.stringify(S)'))
    reset(bg,simultaneous);reset(cg,simultaneous)
    b=tick(bg,bp);c=tick(cg,cp);bs=json.loads(b['live']);cs=json.loads(c['live'])
    check('two actual returns same dawn one new fact',not cs['expeditions'] and len(cs['expeditionReports'])==2 and len(expedition_memories(cs))==1 and json.loads(expedition_memories(cs)[0]['id'])==['expedition-outcome',eid])
    check('simultaneous return differential',operational(bs)==operational(cs) and b['rng']==c['rng'])
    # Failure at the outer authoritative commit. Baseline is run as a separate
    # diagnostic as well, so pre-existing RNG behaviour is not misattributed.
    failed=[]
    for label,g,p in [('baseline',bg,bp),('candidate',cg,cp)]:
        reset(g,initial);pre=snapshot(g,p)
        p.evaluate("""()=>{const b=MioCivSaveManager.backend();window.b23Writes=[];MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async(k,raw)=>{b23Writes.push(raw);throw new DOMException('B2.3-A controlled quota','QuotaExceededError')}})}""")
        g.evaluate('async()=>await tickAsync()')
        p.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
        post=snapshot(g,p);writes=p.evaluate('window.b23Writes')
        emergency=g.evaluate('SaveManager.emergency().raw')
        info={'build':label,'liveExact':post['live']==pre['live'],'rawExact':post['raw']==pre['raw'],'authorityExact':post['authority']==pre['authority'],'rngBefore':pre['rng'],'rngAfter':post['rng'],'writes':len(writes),'emergencyExact':writes==[emergency],'memoryCount':len(expedition_memories(json.loads(emergency)))}
        print('P052_B23A_ROLLBACK '+json.dumps(info),flush=True)
        failed.append(info)
        check(label+' failed authoritative tick preserves full live/raw/authority',info['liveExact'] and info['rawExact'] and info['authorityExact'] and info['emergencyExact'] and len(writes)==1)
        if label=='candidate':
            check('failed candidate contains exact successful memory and operational state',emergency==success['raw'] and info['memoryCount']==1)
        p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        check(label+' retry succeeds',p.evaluate('MioCivSaveManager.retryAsync()'))
        after=snapshot(g,p)
        check(label+' retry exact candidate and no new draw',exact(after) and after['raw']==emergency and after['rng']==post['rng'])
        saved=archive(json.loads(after['raw']))
        p.reload(wait_until='commit');p.wait_for_function(READY);g=p.frame(name='gameFrame')
        check(label+' reload exact archive',archive(json.loads(g.evaluate('SaveManager.readRaw()')))==saved and archive(json.loads(g.evaluate('JSON.stringify(S)')))==saved)
    check('failed tick RNG exact in both builds',all(x['rngBefore']==x['rngAfter'] for x in failed))
    check('no uncaught page errors',not errors)
    bc.close();cc.close();browser.close()
print('P052_B23A_BROWSER_PASS '+json.dumps({'checks':checks,'pageErrors':errors,'scope':'actual start and return, controlled last-step fixtures and tickAsync; not natural campaign, deferred return or sync compatibility'}),flush=True)
