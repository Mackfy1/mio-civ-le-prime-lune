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
def prepare_special(g,p,mode):
    # The original journey comes from a real departure. The forced relocation
    # producer removes the remaining residents through the canonical cohorts.
    # These are controlled last-step fixtures, not a natural campaign.
    info=g.evaluate("""async mode=>{const e=S.expeditions[0],origin=reg(e.from),dest=reg(e.region);
      const oldId=e.from,target=e.region,crew=e.survivors,before=populationCensus(S);
      const cargo=Object.fromEntries(CARGO_FIELDS.map(([key])=>[key,0]));
      const moved=departRelocationOrder({from:oldId,to:target,cargo});
      if(!moved.ok||origin.pop!==0||origin.abandonedTo!==target||populationCensus(S).total!==before.total)
        throw Error('canonical abandonment fixture '+JSON.stringify(moved));
      const relocation=S.migrations.at(-1);
      // Keep the main relocation in transit for this one-dawn boundary.
      // Only fixture timing is prepared; cargo, cohorts and route remain canonical.
      relocation.end=Math.max(relocation.end,S.day+2);
      const item=ensureKnowledge(dest).acqua;item.level=0;item.progress=0;
      e.eventObservations=[{region:target,key:'acqua',progress:12,species:null,day:S.day}];
      let group=null,preparedMigration=null;
      if(mode==='carrier'){
        // Prepared return of an existing carrier group, preserving the age manifest
        // and total population; use the actual carrier producer at tick.
        S.transfers.push({from:oldId,to:target,carriers:crew,ageManifest:e.ageManifest,
          started:e.started,delivered:true,returned:false,returnEnd:S.day+1});
        S.expeditions=S.expeditions.filter(x=>x!==e);
      }else if(mode!=='immediate'){
        // Exercise the real queue with a controlled pending gate, then prepare
        // the supported legacy or deferred continuation. Never persist the gate.
        S.pending={kind:'social',eventId:'first-voice'};
        resolveExpedition(e);S.expeditions=S.expeditions.filter(x=>x!==e);
        S.pending=null;
        if(S.returnDecisions?.length!==1)throw Error('expected single queued group');
        group=structuredClone(S.returnDecisions[0]);
        if(group.expeditionId!==e.id||group.people!==crew||group.eventObservations.length!==1||
           ensureKnowledge(dest).acqua.level!==0||origin.pop!==0)throw Error('queued group provenance');
        if(mode==='legacy'){
          S.legacyPendingToResolve={kind:'abandoned-return',group:S.returnDecisions.shift()};
        }else if(mode==='reunion'||mode==='reunion-lost'){
          resolveAbandonedReturn(1,{kind:'abandoned-return',group:S.returnDecisions.shift()});
          const m=S.migrations.at(-1);
          if(!m.reunion||m.people!==crew||m.eventObservations.length!==1||m.survivors<=0||
             Object.hasOwn(m,'expeditionId')||ensureKnowledge(dest).acqua.level!==0)
            throw Error('reunion preparation');
          m.end=S.day+1;
          // Planned loss is accounted for by the actual arrival producer,
          // not by a fabricated death ledger or a reduced census.
          if(mode==='reunion-lost'){m.survivors=0;m.hungerLoss=m.people;}
          preparedMigration=structuredClone(m);
        }else if(mode!=='queued')throw Error('unknown special fixture');
      }
      const after=populationCensus(S);
      // Queued/legacy groups are not included in the existing census until
      // settleLegacyPending restores them before the next dawn snapshot.
      const queued=mode==='queued'||mode==='legacy';
      if(after.total!==before.total-(queued?crew:0)||
         S.demographySeason.lastSnapshot.total!==before.total)throw Error('special fixture census');
      if(!await saveAsync(true))throw Error('special fixture persistence');
      return {mode,oldId,target,crew,before:before.total,after:after.total,group,
        migration:preparedMigration,knowledge:ensureKnowledge(dest).acqua.level};
    }""",mode)
    assert exact(snapshot(g,p))
    return info
def thematic_rows(s):
    return [r for r in archive(s)['recent']+archive(s)['fundamental']
            if r['kind'] in ('expedition-outcome','settlement-founded','settlement-abandoned','settlement-reoccupied')]
