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
import subprocess
import importlib.metadata
from pathlib import Path
from collections import defaultdict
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
    if not v:return None
    median=statistics.median(v)
    return {'n':len(v),'median':median,'p95':v[math.ceil(.95*len(v))-1],
            'min':v[0],'max':v[-1],'stdev':statistics.pstdev(v),
            'mad':statistics.median(abs(x-median) for x in v),'zeroCount':sum(x==0 for x in v)}
def environment():
    def read(path):
        try:return Path(path).read_text(encoding='utf-8')
        except OSError:return ''
    cpu=next((x.split(':',1)[1].strip() for x in read('/proc/cpuinfo').splitlines() if x.startswith('model name') and ':' in x),platform.processor())
    memory=next((x.split(':',1)[1].strip() for x in read('/proc/meminfo').splitlines() if x.startswith('MemTotal:')),None)
    try:node=subprocess.check_output(['node','--version'],text=True,timeout=10).strip()
    except (OSError,subprocess.SubprocessError):node=None
    return {'cpuModel':cpu,'logicalCpus':os.cpu_count(),'availableCpuAffinity':len(os.sched_getaffinity(0)) if hasattr(os,'sched_getaffinity') else None,
            'memoryTotal':memory,'cgroupCpuMax':read('/sys/fs/cgroup/cpu.max').strip() or None,
            'cgroupMemoryMax':read('/sys/fs/cgroup/memory.max').strip() or None,
            'python':platform.python_version(),'node':node,'playwright':importlib.metadata.version('playwright'),
            'osRelease':read('/etc/os-release').strip(),'kernel':platform.release(),
            'runnerOS':os.getenv('RUNNER_OS'),'runnerArch':os.getenv('RUNNER_ARCH'),
            'imageOS':os.getenv('ImageOS'),'imageVersion':os.getenv('ImageVersion'),
            'runAttempt':os.getenv('GITHUB_RUN_ATTEMPT'),'utcStart':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())}
def aggregate():
    groups=defaultdict(list)
    for x in samples:groups[(x['build'],x['day'],x['metric'],x['unit'])].append(x)
    out=[]
    for (build,day,name,unit),items in sorted(groups.items()):
        runs=sorted({x['run'] for x in items})
        by_run=[{'run':run,**stats([x['value'] for x in items if x['run']==run])} for run in runs]
        out.append({'build':build,'day':day,'metric':name,'unit':unit,
                    'pooled':stats([x['value'] for x in items]),
                    'runMedians':stats([x['median'] for x in by_run]),'byRun':by_run,
                    'batchOps':sorted({x['batchOps'] for x in items})})
    return out
def check(name,condition,detail=None):
    checks.append({'name':name,'pass':bool(condition),'detail':detail})
    print(('PASS ' if condition else 'FAIL ')+' B31 '+name,flush=True)
