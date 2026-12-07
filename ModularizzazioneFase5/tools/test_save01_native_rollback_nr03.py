#!/usr/bin/env python3
"""NR.03 GATE-01: independent diagnostic of presentation purity, actual B2.1/B2.2 HTML."""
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

def reset(g,initial=None,dev=False):
    result=g.evaluate("""async ({initial,dev})=>{pause();closeModal();if(initial){S=structuredClone(initial);}else{const cat={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};S=normalizeSave(baseState('excel'));S.unifiedCatalog=cat.events;S.technologyCatalog=cat.technologies;S.day=12;NarrativeMemoryEngine.migrate(S);}
      const beforeIds=REGION_DEFS.map(d=>d.id),stateIds=Object.keys(S.regions);console.log('B22_WORLD_BEFORE_INSTALL '+JSON.stringify({beforeIds,stateIds,match:beforeIds.length===stateIds.length&&beforeIds.every(id=>stateIds.includes(id))}));WorldGen.install(S.world);
      S.speed=0;S.devMode=dev;S.origin.seen=true;S.origin.activated=true;S.pending=null;S.expeditionReports=[];S.eventLab.enabled=true;ui.selected='r1';mainMenuHide();closeModal();window.b22Rng={seed:19,calls:0};Math.random=()=>{b22Rng.seed=(Math.imul(b22Rng.seed,1664525)+1013904223)>>>0;b22Rng.calls++;return b22Rng.seed/4294967296};return await saveAsync(true)}""",{'initial':initial,'dev':dev})
    assert_world(g)
    return result
def pending(g,id,missing=False):
    return g.evaluate("""async ({id,missing})=>{pause();closeModal();const contexts={'first-pact':()=>SocialEngine.firstPactContext(),'one-and-many':()=>SocialEngine.collectiveContext(),'beyond-visible':()=>({kind:'seasons',theme:'seasons',subject:'il ritorno delle stagioni',regionId:'r1'}),'the-way-of-force':()=>SocialEngine.forceContext(),'beyond-our-borders':()=>SocialEngine.foreignContext(),'weight-of-traditions':()=>SocialEngine.traditionContext()};S.pending={kind:'social',eventId:id};if(contexts[id]&&!missing)S.pending.context=contexts[id]();if(id==='institution-selection')S.pending.institutionId=S.social.institution?.id;return await saveAsync(true)}""",{'id':id,'missing':missing})

# Contexts are prepared using canonical producers on a disposable working
# state, then the desired experience variant is installed before persistence.
# No production function is patched. These are legacy pending fixtures.
EVENTS={
 'first-voice':None, 'institution-selection':None,
 'beyond-visible':'religiousContext', 'first-pact':'firstPactContext',
 'one-and-many':'collectiveContext','the-way-of-force':'forceContext',
 'beyond-our-borders':'foreignContext','tradition-focus':'traditionContext',
 'weight-of-traditions':'traditionContext'
}
VARIANTS=('null','partial','complete')
rows=[];controls=[];errors=[]
def state(g,p):
    x=g.evaluate("()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:structuredClone(window.b22Rng)})")
    x['authority']=p.evaluate('MioCivSaveManager.exportPersistedAsync()')
    return x
def diff(a,b):
    return differences(json.loads(a),json.loads(b))
def fixture(g,initial,institution,event,variant,stored):
    assert reset(g,institution if event=='institution-selection' else initial)
    data=g.evaluate("""async ({event,variant,stored,method})=>{
      const before=structuredClone(S),rng=structuredClone(window.b22Rng);
      let ctx=null;
      if(stored){ctx=SocialEngine[method]();if(!ctx)throw Error('missing canonical context');ctx=structuredClone(ctx);}
      S=before;window.b22Rng=rng;
      S.social.experiences=variant==='null'?null:variant==='partial'?{work:{raccolta:3}}:ExperienceEngine.read(S);
      if(variant==='complete'){S.social.experiences.work.raccolta=3;S.social.experiences.recordedDays=2;}
      S.pending={kind:'social',eventId:event};
      if(stored)S.pending.context=ctx;
      if(event==='institution-selection')S.pending.institutionId=S.social.institution.id;
      const expected=JSON.stringify(S.social.experiences);
      const saved=await saveAsync(true);
      return {saved,expected,actual:JSON.stringify(S.social.experiences),contextPresent:!!S.pending.context};
    }""",{'event':event,'variant':variant,'stored':stored,'method':EVENTS[event]})
    assert data['saved'] and data['expected']==data['actual'] and data['contextPresent']==stored,data
    assert_world(g)
