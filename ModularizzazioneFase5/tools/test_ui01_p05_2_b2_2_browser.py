#!/usr/bin/env python3
"""B2.2 actual controllers, prepared legacy pending decisions, native/registry aliases and SAVE-01."""
import hashlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
m,HTML=compile_html()
BASE=(ROOT/'dist/MioCiv_UI01_P05_2_B2_1_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='4ecd81c27d073de3c04107f07230475ba791c855c45f7fa337b3d54a7e00b1df'
assert hashlib.sha256(HTML).hexdigest()==m['release_sha256'] and HTML==(ROOT/m['output']).read_bytes()
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
checks=[];errors=[]
def check(name,value):
    assert value,name
    checks.append(name);print('PASS',name,flush=True)
def operational(s):
    assert 'narrativeMemories' in s
    return {k:v for k,v in s.items() if k!='narrativeMemories'}
def memory(g):
    return g.evaluate("()=>structuredClone(S.narrativeMemories)")
def ids(g):
    return [r['eventId'] for r in memory(g)['fundamental']]
def snapshot(g):
    return g.evaluate("()=>({live:structuredClone(S),raw:JSON.parse(SaveManager.readRaw()),rng:structuredClone(window.b22Rng)})")
def world_snapshot(g):
    return g.evaluate("""()=>({defs:structuredClone(REGION_DEFS),model:structuredClone(EXCEL_REGION_MODEL.regions),fauna:structuredClone(EXCEL_FAUNA_MODEL.initialPopulations),hazard:structuredClone(REGION_HAZARD)})""")
def assert_world(g):
    s=g.evaluate("()=>({world:structuredClone(S.world),regions:Object.keys(S.regions),selected:ui.selected})")
    w=s['world']; installed=world_snapshot(g)
    expected_ids=[d['id'] for d in w['defs']]
    assert len(expected_ids)==len(set(expected_ids))
    assert set(expected_ids)==set(s['regions'])==set(w['model'])
    assert [d['id'] for d in installed['defs']]==expected_ids
    assert installed['model']==w['model'] and installed['fauna']==w['faunaInitial'] and installed['hazard']==w['hazard']
    # WorldGen.install deliberately scales the displayed geography. Preserve all
    # other definition fields, check scaled centres and polygon independently.
    factor=1.55; scale=2 if w.get('visualScale')==2 else 1
    for original,actual in zip(w['defs'],installed['defs']):
        assert {k:v for k,v in original.items() if k not in ('cx','cy','polygon')}=={k:v for k,v in actual.items() if k not in ('cx','cy','polygon')}
        assert abs(actual['cx']-original['cx']/scale*factor)<1e-8
        assert abs(actual['cy']-original['cy']/scale)<1e-8
        points=[tuple(map(float,p.split(','))) for p in original['polygon'].split()]
        observed=[tuple(map(float,p.split(','))) for p in actual['polygon'].split()]
        assert len(points)==len(observed)
        for (x,y),(ax,ay) in zip(points,observed):
            # Two canonical rounding steps for legacy visualScale=2.
            assert abs(ax-x/scale*factor)<=.013 and abs(ay-y/scale)<=.006
    assert s['selected'] in expected_ids
    return installed
def native(g,choice):
    assert_world(g)
    return g.evaluate("""async choice=>{const ev=pendingEventData(),i=ev.choices.findIndex(c=>c[2]===choice);if(i<0)throw Error('choice absent '+choice);return await resolveEventAsync(i)}""",choice)
def digest(raw):
    return hashlib.sha256(raw.encode('utf-8')).hexdigest() if isinstance(raw,str) else None

def differences(a,b):
    # Compare complete documents, including narrativeMemories, not projections.
    # Record every path; keep only small scalar samples in logs.
    paths=[];missing=object()
    def sample(x):
        if x is missing:return '<missing>'
        if isinstance(x,(dict,list)):return {'type':type(x).__name__,'length':len(x)}
        return x[:240] if isinstance(x,str) else x
    def walk(x,y,path):
        if type(x) is type(y) and x==y:return
        if isinstance(x,dict) and isinstance(y,dict):
            for k in sorted(x.keys()|y.keys()):walk(x.get(k,missing),y.get(k,missing),path+'/'+k.replace('~','~0').replace('/','~1'))
        elif isinstance(x,list) and isinstance(y,list):
            for i in range(max(len(x),len(y))):walk(x[i] if i<len(x) else missing,y[i] if i<len(y) else missing,path+'/'+str(i))
        else:paths.append({'path':path or '/', 'before':sample(x),'after':sample(y)})
    walk(a,b,'')
    return {'count':len(paths),'paths':[v['path'] for v in paths],'samples':paths[:30]}

def diagnostic_native_failure(g,p,label):
    # Real SAVE-01 public seams only. The adapter throws BEFORE any write.
    # Read actual IndexedDB as well as the manager's cached last-good raw.
    assert_world(g)
    pre=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:structuredClone(window.b22Rng),status:SaveManager.status()})""")
    pre['authority']=p.evaluate('MioCivSaveManager.exportPersistedAsync()')
    p.evaluate("""()=>{const b=MioCivSaveManager.backend();window.b22FailureWrites=[];MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async(k,raw)=>{window.b22FailureWrites.push({key:k,raw});throw new DOMException('B2.2 controlled failure','QuotaExceededError')}})}""")
    result=None;error=None
    try:
        # Same presentation and controller sequence as native(); capture only
        # the intermediate state, outside S, to identify any pre-commit mutation.
        result=g.evaluate("""async choice=>{window.b22Presentation=null;const ev=pendingEventData(),i=ev.choices.findIndex(c=>c[2]===choice);window.b22Presentation={live:JSON.stringify(S),rng:structuredClone(window.b22Rng)};if(i<0)throw Error('choice absent '+choice);return await resolveEventAsync(i)}""",'chief')
    except Exception as exc:error=str(exc)
    post=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:structuredClone(window.b22Rng),status:SaveManager.status(),presentation:window.b22Presentation??null,emergency:(()=>{try{return SaveManager.emergency().raw}catch(e){return null}})()})""")
    writes=p.evaluate('window.b22FailureWrites')
    authority_error=None
    try:post['authority']=p.evaluate('MioCivSaveManager.exportPersistedAsync()')
    except Exception as exc:post['authority']=None;authority_error=str(exc)
    attempted=writes[-1]['raw'] if writes else None
    emergency=json.loads(post['emergency']) if post['emergency'] else None
    presentation=post['presentation']
    def diffraw(x,y):
        return differences(json.loads(x),json.loads(y)) if isinstance(x,str) and isinstance(y,str) else None
    data={'build':label,'result':result,'controllerError':error,
          'blocked':post['status']['blocked'],'liveExact':post['live']==pre['live'],'rawExact':post['raw']==pre['raw'],
          'indexedDBExact':post['authority']==pre['authority'] and authority_error is None,
          'beforeRawMatchesIndexedDB':pre['raw']==pre['authority'],'afterRawMatchesIndexedDB':post['raw']==post['authority'],
          'authorityReadError':authority_error,'rngBefore':pre['rng'],'rngAfter':post['rng'],
          'attemptedWrites':len(writes),'writeKeys':[x['key'] for x in writes],
          'backend':post['status']['backend'],'lastWrite':post['status']['lastWrite'],
          'recoveryKind':post['status']['recoveryKind'],'recoverable':post['status']['recoverable'],
          'newDiagnostics':post['status']['diagnostics'][-1:] if post['status']['diagnostics'] else [],
          'preHashes':{k:digest(pre[k]) for k in ('live','raw','authority')},
          'postHashes':{k:digest(post[k]) for k in ('live','raw','authority','emergency')},
          'attemptedHash':digest(attempted),
          'presentationDiff':diffraw(pre['live'],presentation['live']) if presentation else None,
          'liveDiff':diffraw(pre['live'],post['live']),'rawDiff':diffraw(pre['raw'],post['raw']),
          'authorityDiff':diffraw(pre['authority'],post['authority']),
          'emergencyDiff':diffraw(pre['live'],post['emergency']),
          'emergencyMatchesAttempt':attempted is not None and attempted==post['emergency'],
          'emergencyInstitution':emergency.get('social',{}).get('institution') if emergency else None,
          'emergencyPending':emergency.get('pending') if emergency else None,
          'emergencyArchive':emergency.get('narrativeMemories') if emergency else None}
    print('P052_B22_ROLLBACK_DIAGNOSTIC '+json.dumps(data,ensure_ascii=False),flush=True)
    return pre,post,data

