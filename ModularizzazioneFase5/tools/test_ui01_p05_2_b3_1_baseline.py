#!/usr/bin/env python3
"""B3.1 pilot only: actual three certified HTMLs, native authority and controlled day-10 fixture."""
import argparse
import csv
import hashlib
import json
import math
import os
import platform
import statistics
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

ROOT=Path(__file__).resolve().parents[1]
OUT=argparse.ArgumentParser()
OUT.add_argument('--out',type=Path,required=True)
OUT=OUT.parse_args().out
OUT.mkdir(parents=True,exist_ok=True)
URL='http://127.0.0.1/ui052b31'
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
SPECS={
    'P04':('dist/MioCiv_UI01_P04_5_FINAL_POLISH_02_CANDIDATO.html',3911697,'068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2','023ace743708b6201caa99d59fadec4a05b027ed'),
    'P05.1':('dist/MioCiv_UI01_P05_1_E_FINAL_AUDIT_01_FIX_01_CANDIDATO.html',3912388,'1049381876dd2767514c4da4f0017a59808b92c008ba489ed28ee4bf4af6d8d2','12677ab4199df892a02dda38db2fff963132dfd3'),
    'B2':('dist/MioCiv_UI01_P05_2_B2_3_A_CANDIDATO.html',3995130,'7a8efb6884b15c2e04c783323db3d3a5959f8539bacfeba4b12af2ad06923e2e','6a061a1d0de4710fdde1d6e833f0a63284ee1ceb'),
}
ORDERS=[('P04','P05.1','B2'),('P05.1','B2','P04'),('B2','P04','P05.1')]
def sha(data):
    return hashlib.sha256(data if isinstance(data,bytes) else data.encode('utf-8')).hexdigest()
