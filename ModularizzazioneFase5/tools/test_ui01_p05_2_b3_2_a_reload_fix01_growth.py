#!/usr/bin/env python3
"""RELOAD-01 FIX-01 four-release growth replay; historical negative controls, strict candidate A06."""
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
URL='http://127.0.0.1/ui052b32a'
CHECKPOINTS=(10,25,50,75,100)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
SPECS={
    'P04':('dist/MioCiv_UI01_P04_5_FINAL_POLISH_02_CANDIDATO.html',3911697,'068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2','023ace743708b6201caa99d59fadec4a05b027ed'),
    'P05.1':('dist/MioCiv_UI01_P05_1_E_FINAL_AUDIT_01_FIX_01_CANDIDATO.html',3912388,'1049381876dd2767514c4da4f0017a59808b92c008ba489ed28ee4bf4af6d8d2','12677ab4199df892a02dda38db2fff963132dfd3'),
    'B2':('dist/MioCiv_UI01_P05_2_B2_3_A_CANDIDATO.html',3995130,'7a8efb6884b15c2e04c783323db3d3a5959f8539bacfeba4b12af2ad06923e2e','6a061a1d0de4710fdde1d6e833f0a63284ee1ceb'),
}
ORDERS=[('P04','P05.1','B2','B2FIX'),('P05.1','B2','B2FIX','P04'),('B2','B2FIX','P04','P05.1')]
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
    print(('PASS ' if condition else 'FAIL ')+' B32FIXG '+name,flush=True)