def probe(g,p,label,initial,institution,event,variant,stored):
    row={'build':label,'event':event,'experience':variant,'storedContext':stored,'samples':[]}
    try:
        fixture(g,initial,institution,event,variant,stored)
        pre=state(g,p)
        assert pre['raw']==pre['authority'] and pre['live']==pre['raw'],'fixture not persisted exactly'
        # Two actual presentation calls; compare each to the original and to
        # the previous sample. Observe without restoring or masking changes.
        previous=pre
        for iteration in (1,2):
            ev=g.evaluate("""()=>{const x=pendingEventData();return x?{id:x.id,title:x.title,text:x.text,options:structuredClone(x.choices),choices:x.choices?.length||0}:null}""")
            post=state(g,p)
            row['samples'].append({'iteration':iteration,'presentation':ev,
                'liveExact':post['live']==pre['live'],'liveDiff':diff(pre['live'],post['live']),
                'incrementalDiff':diff(previous['live'],post['live']),
                'rawExact':post['raw']==pre['raw'],'authorityExact':post['authority']==pre['authority'],
                'rawMatchesAuthority':post['raw']==post['authority'],
                'rngExact':post['rng']==pre['rng'],'rngBefore':pre['rng'],'rngAfter':post['rng']})
            previous=post
        row['pass']=all(s['presentation'] and s['presentation']['choices']>0 and all(s[k] for k in ('liveExact','rawExact','authorityExact','rawMatchesAuthority','rngExact')) for s in row['samples']) and row['samples'][0]['presentation']==row['samples'][1]['presentation']
    except Exception as exc:
        row['pass']=False;row['error']=str(exc)
    rows.append(row);print('NR03_PRESENTATION '+json.dumps(row,ensure_ascii=False),flush=True)