def canonical(s):
    return json.dumps(s,sort_keys=True,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def project(s):
    # The only authorized cross-version projection; no other normalization.
    return {k:v for k,v in s.items() if k!='narrativeMemories'}
def differences(a,b,path='$',limit=30):
    result=[]
    def visit(x,y,at):
        if len(result)>=limit or x==y:return
        if isinstance(x,dict) and isinstance(y,dict):
            for k in sorted(x.keys()|y.keys()):
                if k not in x or k not in y:
                    result.append({'path':at+'.'+k,'kind':'missing','left':k in x,'right':k in y})
                else:visit(x[k],y[k],at+'.'+k)
                if len(result)>=limit:break
        elif isinstance(x,list) and isinstance(y,list):
            if len(x)!=len(y):result.append({'path':at,'kind':'length','left':len(x),'right':len(y)})
            for i,(l,r) in enumerate(zip(x,y)):
                visit(l,r,at+'['+str(i)+']')
                if len(result)>=limit:break
        else:result.append({'path':at,'kind':'value','left':repr(x)[:200],'right':repr(y)[:200]})
    visit(a,b,path)
    return result
def stats(values):
    v=sorted(values)
    return {'n':len(v),'median':statistics.median(v),'p95':v[math.ceil(.95*len(v))-1],
            'min':v[0],'max':v[-1],'stdev':statistics.pstdev(v)} if v else None
def check(name,condition,detail=None):
    checks.append({'name':name,'pass':bool(condition),'detail':detail})
    print(('PASS ' if condition else 'FAIL ')+' B31 '+name,flush=True)
def write_report():
    (OUT/'pilot.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (OUT/'samples.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=['run','build','day','metric','sample','value','unit'])
        writer.writeheader();writer.writerows(samples)
    lines=['# B3.1 pilot — measured, not a performance budget approval','',
           '| Run | Build | Day | Raw UTF-8 bytes | Temporary bytes | Fundamental bytes |',
           '|---|---|---:|---:|---:|---:|']
    for row in rows:
        m=row.get('archive') or {}
        lines.append(f"| {row['run']} | {row['build']} | {row['day']} | {row['rawBytes']} | {m.get('temporaryBytes','N/A')} | {m.get('fundamentalBytes','N/A')} |")
    lines+=['','Checks: '+str(sum(c['pass'] for c in checks))+'/'+str(len(checks)),
            'No natural progression, 818-day growth or final UI latency claim.',
            'See pilot.json for raw samples, comparisons, environment and diagnostic errors.']
    (OUT/'summary.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
def metric(run,label,day,name,values,unit='ms'):
    for i,value in enumerate(values,1):
        samples.append({'run':run,'build':label,'day':day,'metric':name,'sample':i,'value':value,'unit':unit})
    return stats(values)
checks=[];rows=[];samples=[];comparisons=[];errors=[];replays={};identities={}
report={'scope':'B3.1 M01 only; prepared common legacy state, two real dawns, eventLab disabled, no natural progression, no new UI',
        'runId':os.getenv('GITHUB_RUN_ID'),'job':os.getenv('GITHUB_JOB'),'sha':os.getenv('GITHUB_SHA'),
        'platform':platform.platform(),'cpu':platform.processor(),'logicalCpus':os.cpu_count(),
        'orders':ORDERS,'warmup':5,'microSamples':30,'scratchSamples':5,
        'checks':checks,'identities':identities,'rows':rows,'samples':samples,'comparisons':comparisons,'errors':errors}
started=time.perf_counter()
try:
    manifest,compiled=compile_html()
    builds={}
    for label,(path,size,digest,commit) in SPECS.items():
        data=(ROOT/path).read_bytes()
        identities[label]={'path':path,'certifiedCommit':commit,'bytes':len(data),'sha256':sha(data)}
        assert len(data)==size and sha(data)==digest,('identity',label,identities[label])
        builds[label]=data
        check(label+' pinned certified HTML identity',True)
    check('current strict compiled bytes match B2 manifest and artifact',
          compiled==builds['B2'] and manifest['release_sha256']==SPECS['B2'][2] and len(manifest['parts'])==286)
    assert checks[-1]['pass']
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        report['chromium']=browser.version
        def boot(label):
            ctx=browser.new_context()
            data=builds[label]
            ctx.route('**/*',lambda route:route.fulfill(body=data,content_type='text/html') if route.request.url==URL else route.abort())
            page=ctx.new_page()
            page.on('pageerror',lambda e:errors.append({'build':label,'pageError':str(e)}))
            page.on('dialog',lambda d:d.accept())
            page.set_default_timeout(30000)
            t=time.perf_counter();page.goto(URL,wait_until='commit');page.wait_for_function(READY)
            boot_ms=(time.perf_counter()-t)*1000
            g=page.frame(name='gameFrame')
            assert g is not None
            return ctx,page,g,boot_ms
        def seed(g,seed=42):
            g.evaluate("""seed=>{window.b31Rng={seed,calls:0};Math.random=()=>{
              b31Rng.seed=(Math.imul(b31Rng.seed,1664525)+1013904223)>>>0;b31Rng.calls++;
              return b31Rng.seed/4294967296}}""",seed)
        # One canonical prepared P04 fixture, then identical bytes replayed in
        # fresh contexts. No manual narrative rows or fake history.
        ctx,p,g,_=boot('P04')
        try:
            seed(g,19)
            assert g.evaluate("""async()=>{
              pause();closeModal();
              const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
              S=baseState('excel');S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
              S=normalizeSave(S);WorldGen.install(S.world);S.origin.seen=true;S.origin.activated=true;
              for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
              S.day=10;S.speed=0;S.morale=20;S.regions.r1.civ.morale=20;S.eventLab={enabled:false,ledger:{}};
              S.settings.technical=true;S.devMode=false;S.pending=null;S.expeditionReports=[];
              S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,['raccolta','costruzione'].includes(k)?1:0]));
              const r=S.regions.r1;r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);
              r.wood=50;r.material=50;r.fibers=10;r.civ.infrastructure.ripari=60;
              r.civ.clothing.rudimentary=12;r.protectedFood=20;S.policy='stagionale';
              S.workDirectives.constructionPolicy={new:1,maintenance:0};
              S.workDirectives.repairBuildings=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,EXCEL_CIV_MODEL.infrastructure[k].priority]));
              ui.selected='r1';ui.previousSpeed=null;ui.resumeOnClose=false;mainMenuHide();closeModal();
              return await saveAsync(true)}""")
            p.wait_for_function(READY)
            raw=g.evaluate('SaveManager.readRaw()')
            assert raw==g.evaluate('JSON.stringify(S)')==p.evaluate('MioCivSaveManager.exportPersistedAsync()')
            source=json.loads(raw)
            assert source['day']==10 and 'narrativeMemories' not in source
            report['fixture']={'sha256':sha(raw),'bytes':len(raw.encode()),'day':10,'seedPreparation':19,'seedReplay':42,
                               'eventLabEnabled':False,'population':sum(r['pop'] for r in source['regions'].values()),
                               'inhabitedRegions':sum(r['pop']>0 for r in source['regions'].values())}
            check('canonical common day-10 P04 fixture exact native authority',True)
        finally:ctx.close()
        def authority(p):
            return p.evaluate("""async()=>{const b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-Game-State'});
              try{const x=await b.inspect();return {revision:x.metadata?.revision,raw:x.current?.raw,previous:x.previous?.raw||null};}
              finally{b.close()}}""")
        def snap(g,p):
            s=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:structuredClone(window.b31Rng),
              backend:SaveManager.status().backend,blocked:SaveManager.status().blocked,
              worldExact:REGION_DEFS.length===Object.keys(S.regions).length&&REGION_DEFS.every(d=>S.regions[d.id])})""")
            a=authority(p);s.update(authority=a['raw'],revision=a['revision'])
            return s
        def exact(s):return s['live']==s['raw']==s['authority'] and s['backend']=='indexedDB' and not s['blocked'] and s['worldExact']
        def archive_valid(g):
            return g.evaluate("""()=>{if(typeof NarrativeMemoryEngine==='undefined')return null;
              const store=window.parent.MioCivNarrativeMemoryCore.store,m=store.read(S);
              store.validate(m,S.day);
              return {...store.measure(S),recentCount:m.recent.length,fundamentalCount:m.fundamental.length,
                 startedDay:m.startedDay,asOfDay:m.asOfDay,continuity:m.completeFromCreation??null}}""")
        def bench(g,p,raw,run,label,day):
            values=g.evaluate("""()=>{const raw=JSON.stringify(S),e=new TextEncoder(),size=v=>e.encode(JSON.stringify(v)).length;
              const out={sectionBytes:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,size(v)])),times:{}};
              const fns={stringify:()=>JSON.stringify(S),parse:()=>JSON.parse(raw),clone:()=>structuredClone(S)};
              if(typeof NarrativeMemoryEngine!=='undefined'){
                const store=window.parent.MioCivNarrativeMemoryCore.store;
                fns.project=()=>store.project(S);fns.measure=()=>store.measure(S);
              }
              for(const [k,f] of Object.entries(fns)){
                for(let i=0;i<5;i++)f();
                const a=[];for(let i=0;i<30;i++){const t=performance.now();f();a.push(performance.now()-t)}out.times[k]=a;
              }return out}""")
            db=p.evaluate("""async ({raw,day})=>{const b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-B31-Scratch-'+day});
              const write=[],read=[];let rev=0,ok=true;
              try{await b.open();
                const before=await b.inspect();rev=before.metadata?.revision??0;
                if(rev!==0||before.current||before.previous)throw Error('scratch checkpoint database not empty');
                for(let i=0;i<5;i++){
                  let t=performance.now();const w=await b.write(raw,{expectedRevision:rev});write.push(performance.now()-t);
                  t=performance.now();const x=await b.read();read.push(performance.now()-t);
                  ok=ok&&w.revision===rev+1&&x.revision===rev+1&&x.current.raw===raw&&(rev===0||x.previous.raw===raw);
                  rev=w.revision;
                }return {write,read,ok,revision:rev};
              }finally{b.close()}}""",{'raw':raw,'day':day})
            check(f'{run} {label} d{day} scratch native write/read exact, revision and previous',db['ok'])
            values['times']['scratchNativeWrite']=db['write'];values['times']['scratchNativeRead']=db['read']
            return values['sectionBytes'],{k:metric(run,label,day,k,v) for k,v in values['times'].items()}
        for run,order in enumerate(ORDERS,1):
            replays[run]={}
            for label in order:
                context=None
                t_case=time.perf_counter()
                try:
                    context,page,game,boot_ms=boot(label)
                    t=time.perf_counter()
                    ok=game.evaluate("""async initial=>{
                      pause();closeModal();S=structuredClone(initial);WorldGen.install(S.world);
                      if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);
                      ui.selected='r1';ui.previousSpeed=null;ui.resumeOnClose=false;mainMenuHide();closeModal();
                      return await saveAsync(true)}""",source)
                    page.wait_for_function(READY)
                    setup_ms=(time.perf_counter()-t)*1000
                    seed(game)
                    first=snap(game,page)
                    check(f'{run} {label} day10 prepared native save exact',ok and exact(first))
                    initial=json.loads(first['raw'])
                    if label=='B2':
                        m=archive_valid(game)
                        check(f'{run} {label} passive legacy starts day10 without invented facts',
                              m['startedDay']==m['asOfDay']==10 and m['recentCount']==m['fundamentalCount']==0 and m['continuity'] is not True)
                    else:check(f'{run} {label} historical archive absent','narrativeMemories' not in initial)
                    metric(run,label,10,'coldBoot',[boot_ms]);metric(run,label,10,'fixtureSaveEndToEnd',[setup_ms])
                    replay={}
                    for day in (10,11,12):
                        tick_ms=None
                        if day!=10:
                            before=snap(game,page)
                            t=time.perf_counter();game.evaluate('async()=>await tickAsync()');page.wait_for_function(READY)
                            tick_ms=(time.perf_counter()-t)*1000
                            metric(run,label,day,'tickEndToEnd',[tick_ms])
                        s=snap(game,page);state=json.loads(s['raw'])
                        check(f'{run} {label} d{day} committed exact and correct day',exact(s) and state['day']==day)
                        if day!=10:
                            check(f'{run} {label} d{day} revision advanced',s['revision']>before['revision'])
                        m=archive_valid(game)
                        if label=='B2':
                            check(f'{run} {label} d{day} archive validated and bounded',
                                  m['recentCount']<=180 and m['asOfDay']<=day)
                        replay[day]={'state':project(state),'rng':s['rng']}
                        row={'run':run,'build':label,'day':day,'actualDay':state['day'],'rawBytes':len(s['raw'].encode()),
                             'rawSha256':sha(s['raw']),'operationalSha256':sha(canonical(project(state))),
                             'revision':s['revision'],'rng':s['rng'],'archive':m,'tickMs':tick_ms}
                        if day in (10,12):
                            section_bytes,ms=bench(game,page,s['raw'],run,label,day)
                            row['sectionBytes']=section_bytes;row['microStats']=ms
                            post=snap(game,page)
                            check(f'{run} {label} d{day} measurement read-only on authority/live/raw/RNG',
                                  all(s[k]==post[k] for k in ('raw','live','authority','revision','rng')))
                        rows.append(row)
                        print('P052_B31_SAMPLE '+json.dumps(row,ensure_ascii=False),flush=True)
                    replays[run][label]=replay
                    before=snap(game,page)
                    t=time.perf_counter();page.reload(wait_until='commit');page.wait_for_function(READY)
                    reload_ms=(time.perf_counter()-t)*1000
                    game=page.frame(name='gameFrame');after=snap(game,page)
                    metric(run,label,12,'warmReload',[reload_ms])
                    # RNG shim is page-local and deliberately not asserted across reload.
                    same=exact(after) and before['raw']==after['raw'] and before['revision']==after['revision']
                    detail={'beforeSha':sha(before['raw']),'afterSha':sha(after['raw']),
                            'beforeRevision':before['revision'],'afterRevision':after['revision'],
                            'differences':differences(json.loads(before['raw']),json.loads(after['raw']))}
                    check(f'{run} {label} reload exact with unchanged revision',same,detail if not same else None)
                    print('P052_B31_RELOAD '+json.dumps({'run':run,'build':label,'ms':reload_ms,'exact':same,**detail}),flush=True)
                except Exception as exc:
                    errors.append({'run':run,'build':label,'error':str(exc)})
                    check(f'{run} {label} completed all pilot probes',False,str(exc))
                finally:
                    if context is not None:context.close()
                    print('P052_B31_CASE_COST '+json.dumps({'run':run,'build':label,'seconds':time.perf_counter()-t_case}),flush=True)
            for label in ('P05.1','B2'):
                for day in (10,11,12):
                    a=replays[run].get('P04',{}).get(day);b=replays[run].get(label,{}).get(day)
                    equal=bool(a is not None and b is not None and a==b)
                    diff={'run':run,'build':label,'day':day,'equal':equal,
                          'paths':differences(a['state'],b['state']) if a and b else ['missing checkpoint'],
                          'rngEqual':bool(a and b and a['rng']==b['rng'])}
                    comparisons.append(diff);check(f'{run} P04 vs {label} d{day} operational state and RNG parity',equal,diff if not equal else None)
                    print('P052_B31_DIFFERENTIAL '+json.dumps(diff,ensure_ascii=False),flush=True)
        # Same-build deterministic repeat, independent fresh contexts.
        for label in SPECS:
            for day in (10,11,12):
                a=replays.get(1,{}).get(label,{}).get(day)
                equal=a is not None and all(replays.get(i,{}).get(label,{}).get(day)==a for i in (2,3))
                check(f'{label} d{day} reproducible operational state and RNG across three contexts',equal)
        browser.close()
    check('27 checkpoint rows and 18 cross-build checkpoint comparisons',len(rows)==27 and len(comparisons)==18)
    check('no page or probe errors',not errors,errors or None)
except Exception as exc:
    errors.append({'fatal':str(exc)})
    check('pilot prerequisites and execution',False,str(exc))
finally:
    report['elapsedSeconds']=time.perf_counter()-started
    report['passed']=sum(c['pass'] for c in checks);report['failed']=sum(not c['pass'] for c in checks)
    write_report()
    print('P052_B31_SUMMARY '+json.dumps({'passed':report['passed'],'failed':report['failed'],
          'rows':len(rows),'comparisons':len(comparisons),'errors':errors,'elapsedSeconds':report['elapsedSeconds'],
          'reviewRequired':[{'run':r['run'],'day':r['day'],'build':r['build'],'bytes':r['archive']['temporaryBytes']}
                            for r in rows if r.get('archive') and r['archive']['reviewRequired']]}),flush=True)
assert report['failed']==0,'B3.1 pilot failed; inspect diagnostic paths and artifacts before proceeding'
print('P052_B31_BASELINE_PASS '+json.dumps({'checks':len(checks),'rows':len(rows),'scope':'M01 pilot only'}),flush=True)