def write_report():
    (OUT/'pilot.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (OUT/'samples.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=['run','build','day','metric','sample','value','unit','batchOps','elapsedMs'])
        writer.writeheader();writer.writerows(samples)
    lines=['# B3.2-A growth pilot — measured, not a performance budget approval','',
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
            'Controlled fixture and real dispatchers, not unrestricted natural progression or 818-day growth.',
            'See pilot.json for raw samples, comparisons, environment and diagnostic errors.']
    (OUT/'summary.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
def metric(run,label,day,name,values,unit='ms',batch_ops=1):
    for i,elapsed in enumerate(values,1):
        samples.append({'run':run,'build':label,'day':day,'metric':name,'sample':i,
                        'value':elapsed/batch_ops,'unit':unit,'batchOps':batch_ops,'elapsedMs':elapsed})
    return stats([x/batch_ops for x in values])
checks=[];rows=[];samples=[];comparisons=[];errors=[];replays={};identities={}
daily=[];actions=[];costs=[];reloads=[];checkpoint_states={};action_sequences={}
report={'scope':'B3.2-A M02 growth pilot; prepared common legacy state, EventLab enabled, day 10 to 100, real dispatchers, no fabricated facts',
        'runId':os.getenv('GITHUB_RUN_ID'),'job':os.getenv('GITHUB_JOB'),'sha':os.getenv('GITHUB_SHA'),
        'platform':platform.platform(),'environment':environment(),
        'orders':ORDERS,'warmup':5,'microSamples':30,'scratchSamples':5,'fastBatchOps':1024,
        'checks':checks,'identities':identities,'rows':rows,'samples':samples,'comparisons':comparisons,'errors':errors,
        'reloads':reloads,'daily':daily,'actions':actions,'costs':costs,'checkpoints':CHECKPOINTS,'policy':'reports first; discovery acknowledgement; first presented actual decision; no fallback or deferral; stop on no progress'}
started=time.perf_counter()
try:
    manifest,compiled=compile_html()
    SPECS['B2FIX']=(manifest['output'],manifest['release_bytes'],manifest['release_sha256'],subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip())
    report['scope']='M02 four builds x 3; unchanged A06 for B2FIX, historical negative controls explicitly classified'
    builds={}
    for label,(path,size,digest,commit) in SPECS.items():
        data=(ROOT/path).read_bytes()
        identities[label]={'path':path,'certifiedCommit':commit,'bytes':len(data),'sha256':sha(data)}
        assert len(data)==size and sha(data)==digest,('identity',label,identities[label])
        builds[label]=data
        check(label+' pinned certified HTML identity',True)
    check('current strict compiled bytes match FIX-01 manifest and distinct artifact',
          compiled==builds['B2FIX'] and builds['B2FIX']!=builds['B2'] and manifest['release_sha256']==SPECS['B2FIX'][2] and len(manifest['parts'])==286)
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
              S.eventLab.enabled=true;S.eventLab.ledger={};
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
            check('A01 common fixture canonical EventLab queues',prepared['queues'])
            check('A01 common fixture current stock policy known',prepared['stock'])
            check('A01 complete common fixture normalization fixed point before save',prepared['fixed'],prepared['changed'])
            assert prepared['saved']
            p.wait_for_function(READY)
            raw=g.evaluate('SaveManager.readRaw()')
            assert raw==g.evaluate('JSON.stringify(S)')==p.evaluate('MioCivSaveManager.exportPersistedAsync()')
            source=json.loads(raw)
            assert source['day']==10 and 'narrativeMemories' not in source and source['eventLab']['enabled'] is True
            report['fixture']={'sha256':sha(raw),'bytes':len(raw.encode()),'day':10,'seedPreparation':19,'seedReplay':42,
                               'eventLabEnabled':True,'population':sum(r['pop'] for r in source['regions'].values()),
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
            db=p.evaluate("""async ({raw,day})=>{const b=MioCivIndexedDBBackend.create({databaseName:'MioCiv-B32A-Scratch-'+day});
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
                    check(f'A04 {run} {label} d{day} {k} batch duration measurable',
                          len(values['times'][k])==30 and min(values['times'][k])>0)
            return values['sectionBytes'],{k:metric(run,label,day,k,v,batch_ops=values['batchOps'].get(k,1))
                    for k,v in values['times'].items()},values['batchOps'],values['timerResolutionMs']
        def drain(g,p,run,label,day):
            """All actual pending work, bounded guard; never clear a pending object."""
            trace=[]
            for ordinal in range(1,65):
                before=snap(g,p);state=json.loads(before['raw'])
                assert exact(before) and state['day']==day and state['eventLab']['enabled']
                pending=state.get('pending');reports=state.get('expeditionReports') or []
                if not reports and pending is None:
                    assert not state['eventLab'].get('informationQueue'), 'orphan information queue'
                    return trace
                # Precedence follows advanceFlow's presentation order.
                t=time.perf_counter()
                result=g.evaluate("""async()=>{
                  const pending=structuredClone(S.pending);
                  if(S.expeditionReports?.length){
                    const report=structuredClone(S.expeditionReports[0]);
                    const result=await acknowledgeExpeditionReportAsync();
                    return {route:'report',reportId:report.feedId??null,pending,result:result===false?false:null};
                  }
                  if(S.pending?.kind==='registry-discovery'||S.pending?.kind==='discovery'){
                    const result=await acknowledgeDiscoveryAsync();
                    return {route:'acknowledge',pending,result:result===false?false:null};
                  }
                  const ev=pendingEventData();
                  if(!ev||!Array.isArray(ev.choices)||!ev.choices.length)throw Error('No presented choice: '+JSON.stringify(S.pending));
                  const options=ev.choices.map((c,i)=>({index:i,label:String(c[0]??''),id:c[2]??null}));
                  const choice=options[0];
                  const result=await resolveEventAsync(choice.index);
                  return {route:'decision',pending,options,choice,result:result===false?false:null};
                }""")
                p.wait_for_function(READY)
                elapsed=(time.perf_counter()-t)*1000
                after=snap(g,p);n=json.loads(after['raw'])
                progress=(len(n.get('expeditionReports') or [])<len(reports) if reports else n.get('pending')!=pending)
                item={'run':run,'build':label,'day':day,'ordinal':ordinal,'command':result,
                      'revisionBefore':before['revision'],'revisionAfter':after['revision'],
                      'rngBefore':before['rng'],'rngAfter':after['rng'],'elapsedMs':elapsed,
                      'pendingAfter':n.get('pending'),'reportCountAfter':len(n.get('expeditionReports') or []),
                      'operationalSha256':sha(canonical(project(n)))}
                actions.append(item)
                print('P052_B32FIXG_ACTION '+json.dumps(item,ensure_ascii=False),flush=True)
                assert result['result'] is not False and exact(after) and n['day']==day and progress and after['revision']>before['revision'], ('dispatcher no exact progress',item)
                metric(run,label,day,'dispatchEndToEnd',[elapsed])
                # Compare semantic commands/results and revisions/RNG, not timing.
                trace.append({k:v for k,v in item.items() if k not in ('run','build','elapsedMs')})
            raise RuntimeError('64-command guard reached; do not skip pending')
        for run,order in enumerate(ORDERS,1):
            replays[run]={};action_sequences[run]={};checkpoint_states[run]={}
            for label in order:
                context=None;t_case=time.perf_counter();last_day=None
                replay={};command_trace=[];checkpoints={}
                replays[run][label]=replay;action_sequences[run][label]=command_trace;checkpoint_states[run][label]=checkpoints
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
                    page.wait_for_function(READY);setup_ms=(time.perf_counter()-t)*1000
                    seed(game)
                    first=snap(game,page)
                    check(f'A01 {run} {label} fixed point and native exact day10',prep['saved'] and prep['fixed'] and exact(first),prep['changed'])
                    assert checks[-1]['pass']
                    initial=json.loads(first['raw'])
                    assert initial['eventLab']['enabled'] and initial.get('devMode') is not True and not initial.get('testScenario')
                    assert not initial.get('pending') and not initial.get('expeditionReports')
                    if label in ('B2','B2FIX'):
                        m=archive_valid(game)
                        check(f'A01 {run} {label} no artificial legacy history',m['startedDay']==m['asOfDay']==10 and m['recentCount']==m['fundamentalCount']==0 and m['continuity'] is not True)
                    else:check(f'A01 {run} {label} historical archive absent','narrativeMemories' not in initial)
                    assert checks[-1]['pass']
                    metric(run,label,10,'coldBoot',[boot_ms]);metric(run,label,10,'fixtureSaveEndToEnd',[setup_ms])
                    fundamentals={};seen_recent={}
                    for day in range(10,101):
                        last_day=day;tick_ms=None;tick_result=None;pre_commands=0
                        if day!=10:
                            before=snap(game,page);prior=json.loads(before['raw'])
                            assert prior['day']==day-1 and not prior.get('pending') and not prior.get('expeditionReports')
                            t=time.perf_counter();tick_result=game.evaluate('async()=>await tickAsync()');page.wait_for_function(READY)
                            tick_ms=(time.perf_counter()-t)*1000
                            metric(run,label,day,'tickEndToEnd',[tick_ms])
                            tick=snap(game,page);ts=json.loads(tick['raw'])
                            check(f'A02 {run} {label} d{day} native dawn exact and revision advanced',
                                  exact(tick) and ts['day']==day and tick['revision']>before['revision'] and ts['eventLab']['enabled'])
                            assert checks[-1]['pass'], ('dawn failed',day,tick_result)
                            # tickAsync may legitimately return false after committing a pending decision.
                            assert tick_result is not False or ts.get('pending') or ts.get('expeditionReports'),('false dawn without pending',day)
                            trace=drain(game,page,run,label,day);command_trace.extend(trace);pre_commands=len(trace)
                        ss=snap(game,page);state=json.loads(ss['raw']);pop=sum(r['pop'] for r in state['regions'].values())
                        check(f'A02 {run} {label} d{day} settled state exact',
                              exact(ss) and state['day']==day and state['eventLab']['enabled'] and not state.get('pending') and not state.get('expeditionReports') and pop>0)
                        assert checks[-1]['pass'], ('settled state or extinction',day,pop)
                        m=archive_valid(game)
                        if label in ('B2','B2FIX'):
                            archive=state['narrativeMemories']
                            recent={x['id']:x for x in archive['recent']};fundamental={x['id']:x for x in archive['fundamental']}
                            # No forced facts; ensure retained rows are immutable, permanent rows never lost.
                            correct=all(fundamental.get(k)==v for k,v in fundamentals.items()) and all(recent[k]==v for k,v in seen_recent.items() if k in recent)
                            correct=correct and len(recent)==len(archive['recent']) and len(fundamental)==len(archive['fundamental'])
                            correct=correct and m['recentCount']<=180 and m['asOfDay']<=day and all(day-179<=x['day']<=day for x in recent.values())
                            # On 10..100 no age-based pruning can occur; count-based pruning may occur only at the cap.
                            correct=correct and (len(recent)==180 or all(k in recent for k in seen_recent))
                            check(f'A03 {run} {label} d{day} memory validation and permanent preservation',correct)
                            assert checks[-1]['pass']
                            fundamentals=fundamental;seen_recent=recent
                        op=sha(canonical(project(state)))
                        item={'run':run,'build':label,'day':day,'actualDay':state['day'],'rawBytes':len(ss['raw'].encode()),
                              'rawSha256':sha(ss['raw']),'operationalSha256':op,'revision':ss['revision'],'rng':ss['rng'],
                              'archive':m,'tickMs':tick_ms,'commands':pre_commands,'population':pop,
                              'inhabitedRegions':sum(r['pop']>0 for r in state['regions'].values()),
                              'eventLedgerCount':len(state['eventLab']['ledger']),
                              'feedCount':len(state.get('feed') or []),'tickResult':tick_result}
                        daily.append(item)
                        replay[day]={'op':op,'rng':ss['rng'],'revision':ss['revision']}
                        if day in CHECKPOINTS:
                            checkpoints[day]=project(state)
                            section_bytes,ms,batches,resolution=bench(game,page,ss['raw'],run,label,day)
                            item={**item,'sectionBytes':section_bytes,'microStats':ms,'batchOps':batches,'timerResolutionMs':resolution}
                            post=snap(game,page)
                            check(f'A04 {run} {label} d{day} measurements preserve live raw authority RNG',
                                  all(ss[k]==post[k] for k in ('raw','live','authority','revision','rng')))
                            rows.append(item);print('P052_B32FIXG_SAMPLE '+json.dumps(item,ensure_ascii=False),flush=True)
                        else:
                            print('P052_B32FIXG_DAY '+json.dumps(item,ensure_ascii=False),flush=True)
                    check(f'A02 {run} {label} complete consecutive 10..100',list(replay)==list(range(10,101)))
                    last=snap(game,page);final=json.loads(last['raw'])
                    check(f'A05 {run} {label} actual registry events exercised',len(final['eventLab']['ledger'])>0)
                    if label in ('B2','B2FIX'):
                        check(f'A05 {run} {label} actual narrative producers exercised',
                              bool(final['narrativeMemories']['recent'] or final['narrativeMemories']['fundamental']))
                    # No artificial RNG draw: report coverage, including zero if not naturally reached.
                    print('P052_B32FIXG_COVERAGE '+json.dumps({'run':run,'build':label,'rng':last['rng'],
                        'ledgerCount':len(final['eventLab']['ledger']),'commands':len(command_trace),
                        'archive':archive_valid(game)}),flush=True)
                    for attempt in (1,2):
                        before=snap(game,page)
                        t=time.perf_counter();page.reload(wait_until='commit');page.wait_for_function(READY)
                        elapsed=(time.perf_counter()-t)*1000
                        game=page.frame(name='gameFrame');after=snap(game,page)
                        metric(run,label,100,'warmReload' if attempt==1 else 'secondReload',[elapsed])
                        same=exact(after) and before['raw']==after['raw']==last['raw'] and before['revision']==after['revision']==last['revision']
                        detail={'run':run,'build':label,'attempt':attempt,'ms':elapsed,'exact':same,
                                'beforeSha':sha(before['raw']),'afterSha':sha(after['raw']),
                                'beforeRevision':before['revision'],'afterRevision':after['revision'],
                                'differences':differences(json.loads(before['raw']),json.loads(after['raw']))}
                        # Keep the original A06 predicate and actual outcome for ALL releases.
                        detail['role']='candidate' if label=='B2FIX' else 'historical-negative'
                        detail['immediateExact']=exact(after) and before['raw']==after['raw'] and before['revision']==after['revision']
                        detail['canonicalEqual']=canonical(json.loads(before['raw']))==canonical(json.loads(after['raw']))
                        if label=='B2FIX':
                            check(f'A06 {run} {label} reload {attempt} exact',same,detail if not same else None)
                        else:
                            expectedBefore='63a7be5a903463e1f6667fa6a0e684cc0909fdbb03ba4025b538d23106cd7b4a' if label=='B2' else '947e90d3deb1f67e7ec554d15c9bb820ff0a9846a3265bbde79a9feaa207a31a'
                            expectedAfter='cde98375007c1fd5a6ffd61831d1837b0dae85cefbc4b861fbe748690e7c8e64' if label=='B2' else 'c546d13b189da70e79844ea96d450b0c2751edbdbd25d8a139f70a8adec618ca'
                            negative=not same and exact(after) and detail['canonicalEqual'] and sha(last['raw'])==expectedBefore and last['revision']==114 and sha(after['raw'])==expectedAfter and after['revision']==115
                            negative=negative and ((attempt==1 and before['raw']==last['raw'] and before['revision']==114 and not detail['immediateExact']) or (attempt==2 and detail['immediateExact']))
                            check(f'NEGATIVE-CONTROL {run} {label} reload {attempt} known historical A06 FAIL',negative,detail)
                        reloads.append(detail);print('P052_B32FIXG_RELOAD '+json.dumps(detail),flush=True)
                except Exception as exc:
                    errors.append({'run':run,'build':label,'day':last_day,'error':str(exc)})
                    check(f'A07 {run} {label} all pilot probes completed',False,str(exc))
                finally:
                    if context is not None:context.close()
                    cost={'run':run,'build':label,'seconds':time.perf_counter()-t_case,'lastDay':last_day}
                    costs.append(cost);print('P052_B32FIXG_CASE_COST '+json.dumps(cost),flush=True)
            for label in ('P05.1','B2','B2FIX'):
                a=replays[run].get('P04',{});b=replays[run].get(label,{})
                mismatches=[day for day in range(10,101) if day not in a or day not in b or a[day]!=b[day]]
                details=[]
                for day in CHECKPOINTS:
                    x=checkpoint_states[run]['P04'].get(day);y=checkpoint_states[run][label].get(day)
                    if x is None or y is None:details.append({'day':day,'missing':True})
                    elif x!=y:details.append({'day':day,'paths':differences(x,y)})
                commands_equal=action_sequences[run]['P04']==action_sequences[run][label]
                diff={'run':run,'build':label,'equal':not mismatches and commands_equal,'mismatchDays':mismatches,
                      'firstMismatch':mismatches[0] if mismatches else None,'checkpointDetails':details,'commandsEqual':commands_equal}
                comparisons.append(diff)
                check(f'A07 {run} P04 vs {label} all 91 daily operational digests, RNG, revision and commands equal',diff['equal'],diff if not diff['equal'] else None)
                print('P052_B32FIXG_DIFFERENTIAL '+json.dumps(diff,ensure_ascii=False),flush=True)
        for label in SPECS:
            a=replays.get(1,{}).get(label,{})
            equal=len(a)==91 and all(replays.get(i,{}).get(label)==a and action_sequences[i][label]==action_sequences[1][label] for i in (2,3))
            check(f'A07 {label} full same-build replay across 3 fresh contexts',equal)
        browser.close()
    check('A07 1092 daily states and 60 full checkpoints',len(daily)==1092 and len(rows)==60)
    for run in (1,2,3):
        a=[(r['day'],r['rawSha256'],r['archive'],r['rng'],r['revision']) for r in daily if r['run']==run and r['build']=='B2']
        b=[(r['day'],r['rawSha256'],r['archive'],r['rng'],r['revision']) for r in daily if r['run']==run and r['build']=='B2FIX']
        check(f'T16 {run} B2 vs FIX full raw and narrative trajectory before reload',len(a)==91 and a==b)
    check('A07 9 cross-build full trajectory comparisons',len(comparisons)==9 and all(x['equal'] for x in comparisons))
    check('A06 six candidate exact reloads and 18 expected historical negative controls',len(reloads)==24 and sum(x['role']=='candidate' and x['exact'] for x in reloads)==6 and sum(x['role']=='historical-negative' and not x['exact'] for x in reloads)==18)
    check('A04 all measured samples finite and nonnegative',bool(samples) and all(math.isfinite(x['value']) and x['value']>=0 for x in samples))
    check('A07 no page or probe errors',not errors,errors or None)
except Exception as exc:
    errors.append({'fatal':str(exc)})
    check('A07 pilot prerequisites and execution',False,str(exc))
finally:
    report['elapsedSeconds']=time.perf_counter()-started
    report['environment']['utcEnd']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())
    report['aggregate']=aggregate()
    report['passed']=sum(c['pass'] for c in checks);report['failed']=sum(not c['pass'] for c in checks)
    print('P052_B32FIXG_ENV '+json.dumps({**report['environment'],'chromium':report.get('chromium')}),flush=True)
    # Full per-day statistics and raw sample rows are in artifacts, no filtering.
    write_report()
    print('P052_B32FIXG_SUMMARY '+json.dumps({'passed':report['passed'],'failed':report['failed'],
          'days':len(daily),'checkpoints':len(rows),'comparisons':len(comparisons),'samples':len(samples),
          'actions':len(actions),'reloads':len(reloads),'errors':errors,'elapsedSeconds':report['elapsedSeconds'],
          'reviewRequired':[{'run':r['run'],'day':r['day'],'build':r['build'],'bytes':r['archive']['temporaryBytes']}
                            for r in daily if r.get('archive') and r['archive']['reviewRequired']]}),flush=True)
assert report['failed']==0,'FIX-01 growth pilot failed; inspect controls, candidate A06 and artifacts'
print('P052_B32FIXG_GROWTH_PILOT_PASS '+json.dumps({'checks':len(checks),'days':len(daily),'checkpoints':len(rows),
    'samples':len(samples),'actions':len(actions),'reloads':len(reloads),'scope':'M02 pilot to day100 only'}),flush=True)