def write_report():
    (OUT/'pilot.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (OUT/'samples.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=['run','build','day','metric','sample','value','unit','batchOps','elapsedMs'])
        writer.writeheader();writer.writerows(samples)
    lines=['# B3.1 pilot — measured, not a performance budget approval','',
           '| Run | Build | Day | Raw UTF-8 bytes | Temporary bytes | Fundamental bytes |',
           '|---|---|---:|---:|---:|---:|']
    for row in rows:
        m=row.get('archive') or {}
        lines.append(f"| {row['run']} | {row['build']} | {row['day']} | {row['rawBytes']} | {m.get('temporaryBytes','N/A')} | {m.get('fundamentalBytes','N/A')} |")
    lines+=['','## Pooled raw samples (descriptive; clustered by run)',
            '| Build | Day | Metric | n | Median ms | P95 ms | MAD ms | Min / max ms |',
            '|---|---:|---|---:|---:|---:|---:|---:|']
    for group in report['aggregate']:
        a=group['pooled']
        lines.append(f"| {group['build']} | {group['day']} | {group['metric']} | {a['n']} | {a['median']:.6f} | {a['p95']:.6f} | {a['mad']:.6f} | {a['min']:.6f} / {a['max']:.6f} |")
    lines+=['','Checks: '+str(sum(c['pass'] for c in checks))+'/'+str(len(checks)),
            'No natural progression, 818-day growth or final UI latency claim.',
            'See pilot.json for raw samples, comparisons, environment and diagnostic errors.']
    (OUT/'summary.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
def metric(run,label,day,name,values,unit='ms',batch_ops=1):
    for i,elapsed in enumerate(values,1):
        samples.append({'run':run,'build':label,'day':day,'metric':name,'sample':i,
                        'value':elapsed/batch_ops,'unit':unit,'batchOps':batch_ops,'elapsedMs':elapsed})
    return stats([x/batch_ops for x in values])
checks=[];rows=[];samples=[];comparisons=[];errors=[];replays={};identities={}
rng_probes={};reloads=[]
report={'scope':'B3.1 M01 only; prepared common legacy state, two real dawns, eventLab disabled, no natural progression, no new UI',
        'runId':os.getenv('GITHUB_RUN_ID'),'job':os.getenv('GITHUB_JOB'),'sha':os.getenv('GITHUB_SHA'),
        'platform':platform.platform(),'environment':environment(),
        'orders':ORDERS,'warmup':5,'microSamples':30,'scratchSamples':5,'fastBatchOps':1024,
        'checks':checks,'identities':identities,'rows':rows,'samples':samples,'comparisons':comparisons,'errors':errors,
        'reloads':reloads,'rngProbes':rng_probes}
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
            prepared=g.evaluate("""async()=>{
              pause();closeModal();
              const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
              S=baseState('excel');S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
              S=normalizeSave(S);WorldGen.install(S.world);S.origin.seen=true;S.origin.activated=true;
              for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
              S.day=10;S.speed=0;S.morale=20;S.regions.r1.civ.morale=20;
              // Preserve canonical queues and all normalized fields.
              S.eventLab.enabled=false;S.eventLab.ledger={};
              S.settings.technical=true;S.devMode=false;S.pending=null;S.expeditionReports=[];
              S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,['raccolta','costruzione'].includes(k)?1:0]));
              const r=S.regions.r1;r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);
              r.wood=50;r.material=50;r.fibers=10;r.civ.infrastructure.ripari=60;
              r.civ.clothing.rudimentary=12;r.protectedFood=20;S.policy='stagionale';
              S.workDirectives.constructionPolicy={new:1,maintenance:0};
              S.workDirectives.repairBuildings=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,EXCEL_CIV_MODEL.infrastructure[k].priority]));
              // Normalize after all fixture assignments, not before them only.
              S.stockTradition=StockEngine.normalize(S.stockTradition,S.policy,S.regions);
              S=normalizeSave(S);WorldGen.install(S.world);
              const before=JSON.stringify(S),n=normalizeSave(structuredClone(S));
              const fixed=before===JSON.stringify(n)&&before===JSON.stringify(S);
              const changed=Object.keys({...S,...n}).filter(k=>JSON.stringify(S[k])!==JSON.stringify(n[k]));
              const queues=Array.isArray(S.eventLab.deferred)&&Array.isArray(S.eventLab.informationQueue);
              const stock=S.stockTradition.known.includes(S.policy);
              ui.selected='r1';ui.previousSpeed=null;ui.resumeOnClose=false;mainMenuHide();closeModal();
              return {saved:await saveAsync(true),fixed,changed,queues,stock}}""")
            check('F01 common fixture canonical EventLab queues',prepared['queues'])
            check('F02 common fixture current stock policy known',prepared['stock'])
            check('F03 complete common fixture normalization fixed point before save',prepared['fixed'],prepared['changed'])
            assert prepared['saved']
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
              const out={sectionBytes:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,size(v)])),times:{},batchOps:{},timerResolutionMs:null};
              let last=performance.now(),resolution=Infinity;
              for(let i=0;i<10000;i++){const t=performance.now();if(t>last)resolution=Math.min(resolution,t-last);last=t;}
              out.timerResolutionMs=Number.isFinite(resolution)?resolution:null;
              const fns={stringify:()=>JSON.stringify(S),parse:()=>JSON.parse(raw),clone:()=>structuredClone(S)};
              if(typeof NarrativeMemoryEngine!=='undefined'){
                const store=window.parent.MioCivNarrativeMemoryCore.store;
                fns.project=()=>store.project(S);fns.measure=()=>store.measure(S);
              }
              for(const [k,f] of Object.entries(fns)){
                const count=['project','measure'].includes(k)?1024:1;
                const batch=()=>{let result;for(let i=0;i<count;i++)result=f();return result;};
                for(let i=0;i<5;i++)batch();
                const a=[];for(let i=0;i<30;i++){const t=performance.now();batch();a.push(performance.now()-t)}
                out.times[k]=a;out.batchOps[k]=count;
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
            for k in ('project','measure'):
                if k in values['times']:
                    check(f'F07 {run} {label} d{day} {k} batch duration measurable',
                          len(values['times'][k])==30 and min(values['times'][k])>0)
            return values['sectionBytes'],{k:metric(run,label,day,k,v,batch_ops=values['batchOps'].get(k,1))
                    for k,v in values['times'].items()},values['batchOps'],values['timerResolutionMs']
        for run,order in enumerate(ORDERS,1):
            replays[run]={}
            for label in order:
                context=None
                t_case=time.perf_counter()
                try:
                    context,page,game,boot_ms=boot(label)
                    t=time.perf_counter()
                    prep=game.evaluate("""async initial=>{
                      pause();closeModal();S=structuredClone(initial);WorldGen.install(S.world);
                      if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);
                      const before=JSON.stringify(S),n=normalizeSave(structuredClone(S));
                      const fixed=before===JSON.stringify(n)&&before===JSON.stringify(S);
                      const changed=Object.keys({...S,...n}).filter(k=>JSON.stringify(S[k])!==JSON.stringify(n[k]));
                      ui.selected='r1';ui.previousSpeed=null;ui.resumeOnClose=false;mainMenuHide();closeModal();
                      return {saved:await saveAsync(true),fixed,changed}}""",source)
                    check(f'F03 {run} {label} common fixture fixed point before save',prep['fixed'],prep['changed'])
                    page.wait_for_function(READY)
                    setup_ms=(time.perf_counter()-t)*1000
                    seed(game)
                    first=snap(game,page)
                    check(f'{run} {label} day10 prepared native save exact',prep['saved'] and exact(first))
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
                            section_bytes,ms,batches,resolution=bench(game,page,s['raw'],run,label,day)
                            row['sectionBytes']=section_bytes;row['microStats']=ms
                            row['batchOps']=batches;row['timerResolutionMs']=resolution
                            post=snap(game,page)
                            check(f'{run} {label} d{day} measurement read-only on authority/live/raw/RNG',
                                  all(s[k]==post[k] for k in ('raw','live','authority','revision','rng')))
                        rows.append(row)
                        print('P052_B31_SAMPLE '+json.dumps(row,ensure_ascii=False),flush=True)
                    replays[run][label]=replay
                    original=snap(game,page)
                    for attempt in (1,2):
                        before=snap(game,page)
                        t=time.perf_counter();page.reload(wait_until='commit');page.wait_for_function(READY)
                        reload_ms=(time.perf_counter()-t)*1000
                        game=page.frame(name='gameFrame');after=snap(game,page)
                        metric(run,label,12,'warmReload' if attempt==1 else 'secondReload',[reload_ms])
                        # No normalization of measured live/raw after tick;
                        # both reloads must be exact against the original.
                        same=exact(after) and before['raw']==after['raw']==original['raw'] and before['revision']==after['revision']==original['revision']
                        detail={'run':run,'build':label,'attempt':attempt,'ms':reload_ms,'exact':same,
                                'beforeSha':sha(before['raw']),'afterSha':sha(after['raw']),
                                'beforeRevision':before['revision'],'afterRevision':after['revision'],
                                'differences':differences(json.loads(before['raw']),json.loads(after['raw']))}
                        check(f'F0{3+attempt} {run} {label} reload {attempt} exact with unchanged revision',same,detail if not same else None)
                        reloads.append(detail)
                        print('P052_B31_RELOAD '+json.dumps(detail),flush=True)
                    # Actual weighted runtime selector, not direct artificial
                    # Math.random calls. Separate from measured dawns. No
                    # persistence or gameplay effect is asserted for this probe.
                    seed(game)
                    rng_before=snap(game,page)
                    rng=game.evaluate("""()=>{const candidates=SacredContext20.candidates();
                      const choices=Array.from({length:16},()=>SacredContext20.choose());
                      return {candidates,choices,rng:structuredClone(window.b31Rng)}}""")
                    rng_after=snap(game,page)
                    read_only=all(rng_before[k]==rng_after[k] for k in ('live','raw','authority','revision'))
                    consumed=rng['rng']['calls']==16 and rng_after['rng']==rng['rng'] and rng_before['rng']['calls']==0
                    valid=bool(rng['candidates']) and all(c is not None and c in rng['candidates'] for c in rng['choices'])
                    check(f'F06 {run} {label} real weighted selection draws RNG and preserves authority',read_only and consumed and valid)
                    rng_probes.setdefault(run,{})[label]=rng
                    print('P052_B31_RNG '+json.dumps({'run':run,'build':label,'calls':rng['rng']['calls'],
                        'seed':rng['rng']['seed'],'candidateCount':len(rng['candidates']),
                        'selected':[x['id'] if x else None for x in rng['choices']],'readOnly':read_only,
                        'valid':valid,'digest':sha(canonical(rng))},ensure_ascii=False),flush=True)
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
        for run in range(1,4):
            group=rng_probes.get(run,{})
            for label in ('P05.1','B2'):
                check(f'F06 {run} P04 vs {label} nonzero RNG and full weighted selections exact',
                      'P04' in group and label in group and group['P04']==group[label] and group['P04']['rng']['calls']==16)
        for label in SPECS:
            baseline=rng_probes.get(1,{}).get(label)
            check(f'F06 {label} independent nonzero RNG repeat exact',
                  baseline is not None and baseline['rng']['calls']==16 and
                  all(rng_probes.get(run,{}).get(label)==baseline for run in (2,3)))
        browser.close()
    check('27 checkpoint rows and 18 cross-build checkpoint comparisons',len(rows)==27 and len(comparisons)==18)
    check('F04/F05 all 18 reloads measured',len(reloads)==18)
    check('F06 all nine weighted RNG probes exercised',sum(len(g) for g in rng_probes.values())==9)
    check('F08 2214 measured samples, no discarded samples',len(samples)==2214 and all(math.isfinite(x['value']) and x['value']>=0 for x in samples))
    check('F09 runner metadata recorded',bool(report['environment']['python'] and report['environment']['playwright'] and report['chromium']))
    check('no page or probe errors',not errors,errors or None)
except Exception as exc:
    errors.append({'fatal':str(exc)})
    check('pilot prerequisites and execution',False,str(exc))
finally:
    report['elapsedSeconds']=time.perf_counter()-started
    report['environment']['utcEnd']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())
    report['aggregate']=aggregate()
    report['passed']=sum(c['pass'] for c in checks);report['failed']=sum(not c['pass'] for c in checks)
    print('P052_B31_ENV '+json.dumps({**report['environment'],'chromium':report.get('chromium')}),flush=True)
    for group in report['aggregate']:
        print('P052_B31_AGGREGATE '+json.dumps(group),flush=True)
    write_report()
    print('P052_B31_SUMMARY '+json.dumps({'passed':report['passed'],'failed':report['failed'],
          'rows':len(rows),'comparisons':len(comparisons),'samples':len(samples),'reloads':len(reloads),
          'rngProbes':sum(len(g) for g in rng_probes.values()),'errors':errors,'elapsedSeconds':report['elapsedSeconds'],
          'reviewRequired':[{'run':r['run'],'day':r['day'],'build':r['build'],'bytes':r['archive']['temporaryBytes']}
                            for r in rows if r.get('archive') and r['archive']['reviewRequired']]}),flush=True)
assert report['failed']==0,'B3.1 pilot failed; inspect diagnostic paths and artifacts before proceeding'
print('P052_B31_BASELINE_PASS '+json.dumps({'checks':len(checks),'rows':len(rows),'scope':'M01 pilot only'}),flush=True)
print('P052_B31_FIX01_PASS '+json.dumps({'checks':len(checks),'rows':len(rows),'samples':len(samples),'reloads':len(reloads),'scope':'M01 pilot only; nonzero weighted selector separate, not stochastic dawn replay'}),flush=True)