def functional(g,p,label,initial):
    result={'build':label}
    try:
        assert reset(g,initial)
        assert pending(g,'first-voice')
        # Establish the presentation boundary before taking the pre-state.
        choice=g.evaluate("()=>pendingEventData().choices.findIndex(c=>c[2]==='chief')")
        assert choice>=0
        pre=state(g,p)
        outcome=g.evaluate("async i=>await resolveEventAsync(i)",choice)
        post=state(g,p)
        s=json.loads(post['raw'])
        result.update({'result':outcome,'liveDiff':diff(pre['live'],post['live']),
                       'rawChanged':pre['raw']!=post['raw'],'authorityExact':post['authority']==post['raw'],
                       'liveExact':post['live']==post['raw'],'institution':s['social']['institution']['id'],
                       'pending':s['pending']['eventId']})
        result['pass']=result['rawChanged'] and result['authorityExact'] and result['liveExact'] and result['institution']=='chief' and result['pending']=='institution-selection'
        institution=g.evaluate('structuredClone(S)')
    except Exception as exc:
        result['pass']=False;result['error']=str(exc);institution=None
    controls.append(result);print('NR03_FUNCTIONAL_CONTROL '+json.dumps(result,ensure_ascii=False),flush=True)
    return institution
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def launch(data,tag):
        ctx=browser.new_context()
        url='http://127.0.0.1/nr03-'+tag
        ctx.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url==url else r.abort())
        p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept());p.set_default_timeout(30000);p.goto(url,wait_until='commit');p.wait_for_function(READY)
        return ctx,p,p.frame(name='gameFrame')
    bc,bp,b=launch(BASE,'base');cc,cp,c=launch(HTML,'candidate')
    assert reset(b)
    initial=b.evaluate('structuredClone(S)')
    assert reset(c,initial)
    assert b.evaluate('JSON.stringify(S)')==c.evaluate('JSON.stringify(S)')
    assert assert_world(b)==assert_world(c)
    for label,g,p in [('B2.1',b,bp),('B2.2',c,cp)]:
        institution=functional(g,p,label,initial)
        for event,method in EVENTS.items():
            for variant in VARIANTS:
                for stored in ((False,True) if method else (False,)):
                    probe(g,p,label,initial,institution,event,variant,stored)
    # Additional real functional draw and legacy resolution controls.
    assert reset(c,initial)
    assert pending(c,'beyond-visible',True)
    # pending() normally supplies a context; missing=True deliberately does not.
    pre=state(c,cp)
    draw=c.evaluate("""()=>{const choices=SocialEngine.religiousCandidates(),total=choices.reduce((n,v)=>n+v.weight,0);let ticket=((Math.imul(b22Rng.seed,1664525)+1013904223)>>>0)/4294967296*total;let expected=choices.at(-1);for(const v of choices){ticket-=v.weight;if(ticket<0){expected=v;break;}}const actual=SocialEngine.religiousContext();return {expected:{theme:expected.theme,subject:expected.subject,weight:expected.weight},actual:{theme:actual.theme,subject:actual.subject,weight:actual.selection.chosenWeight},method:actual.selection.method};}""")
    post=state(c,cp)
    assert draw['expected']==draw['actual'] and draw['method']=='casuale_ponderato'
    assert post['rng']['calls']==pre['rng']['calls']+1 and post['rng']['seed']==((1664525*pre['rng']['seed']+1013904223)&0xffffffff)
    assert all(pre[k]==post[k] for k in ('live','raw','authority'))
    print('NR04_CANONICAL_WEIGHTED_DRAW '+json.dumps(draw,ensure_ascii=False),flush=True)
    assert reset(c,initial)
    assert pending(c,'beyond-visible',True)
    pre=state(c,cp)
    legacy=c.evaluate("""async()=>{const a=pendingEventData(),b=pendingEventData();const preview=SocialEngine.legacyReligiousPreview(S.pending);const i=a.choices.findIndex(v=>v[2]==='spiriti');if(i<0)throw Error('choice missing');const result=await resolveEventAsync(i);return {same:JSON.stringify(a)===JSON.stringify(b),method:preview.selection.method,result};}""")
    post=state(c,cp)
    saved=json.loads(post['raw'])
    assert legacy['same'] and legacy['method']=='legacy_ponderato_deterministico'
    assert pre['rng']==post['rng'] and saved['social']['beliefs']==json.loads(pre['raw'])['social']['beliefs']
    assert saved['social']['formative']['religion']==json.loads(pre['raw'])['social']['formative']['religion']
    assert saved['narrativeMemories']==json.loads(pre['raw'])['narrativeMemories']
    assert post['raw']==post['authority'] and post['live']==post['raw']
    print('NR04_LEGACY_NO_ATTESTATION '+json.dumps(legacy,ensure_ascii=False),flush=True)
    bc.close();cc.close();browser.close()
expected=2*3*sum(2 if method else 1 for method in EVENTS.values())
summary={'expected':expected,'executed':len(rows),'pass':sum(r['pass'] for r in rows),
         'fail':sum(not r['pass'] for r in rows),'errors':sum('error' in r for r in rows),
         'functionalControls':controls,'pageErrors':errors}
print('NR03_SUMMARY '+json.dumps(summary,ensure_ascii=False),flush=True)
baseline=[r for r in rows if r['build']=='B2.1']
candidate=[r for r in rows if r['build']=='B2.2']
assert len(rows)==expected and len(baseline)==len(candidate)==48
assert len(controls)==2 and all(r['pass'] for r in controls) and not errors
for r in baseline:
    # Historical negative control: no context, eight affected events, plus
    # RNG on every missing-context beyond-visible (including full register).
    expect_live=r['storedContext'] or r['event']=='institution-selection' or r['experience']=='complete'
    expect_rng=r['storedContext'] or r['event']!='beyond-visible'
    assert 'error' not in r and len(r['samples'])==2,r
    for sample in r['samples']:
        assert sample['presentation'] and sample['presentation']['choices']>0
        assert sample['liveExact']==expect_live and sample['rngExact']==expect_rng,r
        assert sample['rawExact'] and sample['authorityExact'] and sample['rawMatchesAuthority'],r
        assert all(path=='/social/experiences' or path.startswith('/social/experiences/') for path in sample['liveDiff']['paths']),r
    assert r['pass']==(expect_live and expect_rng),r
assert sum(r['pass'] for r in baseline)==31
assert all(r['pass'] for r in candidate),'NR.04 candidate presentation purity failed; inspect all rows'
print('NR04_PURITY_PASS baseline 31/48 (17 historic negatives), candidate 48/48, 96/96 candidate invocations',flush=True)