def special_result(state,info):
    mode=info['mode'];old=state['regions'][info['oldId']];dest=state['regions'][info['target']]
    ledger=state['demographySeason'];reports=state['expeditionReports']
    restored=mode in ('immediate','queued','legacy','carrier')
    assert not state['expeditions'] and not state.get('returnDecisions') and not state.get('legacyPendingToResolve')
    assert ledger['unknownIncrease']==0 and ledger['unknownDecrease']==0
    assert ledger['lastEventIndex']==len(ledger['events'])
    assert ledger['lastSnapshot']['total']==ledger['endingPopulation']
    assert not thematic_rows(state)
    if restored:
        assert old['pop']==info['crew'] and old['abandonedTo'] is None
        assert dest['knowledge']['acqua']['level']==(0 if mode=='carrier' else 1)
    else:
        assert old['pop']==0 and not any(m.get('reunion') for m in state['migrations'])
        assert dest['knowledge']['acqua']['level']==(0 if mode=='reunion-lost' else 1)
        n=info['migration']['survivors'];loss=info['crew']-n
        assert dest['pop']==n
        if loss:
            assert sum(x['count'] for x in ledger['events'] if x['type']=='migration' and x['context'].get('destination')==info['target'])==loss
    if mode=='carrier':
        assert not state['transfers'] and not reports
    else:
        assert len(reports)==1 and reports[0]['data']['survivors']==info['crew']
        assert any(f['id']==reports[0]['feedId'] and f.get('expeditionData')==reports[0]['data'] for f in state['feed'])
    return {'mode':mode,'oldPopulation':old['pop'],'destinationPopulation':dest['pop'],
            'knowledgeLevel':dest['knowledge']['acqua']['level'],'reports':len(reports),
            'newMemories':len(thematic_rows(state)),'unknownDecrease':ledger['unknownDecrease']}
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
    def boot(data,dialog_handler=None):
        c=browser.new_context()
        c.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui052b23a' else r.abort())
        p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',dialog_handler or (lambda d:d.accept()));p.set_default_timeout(30000)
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
    # FINAL-POLISH-01: no new narrative producers for special returns.
    # Exact complete-state parity (including archive), no projection.
    special_success={}
    for mode in ['immediate','queued','legacy','reunion','reunion-lost','carrier']:
        reset(bg,initial);reset(cg,initial)
        ib=prepare_special(bg,bp,mode);ic=prepare_special(cg,cp,mode)
        pre_b=snapshot(bg,bp);pre_c=snapshot(cg,cp)
        check('THEMATIC '+mode+' identical prepared state',ib==ic and pre_b['live']==pre_c['live'] and pre_b['rng']==pre_c['rng'])
        b=tick(bg,bp);c=tick(cg,cp)
        bs=json.loads(b['live']);cs=json.loads(c['live'])
        rb=special_result(bs,ib);rc=special_result(cs,ic)
        check('THEMATIC '+mode+' real outcome and zero narrative memories',rb==rc)
        check('THEMATIC '+mode+' exact full live raw authority RNG parity',b['live']==c['live'] and b['raw']==c['raw'] and b['authority']==c['authority'] and b['rng']==c['rng'])
        print('P052_B23D_THEMATIC '+json.dumps(rc),flush=True)
        if mode=='immediate':special_success=c
    # Same authoritative tick failure as the ordinary gate; no new archive
    # is allowed to appear in the emergency candidate or after retry/reload.
    reset(cg,initial);info=prepare_special(cg,cp,'immediate');pre=snapshot(cg,cp)
    cp.evaluate("""()=>{const b=MioCivSaveManager.backend();window.b23Writes=[];MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async(k,raw)=>{b23Writes.push(raw);throw new DOMException('B2.3-D controlled quota','QuotaExceededError')}})}""")
    cg.evaluate('async()=>await tickAsync()')
    cp.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    post=snapshot(cg,cp);emergency=cg.evaluate('SaveManager.emergency().raw')
    check('THEMATIC failed tick live raw authority RNG exact',all(pre[k]==post[k] for k in ('live','raw','authority','rng')))
    check('THEMATIC exact emergency and zero memories',cp.evaluate('window.b23Writes')==[emergency] and emergency==special_success['raw'] and not thematic_rows(json.loads(emergency)))
    cp.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    check('THEMATIC retry succeeds',cp.evaluate('MioCivSaveManager.retryAsync()'))
    after=snapshot(cg,cp)
    check('THEMATIC retry exact and no RNG draw',exact(after) and after['raw']==emergency and after['rng']==post['rng'])
    saved=archive(json.loads(after['raw']))
    cp.reload(wait_until='commit');cp.wait_for_function(READY);cg=cp.frame(name='gameFrame')
    check('THEMATIC reload exact archive',archive(json.loads(cg.evaluate('SaveManager.readRaw()')))==saved and archive(json.loads(cg.evaluate('JSON.stringify(S)')))==saved)
    print('P052_B23D_THEMATIC_PASS '+json.dumps({'scenarios':6,'rollback':True,'retry':True,'reload':True,'checks':[x for x in checks if x.startswith('THEMATIC ')]}),flush=True)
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
    # B2.4-B TRANSACTION-01: diagnostics only, separate from the 64
    # already-certified B2.3 assertions. No producer or ownership is patched.
    diag=[];observations=[]
    def diagnostic(name,condition):
        assert condition,name
        diag.append(name);print('PASS B24 '+name,flush=True)
    def observe(kind,info):
        observations.append({'kind':kind,**info})
        print('P052_B24_TRANSACTION_OBSERVATION '+json.dumps(observations[-1]),flush=True)
    def equal_snapshot(a,b):
        return all(a[k]==b[k] for k in ('live','raw','authority','rng'))
    def authorize_control(g):
        # The real delegated change listener, with a controlled select
        # and a prerequisite established by the canonical unlock operation.
        g.evaluate("""()=>{const t=document.createElement('select');t.id='b24AuthorizeFixture';
          t.dataset.experimentTechnology='ceramica';
          t.innerHTML='<option value="0" selected>Off</option><option value="1">On</option>';
          document.body.append(t);t.dispatchEvent(new FocusEvent('focusin',{bubbles:true}));
          t.value='1';t.dispatchEvent(new Event('change',{bubbles:true}));}""")
    def prepare_authorize(g,p,start):
        reset(g,start)
        assert g.evaluate("""async()=>{if(TechnologyEngine.known('ceramica'))throw Error('technology already known');
          if(!TechnologyEngine.unlockExperiment('ceramica'))throw Error('unlock fixture');
          TechnologyEngine.authorize('ceramica',false);
          return await saveAsync(true)}""")
        set_rng(g)
        x=snapshot(g,p)
        assert exact(x)
        return x
    # Fresh contexts: no stale frames after B2.3 reloads.
    db,dp,dg=boot(BASE);dc,ep,eg=boot(HTML)
    pre_b=prepare_authorize(dg,dp,initial);pre_c=prepare_authorize(eg,ep,initial)
    diagnostic('ordinary authorization initial parity',equal_snapshot(pre_b,pre_c))
    ordinary={}
    for label,g,p,pre in [('baseline',dg,dp,pre_b),('candidate',eg,ep,pre_c)]:
        p.evaluate("""()=>{const b=MioCivSaveManager.backend();window.b24Writes=[];
          MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:async(k,raw)=>{b24Writes.push(raw);return await b.write(k,raw)}})}""")
        authorize_control(g)
        g.wait_for_function("TechnologyEngine.read('ceramica').experimentEnabled===true")
        p.wait_for_function('!MioCivOperations.status().busy')
        p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        after=snapshot(g,p);state=json.loads(after['live'])
        diagnostic(label+' ordinary authorization committed once without discovery or memory',
                   exact(after) and p.evaluate('window.b24Writes')==[after['raw']] and
                   not state['technologyProgress']['ceramica']['discovered'] and
                   archive(state)==archive(json.loads(pre['live'])) and after['rng']==pre['rng'])
        ordinary[label]=after
    diagnostic('ordinary authorization full state parity',equal_snapshot(ordinary['baseline'],ordinary['candidate']))
    # Same command under quota failure; compare canonical retry preparation,
    # not a raw input assumption. No invocation of the action on retry.
    pre=prepare_authorize(eg,ep,initial)
    ep.evaluate("""()=>{const b=MioCivSaveManager.backend();window.b24Writes=[];
      MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:async(k,raw)=>{b24Writes.push(raw);throw new DOMException('B24 ordinary quota','QuotaExceededError')}})}""")
    authorize_control(eg)
    ep.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    failed=snapshot(eg,ep);emergency=eg.evaluate('SaveManager.emergency().raw')
    diagnostic('ordinary failed commit preserves live raw authority RNG',equal_snapshot(pre,failed))
    diagnostic('ordinary emergency is single successful candidate with no memory',
               ep.evaluate('window.b24Writes')==[emergency] and emergency==ordinary['candidate']['raw'])
    expected=eg.evaluate("""raw=>{const state=JSON.parse(raw);state.speed=0;
      return GameInitialization.withCandidate(state,()=>{MetricsEngine.capture();return JSON.stringify(S)})}""",emergency)
    ep.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    diagnostic('ordinary retry succeeds',ep.evaluate('MioCivSaveManager.retryAsync()'))
    after=snapshot(eg,ep)
    diagnostic('ordinary retry canonical bytes and no new RNG draw',exact(after) and after['raw']==expected and after['rng']==failed['rng'])
    saved=archive(json.loads(after['raw']))
    ep.reload(wait_until='commit');ep.wait_for_function(READY);eg=ep.frame(name='gameFrame')
    diagnostic('ordinary reload exact archive',archive(json.loads(eg.evaluate('JSON.stringify(S)')))==saved and archive(json.loads(eg.evaluate('SaveManager.readRaw()')))==saved)
    # Deferred morale action: real processDeferredFlow creates a new candidate
    # after the actual return; check that it carries the narrative history.
    deferred=json.loads(json.dumps(initial))
    deferred['eventLab']['deferred']=[{'id':'b24-deferred-fixture','eventId':'b24-controlled','choiceId':'fixture','dueDay':deferred['day']+1,'action':{'op':'morale.delta','value':1},'status':'pending'}]
    reset(dg,deferred);reset(eg,deferred)
    b=tick(dg,dp);c=tick(eg,ep);bs=json.loads(b['live']);cs=json.loads(c['live'])
    diagnostic('deferred action real resolution and ordinary memory carried across clone',
               cs['eventLab']['deferred'][0]['status']=='done' and len(expedition_memories(cs))==1 and
               operational(bs)==operational(cs) and b['rng']==c['rng'])
    # Authoritative backend: test the actual public synchronous route; a
    # rejection must occur before any effect, not after changing live state.
    reset(eg,initial);pre=snapshot(eg,ep)
    rejected=eg.evaluate("""()=>{try{const result=tick();return {rejected:false,result:result??null};}
      catch(e){return {rejected:true,message:String(e.message)}}}""")
    diagnostic('authoritative sync tick rejected before mutation',
               pre['status']['backend']=='indexedDB' and rejected['rejected'] and
               'operazione sincrona non consentita' in rejected['message'] and equal_snapshot(pre,snapshot(eg,ep)))
    observe('authoritative-sync',rejected)
    # Existing RAM isolation seam, NOT a supported live IndexedDB route.
    # Run the same canonical tick and save; observe any difference, rather
    # than forcing a positive parity result or fixing a producer here.
    isolated=eg.evaluate("""()=>{const live=S,raw=JSON.stringify(S),rng=structuredClone(window.b23Rng);
      const sandbox=SaveManager.isolate();let info;
      try{S=JSON.parse(raw);WorldGen.install(S.world);const result=tick();
        const saved=save(true);info={ok:!!saved,continued:result??null,state:JSON.stringify(S),
          raw:SaveManager.readRaw(),rng:structuredClone(window.b23Rng),writes:sandbox.writes()};
      }catch(e){info={ok:false,error:String(e.message),state:JSON.stringify(S),rng:structuredClone(window.b23Rng)};}
      finally{S=live;window.b23Rng=rng;sandbox.close();WorldGen.install(S.world);closeModal();}
      return info;}""")
    diagnostic('RAM diagnostic restores original authoritative state and RNG',equal_snapshot(pre,snapshot(eg,ep)))
    # The previously successful async run of the identical start state is the
    # reference. Record full differences as observations, not acceptance.
    sync_state=json.loads(isolated['state']);async_state=json.loads(success['live'])
    diff=[k for k in sorted(set(sync_state)|set(async_state)) if k!='narrativeMemories' and sync_state.get(k)!=async_state.get(k)]
    observe('isolated-sync',{'ok':isolated['ok'],'error':isolated.get('error'),'writes':isolated.get('writes'),
          'day':sync_state['day'],'asyncDay':async_state['day'],'syncReportCount':len(sync_state['expeditionReports']),
          'asyncReportCount':len(async_state['expeditionReports']),'syncMemories':len(expedition_memories(sync_state)),
          'asyncMemories':len(expedition_memories(async_state)),'operationalDiffKeys':diff,
          'rngEqual':isolated['rng']==success['rng'],'isolatedRawExact':isolated.get('raw')==isolated['state']})
    diagnostic('no uncaught page errors in diagnostic',not errors)
    print('P052_B24_TRANSACTION_DIAGNOSTIC_PASS '+json.dumps({'checks':diag,'observations':observations,
          'scope':'ordinary authorization, deferred clone, authoritative sync refusal and isolated RAM diagnostic; observed RAM differences require separate evaluation, not functional certification'}),flush=True)
    # DIAGNOSTIC-02: preserve the first diagnostic marker and B2.3 counters.
    # Shared prepared states are copied from real successful producers.
    diag2=[];obs2=[]
    def d2(name,condition):
        assert condition,name
        diag2.append(name);print('PASS B24D2 '+name,flush=True)
    xb,xp,xg=boot(BASE);xc,yp,yg=boot(HTML)
    fresh=json.loads(xg.evaluate('JSON.stringify(S)'))
    full_catalog=fresh['unifiedCatalog']
    d2('fresh ordinary foundation continuity',fresh['narrativeMemories'].get('completeFromCreation') is True and
       len([r for r in fresh['narrativeMemories']['fundamental'] if r['kind']=='new-civilization'])==1)
    pairs=[('baseline',xg,xp),('candidate',yg,yp)]
    # D01: public sync entry points must be refused on the authoritative
    # backend before invoking their generator. No disabling authority.
    for label,g,p in pairs:
        reset(g,initial);pre=snapshot(g,p)
        rejects=g.evaluate("""()=>{const routes={
          tick:()=>MioCivUnifiedGame.tick(),advance:()=>advance(1),
          discovery:()=>acknowledgeDiscovery(),resume:()=>SuspendedTrials.resume(0),
          developer:()=>applyDeveloperSetup(false)};
          return Object.fromEntries(Object.entries(routes).map(([k,fn])=>{try{fn();return [k,{rejected:false}];}
            catch(e){return [k,{rejected:true,message:String(e.message)}]}}))}""")
        d2(label+' all five public sync entries refused before mutation',
           pre['status']['backend']=='indexedDB' and
           all(v['rejected'] and 'operazione sincrona non consentita' in v['message'] for v in rejects.values()) and
           equal_snapshot(pre,snapshot(g,p)))
        obs2.append({'build':label,'kind':'sync-rejections','routes':rejects})
    # D02: actual successful B2.3 expedition report and its existing memory.
    report_start=json.loads(success['live'])
    ack_reports={}
    for label,g,p in pairs:
        reset(g,report_start)
        g.evaluate("""()=>{ui.previousSpeed=null;ui.resumeOnClose=false;showExpeditionReport()}""")
        pre=snapshot(g,p);before=json.loads(pre['live'])
        assert len(before['expeditionReports'])==1 and len(expedition_memories(before))==1
        g.evaluate('async()=>await acknowledgeExpeditionReportAsync()')
        p.wait_for_function('!MioCivOperations.status().busy')
        after=snapshot(g,p);state=json.loads(after['live'])
        d2(label+' report acknowledged, historical memory and feed retained',
           exact(after) and not state['expeditionReports'] and archive(state)==archive(before) and
           any(f['id']==before['expeditionReports'][0]['feedId'] for f in state['feed']) and after['rng']==pre['rng'])
        ack_reports[label]=after
    d2('report acknowledgement full differential',equal_snapshot(ack_reports['baseline'],ack_reports['candidate']))
    # Prepare a discovery already acquired by the real producer in a private
    # fixture candidate (same preparation technique as B2.1, not natural).
    # Then invoke only the real acknowledgement path under test.
    discovery_start=json.loads(ack_reports['candidate']['live'])
    discovery_start['unifiedCatalog']=full_catalog
    discovery_start['eventLab']={'enabled':True,'ledger':{},'deferred':[]}
    ack_discoveries={}
    for label,g,p in pairs:
        reset(g,discovery_start)
        assert g.evaluate("""async()=>{const next=structuredClone(S);const id='scoperta-prime-abitazioni';
          if(!next.unifiedCatalog.events.some(e=>e.id===id&&e.delivery==='discovery'))throw Error('missing canonical discovery');
          if(TechnologyEngine.known('prime-abitazioni',next))throw Error('fixture already known');
          NarrativeMemoryEngine.begin(next);
          if(!TechnologyEngine.discover('prime-abitazioni',next))throw Error('fixture producer');
          if(!next.narrativeMemories.fundamental.some(r=>r.id===JSON.stringify(['technology-acquired','prime-abitazioni'])))throw Error('fixture memory absent');
          next.eventLab.ledger[id]=EventSchedule59.pending(null,'b24d2-ack',next.day);
          next.pending={kind:'registry-discovery',eventId:id,ledgerId:id,occurrenceKey:'b24d2-ack'};
          S=next;ui.previousSpeed=null;ui.resumeOnClose=false;
          return await saveAsync(true)}""")
        set_rng(g);pre=snapshot(g,p);before=json.loads(pre['live'])
        assert g.evaluate('EventLab.informationValid(S,S.pending)')
        assert g.evaluate('async()=>await acknowledgeDiscoveryAsync()')
        p.wait_for_function('!MioCivOperations.status().busy')
        after=snapshot(g,p);state=json.loads(after['live'])
        d2(label+' discovery acknowledgement closes ledger without new memory',
           exact(after) and state['pending'] is None and state['eventLab']['ledger']['scoperta-prime-abitazioni']['status']=='done' and
           archive(state)==archive(before) and state['technologyProgress']==before['technologyProgress'] and after['rng']==pre['rng'])
        ack_discoveries[label]=after
    d2('discovery acknowledgement full differential',equal_snapshot(ack_discoveries['baseline'],ack_discoveries['candidate']))
    # D03: use the controlled deferrable registry decision from SAVE01C2.3a,
    # with a real stock action. Neither reopening nor spending one wood is
    # a discovery. Exercise both whole-event and single-choice resume.
    for whole in (True,False):
        mode='whole' if whole else 'single'
        trial_results={}
        for label,g,p in pairs:
            reset(g,discovery_start)
            assert g.evaluate("""async whole=>{const e=structuredClone(S.unifiedCatalog.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
              if(!e)throw Error('missing trial template');
              e.id='b24d2-trial';e.title='Fixture transazione';e.delivery='decision';e.deferrable=true;
              if(!whole)delete e.projectCategory;
              else e.projectCategory='technology';
              e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
              e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
              e.choices=[{id:'consume',label:'Usare legna',description:'Decisione controllata',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
              S.unifiedCatalog.events=[e];S.regions.r1.wood=20;
              S.activeProjects=[];S.suspendedTrials=[];S.eventLab={enabled:true,ledger:{},deferred:[]};
              S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'b24d2-trial:1',S.day);
              S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'b24d2-trial:1'};
              ui.previousSpeed=null;ui.resumeOnClose=false;return await saveAsync(true)}""",whole)
            set_rng(g);pre=snapshot(g,p);history=archive(json.loads(pre['live']))
            assert g.evaluate('async whole=>await SuspendedTrials.suspendAsync(whole?undefined:0)',whole)
            suspended=snapshot(g,p);state=json.loads(suspended['live'])
            d2(label+' '+mode+' suspension preserves archive and cost',
               exact(suspended) and state['pending'] is None and len(state['suspendedTrials'])==1 and
               state['regions']['r1']['wood']==20 and archive(state)==history and suspended['rng']==pre['rng'])
            assert g.evaluate('async()=>await SuspendedTrials.resumeAsync(0)')
            resumed=snapshot(g,p);state=json.loads(resumed['live'])
            if whole:
                d2(label+' whole resume reopens decision without acquisition',
                   exact(resumed) and state['pending']['resumingSuspended'] is True and
                   len(state['suspendedTrials'])==1 and state['regions']['r1']['wood']==20 and archive(state)==history and resumed['rng']==pre['rng'])
                result=g.evaluate("""async()=>{const p=S.pending,c=EventLab.event(p).choices[0];return await EventLab.commitAsync(p,0,c)}""")
                assert result['ok'],result
            after=snapshot(g,p);state=json.loads(after['live'])
            d2(label+' '+mode+' completion consumes once and preserves archive',
               exact(after) and state['pending'] is None and not state['suspendedTrials'] and state['regions']['r1']['wood']==19 and
               state['eventLab']['ledger']['b24d2-trial']['status']=='done' and len(state['eventLab']['ledger']['b24d2-trial']['history'])==1 and
               archive(state)==history and after['rng']==pre['rng'])
            trial_results[label]=after
        d2(mode+' trial full differential',equal_snapshot(trial_results['baseline'],trial_results['candidate']))
    # D01/D05: actual async event sandbox must not export test effects or
    # history to the live authority. Existing tested sync sandbox is RAM only.
    for label,g,p in pairs:
        pre=snapshot(g,p)
        result=g.evaluate("MioCivEventTestV5.runAsync('b24d2-trial','natural')")
        p.wait_for_function('!MioCivOperations.status().busy')
        d2(label+' real async event sandbox is isolated',
           result['activated'] and result['choices'][0]['execution']['ok'] and
           result['choices'][0]['execution']['stocks']['wood']==18 and result['interceptedWrites']>=1 and
           equal_snapshot(pre,snapshot(g,p)))
    # D04: the actual profile apply flow starts from a genuine new game,
    # invalidates provenance, acquires technology, but appends no memory.
    dev_results={}
    for label,g,p in pairs:
        reset(g,fresh)
        assert g.evaluate("""()=>{if(TechnologyEngine.known('ceramica'))return false;
          devDraft=newDeveloperDraft();devDraftBaseline=structuredClone(devDraft);
          devDraft.techs.ceramica=true;devResourceProfileSelected=false;devEventSuggestion=null;
          return validDeveloperDraft(devDraft)}""")
        pre=snapshot(g,p);before=json.loads(pre['live'])
        assert g.evaluate('async()=>await applyDeveloperSetupAsync(false)')
        p.wait_for_function('!MioCivOperations.status().busy')
        after=snapshot(g,p);state=json.loads(after['live'])
        expected_archive=json.loads(json.dumps(archive(before)));expected_archive['completeFromCreation']=False
        d2(label+' DEV profile acquires technology without artificial memory',
           exact(after) and state['devMode'] is True and state['devConfiguration']['synthetic'] is True and
           state['devConfiguration']['appliedTo']=='current' and state['technologyProgress']['ceramica']['discovered'] is True and
           archive(state)==expected_archive and after['rng']==pre['rng'])
        dev_results[label]=after
    d2('DEV profile full differential',equal_snapshot(dev_results['baseline'],dev_results['candidate']))
    # D05: synthetic marker on the same controlled real return fixture.
    # This is not an import test (RESTORE-01), nor a generated natural history.
    synthetic=json.loads(json.dumps(initial))
    synthetic['testScenario']={'schema':'miociv-guided-game-fixture/1.0','eventId':'resoconto-spedizione',
       'generatedBy':'Testa evento Fase 5','synthetic':True,'sourceDay':synthetic['day'],
       'warning':'SCENARIO SINTETICO: non dimostra la raggiungibilita naturale.'}
    syn_results={}
    for label,g,p in pairs:
        reset(g,synthetic);pre=snapshot(g,p)
        after=tick(g,p);state=json.loads(after['live'])
        d2(label+' synthetic actual return report without narrative acquisition',
           exact(after) and not state['expeditions'] and len(state['expeditionReports'])==1 and
           not expedition_memories(state) and archive(state)==archive(json.loads(pre['live'])))
        syn_results[label]=after
    d2('synthetic return full differential',equal_snapshot(syn_results['baseline'],syn_results['candidate']))
    d2('no uncaught page errors in diagnostic 02',not errors)
    print('P052_B24_TRANSACTION_DIAGNOSTIC02_PASS '+json.dumps({'checks':diag2,'observations':obs2,
       'scope':'authoritative sync refusals; real acknowledgements, whole/single trial, async sandbox, DEV profile and synthetic return on controlled fixtures; no natural progression or restore certification'}),flush=True)
    # RESTORE-01 / C1: actual single-game import, not portable journal.
    # Preserve all previously certified counters and markers.
    import_checks=[]
    def c1(name,condition):
        assert condition,name
        import_checks.append(name);print('PASS B24C1 '+name,flush=True)
    # Both archives originate in actual earlier producers: expedition return
    # and acquisition on a prepared private candidate. Reuse historical rows,
    # never construct a narrative record from current titles or dates.
    historical=json.loads(ack_discoveries['candidate']['live'])
    historical['unifiedCatalog']=full_catalog
    assert historical['pending'] is None and historical['narrativeMemories']['recent'] and historical['narrativeMemories']['fundamental']
    incoming=json.loads(json.dumps(historical))
    incoming['morale']=63 if historical['morale']!=63 else 64
    rb,rp,rg=boot(BASE);rc,qp,qg=boot(HTML)
    def import_actual(g,state):
        return g.evaluate("""async input=>{const before=JSON.stringify(input);const ok=await GameInitialization.importGame(input);
          return {ok,inputExact:JSON.stringify(input)===before}}""",state)
    def record_writes(p,fail=False):
        p.evaluate("""fail=>{const b=MioCivSaveManager.backend();window.b24c1Writes=[];
          MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:async(k,raw)=>{b24c1Writes.push(raw);
            if(fail)throw new DOMException('RESTORE C1 controlled quota','QuotaExceededError');await b.write(k,raw)}})}""",fail)
    successful={}
    for label,g,p in [('baseline',rg,rp),('candidate',qg,qp)]:
        reset(g,historical);pre=snapshot(g,p);record_writes(p)
        outcome=import_actual(g,incoming)
        p.wait_for_function(READY);p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        after=snapshot(g,p);state=json.loads(after['live'])
        c1(label+' actual valid import publishes exact historical archive once',
           outcome=={'ok':True,'inputExact':True} and exact(after) and
           p.evaluate('window.b24c1Writes')==[after['raw']] and state['morale']==incoming['morale'] and
           archive(state)==archive(incoming) and after['rng']==pre['rng'])
        successful[label]=after
    c1('valid import full differential',equal_snapshot(successful['baseline'],successful['candidate']))
    # R06: all invalid archives must be refused before writing or replacing
    # the current good document. This tests the real import entry, not only
    # the pure schema validator. Keep the candidate active between cases.
    invalids=[]
    x=json.loads(json.dumps(incoming));x['narrativeMemories']['version']=2;invalids.append(('schema',x))
    x=json.loads(json.dumps(incoming));x['narrativeMemories']['recent'].append(json.loads(json.dumps(x['narrativeMemories']['recent'][0])));invalids.append(('duplicate',x))
    x=json.loads(json.dumps(incoming));x['narrativeMemories']['asOfDay']=x['day']+1;invalids.append(('future',x))
    for label,g,p in [('baseline',rg,rp),('candidate',qg,qp)]:
        for kind,bad in invalids:
            pre=snapshot(g,p);record_writes(p)
            result=g.evaluate("""async input=>{try{const ok=await GameInitialization.importGame(input);return {rejected:ok===false};}
              catch(e){return {rejected:true,message:String(e.message)}}}""",bad)
            p.wait_for_function('!MioCivOperations.status().busy');p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
            c1(label+' invalid '+kind+' archive refused without any authoritative write',
               result['rejected'] and not p.evaluate('window.b24c1Writes') and equal_snapshot(pre,snapshot(g,p)))
    # Legacy import with an already acquired technology and past expedition:
    # these existing facts must not be retroactively converted into memories.
    legacy=json.loads(json.dumps(incoming));del legacy['narrativeMemories']
    legacy_results={}
    for label,g,p in [('baseline',rg,rp),('candidate',qg,qp)]:
        reset(g,historical);pre=snapshot(g,p);record_writes(p)
        outcome=import_actual(g,legacy)
        p.wait_for_function(READY);p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        after=snapshot(g,p);state=json.loads(after['live']);mem=archive(state)
        c1(label+' actual legacy import is passive and retains prior technology',
           outcome=={'ok':True,'inputExact':True} and exact(after) and
           p.evaluate('window.b24c1Writes')==[after['raw']] and
           mem['startedDay']==state['day']==mem['asOfDay'] and not mem['recent'] and not mem['fundamental'] and
           mem.get('completeFromCreation') is not True and state['technologyProgress']['prime-abitazioni']['discovered'] is True and
           after['rng']==pre['rng'])
        legacy_results[label]=after
    c1('legacy import full differential',equal_snapshot(legacy_results['baseline'],legacy_results['candidate']))
    # Authoritative quota failure on the same valid import; recovery must
    # use the prepared candidate, not re-import or re-normalize the input.
    for label,g,p in [('baseline',rg,rp),('candidate',qg,qp)]:
        reset(g,historical);pre=snapshot(g,p);record_writes(p,True)
        outcome=import_actual(g,incoming)
        p.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
        failed=snapshot(g,p);emergency=g.evaluate('SaveManager.emergency().raw')
        c1(label+' failed import preserves live raw authority RNG and exact emergency',
           outcome=={'ok':False,'inputExact':True} and equal_snapshot(pre,failed) and
           p.evaluate('window.b24c1Writes')==[emergency] and emergency==successful[label]['raw'] and
           archive(json.loads(emergency))==archive(incoming))
        expected=g.evaluate("""raw=>{const state=JSON.parse(raw);state.speed=0;
          return GameInitialization.withCandidate(state,()=>{MetricsEngine.capture();return JSON.stringify(S)})}""",emergency)
        p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        c1(label+' import retry succeeds',p.evaluate('MioCivSaveManager.retryAsync()'))
        p.wait_for_function(READY);after=snapshot(g,p)
        c1(label+' retry exact canonical import bytes and archive',
           exact(after) and after['raw']==expected and archive(json.loads(after['live']))==archive(incoming) and after['rng']==failed['rng'])
        p.reload(wait_until='commit');p.wait_for_function(READY);g=p.frame(name='gameFrame');set_rng(g)
        reloaded=snapshot(g,p)
        c1(label+' actual reload preserves imported archive',
           exact(reloaded) and archive(json.loads(reloaded['live']))==archive(incoming))
        if label=='baseline':rg=g
        else:qg=g
    # C1 DIAGNOSTIC-FIX-01: no runtime or fixture changes. Record both builds before gating.
    def raw_digest(raw):
        return {'bytes':len(raw.encode('utf-8')),'sha256':hashlib.sha256(raw.encode('utf-8')).hexdigest()} if isinstance(raw,str) else None
    def raw_archive(raw):
        if not isinstance(raw,str):return None
        try:return json.loads(raw).get('narrativeMemories')
        except (ValueError,TypeError,AttributeError):return None
    def diff_keys(a,b):
        if not isinstance(a,dict) or not isinstance(b,dict):return [] if a==b else ['$']
        return sorted(k for k in a.keys()|b.keys() if k not in a or k not in b or a[k]!=b[k])
    # C1 DIAGNOSTIC-FIX-02 / WRITE-TRACE. Test-only adapter; delegate successful
    # writes to the original backend, inject quota before the selected write.
    # Read the physical backend separately from the public exported authority.
    def trace_writes(p,fail_at=0):
        p.evaluate("""failAt=>{
          const b=MioCivSaveManager.backend();
          window.b24c1Writes=[];window.b24c1Trace=[];
          const status=()=>structuredClone(MioCivSaveManager.status());
          const read=async k=>{try{return {ok:true,value:await b.read(k)}}catch(e){return {ok:false,error:String(e)}}};
          MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:async(k,raw)=>{
            const index=b24c1Writes.push(raw),entry={index,key:k,raw,stack:new Error('C1 WRITE '+index).stack,
              statusBefore:status(),backendBefore:null,backendAfter:null,committed:false,error:null};
            b24c1Trace.push(entry);
            entry.backendBefore=await read(k);
            try{
              if(index===failAt)throw new DOMException('RESTORE C1 WRITE-TRACE quota '+index,'QuotaExceededError');
              await b.write(k,raw);entry.committed=true;
            }catch(e){entry.error={name:e.name,message:String(e.message)};throw e}
            finally{entry.backendAfter=await read(k);entry.statusAfter=status()}
          }})
        }""",fail_at)
    def decode_state(raw):
        if not isinstance(raw,str):return None
        try:
            state=json.loads(raw)
            return state if isinstance(state,dict) else None
        except (ValueError,TypeError):return None
    def state_summary(raw):
        state=decode_state(raw)
        if state is None:return {'digest':raw_digest(raw),'type':type(raw).__name__}
        return {'digest':raw_digest(raw),'day':state.get('day'),'morale':state.get('morale'),
           'speed':state.get('speed'),'testScenario':state.get('testScenario'),
           'archive':state.get('narrativeMemories'),'pending':state.get('pending'),
           'catalogEvents':len((state.get('unifiedCatalog') or {}).get('events') or []),
           'expeditions':len(state.get('expeditions') or []),
           'reports':len(state.get('expeditionReports') or []),'keys':sorted(state)}
    def backend_summary(read):
        if not read or not read.get('ok'):return read
        val=read.get('value')
        if isinstance(val,str):return {'ok':True,'state':state_summary(val)}
        if isinstance(val,dict):
            return {'ok':True,'fields':{k:state_summary(v) if isinstance(v,str) and decode_state(v) is not None else v
                for k,v in val.items()}}
        return {'ok':True,'value':val}
    def trace_summary(entries,pre,final=None):
        out=[]
        for i,e in enumerate(entries):
            raw=e['raw'];prior=pre['raw'] if i==0 else entries[i-1]['raw']
            out.append({'index':e['index'],'key':e['key'],'stack':e['stack'],
               'state':state_summary(raw),'diffFromPre':diff_keys(decode_state(pre['raw']),decode_state(raw)),
               'diffFromPreviousAttempt':diff_keys(decode_state(prior),decode_state(raw)),
               'diffFromSuccessfulFinal':diff_keys(decode_state(final),decode_state(raw)) if final is not None else None,
               'matchesPre':raw==pre['raw'],'matchesSuccessfulFinal':raw==final if final is not None else None,
               'backendBefore':backend_summary(e.get('backendBefore')),
               'backendAfter':backend_summary(e.get('backendAfter')),
               'statusBefore':e['statusBefore'],'statusAfter':e.get('statusAfter'),
               'committed':e['committed'],'error':e['error']})
        return out
    def safe_observe(fn):
        try:return {'ok':True,'value':fn()}
        except Exception as e:return {'ok':False,'error':str(e)}
    def failure_snapshot(g,p):
        # Even if the manager is blocked, retain whichever observations are
        # accessible. Do not equate inaccessible authority with an empty save.
        return {'live':safe_observe(lambda:g.evaluate('JSON.stringify(S)')),
           'raw':safe_observe(lambda:g.evaluate('SaveManager.readRaw()')),
           'authority':safe_observe(lambda:p.evaluate('MioCivSaveManager.exportPersistedAsync()')),
           'rng':safe_observe(lambda:g.evaluate('structuredClone(window.b23Rng)')),
           'status':safe_observe(lambda:g.evaluate('SaveManager.status()')),
           'emergency':safe_observe(lambda:g.evaluate('SaveManager.emergency()?.raw ?? null'))}
    def observed_raw(observation,key):
        row=observation.get(key,{})
        return row.get('value') if row.get('ok') else None
    def compact_failure(observation,pre,final,entries):
        result={}
        for k in ('live','raw','authority','emergency'):
            row=observation[k]
            if not row['ok']:result[k]=row;continue
            val=row.get('value')
            result[k]={'ok':True,'state':state_summary(val),'matchesPre':val==pre['raw'],
               'matchesSuccessfulFinal':val==final,'matchingAttempts':[e['index'] for e in entries if val==e['raw']]}
        result['rng']=observation['rng'];result['status']=observation['status']
        result['rngExact']=observed_raw(observation,'rng')==pre['rng']
        result['liveRawAuthorityExact']=all(observation[k]['ok'] for k in ('live','raw','authority')) and observed_raw(observation,'live')==observed_raw(observation,'raw')==observed_raw(observation,'authority')
        return result
    def synthetic_import_probe(label,data):
        # Synthetic import: use an actual prepared return with its canonical
        # trigger-source event. It is not a guided activation proof. The
        # confirm dialog must be cancelable; then import and perform real tick.
        sc=browser.new_context()
        sc.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui052b23a' else r.abort())
        sp=sc.new_page();sp.set_default_timeout(30000);sp.on('pageerror',lambda e:errors.append(str(e)))
        dialog_mode={'accept':False,'seen':0}
        def synthetic_dialog(dialog):
            if 'PARTITA DI PROVA SINTETICA' in dialog.message:
                dialog_mode['seen']+=1
                if dialog_mode['accept']:dialog.accept()
                else:dialog.dismiss()
            else:dialog.accept()
        sp.on('dialog',synthetic_dialog)
        sp.goto('http://127.0.0.1/ui052b23a',wait_until='commit');sp.wait_for_function(READY)
        sg=sp.frame(name='gameFrame')
        reset(sg,historical);pre=snapshot(sg,sp);record_writes(sp)
        synthetic_input=json.loads(json.dumps(synthetic))
        canceled=import_actual(sg,synthetic_input)
        sp.wait_for_function('!MioCivOperations.status().busy');sp.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        cancel_after=snapshot(sg,sp);cancel_writes=sp.evaluate('window.b24c1Writes')
        cancel_checks={'outcome':canceled=={'ok':False,'inputExact':True},'one_dialog':dialog_mode['seen']==1,
           'zero_writes':not cancel_writes,'snapshot_exact':equal_snapshot(pre,cancel_after)}
        print('P052_B24_RESTORE_C1_SYNTHETIC_CANCEL '+json.dumps({'build':label,'checks':cancel_checks,
           'outcome':canceled,'dialogCount':dialog_mode['seen'],'writes':len(cancel_writes),
           'snapshotEqual':{k:pre[k]==cancel_after[k] for k in ('live','raw','authority','rng')}}),flush=True)
        dialog_mode['accept']=True;trace_writes(sp)
        accepted=import_actual(sg,synthetic_input)
        print('P052_B24_RESTORE_C1_SYNTHETIC_OUTCOME '+json.dumps({'build':label,'outcome':accepted,'dialogCount':dialog_mode['seen']}),flush=True)
        sp.wait_for_function(READY)
        sp.wait_for_timeout(250)
        sp.wait_for_function(READY)
        sp.evaluate('MioCivShell.syncAsync()')
        sp.wait_for_function(READY);sp.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        after=snapshot(sg,sp);state=json.loads(after['live'])
        expected_archive=json.loads(json.dumps(archive(synthetic_input)))
        if expected_archive.get('completeFromCreation') is True:expected_archive['completeFromCreation']=False
        writes=sp.evaluate('window.b24c1Writes');actual_archive=state.get('narrativeMemories')
        scenario=state.get('testScenario')
        confirm_checks={'outcome':accepted=={'ok':True,'inputExact':True},
           'import_ok':accepted.get('ok') is True,'input_exact':accepted.get('inputExact') is True,
           'two_dialogs':dialog_mode['seen']==2,'live_raw_authority_exact':exact(after),
           'one_exact_write':writes==[after['raw']],
           'synthetic_marker':isinstance(scenario,dict) and scenario.get('synthetic') is True,
           'archive_exact':actual_archive==expected_archive}
        print('P052_B24_RESTORE_C1_SYNTHETIC_DIAGNOSTIC '+json.dumps({
           'build':label,'checks':confirm_checks,'failed':[k for k,v in confirm_checks.items() if not v],
           'outcome':accepted,'dialogCount':dialog_mode['seen'],'writeCount':len(writes),
           'writeDigests':[raw_digest(w) for w in writes],
           'snapshots':{k:raw_digest(after[k]) for k in ('live','raw','authority')},
           'liveRawEqual':after['live']==after['raw'],'rawAuthorityEqual':after['raw']==after['authority'],
           'writeRawEqual':[w==after['raw'] for w in writes],
           'beforeArchive':raw_archive(pre['live']),'inputArchive':archive(synthetic_input),
           'expectedArchive':expected_archive,'liveArchive':actual_archive,
           'rawArchive':raw_archive(after['raw']),'authorityArchive':raw_archive(after['authority']),
           'archiveDiffKeys':diff_keys(expected_archive,actual_archive),
           'continuity':{'before':archive(json.loads(pre['live'])).get('completeFromCreation'),
              'input':archive(synthetic_input).get('completeFromCreation'),'expected':expected_archive.get('completeFromCreation'),
              'actual':actual_archive.get('completeFromCreation') if isinstance(actual_archive,dict) else None},
           'syntheticScenario':scenario,'rngBefore':pre['rng'],'rngAfter':after['rng'],'status':after['status']}),flush=True)
        entries=sp.evaluate('window.b24c1Trace')
        print('P052_B24_RESTORE_C1_WRITE_TRACE '+json.dumps({'build':label,
           'pre':state_summary(pre['raw']),'final':state_summary(after['raw']),
           'writes':trace_summary(entries,pre,after['raw'])}),flush=True)
        return sc,sp,sg,pre,after,cancel_checks,confirm_checks,expected_archive
    synthetic_probes={label:synthetic_import_probe(label,data) for label,data in [('baseline',BASE),('candidate',HTML)]}
    baseline_probe=synthetic_probes['baseline'];candidate_probe=synthetic_probes['candidate']
    print('P052_B24_RESTORE_C1_SYNTHETIC_DIFFERENTIAL '+json.dumps({
       'initial':{k:baseline_probe[3][k]==candidate_probe[3][k] for k in ('live','raw','authority','rng')},
       'confirmed':{k:baseline_probe[4][k]==candidate_probe[4][k] for k in ('live','raw','authority','rng')},
       'liveDiffKeys':diff_keys(json.loads(baseline_probe[4]['live']),json.loads(candidate_probe[4]['live'])),
       'archiveDiffKeys':diff_keys(raw_archive(baseline_probe[4]['live']),raw_archive(candidate_probe[4]['live'])),
       'baselineChecks':baseline_probe[6],'candidateChecks':candidate_probe[6]}),flush=True)
    sc,sp,sg,pre,after,cancel_checks,confirm_checks,expected_archive=candidate_probe
    # Run every fault case BEFORE the original one-write gate. No PASS is
    # inferred from observations, even if both builds behave identically.
    def synthetic_fault_probe(label,data,fail_at,successful_final):
        fc,fp,fg=boot(data)
        try:
            reset(fg,historical)
            pre=snapshot(fg,fp)
            trace_writes(fp,fail_at)
            synthetic_input=json.loads(json.dumps(synthetic))
            outcome=safe_observe(lambda:import_actual(fg,synthetic_input))
            settled=safe_observe(lambda:fp.wait_for_function('!MioCivOperations.status().busy',timeout=15000) is not None)
            fp.wait_for_timeout(250)
            fp.wait_for_function('!MioCivOperations.status().busy',timeout=15000)
            entries=fp.evaluate('window.b24c1Trace')
            failed=failure_snapshot(fg,fp)
            observation=compact_failure(failed,pre,successful_final,entries)
            hit=any(e['index']==fail_at and (e.get('error') or {}).get('name')=='QuotaExceededError' for e in entries)
            print('P052_B24_RESTORE_C1_WRITE_FAULT '+json.dumps({'build':label,'failAt':fail_at,
               'injectionReached':hit,'outcome':outcome,'settled':settled,
               'writes':trace_summary(entries,pre,successful_final),'afterFailure':observation}),flush=True)
            # Retry via the real manager only when the failed operation is
            # recoverable. Keep retry and reload distinct from the fault evidence.
            fp.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
            recoverable=safe_observe(lambda:fp.evaluate('MioCivSaveManager.status()'))
            status=recoverable.get('value') or {}
            retry={'attempted':False}
            if status.get('blocked') or status.get('recoverable'):
                retry={'attempted':True,'outcome':safe_observe(lambda:fp.evaluate('MioCivSaveManager.retryAsync()'))}
                retry['settled']=safe_observe(lambda:fp.wait_for_function('!MioCivOperations.status().busy',timeout=15000) is not None)
                fp.wait_for_timeout(250)
                fp.wait_for_function('!MioCivOperations.status().busy',timeout=15000)
                retry['after']=compact_failure(failure_snapshot(fg,fp),pre,successful_final,entries)
            print('P052_B24_RESTORE_C1_WRITE_RETRY '+json.dumps({'build':label,'failAt':fail_at,
               'managerStatus':recoverable,'retry':retry}),flush=True)
            reload_result=safe_observe(lambda:fp.reload(wait_until='commit') is not None)
            ready=safe_observe(lambda:fp.wait_for_function(READY,timeout=15000) is not None)
            reloaded=fp.frame(name='gameFrame')
            reload_observation=compact_failure(failure_snapshot(reloaded,fp),pre,successful_final,entries) if reloaded else None
            print('P052_B24_RESTORE_C1_WRITE_RELOAD '+json.dumps({'build':label,'failAt':fail_at,
               'reload':reload_result,'ready':ready,'observation':reload_observation,
               'afterRetry':retry['attempted']}),flush=True)
            return {'build':label,'failAt':fail_at,'injectionReached':hit,
               'attempts':len(entries),'committed':[e['index'] for e in entries if e['committed']],
               'outcome':outcome,'failure':observation,'retry':retry,'reload':reload_observation}
        finally:
            fc.close()
    faults=[]
    for label,data in [('baseline',BASE),('candidate',HTML)]:
        for fail_at in (1,2):
            try:
                faults.append(synthetic_fault_probe(label,data,fail_at,synthetic_probes[label][4]['raw']))
            except Exception as e:
                faults.append({'build':label,'failAt':fail_at,'probeError':str(e)})
                print('P052_B24_RESTORE_C1_WRITE_PROBE_ERROR '+json.dumps(faults[-1]),flush=True)
    print('P052_B24_RESTORE_C1_WRITE_TRACE_SUMMARY '+json.dumps({
       'cases':[{'build':x['build'],'failAt':x['failAt'],'injectionReached':x.get('injectionReached',False),
                 'attempts':x.get('attempts'),'committed':x.get('committed'),'probeError':x.get('probeError'),
                 'failureAuthority':x.get('failure',{}).get('authority'),
                 'retryAttempted':x.get('retry',{}).get('attempted'),
                 'reloadAuthority':(x.get('reload') or {}).get('authority')} for x in faults],
       'scope':'observations only; fault before selected backend write, not power loss during IndexedDB transaction'}),flush=True)
    c1('synthetic import canceled before any mutation or write',all(cancel_checks.values()))
    c1('synthetic import confirmed with one write and no retrospective memories',all(confirm_checks.values()))
    c1('baseline synthetic import canceled before any mutation or write',all(baseline_probe[5].values()))
    # Historical baseline is intentionally unmodified: preserve it as
    # a negative control for the demonstrated defect, not as a PASS claim.
    c1('baseline reproduces only known two-write defect',
       [k for k,v in baseline_probe[6].items() if not v]==['one_exact_write'])
    fault_map={(x['build'],x['failAt']):x for x in faults}
    bf1,bf2,cf1,cf2=[fault_map[k] for k in [('baseline',1),('baseline',2),('candidate',1),('candidate',2)]]
    c1('baseline first fault preserves original and second reproduces partial publication',
       bf1.get('injectionReached') and bf1['failure']['authority']['matchesPre'] and
       bf2.get('injectionReached') and bf2['committed']==[1] and bf2['outcome']=={'ok':True,'value':{'ok':True,'inputExact':True}} and
       not bf2['failure']['authority']['matchesPre'] and not bf2['failure']['authority']['matchesSuccessfulFinal'])
    c1('candidate sole commit failure preserves exact original and complete emergency',
       cf1.get('injectionReached') and cf1['attempts']==1 and cf1['committed']==[] and
       cf1['outcome']=={'ok':True,'value':{'ok':False,'inputExact':True}} and
       all(cf1['failure'][k]['matchesPre'] for k in ('live','raw','authority')) and
       cf1['failure']['liveRawAuthorityExact'] and cf1['failure']['rngExact'] and
       cf1['failure']['emergency']['matchesSuccessfulFinal'])
    c1('candidate sole commit retry and reload exact complete archive without RNG draw',
       cf1['retry']['attempted'] and cf1['retry']['outcome']=={'ok':True,'value':True} and
       cf1['retry']['after']['liveRawAuthorityExact'] and cf1['retry']['after']['rngExact'] and
       all(cf1['retry']['after'][k]['matchesSuccessfulFinal'] for k in ('live','raw','authority')) and
       cf1['reload']['liveRawAuthorityExact'] and cf1['reload']['authority']['matchesSuccessfulFinal'])
    c1('candidate second write unreachable and import complete',
       not cf2.get('probeError') and not cf2['injectionReached'] and cf2['attempts']==1 and cf2['committed']==[1] and
       cf2['outcome']=={'ok':True,'value':{'ok':True,'inputExact':True}} and
       cf2['failure']['liveRawAuthorityExact'] and cf2['failure']['rngExact'] and
       cf2['failure']['authority']['matchesSuccessfulFinal'] and not cf2['retry']['attempted'])
    c1('synthetic import initial full differential',equal_snapshot(baseline_probe[3],candidate_probe[3]))
    c1('synthetic import confirmed full differential',equal_snapshot(baseline_probe[4],candidate_probe[4]))
    baseline_probe[0].close()
    # Reinstall deterministic PRNG after import. A true return on an imported
    # synthetic state must still be excluded from the narrative archive.
    set_rng(sg)
    after=tick(sg,sp);state=json.loads(after['live'])
    c1('imported synthetic expedition returns without artificial memory',
       exact(after) and not state['expeditions'] and len(state['expeditionReports'])==1 and
       archive(state)==expected_archive and not expedition_memories(state))
    # Reuse actual historical rows; explicitly mark continuity true on
    # the input to exercise invalidation without inventing memories.
    hc,hp,hg=boot(HTML)
    history_input=json.loads(json.dumps(historical))
    history_input['testScenario']=json.loads(json.dumps(synthetic['testScenario']))
    history_input['testScenario']['sourceDay']=history_input['day']
    history_input['unifiedCatalog']=json.loads(json.dumps(synthetic['unifiedCatalog']))
    history_input['eventLab']['enabled']=False
    history_input['narrativeMemories']['completeFromCreation']=True
    history_expected=json.loads(json.dumps(archive(history_input)))
    history_expected['completeFromCreation']=False
    reset(hg,historical);history_pre=snapshot(hg,hp);record_writes(hp)
    history_outcome=import_actual(hg,history_input)
    hp.wait_for_function(READY);hp.wait_for_timeout(250);hp.wait_for_function(READY)
    hp.evaluate('MioCivShell.syncAsync()');hp.wait_for_function(READY)
    hp.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    history_after=snapshot(hg,hp);history_state=json.loads(history_after['live'])
    c1('candidate synthetic historical import preserves existing rows invalidates continuity and commits once',
       history_outcome=={'ok':True,'inputExact':True} and exact(history_after) and
       hp.evaluate('window.b24c1Writes')==[history_after['raw']] and
       archive(history_state)==history_expected and history_state['testScenario']['synthetic'] is True and
       history_after['rng']==history_pre['rng'])
    hc.close()
    print('P052_B24_RESTORE_C1_ATOMIC_IMPORT_PASS '+json.dumps({'checks':import_checks,
       'scope':'single authoritative synthetic commit, complete emergency, retry and reload, historical archive continuity; historical baseline negative control'}),flush=True)
    c1('no uncaught page errors in restore C1',not errors)
    print('P052_B24_RESTORE_C1_PASS '+json.dumps({'checks':import_checks,
       'scope':'actual single-game import valid/legacy/invalid, quota retry and reload, synthetic cancellation and confirmed import/return; controlled fixtures, not portable journal or full concurrency'}),flush=True)
    # RESTORE-01 C2.1: actual portable shell, real native journal and shared
    # authority, using the C1 producer-derived history, not invented records.
    portable_checks=[]
    def c2(name,condition):
        assert condition,name
        portable_checks.append(name);print('PASS B24C2 '+name,flush=True)
    def portable_import(p,pack):
        return p.evaluate("""pack=>MioCivShell.importPortableFile(new File([JSON.stringify(pack)],'portable.json',{type:'application/json'}))""",pack)
    def portable_status(p):
        return p.evaluate("""()=>({revision:MioCivSaveManager.status().authority.session.revision,
          editorRevision:MioCivShell.revision(),project:MioCivShell.exportProject(),
          restore:MioCivRestoreRuntime.status().phase,fenced:MioCivSaveManager.status().restoreFenced})""")
    def portable_ready(p):
        p.wait_for_function(READY);p.wait_for_function('MioCivRestoreRuntime.status().phase==="idle" && !MioCivSaveManager.status().restoreFenced')
        p.wait_for_timeout(200);p.wait_for_function(READY)
        return p.frame(name='gameFrame')
    def restore_and_reload(p,pack):
        # The real shell schedules navigation; await it rather than treating a
        # destroyed evaluate context as a failed restore.
        with p.expect_navigation(wait_until='commit',timeout=30000):
            p.evaluate("""pack=>{void MioCivShell.importPortableFile(new File([JSON.stringify(pack)],'portable.json',{type:'application/json'}));}""",pack)
        return portable_ready(p)
    def archive_state(g,p):
        live=g.evaluate('JSON.stringify(S)')
        raw=g.evaluate('SaveManager.readRaw()')
        auth=p.evaluate('MioCivSaveManager.exportPersistedAsync()')
        return {'live':live,'raw':raw,'authority':auth}
    def portable_exact(g,p,expected,pack):
        a=archive_state(g,p)
        state=json.loads(a['live'])
        return exact(a) and archive(state)==expected and state['day']==pack['game']['day'] and state['morale']==pack['game']['morale'] and state['unifiedCatalog']==pack['project']['events'] and portable_status(p)['project']['events']==pack['project']['events']
    portable_results={}
    for label,data in [('baseline',BASE),('candidate',HTML)]:
        dialog_mode={'accept':True,'seen':0}
        def portable_dialog(dialog):
            if 'Ripristinare' in dialog.message:
                dialog_mode['seen']+=1
                if not dialog_mode['accept']:dialog.dismiss();return
            dialog.accept()
        pc,pp,pg=boot(data,portable_dialog)
        try:
            reset(pg,historical)
            source=snapshot(pg,pp)
            backup=pp.evaluate('MioCivShell.portablePreview()')
            c2(label+' real portable export contains exact producer history',
               archive(backup['game'])==archive(json.loads(source['authority'])) and backup['game']==json.loads(source['live']) and
               backup['schema']=='miociv-unified-portable/1.0' and bool(backup['projectId']))
            # Change only a controlled game scalar and an editor title; both
            # catalog copies agree. Original has the passive legacy archive.
            target=json.loads(json.dumps(backup))
            target['game']['morale']=61 if backup['game']['morale']!=61 else 62
            target['project']['events']['events'][0]['title']+=' · C2 restore'
            target['game']['unifiedCatalog']=json.loads(json.dumps(target['project']['events']))
            reset(pg,json.loads(legacy_results[label]['live']))
            pre=snapshot(pg,pp);status=portable_status(pp)
            for kind in ('schema','duplicate','future'):
                bad=json.loads(json.dumps(target));mem=archive(bad['game'])
                if kind=='schema':mem['version']=2
                elif kind=='duplicate':mem['recent'].append(json.loads(json.dumps(mem['recent'][0])))
                else:mem['asOfDay']=bad['game']['day']+1
                c2(label+' portable invalid '+kind+' refused before authority or editor overwrite',
                   portable_import(pp,bad) is False and equal_snapshot(pre,snapshot(pg,pp)) and portable_status(pp)==status)
            dialog_mode['accept']=False
            c2(label+' portable cancellation preserves game editor revision and fence',
               portable_import(pp,target) is False and dialog_mode['seen']==1 and
               equal_snapshot(pre,snapshot(pg,pp)) and portable_status(pp)==status)
            dialog_mode['accept']=True
            pg=restore_and_reload(pp,target)
            c2(label+' portable valid restore preserves exact historical rows and editor',
               portable_exact(pg,pp,archive(target['game']),target))
            valid=archive_state(pg,pp)
            # Full envelope carrying a legacy game: boot migration is passive.
            legacy_pack=json.loads(json.dumps(target));del legacy_pack['game']['narrativeMemories']
            legacy_pack['game']['morale']=65
            pg=restore_and_reload(pp,legacy_pack)
            legacy_after=archive_state(pg,pp);legacy_state=json.loads(legacy_after['live'])
            mem=archive(legacy_state)
            c2(label+' portable legacy restore does not backfill prior facts',
               exact(legacy_after) and legacy_state['morale']==65 and mem['startedDay']==legacy_state['day']==mem['asOfDay'] and
               not mem['recent'] and not mem['fundamental'] and mem.get('completeFromCreation') is not True and
               legacy_state['technologyProgress']['prime-abitazioni']['discovered'] is True)
            # Before the native journal interruption, establish real cooperating
            # second session and exact original authority.
            pg=restore_and_reload(pp,target)
            other=pc.new_page();other.on('dialog',lambda dialog:dialog.accept());other.on('pageerror',lambda e:errors.append(str(e)));other.set_default_timeout(30000)
            other.goto('http://127.0.0.1/ui052b23a',wait_until='commit');og=portable_ready(other)
            pg=portable_ready(pp)
            original=archive_state(pg,pp)
            interrupted=json.loads(json.dumps(target))
            interrupted['game']['morale']=67
            interrupted['project']['events']['events'][0]['title']+=' · journal'
            interrupted['game']['unifiedCatalog']=json.loads(json.dumps(interrupted['project']['events']))
            pp.evaluate("""()=>{window.c2OriginalSet=Storage.prototype.setItem;
              Storage.prototype.setItem=function(k,v){if(k==='miociv.atlas-project.library/1.0')
              throw new DOMException('C2 interruption after game and canonical','QuotaExceededError');return c2OriginalSet.call(this,k,v)}}""")
            result=portable_import(pp,interrupted)
            persisted=pp.evaluate('MioCivSaveManager.exportPersistedAsync()')
            c2(label+' interrupted native journal exposes exact incoming game and active fence',
               result is False and pp.evaluate('MioCivRestoreRuntime.status().phase==="recovery" && MioCivSaveManager.status().restoreFenced') and
               json.loads(persisted)==interrupted['game'])
            journal_raw=pp.evaluate("""async()=>MioCivOperations.async('c2-export-journal',owner=>MioCivRestoreRuntime.exportJournal(
              JSON.parse(document.getElementById('canonicalInitialProject').textContent).id,owner))""")
            journal=json.loads(journal_raw)
            c2(label+' journal retains original and incoming history exactly',
               journal['phase']=='pending' and journal['game']['before']['raw']==original['authority'] and
               json.loads(journal['game']['after'])==interrupted['game'])
            print('P052_B24_RESTORE_C2_JOURNAL '+json.dumps({'build':label,
               'before':raw_digest(journal['game']['before']['raw']),'after':raw_digest(journal['game']['after']),
               'beforeRevision':journal['game']['before']['revision'],'beforeArchive':raw_archive(journal['game']['before']['raw']),
               'afterArchive':raw_archive(journal['game']['after']),'persisted':raw_digest(persisted)}),flush=True)
            other.wait_for_function('MioCivSaveManager.status().restoreFenced')
            c2(label+' cooperating second session cannot overwrite journal target',
               other.evaluate("""async()=>{const g=document.getElementById('gameFrame').contentWindow;
                 return (await MioCivSaveManager.commitAsync(g.MioCivUnifiedGame.snapshot()))===false}""") and
               pp.evaluate('MioCivSaveManager.exportPersistedAsync()')==persisted)
            pg.evaluate("""()=>{window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('beforeunload'));
              document.dispatchEvent(new Event('visibilitychange'))}""")
            c2(label+' outgoing lifecycle does not overwrite journal target',
               pp.evaluate('MioCivSaveManager.exportPersistedAsync()')==persisted)
            other.close()
            pp.reload(wait_until='commit');pg=portable_ready(pp)
            c2(label+' journal recovery before ready preserves incoming historical rows and editor',
               portable_exact(pg,pp,archive(interrupted['game']),interrupted))
            recovered=archive_state(pg,pp);rev=portable_status(pp)['revision']
            library=pp.evaluate("JSON.parse(localStorage.getItem('miociv.atlas-project.library/1.0'))")
            c2(label+' recovered derived library matches editor',library['events']==interrupted['project']['events'])
            pp.reload(wait_until='commit');pg=portable_ready(pp)
            c2(label+' subsequent reload is idempotent and keeps exact authority',
               archive_state(pg,pp)==recovered and portable_status(pp)['revision']==rev)
            portable_results[label]={'valid':valid,'legacy':legacy_after,'recovered':recovered}
        finally:
            pc.close()
    c2('portable valid legacy and recovered full-state differential',
       portable_results['baseline']==portable_results['candidate'])
    c2('no uncaught page errors in portable restore C2.1',not errors)
    print('P052_B24_RESTORE_C2_1_PASS '+json.dumps({'checks':portable_checks,
       'scope':'real portable export/restore, malformed and cancel, legacy passive boot, journal interruption after game/canonical, fence, lifecycle, resumed journal and idempotent reload; native abort/CAS and postcommit verification C2.2 pending'}),flush=True)
    # C2.2 Native recovery. Reuse SAVE-01C2.6c injection boundaries and
    # require the actual producer-derived archive in every full payload.
    native_checks=[]
    def c22(name,condition):
        assert condition,name
        native_checks.append(name);print('PASS B24C22 '+name,flush=True)
    def native_context(data,init='',interrupted=False):
        nc=browser.new_context(accept_downloads=True)
        if init:nc.add_init_script(init)
        served=data
        if interrupted:
            token=b'const adapters=manager.restoreAdapters(lease);'
            assert served.count(token)==1,'native journal seam must be unique'
            served=served.replace(token,token+b'''
             const originalWrite=adapters.game.write;
             adapters.game.write=async(...args)=>{
              const result=await originalWrite(...args);
              if(window.c22InterruptAfterGame){
               window.c22InterruptAfterGame=false;window.c22DurableRevision=result.revision;
               throw new DOMException('C2.2 interruption after durable game commit','AbortError');
              }
              return result;
             };''')
        nc.route('**/*',lambda route:route.fulfill(body=served,content_type='text/html') if route.request.url=='http://127.0.0.1/ui052b23a' else route.abort())
        return nc
    def native_page(nc):
        np=nc.new_page();np.on('dialog',lambda dialog:dialog.accept());np.on('pageerror',lambda e:errors.append(str(e)));np.set_default_timeout(30000)
        np.goto('http://127.0.0.1/ui052b23a',wait_until='commit')
        return np
    def revision(p):
        return p.evaluate('MioCivSaveManager.status().authority.session.revision')
    def inspected(p):
        return p.evaluate("""async()=>{const b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-Game-State'});
          try{const x=await b.inspect();return {revision:x.metadata?.revision,raw:x.current?.raw,previous:x.previous?.raw||null};}
          finally{b.close();}}""")
    def native_seed(g,p):
        reset(g,historical)
        p.evaluate('MioCivShell.syncAsync()');p.wait_for_function(READY)
        p.reload(wait_until='commit');g=portable_ready(p)
        result=archive_state(g,p)
        assert exact(result) and archive(json.loads(result['live']))==archive(historical)
        set_rng(g)
        return g,result
    native_results={}
    for label,data in [('baseline',BASE),('candidate',HTML)]:
        results={}
        nc=native_context(data);np=native_page(nc);ng=portable_ready(np)
        try:
            ng,source=native_seed(ng,np)
            source_raw=source['authority'];expected_history=raw_archive(source_raw)
            # Native abort uses the full historical document and its exact
            # modified counterpart, not the former small day-only sentinel.
            abort=np.evaluate("""async raw=>{
              const b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-C22-Abort'});
              await b.write(raw,{expectedRevision:0});
              const next=JSON.parse(raw);next.morale=73;
              const controller=new AbortController(),put=IDBObjectStore.prototype.put;
              let reached=false,error=null;
              IDBObjectStore.prototype.put=function(v,k){
               const req=put.call(this,v,k);
               if(this.transaction.db.name==='MioCiv-C22-Abort'&&k==='current')
                req.addEventListener('success',()=>{reached=true;controller.abort()});
               return req;
              };
              try{await b.write(JSON.stringify(next),{expectedRevision:1,signal:controller.signal})}
              catch(e){error=e.name}
              finally{IDBObjectStore.prototype.put=put}
              const after=await b.read();b.close();
              return {reached,error,revision:after.revision,raw:after.current.raw,previous:after.previous?.raw||null};
            }""",source_raw)
            c22(label+' native abort after current put preserves exact historical document and revision',
                abort=={'reached':True,'error':'AbortError','revision':1,'raw':source_raw,'previous':None})
            results['abort']={'revision':abort['revision'],'digest':raw_digest(abort['raw'])}
            # CAS contenders carry distinct full documents with the same
            # history. Verify the winning bytes and previous snapshot per race.
            races=np.evaluate("""async raw=>{
              const a=MioCivIndexedDBBackend.create({databaseName:'MioCiv-C22-CAS'}),
                    b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-C22-CAS'}),rows=[];
              try{
               await a.write(raw,{expectedRevision:0});
               for(let i=0;i<20;i++){
                const before=await a.read(),x=JSON.parse(raw),y=JSON.parse(raw);
                x.morale=40+i;y.morale=70+i;
                const ar=JSON.stringify(x),br=JSON.stringify(y);
                const r=await Promise.allSettled([a.write(ar,{expectedRevision:before.revision}),b.write(br,{expectedRevision:before.revision})]);
                const after=await a.read(),winner=r.findIndex(z=>z.status==='fulfilled');
                rows.push({index:i,before:before.revision,after:after.revision,winner,
                 fulfilled:r.filter(z=>z.status==='fulfilled').length,
                 stale:r.filter(z=>z.status==='rejected'&&z.reason.name==='StaleRevisionError').length,
                 winnerExact:after.current.raw===(winner===0?ar:br),
                 previousExact:after.previous?.raw===before.current.raw,
                 historyExact:JSON.stringify(JSON.parse(after.current.raw).narrativeMemories)===JSON.stringify(JSON.parse(raw).narrativeMemories)});
               }
               return rows;
              }finally{a.close();b.close()}
            }""",source_raw)
            c22(label+' twenty native CAS races each have one exact winner and intact previous history',
                len(races)==20 and all(x['fulfilled']==x['stale']==1 and x['after']==x['before']+1 and
                x['winnerExact'] and x['previousExact'] and x['historyExact'] for x in races))
            print('P052_B24_RESTORE_C2_2_CAS '+json.dumps({'build':label,'rows':races}),flush=True)
            results['cas']=[{k:v for k,v in x.items() if k!='winner'} for x in races]
            # Test receipt interruption for both historical and legacy inputs.
            for mode in ('history','legacy'):
                seed=json.loads(source_raw)
                if mode=='legacy':del seed['narrativeMemories']
                seeded=np.evaluate('x=>JSON.stringify(x)',seed)
                init="""if(!sessionStorage.getItem('c22Seeded')){
                    localStorage.setItem('miociv-v162-unified-pilot-local',RAW);
                    sessionStorage.setItem('c22Seeded','1');
                  }
                  const originalSet=Storage.prototype.setItem;
                  Storage.prototype.setItem=function(k,v){
                    if(k==='miociv.authoritative.indexeddb/1.0'&&!sessionStorage.getItem('c22ReceiptFailed')){
                     originalSet.call(sessionStorage,'c22ReceiptFailed','1');
                     throw new DOMException('C2.2 receipt quota','QuotaExceededError');
                    }
                    return originalSet.call(this,k,v);
                  };""".replace('RAW',json.dumps(seeded))
                mc=native_context(data,init);mp=native_page(mc)
                try:
                    mp.wait_for_function('window.MioCivShell?.status().gameRecovery && !MioCivOperations.status().busy')
                    durable=inspected(mp)
                    c22(label+' '+mode+' migration receipt fault preserves exact local source and committed payload',
                        mp.evaluate("sessionStorage.getItem('c22ReceiptFailed')==='1'") and
                        mp.evaluate("localStorage.getItem('miociv-v162-unified-pilot-local')")==seeded and
                        durable['revision']==1 and durable['raw']==seeded and
                        mp.evaluate('MioCivSaveManager.exportPersistedAsync()')==seeded)
                    mp.reload(wait_until='commit');mg=portable_ready(mp)
                    migrated=archive_state(mg,mp);mstate=json.loads(migrated['live']);mem=archive(mstate)
                    rev=revision(mp)
                    c22(label+' '+mode+' migration recovery is passive and exact',
                        exact(migrated) and mp.evaluate('MioCivSaveManager.status().authority.migrated') and
                        (rev==1 and migrated['authority']==seeded and mem==expected_history if mode=='history' else
                         rev==2 and mem['startedDay']==mem['asOfDay']==mstate['day'] and not mem['recent'] and not mem['fundamental'] and
                         mem.get('completeFromCreation') is not True and mstate['technologyProgress']['prime-abitazioni']['discovered'] is True))
                    mp.reload(wait_until='commit');mg=portable_ready(mp)
                    c22(label+' '+mode+' second boot does not repeat migration or normalization',
                        archive_state(mg,mp)==migrated and revision(mp)==rev and
                        mp.evaluate("localStorage.getItem('miociv-v162-unified-pilot-local')")==seeded)
                    results['migration_'+mode]={'raw':migrated['authority'],'revision':rev}
                    if mode=='history':
                        # Native metadata corruption: keep raw payload available.
                        mp.evaluate("""async()=>{await new Promise((yes,no)=>{
                          const req=indexedDB.open('MioCiv-Game-State');
                          req.onsuccess=()=>{const db=req.result,tx=db.transaction('snapshots','readwrite'),st=tx.objectStore('snapshots'),r=st.get('metadata');
                           r.onsuccess=()=>st.put({...r.result,revision:-1},'metadata');
                           tx.oncomplete=()=>{db.close();yes()};tx.onabort=()=>{db.close();no(tx.error)}};
                          req.onerror=()=>no(req.error);
                        })}""")
                        mp.reload(wait_until='commit')
                        mp.wait_for_function('window.MioCivShell?.status().gameRecovery && !MioCivOperations.status().busy')
                        c22(label+' malformed authoritative revision blocks boot without losing historical payload',
                            mp.frame(name='gameFrame').evaluate('S===null && SaveManager.status().blocked') and
                            mp.evaluate('MioCivSaveManager.exportPersistedAsync()')==migrated['authority'] and
                            inspected(mp)['revision']==-1)
                finally:mc.close()
            # Post-durable journal fault uses the same unique native seam as
            # SAVE-01C2.6c, only in the served test document.
            jc=native_context(data,interrupted=True);jp=native_page(jc);jg=portable_ready(jp)
            try:
                jg,jsource=native_seed(jg,jp)
                target=jp.evaluate('MioCivShell.portablePreview()')
                target['game']['morale']=69
                jrev=revision(jp);jp.evaluate('window.c22InterruptAfterGame=true')
                failed=portable_import(jp,target)
                persisted=jp.evaluate('MioCivSaveManager.exportPersistedAsync()');durable=inspected(jp)
                c22(label+' post-commit native journal fault retains pending plan and exact durable game',
                    failed is False and jp.evaluate('window.c22InterruptAfterGame===false && MioCivSaveManager.status().restoreFenced && MioCivRestoreRuntime.status().phase==="recovery"') and
                    json.loads(persisted)==target['game'] and durable['raw']==persisted and durable['revision']==jrev+1)
                jr=json.loads(jp.evaluate("""async()=>MioCivOperations.async('c22-journal-export',owner=>MioCivRestoreRuntime.exportJournal(
                   JSON.parse(document.getElementById('canonicalInitialProject').textContent).id,owner))"""))
                c22(label+' post-commit journal has complete exact before and after documents',
                    jr['phase']=='pending' and jr['game']['before']['raw']==jsource['authority'] and jr['game']['after']==persisted)
                jp.reload(wait_until='commit');jg=portable_ready(jp)
                recovered=archive_state(jg,jp);recovered_revision=revision(jp)
                c22(label+' native journal recovery preserves complete history and exact authority',
                    portable_exact(jg,jp,expected_history,target))
                jp.reload(wait_until='commit');jg=portable_ready(jp)
                c22(label+' native journal second reload leaves recovered document and revision unchanged',
                    archive_state(jg,jp)==recovered and revision(jp)==recovered_revision)
                print('P052_B24_RESTORE_C2_2_JOURNAL '+json.dumps({'build':label,'beforeRevision':jrev,
                    'durableRevision':durable['revision'],'recoveredRevision':recovered_revision,'before':raw_digest(jsource['authority']),
                    'after':raw_digest(persisted),'recovered':raw_digest(recovered['authority']),
                    'historyExact':raw_archive(recovered['authority'])==expected_history}),flush=True)
                results['journal']={'raw':recovered['authority'],'revision':recovered_revision}
            finally:jc.close()
            # Verification fault after actual authoritative commit.
            vc=native_context(data);vp=native_page(vc);vg=portable_ready(vp)
            try:
                vg,vsource=native_seed(vg,vp);before=snapshot(vg,vp);vrev=revision(vp)
                vp.evaluate("""()=>{window.c22VerifiedBase=MioCivSaveManager.backend();
                  window.c22Written=[];window.c22FailRead=false;
                  MioCivSaveManager.useAsyncAdapter({
                   async write(k,v){await c22VerifiedBase.write(k,v);c22Written.push(v);c22FailRead=true},
                   async read(k){if(c22FailRead)throw new DOMException('C2.2 verification interrupted','UnknownError');return c22VerifiedBase.read(k)}
                  })}""")
                vg.evaluate("""()=>OrdinaryCommands.run('c22-verification',()=> (function*(){S.morale=70;return yield* ordinarySaveFlow(true)})())""")
                vp.wait_for_function('!MioCivOperations.status().busy')
                written=vp.evaluate('window.c22Written');after=snapshot(vg,vp);vphysical=inspected(vp)
                c22(label+' verification failure leaves old live raw and exact new durable document',
                    len(written)==1 and after['live']==after['raw']==before['live'] and after['rng']==before['rng'] and
                    after['authority']==written[0]==vphysical['raw'] and vphysical['revision']==vrev+1 and
                    raw_archive(written[0])==expected_history and json.loads(written[0])['morale']==70 and
                    vp.evaluate('MioCivSaveManager.status().blocked'))
                emergency=vg.evaluate('SaveManager.emergency().raw')
                c22(label+' verification failure exposes exact full emergency history',emergency==written[0])
                vp.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
                c22(label+' retry after durable verification failure succeeds',vp.evaluate('MioCivSaveManager.retryAsync()'))
                vp.wait_for_function(READY);retried=snapshot(vg,vp)
                c22(label+' retry publishes exact durable bytes without revision or RNG increment',
                    exact(retried) and retried['authority']==written[0] and retried['rng']==before['rng'] and
                    revision(vp)==vphysical['revision'] and inspected(vp)['revision']==vphysical['revision'])
                vp.reload(wait_until='commit');vg=portable_ready(vp)
                c22(label+' verification recovery reload preserves exact history and revision',
                    exact(archive_state(vg,vp)) and archive_state(vg,vp)['authority']==written[0] and revision(vp)==vphysical['revision'])
                print('P052_B24_RESTORE_C2_2_VERIFICATION '+json.dumps({'build':label,'beforeRevision':vrev,
                    'durableRevision':vphysical['revision'],'retryRevision':revision(vp),'before':raw_digest(before['authority']),
                    'durable':raw_digest(written[0]),'emergencyExact':emergency==written[0],'rngExact':retried['rng']==before['rng']}),flush=True)
                results['verification']={'raw':written[0],'revision':vphysical['revision']}
            finally:vc.close()
            # Keep a real native transaction active after put(current).
            # Capture its exact attempted payload before closing the page.
            xc2=native_context(data);xp2=native_page(xc2);xg2=portable_ready(xp2)
            try:
                xg2,xsource=native_seed(xg2,xp2);xrev=revision(xp2)
                xp2.evaluate("""()=>{window.c22KeepAlive=true;window.c22CloseStarted=false;window.c22Attempt=null;
                  const put=IDBObjectStore.prototype.put;
                  IDBObjectStore.prototype.put=function(v,k){
                   const req=put.call(this,v,k);
                   if(this.transaction.db.name==='MioCiv-Game-State'&&k==='current'){
                    const store=this;
                    req.addEventListener('success',()=>{c22Attempt=v.raw;c22CloseStarted=true;
                     const ping=()=>{const r=store.get('metadata');r.onsuccess=()=>{if(c22KeepAlive)ping()}};
                     ping()})
                   }
                   return req;
                  };
                  const game=document.getElementById('gameFrame').contentWindow;
                  game.eval("window.c22CloseCandidate=OrdinaryCommands.run('c22-close',()=> (function*(){S.morale=72;return yield* ordinarySaveFlow(true)})()).catch(()=>false)");
                }""")
                xp2.wait_for_function('window.c22CloseStarted && MioCivOperations.status().busy')
                attempted=xp2.evaluate('window.c22Attempt')
                c22(label+' physical close fixture reached native current put with complete candidate',
                    raw_archive(attempted)==expected_history and json.loads(attempted)['morale']==72)
                xp2.close()
                xp3=native_page(xc2);xg3=portable_ready(xp3)
                reopened=archive_state(xg3,xp3);xafter=revision(xp3)
                c22(label+' actual page close permits only exact old or exact complete new document and matching revision',
                    exact(reopened) and ((reopened['authority']==xsource['authority'] and xafter==xrev) or
                    (reopened['authority']==attempted and xafter==xrev+1)) and raw_archive(reopened['authority'])==expected_history and
                    xg3.evaluate('!SaveManager.status().blocked && S.speed===0'))
                print('P052_B24_RESTORE_C2_2_CLOSE '+json.dumps({'build':label,'beforeRevision':xrev,'afterRevision':xafter,
                    'before':raw_digest(xsource['authority']),'attempted':raw_digest(attempted),'after':raw_digest(reopened['authority']),
                    'outcome':'old' if reopened['authority']==xsource['authority'] else 'new'}),flush=True)
                results['close']={'before':raw_digest(xsource['authority']),'attempted':raw_digest(attempted),'oldRevision':xrev}
            finally:xc2.close()
            native_results[label]=results
        finally:nc.close()
    # CAS winner and old/new outcome on physical close are intentionally
    # nondeterministic; each outcome is independently gated, and compare
    # deterministic inputs and post-recovery documents across builds.
    c22('native recovery full-state differential and equivalent native contracts',native_results['baseline']==native_results['candidate'])
    c22('no uncaught page errors in native recovery C2.2',not errors)
    print('P052_B24_RESTORE_C2_2_PASS '+json.dumps({'checks':native_checks,
       'scope':'SAVE-01C2.6 native fault boundaries with real historical payload, 20 CAS races per build, receipt and metadata, journal, verification retry and physical page closure; not power-loss hardware test'}),flush=True)
    # C3 GUIDED-IMPORT-01: use canonical catalog events and the actual
    # shell generator. Export scenarioSave explicitly (nonenumerable on the
    # report); never hand-create a testScenario marker or fabricate a memory.
    guided_checks=[];guided_failures=[];guided_results={}
    def g3(name,condition):
        (guided_checks if condition else guided_failures).append(name)
        print(('PASS' if condition else 'FAIL')+' B24C3 '+name,flush=True)
    def guided_source(g,p,diverge=False,incomplete=False):
        seed=json.loads(json.dumps(historical))
        seed['unifiedCatalog']=p.evaluate('MioCivShell.exportProject().events')
        seed['narrativeMemories']['completeFromCreation']=True
        # The source contains real producer rows. Provenance flag is the
        # explicit controlled continuity boundary already used in C1.
        assert seed['pending'] is None and not seed['expeditionReports']
        if diverge:
            e=next(e for e in seed['unifiedCatalog']['events'] if e['id']=='resoconto-spedizione')
            e['title']+=' · C3 fixture catalog divergence'
        if incomplete:
            seed['unifiedCatalog']['events']=[e for e in seed['unifiedCatalog']['events'] if e['id']!='governo-riconoscimento']
        reset(g,seed)
        return snapshot(g,p)
    def generated(g,p,event_id,pre):
        record_writes(p)
        result=p.evaluate("""async id=>{
          const report=await MioCivShell.testEvent(id,'guided');
          const scenario=report.scenarioSave;
          return {report,fixture:scenario?JSON.parse(JSON.stringify(scenario)):null,
            nonenumerable:!!scenario&&!Object.keys(report).includes('scenarioSave')};
        }""",event_id)
        p.wait_for_function(READY)
        writes=p.evaluate('window.b24c1Writes')
        p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        after=snapshot(g,p);fixture=result['fixture'];report=result['report']
        g3('G01 '+event_id+' '+current_label+' generator isolation and real export payload',
            equal_snapshot(pre,after) and not writes and result['nonenumerable'] and
            fixture is not None and report['supported'] is True and fixture['testScenario']['synthetic'] is True and
            fixture['testScenario']['eventId']==event_id and fixture['testScenario']['sourceDay']==json.loads(pre['live'])['day'] and
            fixture['pending'] is None and event_id not in fixture['eventLab']['ledger'] and
            archive(fixture)==archive(json.loads(pre['live'])) and len(fixture['unifiedCatalog']['events'])==len(json.loads(pre['live'])['unifiedCatalog']['events']))
        print('P052_B24_RESTORE_C3_GENERATED '+json.dumps({'build':current_label,'id':event_id,
            'activated':report.get('activated'),'supported':report.get('supported'),'reason':report.get('reason'),
            'conditions':report.get('initialConditions'),'schedule':report.get('schedule'),'adjustments':report.get('syntheticAdjustments'),
            'source':raw_digest(pre['raw']),'fixture':raw_digest(json.dumps(fixture,ensure_ascii=False,separators=(',',':'))),
            'archive':archive(fixture) if fixture else None,'writes':len(writes)}),flush=True)
        return fixture,report
    def expected_guided_archive(fixture):
        result=json.loads(json.dumps(archive(fixture)))
        if result.get('completeFromCreation') is True:result['completeFromCreation']=False
        return result
    def guided_settled(p):
        p.wait_for_function(READY);p.wait_for_timeout(250);p.wait_for_function(READY)
        synced=p.evaluate('MioCivShell.syncAsync()')
        p.wait_for_function(READY)
        return synced
    def guided_observation(g,p,event_id,pre,fixture,outcome,writes):
        after=snapshot(g,p);state=json.loads(after['live'])
        row=state['eventLab']['ledger'].get(event_id)
        info={'build':current_label,'id':event_id,'outcome':outcome,'scenario':state.get('testScenario'),
          'pending':state.get('pending'),'ledger':row,'catalogEvents':len(state['unifiedCatalog']['events']),
          'writes':[raw_digest(x) for x in writes],'final':raw_digest(after['authority']),
          'historyExact':archive(state)==expected_guided_archive(fixture),'exact':exact(after),
          'rngBefore':pre['rng'],'rngAfter':after['rng']}
        print('P052_B24_RESTORE_C3_IMPORT '+json.dumps(info),flush=True)
        return after,state,row
    # Actual catalog: via-forza (decision with a social effect), tutorial
    # chronicle (no pending), known technology notice (passive discovery),
    # and ceramica not yet known (negative). Foundation is a distinct
    # paired institutional contract: audit it independently.
    cases=[('decision','via-forza'),('chronicle','tutorial-iniziale'),
           ('discovery','scoperta-prime-abitazioni'),('negative','scoperta-ceramica'),
           ('institution','governo-fondazione'),('incomplete','governo-fondazione'),
           ('acquisition','conservazione-consolidamento-essiccazione')]
    for current_label,data in [('baseline',BASE),('candidate',HTML)]:
        results={}
        for kind,event_id in cases:
            gc3,gp3,gg3=boot(data)
            try:
                pre=guided_source(gg3,gp3,diverge=True,incomplete=kind=='incomplete')
                fixture,report=generated(gg3,gp3,event_id,pre)
                if fixture is None:raise AssertionError('generator omitted scenarioSave')
                desired=kind not in ('negative','incomplete')
                g3('G06 '+current_label+' '+kind+' generator expected eligibility',
                    report.get('activated') is desired)
                # Historical BASE retains the demonstrated foundation defect.
                # It is an explicit negative control, never a weakened
                # candidate assertion.
                expected_activation=desired and not (kind=='institution' and current_label=='baseline')
                # The input is the actual generated object, not a reconstruction.
                trace_writes(gp3)
                outcome=import_actual(gg3,fixture)
                synced=guided_settled(gp3)
                writes=gp3.evaluate('window.b24c1Writes')
                gp3.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
                after,state,row=guided_observation(gg3,gp3,event_id,pre,fixture,outcome,writes)
                status=state.get('testScenario',{}).get('status')
                g3('G02/G03/G06 '+current_label+' '+kind+' activated status and exact synthetic history',
                    outcome=={'ok':True,'inputExact':True} and exact(after) and
                    status==('target-activated' if expected_activation else 'target-not-eligible') and
                    archive(state)==expected_guided_archive(fixture))
                # Both builds preserve decision catalogs while pending. For
                # no-pending reconciliation, historical BASE is diagnostic:
                # do not require one write from the known pre-FIX-01 baseline.
                if current_label=='candidate':
                    g3('G02/G03 '+kind+' candidate one exact authoritative import write',writes==[after['raw']])
                if kind=='institution' and current_label=='baseline':
                    g3('F05 historical baseline reproduces institutional activation defect',
                        status=='target-not-eligible' and row is None and state['pending'] is None and exact(after))
                elif kind in ('decision','institution'):
                    pending=state.get('pending') or {}
                    g3('G02 '+current_label+' '+kind+' pending and ledger agree, catalog protected',
                        pending.get('kind')=='registry-lab' and pending.get('eventId')==event_id and
                        row is not None and row.get('status')=='pending' and row.get('key')==pending.get('occurrenceKey') and
                        state['unifiedCatalog']==fixture['unifiedCatalog'] and synced is False and writes==[after['raw']])
                    if pending.get('eventId')==event_id:
                        # Commit a real first available choice; no manual
                        # ledger mutation. For foundation the canonical
                        # chain may legitimately open a follow-up decision.
                        choice=gg3.evaluate("""async()=>{const p=S.pending,c=EventLab.event(p).choices[0];
                          const result=await EventLab.commitAsync(p,0,c);
                          return {ok:result.ok,committed:result.committed}}""")
                        gp3.wait_for_function(READY)
                        resolved=snapshot(gg3,gp3);resolved_state=json.loads(resolved['live'])
                        ledger=resolved_state['eventLab']['ledger'][event_id]
                        g3('G02 '+current_label+' '+kind+' real choice resolves once with no artificial memory',
                            choice['ok'] and exact(resolved) and ledger['status']=='done' and len(ledger['history'])==1 and
                            archive(resolved_state)==expected_guided_archive(fixture))
                        results[kind+'_choice']={k:resolved[k] for k in ('live','raw','authority','rng')}
                        if kind=='institution':
                            # Real follow-up target with the canonical pair
                            # restored. Do not assign pending/ledger by hand.
                            follow=gg3.evaluate("""async()=>{const id='governo-riconoscimento';
                              if(S.pending?.eventId===id)return true;
                              return await EventLab.evaluateNowAsync(id,{id})}""")
                            gp3.wait_for_function(READY)
                            fsnap=snapshot(gg3,gp3);fst=json.loads(fsnap['live']);pend=fst.get('pending') or {}
                            fl=fst['eventLab']['ledger'].get('governo-riconoscimento') or {}
                            g3('F06 candidate real recognition follows foundation and preserves archive',
                                follow and exact(fsnap) and pend.get('eventId')=='governo-riconoscimento' and
                                pend.get('kind')=='registry-lab' and fl.get('status')=='pending' and
                                fl.get('key')==pend.get('occurrenceKey') and archive(fst)==expected_guided_archive(fixture))
                            if pend.get('eventId')=='governo-riconoscimento':
                                follow_choice=gg3.evaluate("""async()=>{const p=S.pending,e=EventLab.state().pack.drafts.find(x=>x.id===p.eventId);
                                  const choice=EventLab.availableChoices(e,p)[0];
                                  if(!choice)return {ok:false};
                                  return await EventLab.commitAsync(p,0,[choice.label,'',choice.id,null])}""")
                                gp3.wait_for_function(READY)
                                end=snapshot(gg3,gp3);st=json.loads(end['live'])
                                g3('F06 candidate recognition resolves once with no artificial memory',
                                    follow_choice['ok'] and exact(end) and st['pending'] is None and
                                    all(st['eventLab']['ledger'][id]['status']=='done' and len(st['eventLab']['ledger'][id]['history'])==1
                                        for id in ('governo-fondazione','governo-riconoscimento')) and
                                    archive(st)==expected_guided_archive(fixture))
                                results['institution_recognition']={k:end[k] for k in ('live','raw','authority','rng')}
                            print('P052_B24_RESTORE_C3_INSTITUTION '+json.dumps({'build':current_label,'activated':follow,
                                'pending':pend,'ledger':fl,'historyExact':archive(fst)==expected_guided_archive(fixture)}),flush=True)
                elif kind=='chronicle':
                    g3('G03 '+current_label+' chronicle real ledger and restored editor catalog without pending',
                        state['pending'] is None and row is not None and
                        state['unifiedCatalog']==gp3.evaluate('MioCivShell.exportProject().events'))
                    g3('G03 '+current_label+' chronicle completion recorded once',
                        row is not None and row.get('status')=='done' and len(row.get('history',[]))==1)
                elif kind in ('discovery','acquisition'):
                    pending=state.get('pending') or {}
                    g3('F01 '+current_label+' '+kind+' valid discovery pending and protected catalog',
                        pending.get('kind')=='registry-discovery' and pending.get('eventId')==event_id and
                        row is not None and row.get('status')=='pending' and row.get('key')==pending.get('occurrenceKey') and
                        state['unifiedCatalog']==fixture['unifiedCatalog'] and synced is False and writes==[after['raw']] and
                        gg3.evaluate('EventLab.informationValid(S,S.pending)'))
                    if kind=='acquisition':
                        g3('F09 '+current_label+' actual synthetic discovery acquires new technology without new memory',
                            not fixture.get('technologyProgress',{}).get('essiccazione',{}).get('discovered',False) and
                            state.get('technologyProgress',{}).get('essiccazione',{}).get('discovered') is True and
                            archive(state)==expected_guided_archive(fixture))
                    if pending.get('eventId')==event_id:
                        ack=gg3.evaluate('acknowledgeDiscoveryAsync()')
                        gp3.wait_for_function(READY);guided_settled(gp3)
                        done=snapshot(gg3,gp3);ds=json.loads(done['live']);dl=ds['eventLab']['ledger'].get(event_id) or {}
                        g3('F02/F03 '+current_label+' '+kind+' actual acknowledgement closes ledger once without acquisition duplication',
                            ack and exact(done) and ds['pending'] is None and dl.get('status')=='done' and
                            len(dl.get('history',[]))==1 and ds['technologyProgress']==state['technologyProgress'] and
                            archive(ds)==expected_guided_archive(fixture) and done['rng']==after['rng'] and
                            ds['unifiedCatalog']==gp3.evaluate('MioCivShell.exportProject().events'))
                        print('P052_B24_RESTORE_C3_DISCOVERY_ALIGN '+json.dumps({'build':current_label,'id':event_id,
                            'beforePending':pending,'afterLedger':dl,'ack':ack,'historyExact':archive(ds)==expected_guided_archive(fixture),
                            'technologyExact':ds['technologyProgress']==state['technologyProgress']}),flush=True)
                        results[kind+'_ack']={k:done[k] for k in ('live','raw','authority','rng')}
                else:
                    g3('G06 '+current_label+' '+kind+' negative target has no ledger or pending',
                        row is None and state['pending'] is None)
                    if kind=='incomplete':
                        g3('F08 '+current_label+' incomplete institutional pair rejected without fabricated recognition',
                            not any(e['id']=='governo-riconoscimento' for e in fixture['unifiedCatalog']['events']) and
                            report.get('activated') is False and status=='target-not-eligible' and
                            'governo-riconoscimento' not in state['eventLab']['ledger'] and archive(state)==expected_guided_archive(fixture))
                results[kind]={k:after[k] for k in ('live','raw','authority','rng')}
                # Repeat the successful real chronicle in a fresh context
                # to exercise the exact complete emergency of a guided
                # activation. Candidate single-commit is the required gate.
                if kind=='chronicle' and current_label=='candidate':
                    fc3,fp3,fg3=boot(HTML)
                    try:
                        fpre=guided_source(fg3,fp3,diverge=True)
                        trace_writes(fp3,1)
                        failed=import_actual(fg3,fixture)
                        fp3.wait_for_function('!MioCivOperations.status().busy')
                        fobs=snapshot(fg3,fp3);entries=fp3.evaluate('window.b24c1Trace')
                        emergency=fg3.evaluate('SaveManager.emergency()?.raw ?? null')
                        g3('G04 activated import quota preserves original and full exact emergency',
                            failed=={'ok':False,'inputExact':True} and all(fpre[k]==fobs[k] for k in ('live','raw','authority')) and
                            len(entries)==1 and not entries[0]['committed'] and entries[0]['error']['name']=='QuotaExceededError' and
                            emergency==entries[0]['raw']==after['raw'] and fobs['status']['blocked'])
                        fp3.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
                        retried=fp3.evaluate('MioCivSaveManager.retryAsync()')
                        guided_settled(fp3);recovered=snapshot(fg3,fp3)
                        g3('G04 retry publishes activated exact emergency without new RNG draw',
                            retried and exact(recovered) and recovered['raw']==emergency and recovered['rng']==fobs['rng'])
                        fp3.reload(wait_until='commit');fg3=portable_ready(fp3)
                        reloaded=archive_state(fg3,fp3)
                        g3('G04 reload preserves activated result and history',
                            exact(reloaded) and raw_archive(reloaded['authority'])==expected_guided_archive(fixture) and
                            json.loads(reloaded['authority'])['testScenario']['status']=='target-activated')
                        print('P052_B24_RESTORE_C3_QUOTA '+json.dumps({'outcome':failed,
                            'before':raw_digest(fpre['raw']),'afterFailure':raw_digest(fobs['authority']),
                            'emergency':raw_digest(emergency),'retry':raw_digest(recovered['authority']),
                            'reload':raw_digest(reloaded['authority']),'rngRetryExact':recovered['rng']==fobs['rng']}),flush=True)
                    finally:fc3.close()
                if kind=='chronicle':
                    # The portable path is intentionally passive, unlike
                    # GameInitialization.importGame. Use preactivation fixture.
                    pc3,pp3,pg3=boot(data)
                    try:
                        guided_source(pg3,pp3)
                        pack=pp3.evaluate('MioCivShell.portablePreview()')
                        pack['game']=json.loads(json.dumps(fixture))
                        # Match the portable editor catalog to the actual fixture.
                        pack['project']['events']=fixture['unifiedCatalog']
                        pg3=restore_and_reload(pp3,pack)
                        restored=archive_state(pg3,pp3);rs=json.loads(restored['authority'])
                        g3('G05 '+current_label+' portable guided fixture boots passively without autoactivation',
                            exact(restored) and archive(rs)==expected_guided_archive(fixture) and
                            rs['testScenario']['synthetic'] is True and
                            rs['testScenario'].get('status') not in ('target-activated','target-not-eligible') and
                            event_id not in rs['eventLab']['ledger'] and rs['pending'] is None and
                            rs['unifiedCatalog']==fixture['unifiedCatalog'])
                        results['portable']=restored
                    finally:pc3.close()
            except Exception as e:
                guided_failures.append(current_label+' '+kind+' exception')
                print('P052_B24_RESTORE_C3_PROBE_ERROR '+json.dumps({'build':current_label,'kind':kind,'id':event_id,'error':str(e)}),flush=True)
            finally:gc3.close()
        guided_results[current_label]=results
    # All observations are collected before the gate. Baseline is retained
    # as a negative control for the already diagnosed two-write path.
    for name in sorted(set(guided_results['baseline'])|set(guided_results['candidate'])):
        if name in ('institution','institution_choice','institution_recognition'):
            continue # Explicit baseline negative and candidate positive gates above.
        g3('G06 '+name+' full-state differential',
            name in guided_results['baseline'] and name in guided_results['candidate'] and
            guided_results['baseline'][name]==guided_results['candidate'][name])
    g3('F05/F06 institutional control and candidate complete chain both exercised',
        'institution' in guided_results['baseline'] and 'institution' in guided_results['candidate'] and
        'institution_choice' in guided_results['candidate'] and 'institution_recognition' in guided_results['candidate'] and
        'institution_choice' not in guided_results['baseline'])
    g3('F09 acquisition acknowledgement exercised in both builds',
        'acquisition_ack' in guided_results['baseline'] and 'acquisition_ack' in guided_results['candidate'])
    g3('G06 no uncaught page errors',not errors)
    print('P052_B24_RESTORE_C3_SUMMARY '+json.dumps({'passed':guided_checks,'failed':guided_failures,
       'scope':'real guided generator/export object, canonical decision/chronicle/discovery/negative/foundation, authority faults and passive portable boot; not natural progression'}),flush=True)
    assert not guided_failures,'C3 GUIDED-IMPORT-01 failures: '+repr(guided_failures)
    print('P052_B24_RESTORE_C3_PASS '+json.dumps({'checks':guided_checks}),flush=True)
    print('P052_B24_RESTORE_C3_FIX01_PASS '+json.dumps({'checks':guided_checks,'scope':'institutional target-only activation with paired validation, discovery pending and real acknowledgement, incomplete pair negative, actual synthetic acquisition and prior gates'}),flush=True)
    rb.close();rc.close();sc.close()
    xb.close();xc.close()
    db.close();dc.close()
    bc.close();cc.close();browser.close()
print('P052_B23A_BROWSER_PASS '+json.dumps({'checks':checks,'pageErrors':errors,'scope':'actual ordinary and special return producers, controlled last-step and legacy fixtures, tickAsync; not natural campaign or sync compatibility'}),flush=True)