def reload_snapshot(g,p):
    x=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),status:SaveManager.status(),
        emergency:(()=>{try{return SaveManager.emergency().raw}catch(e){return null}})()})""")
    x['authority']=p.evaluate('MioCivSaveManager.exportPersistedAsync()')
    return x

def reload_view(raw):
    if not isinstance(raw,str):return None
    s=json.loads(raw)
    return {'sha256':digest(raw),'pending':s.get('pending'),'legacyPending':s.get('legacyPendingToResolve'),
            'day':s.get('day'),'institution':s.get('social',{}).get('institution'),
            'selectionFlag':s.get('social',{}).get('formative',{}).get('institutionSelection'),
            'archive':s.get('narrativeMemories')}

def describe_reload(x):
    return {**{k:reload_view(x[k]) for k in ('live','raw','authority','emergency')},
            'liveExactRaw':x['live']==x['raw'],'rawExactAuthority':x['raw']==x['authority'],
            'backend':x['status']['backend'],'blocked':x['status']['blocked']}

def diagnose_normalize(g,raw):
    # Execute the real normalizer only on a detached copy, with canonical world
    # restoration, exactly as loadAsync does. No runtime patch or storage write.
    return g.evaluate("""raw=>{const before=JSON.stringify(S),r0=SaveManager.readRaw(),rng0=structuredClone(window.b22Rng);
      const candidate=JSON.parse(raw);
      const normalized=GameInitialization.withWorld(()=>normalizeSave(candidate));
      window.parent.MioCivPortableV4.checkGame(normalized);
      const normalizedRaw=JSON.stringify(normalized);
      const settled=structuredClone(normalized);
      const socialBefore=JSON.stringify(settled.social),archiveBefore=JSON.stringify(settled.narrativeMemories);
      GameInitialization.withCandidate(settled,()=>settleLegacyPending());
      return {normalized:normalizedRaw,settled:JSON.stringify(settled),
       settleSocialExact:socialBefore===JSON.stringify(settled.social),
       settleArchiveExact:archiveBefore===JSON.stringify(settled.narrativeMemories),
       liveExact:before===JSON.stringify(S),rawExact:r0===SaveManager.readRaw(),
       rngExact:JSON.stringify(rng0)===JSON.stringify(window.b22Rng)};
    }""",raw)

def diagnose_retry_preparation(g,raw):
    # Reproduce the exact canonical prepareRecovery transformation on a copy:
    # speed=0 then GameInitialization.withCandidate(... MetricsEngine.capture()).
    # No actual retry, storage write, RNG patch or normalization in this probe.
    return g.evaluate("""raw=>{const before=JSON.stringify(S),r0=SaveManager.readRaw(),rng0=structuredClone(window.b22Rng);
      const candidate=JSON.parse(raw);
      candidate.speed=0;
      const paused=JSON.stringify(candidate);
      GameInitialization.withCandidate(candidate,()=>MetricsEngine.capture());
      const prepared=JSON.stringify(candidate);
      const rng1=structuredClone(window.b22Rng);
      GameInitialization.withCandidate(candidate,()=>MetricsEngine.capture());
      return {paused,prepared,repeated:JSON.stringify(candidate),
        liveExact:before===JSON.stringify(S),rawExact:r0===SaveManager.readRaw(),
        rngBefore:rng0,rngAfterFirst:rng1,rngAfterSecond:structuredClone(window.b22Rng)};
    }""",raw)

def diagnostic_native_reload(g,p,label):
    report={'build':label};pre=None;after=None;reloaded=None;normalized=None
    frame=g
    try:
        assert_world(g)
        pre=reload_snapshot(g,p)
        report['beforeRetry']=describe_reload(pre)
        report['rngBeforeRetry']=g.evaluate('structuredClone(window.b22Rng)')
        try:
            prepared=diagnose_retry_preparation(g,pre['emergency'])
            report['retryPreparation']={k:v for k,v in prepared.items() if k not in ('paused','prepared','repeated')}
            report['retryPreparation']['pauseDiff']=differences(json.loads(pre['emergency']),json.loads(prepared['paused']))
            report['retryPreparation']['captureDiff']=differences(json.loads(prepared['paused']),json.loads(prepared['prepared']))
            report['retryPreparation']['secondCaptureDiff']=differences(json.loads(prepared['prepared']),json.loads(prepared['repeated']))
            report['retryPreparation']['idempotent']=prepared['prepared']==prepared['repeated']
            report['retryPreparation']['preparedHash']=digest(prepared['prepared'])
            report['retryPreparation']['authorityUnchangedByProbe']=p.evaluate('MioCivSaveManager.exportPersistedAsync()')==pre['authority']
        except Exception as exc:
            prepared=None
            report['retryPreparationError']=str(exc)
        p.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        report['retryResult']=p.evaluate('MioCivSaveManager.retryAsync()')
        after=reload_snapshot(g,p)
        report['afterRetry']=describe_reload(after)
        report['authorityMatchesEmergency']=after['authority']==pre['emergency']
        report['rawMatchesEmergency']=after['raw']==pre['emergency']
        report['liveMatchesEmergency']=after['live']==pre['emergency']
        report['rngAfterRetry']=g.evaluate('structuredClone(window.b22Rng)')
        report['retryDiff']=differences(json.loads(pre['emergency']),json.loads(after['authority']))
        report['retryOnlySpeedOrMetrics']=all(path=='/speed' or path=='/metrics' or path.startswith('/metrics/') for path in report['retryDiff']['paths'])
        if prepared:
            report['retryMatchesPreparation']=after['authority']==prepared['prepared']
            report['retryDiffFromPreparation']=differences(json.loads(prepared['prepared']),json.loads(after['authority']))
        # Print evidence immediately, including any unexpected path.
        print('NR06_RETRY_PREPARATION '+json.dumps({k:v for k,v in report.items() if k in ('build','retryPreparation','retryPreparationError','rngBeforeRetry','rngAfterRetry','retryDiff','retryOnlySpeedOrMetrics','retryMatchesPreparation','retryDiffFromPreparation')},ensure_ascii=False),flush=True)
        try:
            normalized=diagnose_normalize(g,after['authority'])
            report['normalization']={k:v for k,v in normalized.items() if k not in ('normalized','settled')}
            report['normalization']['state']=reload_view(normalized['normalized'])
            report['normalization']['settled']=reload_view(normalized['settled'])
            report['normalization']['diff']=differences(json.loads(after['authority']),json.loads(normalized['normalized']))
            report['normalization']['settleDiff']=differences(json.loads(normalized['normalized']),json.loads(normalized['settled']))
        except Exception as exc:
            report['normalizationError']=str(exc)
        p.reload(wait_until='commit');p.wait_for_function(READY);frame=p.frame(name='gameFrame')
        assert_world(frame)
        reloaded=reload_snapshot(frame,p)
        report['afterReload']=describe_reload(reloaded)
        report['reloadDiffFromRetry']=differences(json.loads(after['authority']),json.loads(reloaded['authority']))
        if normalized:
            report['reloadDiffFromNormalized']=differences(json.loads(normalized['normalized']),json.loads(reloaded['authority']))
        a,z=json.loads(after['authority']),json.loads(reloaded['authority'])
        report['archivePreserved']=a.get('narrativeMemories')==z.get('narrativeMemories')
        report['institutionPreserved']=a.get('social',{}).get('institution')==z.get('social',{}).get('institution')
        report['legacyEqualsRetryPending']=a.get('pending') is not None and a.get('pending')==z.get('legacyPendingToResolve')
    except Exception as exc:
        report['error']=str(exc)
    print('NR06_RELOAD_DIAGNOSTIC '+json.dumps(report,ensure_ascii=False),flush=True)
    return frame,report,pre,after,reloaded

def reset(g,initial=None,dev=False):
    result=g.evaluate("""async ({initial,dev})=>{pause();closeModal();if(initial){S=structuredClone(initial);}else{const cat={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};S=normalizeSave(baseState('excel'));S.unifiedCatalog=cat.events;S.technologyCatalog=cat.technologies;S.day=12;NarrativeMemoryEngine.migrate(S);}
      const beforeIds=REGION_DEFS.map(d=>d.id),stateIds=Object.keys(S.regions);console.log('B22_WORLD_BEFORE_INSTALL '+JSON.stringify({beforeIds,stateIds,match:beforeIds.length===stateIds.length&&beforeIds.every(id=>stateIds.includes(id))}));WorldGen.install(S.world);
      S.speed=0;S.devMode=dev;S.origin.seen=true;S.origin.activated=true;S.pending=null;S.expeditionReports=[];S.eventLab.enabled=true;ui.selected='r1';mainMenuHide();closeModal();window.b22Rng={seed:19,calls:0};Math.random=()=>{b22Rng.seed=(Math.imul(b22Rng.seed,1664525)+1013904223)>>>0;b22Rng.calls++;return b22Rng.seed/4294967296};return await saveAsync(true)}""",{'initial':initial,'dev':dev})
    assert_world(g)
    return result
def pending(g,id,missing=False):
    return g.evaluate("""async ({id,missing})=>{pause();closeModal();const contexts={'first-pact':()=>SocialEngine.firstPactContext(),'one-and-many':()=>SocialEngine.collectiveContext(),'beyond-visible':()=>({kind:'seasons',theme:'seasons',subject:'il ritorno delle stagioni',regionId:'r1'}),'the-way-of-force':()=>SocialEngine.forceContext(),'beyond-our-borders':()=>SocialEngine.foreignContext(),'weight-of-traditions':()=>SocialEngine.traditionContext()};S.pending={kind:'social',eventId:id};if(contexts[id]&&!missing)S.pending.context=contexts[id]();if(id==='institution-selection')S.pending.institutionId=S.social.institution?.id;return await saveAsync(true)}""",{'id':id,'missing':missing})
def registry(g,id,choice):
    assert_world(g)
    return g.evaluate("""async ({id,choice})=>{pause();closeModal();const k='b22:'+id+':'+S.day;S.eventLab.enabled=true;S.eventLab.ledger[id]=EventSchedule59.pending(S.eventLab.ledger[id],k,S.day);S.pending={kind:'registry-lab',eventId:id,ledgerId:id,occurrenceKey:k};if(id==='origine-sacro')S.pending.sacredContext={kind:'seasons',theme:'seasons',subject:'il ritorno delle stagioni',regionId:'r1'};if(!await saveAsync(true))throw Error('registry fixture');return await EventLab.commitAsync(S.pending,0,[choice,'',choice,null]);}""",{'id':id,'choice':choice})
def diagnostic_registry_reload(g,p,label,initial):
    result={'build':label};frame=g
    try:
        assert reset(g,initial)
        # Actual canonical registry foundation on controlled prerequisites.
        foundation=registry(g,'governo-fondazione','chief')
        result['foundation']=foundation
        assert foundation['ok']
        # The real EventLab activation path, not a manually assigned pending
        # object. Prepared scenario; no natural progression claim.
        activated=g.evaluate("""async()=>{const target={id:'governo-riconoscimento'};
          if(S.pending?.kind==='registry-lab'&&S.pending.eventId===target.id)return {activated:true,alreadyPending:true,target};
          const activated=await EventLab.evaluateNowAsync(target.id,target);
          return {activated,target,pending:structuredClone(S.pending)};}""")
        result['activation']=activated
        assert activated['activated'],activated
        pre=reload_snapshot(g,p);a=json.loads(pre['authority'])
        result['beforeReload']=describe_reload(pre)
        pending=a['pending']
        assert pending and pending['kind']=='registry-lab' and pending['eventId']=='governo-riconoscimento',pending
        ledger=a['eventLab']['ledger'][pending['ledgerId']]
        assert ledger['status']=='pending' and ledger['key']==pending['occurrenceKey']
        result['beforeLedger']=ledger
        assert pre['live']==pre['raw']==pre['authority']
        p.reload(wait_until='commit');p.wait_for_function(READY);frame=p.frame(name='gameFrame')
        assert_world(frame)
        post=reload_snapshot(frame,p);z=json.loads(post['authority'])
        result['afterReload']=describe_reload(post)
        result['reloadDiff']=differences(a,z)
        result['pendingExact']=z.get('pending')==pending
        result['ledgerExact']=z['eventLab']['ledger'].get(pending['ledgerId'])==ledger
        result['archiveExact']=a.get('narrativeMemories')==z.get('narrativeMemories')
        result['institutionExact']=a['social']['institution']==z['social']['institution']
        result['liveRawAuthorityExact']=post['live']==post['raw']==post['authority']
        result['legacyUnchanged']=a.get('legacyPendingToResolve')==z.get('legacyPendingToResolve')
        result['presentable']=frame.evaluate("()=>{const ev=pendingEventData();return !!ev&&Array.isArray(ev.choices)&&ev.choices.length>0}")
        result['pass']=all(result[k] for k in ('pendingExact','ledgerExact','archiveExact','institutionExact','liveRawAuthorityExact','legacyUnchanged','presentable'))
    except Exception as exc:
        result['pass']=False;result['error']=str(exc)
    print('NR06_REGISTRY_RELOAD '+json.dumps(result,ensure_ascii=False),flush=True)
    return frame,result

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def launch(data,tag):
        ctx=browser.new_context()
        url='http://127.0.0.1/b22-'+tag
        ctx.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url==url else r.abort())
        p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept());p.set_default_timeout(30000);p.goto(url,wait_until='commit');p.wait_for_function(READY)
        return ctx,p,p.frame(name='gameFrame')
    bc,bp,b=launch(BASE,'base');cc,page,g=launch(HTML,'new')
    check('legacy prepared fixture',reset(b))
    initial=b.evaluate('structuredClone(S)')
    check('candidate identical initial fixture',reset(g,initial) and snapshot(g)==snapshot(b))
    check('installed worlds and regional definitions identical',assert_world(b)==assert_world(g))
    # Actual native controller, including its consecutive recognition decision.
    def compare(label):
        check(label+' installed worlds coherent',assert_world(b)==assert_world(g))
        a,z=snapshot(b),snapshot(g)
        check(label+' live/raw/RNG parity',operational(a['live'])==operational(z['live']) and operational(a['raw'])==operational(z['raw']) and a['rng']==z['rng'])
        check(label+' archive equals authoritative raw',z['live']['narrativeMemories']==z['raw']['narrativeMemories'])
    def step(id,choice,expected):
        for f in (b,g):
            if id: assert pending(f,id)
            native(f,choice)
        check((id or 'institution-selection')+' classified '+choice,ids(g)==expected)
        compare((id or 'institution-selection')+' '+choice)
    # Successful semantic differential uses a complete identical experience
    # register so the known historical presentation impurity is not triggered.
    # The null/partial cases are independently enforced by NR.04 and the
    # original full-state rollback assertion below, with the original fixture.
    for f in (b,g):
        assert f.evaluate("async()=>{S.social.experiences=ExperienceEngine.read(S);return await saveAsync(true)}")
    check('successful native differential identical complete register',snapshot(b)==snapshot(g))
    step('first-voice','chief',['governo-fondazione'])
    check('native consecutive decision preserved',g.evaluate("S.pending?.eventId==='institution-selection'"))
    # Select the actual first available criterion, do not invent one.
    criterion=g.evaluate('pendingEventData().choices[0][2]')
    step(None,criterion,['governo-fondazione'])
    step('first-pact','sostegno_giovani',['governo-fondazione','primo-patto'])
    check('first food right really applied',g.evaluate("S.foodCustom.decided&&S.foodCustom.rule==='giovani'"))
    step('beyond-visible','spiriti',['governo-fondazione','primo-patto','origine-sacro'])
    step('one-and-many','reciprocita',['governo-fondazione','primo-patto','origine-sacro','uno-molti'])
    check('hunter precedence remains canonical',g.evaluate("S.social.collectiveChoice.effect.type==='priorita_cacciatori'"))
    step('the-way-of-force','misura',['governo-fondazione','primo-patto','origine-sacro','uno-molti'])
    step('beyond-our-borders','prudenza',['governo-fondazione','primo-patto','origine-sacro','uno-molti'])
    step('weight-of-traditions','custodire',['governo-fondazione','primo-patto','origine-sacro','uno-molti'])
    # Repeat a resolved native pact: canonical no-op must not become another memory.
    archive=memory(g)
    assert pending(g,'first-pact');native(g,'sostegno_fragili')
    check('native repeated no-op does not add memory',memory(g)==archive)
    # Registry alias cannot duplicate a previously applied institution.
    rejected=registry(g,'governo-fondazione','chief')
    check('registry alias rejects existing institution without duplicate',not rejected['ok'] and memory(g)==archive)
    # Independently resolve the actual registry path on the same legacy initial fixture.
    native_found=archive['fundamental'][0]
    assert reset(g,initial)
    r=registry(g,'governo-fondazione','chief')
    check('actual registry institution success',r['ok'] and ids(g)==['governo-fondazione'])
    registry_found=memory(g)['fundamental'][0]
    check('native and registry same semantic identity and story',native_found['id']==registry_found['id'] and native_found['title']==registry_found['title'] and native_found['text']==registry_found['text'] and native_found['sourceRef']!=registry_found['sourceRef'])
    for id,choice,expected in [('primo-patto','precedenza-giovani',['governo-fondazione','primo-patto']),('origine-sacro','spiriti',['governo-fondazione','primo-patto','origine-sacro']),('primo-rito','comune',['governo-fondazione','primo-patto','origine-sacro','primo-rito']),('uno-molti','reciprocita',['governo-fondazione','primo-patto','origine-sacro','primo-rito','uno-molti'])]:
        r=registry(g,id,choice)
        check('registry real '+id,r['ok'] and ids(g)==expected)
    check('registry archive exact raw',memory(g)==snapshot(g)['raw']['narrativeMemories'])
    # Negative cases are effective native operations, not synthetic facts.
    assert reset(g,initial)
    assert pending(g,'beyond-visible');native(g,'simbolico')
    check('symbolic belief thematic only',ids(g)==[] and g.evaluate("S.social.beliefs[0].religious===false"))
    assert reset(g,initial)
    assert pending(g,'first-pact');native(g,'autonomia')
    check('open first pact not permanent',ids(g)==[] and g.evaluate("S.social.formative.customs&&!S.foodCustom.decided"))
    assert reset(g,initial)
    assert pending(g,'one-and-many');native(g,'aperto')
    check('open collective choice not permanent',ids(g)==[] and g.evaluate("S.social.collectiveChoice.effect.type==='precedente'"))
    assert reset(g,initial)
    assert pending(g,'first-pact',True);native(g,'sostegno_giovani')
    check('native missing context cannot attest effect',ids(g)==[] and not g.evaluate('S.social.formative.customs'))
    assert reset(g,initial,True)
    assert pending(g,'first-voice');native(g,'chief')
    check('DEV native decision excluded',ids(g)==[] and g.evaluate("S.social.institution.id==='chief'"))
    # Failure at the exact native-consecutive SAVE boundary, compared on both
    # actual builds before ANY rollback assertion can stop the diagnostic.
    for frame in (b,g):
        assert reset(frame,initial)
        assert pending(frame,'first-voice')
    check('rollback baseline and candidate identical prepared states and worlds',snapshot(b)==snapshot(g) and assert_world(b)==assert_world(g))
    bpre,bpost,bd=diagnostic_native_failure(b,bp,'B2.1 certified')
    pre,post,cd=diagnostic_native_failure(g,page,'B2.2 candidate')
    print('P052_B22_ROLLBACK_COMPARISON '+json.dumps({
        'sameInitialLive':bpre['live']==pre['live'],'sameInitialRaw':bpre['raw']==pre['raw'],
        'sameInitialRng':bpre['rng']==pre['rng'],
        'baseline':{k:bd[k] for k in ('blocked','liveExact','rawExact','indexedDBExact','attemptedWrites','emergencyMatchesAttempt')},
        'candidate':{k:cd[k] for k in ('blocked','liveExact','rawExact','indexedDBExact','attemptedWrites','emergencyMatchesAttempt')},
        'sameLiveDiff':bd['liveDiff']==cd['liveDiff'],'sameRawDiff':bd['rawDiff']==cd['rawDiff'],
        'sameAuthorityDiff':bd['authorityDiff']==cd['authorityDiff']
    },ensure_ascii=False),flush=True)
    check('historical rollback impurity reproduced',bd['blocked'] and not bd['liveExact'] and bd['rawExact'] and bd['indexedDBExact'] and bd['rngBefore']==bd['rngAfter'] and bd['liveDiff']['paths']==['/social/experiences'])
    check('candidate presentation before native rollback is pure',cd['presentationDiff']['count']==0)
    live=pre['live'];raw=pre['raw']
    # Preserve the original compound rollback assertion verbatim.
    check('failed native save leaves live and authoritative raw unchanged',g.evaluate('SaveManager.status().blocked') and g.evaluate('JSON.stringify(S)')==live and g.evaluate('SaveManager.readRaw()')==raw)
    check('failed native write actually attempted once and recovery matches attempted bytes',cd['controllerError'] is None and cd['attemptedWrites']==1 and cd['emergencyMatchesAttempt'] and cd['newDiagnostics'][-1]['operation']=='native-consecutive')
    check('failed native write preserves actual IndexedDB bytes and RNG',cd['beforeRawMatchesIndexedDB'] and cd['afterRawMatchesIndexedDB'] and cd['indexedDBExact'] and cd['rngBefore']==cd['rngAfter'])
    emergency=g.evaluate('JSON.parse(SaveManager.emergency().raw)')
    check('failed native candidate contains institution and one memory',emergency['social']['institution']['id']=='chief' and len(emergency['narrativeMemories']['fundamental'])==1 and emergency['pending']['eventId']=='institution-selection')
    # Comparative DIAG-01 before any reload assertion can terminate the test.
    b,br,before_b,after_b,reload_b=diagnostic_native_reload(b,bp,'B2.1 certified')
    g,cr,before_c,after_c,reload_c=diagnostic_native_reload(g,page,'B2.2 NR.04')
    print('NR06_RELOAD_COMPARISON '+json.dumps({
        'baseline':{k:br.get(k) for k in ('retryResult','authorityMatchesEmergency','archivePreserved','institutionPreserved','legacyEqualsRetryPending','error','normalizationError')},
        'candidate':{k:cr.get(k) for k in ('retryResult','authorityMatchesEmergency','archivePreserved','institutionPreserved','legacyEqualsRetryPending','error','normalizationError')},
        'sameRetryPending':bool(after_b and after_c and reload_view(after_b['authority'])['pending']==reload_view(after_c['authority'])['pending']),
        'sameReloadPending':bool(reload_b and reload_c and reload_view(reload_b['authority'])['pending']==reload_view(reload_c['authority'])['pending']),
        'sameReloadLegacyPending':bool(reload_b and reload_c and reload_view(reload_b['authority'])['legacyPending']==reload_view(reload_c['authority'])['legacyPending'])
    },ensure_ascii=False),flush=True)
    # Acquire D13 before the aligned blocking assertions, using the same
    # actual builds and isolated browser contexts. Keep native reload frames
    # intact by opening a separate pair of contexts for the registry control.
    rbc,rbp,rb=launch(BASE,'registry-base');rcc,rcp,rc=launch(HTML,'registry-candidate')
    rb,rbr=diagnostic_registry_reload(rb,rbp,'B2.1 certified',initial)
    rc,rcr=diagnostic_registry_reload(rc,rcp,'B2.2 NR.04',initial)
    rbc.close();rcc.close()
    print('NR06_DIAG02_COMPARISON '+json.dumps({
       'retry':[{k:x.get(k) for k in ('build','retryDiff','retryMatchesPreparation','retryOnlySpeedOrMetrics','retryPreparationError','rngBeforeRetry','rngAfterRetry')} for x in (br,cr)],
       'registry':[{'build':x['build'],'pass':x.get('pass'),'error':x.get('error'),'activation':x.get('activation')} for x in (rbr,rcr)]
    },ensure_ascii=False),flush=True)
    check('NR06 diagnostic acquired both builds without errors',all('error' not in x and 'normalizationError' not in x for x in (br,cr)))
    check('NR06 retry preparation probes acquired both builds',all('retryPreparationError' not in x and 'retryPreparation' in x for x in (br,cr)))
    check('NR06 actual retry matches canonical preparation',all(x.get('retryMatchesPreparation') for x in (br,cr)))
    check('NR06 retry diff confined to speed and metrics',all(x.get('retryOnlySpeedOrMetrics') for x in (br,cr)))
    check('NR06 preparation is isolated and idempotent',all(all(x['retryPreparation'][k] for k in ('liveExact','rawExact','authorityUnchangedByProbe','idempotent')) for x in (br,cr)))
    check('NR06 preparation and retry preserve RNG',all(x['rngBeforeRetry']==x['rngAfterRetry']==x['retryPreparation']['rngBefore']==x['retryPreparation']['rngAfterFirst']==x['retryPreparation']['rngAfterSecond'] for x in (br,cr)))
    check('NR06 actual registry pending survives reload on both builds',rbr.get('pass') and rcr.get('pass'))
    check('retry native decision succeeds',cr['retryResult'] is True)
    check('retry publishes exact staged archive once',json.loads(after_c['live'])['narrativeMemories']==emergency['narrativeMemories'] and json.loads(after_c['raw'])['narrativeMemories']==emergency['narrativeMemories'])
    # FINAL-ALIGN-01 (approved): the historical recovery hook pauses and
    # completes metrics, then writes the WHOLE prepared document. In these
    # controlled fixtures DIAG-02 proved exactly one appended statistics row.
    # No field is removed from either document; fail closed on any other diff.
    for label,report,previous,retried,reloaded in (
        ('B2.1',br,before_b,after_b,reload_b),('B2.2',cr,before_c,after_c,reload_c)):
        e=json.loads(previous['emergency'])
        a=json.loads(retried['authority'])
        z=json.loads(reloaded['authority'])
        prep=report['retryPreparation']
        norm=report['normalization']
        check(label+' FINAL ALIGN exact prepared retry bytes',
              report['retryResult'] is True and report['retryMatchesPreparation']
              and digest(retried['authority'])==prep['preparedHash']
              and retried['live']==retried['raw']==retried['authority']
              and not retried['status']['blocked'] and retried['status']['backend']=='indexedDB')
        check(label+' FINAL ALIGN only canonical metric row added',
              e['speed']==a['speed']==0 and prep['pauseDiff']['count']==0
              and prep['captureDiff']['paths']==['/metrics/history/0']
              and report['retryDiff']['paths']==['/metrics/history/0']
              and report['retryDiffFromPreparation']['count']==0
              and e['metrics']['history']==[] and len(a['metrics']['history'])==1
              and a['metrics']['history'][0]['day']==e['day']
              and len(a['metrics']['history'][0])==15
              and prep['idempotent'] and prep['secondCaptureDiff']['count']==0)
        check(label+' FINAL ALIGN next decision preserved by retry',
              a['pending']==e['pending']=={'kind':'social','eventId':'institution-selection','institutionId':'chief'}
              and a['narrativeMemories']==e['narrativeMemories'])
        # Independent expected full document for the explicit historical
        # migration: copy ONLY the pending object to the historical field.
        expected=json.loads(retried['authority'])
        assert expected.get('legacyPendingToResolve') is None
        expected['legacyPendingToResolve']=expected['pending']
        expected['pending']=None
        check(label+' FINAL ALIGN exact legacy migration at reload',
              z==expected and reloaded['live']==reloaded['raw']==reloaded['authority']
              and digest(reloaded['authority'])==norm['state']['sha256']
              and report['reloadDiffFromNormalized']['count']==0
              and report['reloadDiffFromRetry']['paths']==['/legacyPendingToResolve','/pending']
              and report['legacyEqualsRetryPending'] and report['archivePreserved']
              and report['institutionPreserved'] and not reloaded['status']['blocked']
              and reloaded['status']['backend']=='indexedDB')
        check(label+' FINAL ALIGN legacy settle without arbitrary effect',
              norm['settleDiff']['paths']==['/legacyPendingToResolve']
              and norm['settled']['legacyPending'] is None
              and norm['settleSocialExact'] and norm['settleArchiveExact']
              and norm['liveExact'] and norm['rawExact'] and norm['rngExact']
              and z['social']['formative']['institutionSelection'] is False
              and z['social']['institution']['selection'] is None)
    saved=json.loads(after_c['live'])['narrativeMemories']
    check('native IndexedDB reload world coherent',bool(assert_world(g)))
    check('native IndexedDB reload preserves exact history and historical pending',memory(g)==saved and g.evaluate("S.pending===null&&S.legacyPendingToResolve?.eventId==='institution-selection'&&SaveManager.status().backend==='indexedDB'"))
    # Registry remains a real pending decision; no relaxation of the
    # currently supported path. DIAG-02 observed exactly one boot metric row.
    for label,result in (('B2.1',rbr),('B2.2',rcr)):
        check(label+' FINAL ALIGN registry full-state reload boundary',
              result['pass'] and result['reloadDiff']['paths']==['/metrics/history/0']
              and result['pendingExact'] and result['ledgerExact'] and result['archiveExact']
              and result['institutionExact'] and result['liveRawAuthorityExact']
              and result['legacyUnchanged'] and result['presentable'])
    print('NR06_FINAL_ALIGN_PASS '+json.dumps({'builds':2,'retry':'exact canonical prepared bytes','legacy':'exact full-state migration','registry':'pending and ledger exact','runtimeChanges':False}),flush=True)
    check('no page errors',not errors)
    bc.close();cc.close();browser.close()
print('P052_B22_BROWSER_PASS '+json.dumps({'checks':checks,'pageErrors':errors,'scope':'actual native and registry controllers, prepared legacy pending, B2.1 baseline parity, authoritative retry/reload; not natural trigger reachability'}),flush=True)
