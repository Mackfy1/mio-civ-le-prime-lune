#!/usr/bin/env python3
"""RELOAD-01 DIAGNOSTIC-02: ledger order and metric boot provenance, derived from the immutable M02 pilot."""
import argparse
import csv
import hashlib
import json
import math
import re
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
ORDERS=[('P04','P05.1','B2')]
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
    print(('PASS ' if condition else 'FAIL ')+' B32R2 '+name,flush=True)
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
report={'scope':'RELOAD-01 DIAGNOSTIC-02; diagnostic only, no A06 certification',
        'runId':os.getenv('GITHUB_RUN_ID'),'job':os.getenv('GITHUB_JOB'),'sha':os.getenv('GITHUB_SHA'),
        'platform':platform.platform(),'environment':environment(),
        'orders':ORDERS,'warmup':5,'microSamples':30,'scratchSamples':5,'fastBatchOps':1024,
        'checks':checks,'identities':identities,'rows':rows,'samples':samples,'comparisons':comparisons,'errors':errors,
        'reloads':reloads,'daily':daily,'actions':actions,'costs':costs,'checkpoints':CHECKPOINTS,'policy':'reports first; discovery acknowledgement; first presented actual decision; no fallback or deferral; stop on no progress'}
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
                print('P052_B32R2_ACTION '+json.dumps(item,ensure_ascii=False),flush=True)
                assert result['result'] is not False and exact(after) and n['day']==day and progress and after['revision']>before['revision'], ('dispatcher no exact progress',item)
                metric(run,label,day,'dispatchEndToEnd',[elapsed])
                # Compare semantic commands/results and revisions/RNG, not timing.
                trace.append({k:v for k,v in item.items() if k not in ('run','build','elapsedMs')})
            raise RuntimeError('64-command guard reached; do not skip pending')
        # Only future documents are instrumented. No source bytes or storage API
        # results are changed; original native calls and transaction outcomes are retained.
        TRACE = """(()=>{
          const tag='__B32R_IDB__';
          const p=IDBObjectStore.prototype, seen=new WeakSet();
          const emit=x=>{try{console.debug(tag+JSON.stringify(x))}catch(_){}};
          for(const method of ['put','add','delete','clear']){
            const original=p[method];
            p[method]=function(...args){
              const tx=this.transaction;
              const watch=tx.db.name==='MioCiv-Game-State'&&this.name==='snapshots';
              if(watch){
                const value=method==='put'||method==='add'?args[0]:null;
                const key=method==='put'||method==='add'?args[1]:args[0];
                emit({phase:'call',method,key:key??null,revision:value?.revision??null,
                  day:value?.day??value?.lastPersistedDay??null,
                  rawLength:typeof value?.raw==='string'?value.raw.length:null,
                  stack:new Error().stack});
                if(!seen.has(tx)){
                  seen.add(tx);
                  for(const type of ['complete','abort','error'])tx.addEventListener(type,()=>emit({phase:type,error:tx.error?.name??null}),{once:true});
                }
              }
              return Reflect.apply(original,this,args);
            };
          }
        })()"""
        NATIVE = """()=>new Promise((resolve,reject)=>{
          const req=indexedDB.open('MioCiv-Game-State');
          req.onupgradeneeded=()=>{req.transaction.abort();reject(Error('missing existing database'))};
          req.onerror=()=>reject(req.error);
          req.onsuccess=()=>{
            const db=req.result;
            try{
              const tx=db.transaction('snapshots','readonly'),s=tx.objectStore('snapshots'),out={};
              for(const k of ['current','previous','metadata']){
                const q=s.get(k);q.onsuccess=()=>{out[k]=q.result??null};
              }
              tx.oncomplete=()=>{db.close();resolve(out)};
              tx.onabort=tx.onerror=()=>{db.close();reject(tx.error??Error('native read failed'))};
            }catch(e){db.close();reject(e)}
          };
        })"""
        report['reloadDiagnostic']=[]
        report['firstBootBoundary']=[]
        report['diagnosticLimit']='A06 original unchanged; clone boot boundary is not an actual reload; one independent primary trajectory per build.'
        EXPECTED={
          'P04':'947e90d3deb1f67e7ec554d15c9bb820ff0a9846a3265bbde79a9feaa207a31a',
          'P05.1':'947e90d3deb1f67e7ec554d15c9bb820ff0a9846a3265bbde79a9feaa207a31a',
          'B2':'63a7be5a903463e1f6667fa6a0e684cc0909fdbb03ba4025b538d23106cd7b4a'
        }
        def native(p):
            return p.evaluate(NATIVE)
        def listener(p,trace):
            def receive(msg):
                if msg.text.startswith('__B32R_IDB__'):
                    trace.append(json.loads(msg.text[len('__B32R_IDB__'):]))
            p.on('console',receive)
        def byte_diff(a,b):
            aa=a.encode();bb=b.encode()
            n=min(len(aa),len(bb));i=next((i for i in range(n) if aa[i]!=bb[i]),n)
            return {'equal':aa==bb,'leftBytes':len(aa),'rightBytes':len(bb),
                    'firstOffset':None if aa==bb else i,
                    'leftHex':aa[max(0,i-24):i+64].hex(),
                    'rightHex':bb[max(0,i-24):i+64].hex()}
        def order_diff(a,b):
            result=[];count=0
            def walk(x,y,path):
                nonlocal count
                if isinstance(x,dict) and isinstance(y,dict):
                    if list(x)!=list(y):
                        count+=1
                        if len(result)<100:result.append({'path':path,'left':list(x),'right':list(y)})
                    for k in x.keys()&y.keys():walk(x[k],y[k],path+'/'+str(k))
                elif isinstance(x,list) and isinstance(y,list):
                    for i,(l,r) in enumerate(zip(x,y)):walk(l,r,path+'/'+str(i))
            walk(a,b,'$')
            return {'count':count,'first100':result}
        def delta(before,after):
            a=json.loads(before['raw']);b=json.loads(after['raw'])
            return {'beforeSha':sha(before['raw']),'afterSha':sha(after['raw']),
                    'beforeRevision':before['revision'],'afterRevision':after['revision'],
                    'bytes':byte_diff(before['raw'],after['raw']),
                    'canonicalEqual':canonical(a)==canonical(b),
                    'semanticPaths':differences(a,b),'keyOrder':order_diff(a,b),
                    'archiveEqual':canonical(a.get('narrativeMemories'))==canonical(b.get('narrativeMemories')),
                    'exactBefore':exact(before),'exactAfter':exact(after),
                    'liveRawEqualAfter':after['live']==after['raw'],
                    'rawAuthorityEqualAfter':after['raw']==after['authority'],
                    'liveAuthorityEqualAfter':after['live']==after['authority'],
                    'backendAfter':after['backend'],'blockedAfter':after['blocked'],
                    'worldExactAfter':after['worldExact'],
                    'liveShaAfter':sha(after['live']),'authorityShaAfter':sha(after['authority']),
                    'rngBefore':before.get('rng'),'rngAfter':after.get('rng')}
        def save_capture(name,before,after,bn,an):
            folder=OUT/name;folder.mkdir(parents=True,exist_ok=True)
            for tag,s,n in [('before',before,bn),('after',after,an)]:
                for k in ('raw','live','authority'):
                    (folder/(tag+'-'+k+'.json')).write_bytes(s[k].encode())
                (folder/(tag+'-native.json')).write_text(json.dumps(n,ensure_ascii=False,indent=2),encoding='utf-8')
        def normalize_probe(g,p):
            before=snap(g,p);bn=native(p)
            normalized=g.evaluate("()=>JSON.stringify(normalizeSave(structuredClone(S)))")
            after=snap(g,p);an=native(p)
            assert before==after and bn==an, 'normalization probe was not isolated'
            a=json.loads(before['raw']);b=json.loads(normalized)
            return {'bytes':byte_diff(before['raw'],normalized),'rawSha':sha(before['raw']),
                    'normalizedSha':sha(normalized),'canonicalEqual':canonical(a)==canonical(b),
                    'semanticPaths':differences(a,b),'keyOrder':order_diff(a,b),'readOnly':True}
        report['scope']='D11-D17 read-only release diagnostics; no A06 certification'
        report['inventory']=[];report['boundaries']=[];report['metricsBoot']=[]
        report['migrationCases']=[];report['orderTrials']=[]
        # D11 lexical inventory across ALL canonical game/shell/Atlas fragments
        # and embedded sources, not just EventLab. Alias/indirect review is manual.
        manifest_doc=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
        paths=set(manifest_doc['parts'])
        for sources in manifest_doc.get('embedded_sources',{}).values():paths.update(sources.values())
        for path in sorted(paths):
            file=ROOT/path
            lines=file.read_text(encoding='utf-8').splitlines()
            for i,line in enumerate(lines,1):
                if not re.search(r'\bledger\b|migrateLedger|MetricsEngine\s*\.\s*capture\s*\(',line):continue
                report['inventory'].append({'path':path,'line':i,'text':line})
        check('D11 canonical source inventory acquired',bool(report['inventory']) and any('migrateLedger' in x['text'] for x in report['inventory']))
        print('P052_B32R2_INVENTORY '+json.dumps({'filesScanned':len(paths),'hits':len(report['inventory']),
            'metricsCaptureSites':[x for x in report['inventory'] if re.search(r'(?<![A-Za-z])MetricsEngine\s*\.\s*capture\s*\(',x['text'])],
            'migrationSites':[x for x in report['inventory'] if 'migrateLedger' in x['text']]},ensure_ascii=False),flush=True)
        METRIC_TRACE="""(()=>{
          const original=Array.prototype.push;
          Array.prototype.push=function(...args){
            for(const row of args){
              if(row&&typeof row==='object'&&Object.hasOwn(row,'day')&&Object.hasOwn(row,'population')&&
                 Object.hasOwn(row,'women')&&Object.hasOwn(row,'men')&&Object.hasOwn(row,'theoretical')&&Object.hasOwn(row,'required')){
                try{console.debug('__B32R_METRIC__'+JSON.stringify({row,stack:new Error().stack}))}catch(_){}
              }
            }
            return Reflect.apply(original,this,args);
          };
        })()"""
        def attach(p,trace,metrics,label):
            listener(p,trace)
            def on_console(msg):
                if msg.text.startswith('__B32R_METRIC__'):
                    metrics.append(json.loads(msg.text[len('__B32R_METRIC__'):]))
            p.on('console',on_console)
            p.on('pageerror',lambda e:errors.append({'build':label,'pageError':str(e)}))
            p.on('dialog',lambda d:d.accept());p.set_default_timeout(30000)
        def new_instrumented(label,storage=None):
            f=browser.new_context(storage_state=storage) if storage is not None else browser.new_context()
            f.add_init_script(TRACE);f.add_init_script(METRIC_TRACE)
            f.route('**/*',lambda route:route.fulfill(body=builds[label],content_type='text/html') if route.request.url==URL else (route.fulfill(body='<html></html>',content_type='text/html') if route.request.url==URL+'/blank' else route.abort()))
            p=f.new_page();trace=[];metrics=[];attach(p,trace,metrics,label)
            return f,p,trace,metrics
        def start(p):
            p.goto(URL,wait_until='commit');p.wait_for_function(READY)
            g=p.frame(name='gameFrame');assert g is not None
            return g
        def history(s):
            return json.loads(s['raw']).get('metrics',{}).get('history',[])
        def metric_reload(label,mode,p,g,trace,metrics):
            before=snap(g,p);bn=native(p)
            trace.clear();metrics.clear()
            p.reload(wait_until='commit');p.wait_for_function(READY)
            g=p.frame(name='gameFrame');after=snap(g,p);an=native(p)
            item=delta(before,after)
            item.update(build=label,mode=mode,day=json.loads(before['raw'])['day'],
                        historyBefore=history(before),historyAfter=history(after),
                        trace=list(trace),metricsTrace=list(metrics))
            save_capture(label+'-'+mode,before,after,bn,an)
            report['metricsBoot'].append(item)
            print('P052_B32R2_METRIC_BOOT '+json.dumps(item,ensure_ascii=False),flush=True)
            return item
        def setup_fixture(g,p):
            prep=g.evaluate("""async initial=>{
              pause();closeModal();S=structuredClone(initial);WorldGen.install(S.world);
              if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);
              const before=JSON.stringify(S),n=normalizeSave(structuredClone(S));
              const fixed=before===JSON.stringify(n)&&before===JSON.stringify(S);
              ui.selected='r1';ui.previousSpeed=null;ui.resumeOnClose=false;mainMenuHide();closeModal();
              return {saved:await saveAsync(true),fixed}}""",source)
            p.wait_for_function(READY);seed(g)
            assert prep['saved'] and prep['fixed'] and exact(snap(g,p))
        def actual_step(g,p,run,label,day):
            before=snap(g,p);prior=json.loads(before['raw'])
            assert prior['day']==day-1 and not prior.get('pending') and not prior.get('expeditionReports')
            result=g.evaluate('async()=>await tickAsync()');p.wait_for_function(READY)
            tick=snap(g,p);ts=json.loads(tick['raw'])
            assert exact(tick) and ts['day']==day and tick['revision']>before['revision']
            assert result is not False or ts.get('pending') or ts.get('expeditionReports')
            commands=drain(g,p,run,label,day)
            ss=snap(g,p);state=json.loads(ss['raw'])
            assert exact(ss) and state['day']==day and not state.get('pending') and not state.get('expeditionReports')
            assert sum(r['pop'] for r in state['regions'].values())>0
            archive_valid(g)
            return ss,commands
        def migrate_cases(g,p,label):
            before=snap(g,p);bn=native(p)
            result=g.evaluate("""()=>{
              const id='diag-event',key=i=>'registry:'+id+':'+i;
              const one=EventSchedule59.done(EventSchedule59.pending(null,key(1),11),11,'a');
              const two=EventSchedule59.done(EventSchedule59.pending(one,key(2),15),15,'b');
              const three=EventSchedule59.pending(two,key(3),19);
              const other=EventSchedule59.done(EventSchedule59.pending(null,'bulletin:diag@global:1',12),12,null,'chronicle');
              const legacy=r=>{const x=structuredClone(r);for(const k of ['history','count','lastTriggeredDay','lastResolvedDay'])delete x[k];return x};
              const cases=[
                ['canonical',{[id]:two,'diag@global':other}],
                ['canonical-reordered',{'diag@global':other,[id]:two}],
                ['legacy',{[key(2)]:legacy(two),'diag@global':other,[key(1)]:legacy(one)}],
                ['mixed-pending',{[id]:two,'diag@global':other,[key(3)]:legacy(three),[key(1)]:legacy(one)}],
                ['mixed-duplicate',{[id]:two,[key(2)]:legacy(two),'diag@global':other}],
                ['real-ledger',structuredClone(S.eventLab.ledger)]
              ];
              return cases.map(([name,input])=>{
                const source=JSON.stringify(input),out=EventSchedule59.migrateLedger(input),
                  again=EventSchedule59.migrateLedger(structuredClone(out));
                return {name,input:JSON.parse(source),output:out,inputUnchanged:source===JSON.stringify(input),
                        beforeKeys:Object.keys(input),afterKeys:Object.keys(out),fixed:JSON.stringify(out)===JSON.stringify(again)};
              });
            }""")
            assert before==snap(g,p) and bn==native(p),'migration probes mutated authority'
            for item in result:
                item['build']=label
                item['semanticEqual']=canonical(item['input'])==canonical(item['output'])
                if item['name']!='real-ledger':
                    r=item['output']['diag-event']
                    item['historyKeys']=[x['key'] for x in r['history']]
                    item['count']=r['count'];item['status']=r['status']
                    assert item['output']['diag@global']==item['input']['diag@global']
                    assert item['historyKeys']==['registry:diag-event:1','registry:diag-event:2']
                    assert r['count']==(3 if item['name']=='mixed-pending' else 2)
                    assert r['status']==('pending' if item['name']=='mixed-pending' else 'done')
                assert item['inputUnchanged'] and item['fixed']
                report['migrationCases'].append(item)
                print('P052_B32R2_MIGRATION '+json.dumps(item,ensure_ascii=False),flush=True)
            check(label+' D13 isolated canonical legacy mixed and real migrations captured',len(result)==6)
        def fork_at(ctx,label,ss,bn):
            f,p,trace,metrics=new_instrumented(label,ctx.storage_state(indexed_db=True))
            try:
                p.goto(URL+'/blank');assert native(p)==bn,'fork native mismatch'
                trace.clear();metrics.clear()
                g=start(p);after=snap(g,p);an=native(p)
                item=delta(ss,after)
                item.update(build=label,day=json.loads(ss['raw'])['day'],trace=list(trace),metricsTrace=list(metrics))
                save_capture(label+'-ledger-boundary',ss,after,bn,an)
                return item
            finally:f.close()
        def twin(ctx,label,ss,bn,reverse):
            f,p,trace,metrics=new_instrumented(label,ctx.storage_state(indexed_db=True))
            try:
                p.goto(URL+'/blank');assert native(p)==bn,'twin native mismatch'
                g=start(p)
                # Controlled order-only perturbation AFTER boot. No production
                # trajectory is modified. Both copies execute same save API.
                target=g.evaluate("""async reverse=>{
                  const entries=Object.entries(S.eventLab.ledger);
                  if(reverse)entries.reverse();
                  S.eventLab.ledger=Object.fromEntries(entries);
                  const wanted=Object.keys(S.eventLab.ledger);
                  return {wanted,saved:await saveAsync(true)};
                }""",reverse)
                p.wait_for_function(READY);seed(g)
                begin=snap(g,p);b=json.loads(begin['raw'])
                assert target['saved'] and exact(begin)
                assert list(b['eventLab']['ledger'])==target['wanted'],'order not retained by save'
                steps=[];commands=[]
                for day in range(b['day']+1,b['day']+8):
                    s,cmd=actual_step(g,p,2 if reverse else 1,label,day)
                    # Compare relative revisions: initial save may be a no-op.
                    steps.append({'day':day,'fullCanonicalSha':sha(canonical(json.loads(s['raw']))),
                                  'revisionDelta':s['revision']-begin['revision'],'rng':s['rng']})
                    for c in cmd:
                        cc={**c,'revisionBefore':c['revisionBefore']-begin['revision'],
                            'revisionAfter':c['revisionAfter']-begin['revision']}
                        commands.append(cc)
                return {'reverse':reverse,'initialKeys':target['wanted'],
                        'initialCanonicalSha':sha(canonical(b)),'steps':steps,'commands':commands}
            finally:f.close()
        for label in ('P04','P05.1','B2'):
            ctx=None
            try:
                # D14/15: actual reload of fresh native ordinary boot state and
                # separate prepared fixture, never reuse the altered primary.
                f,p,tr,mt=new_instrumented(label)
                try:
                    g=start(p)
                    s=snap(g,p);assert exact(s)
                    initial={'build':label,'day':json.loads(s['raw'])['day'],'history':history(s),'metricsTrace':list(mt),'trace':list(tr)}
                    print('P052_B32R2_ORDINARY_BOOT '+json.dumps(initial,ensure_ascii=False),flush=True)
                    report.setdefault('ordinaryInitial',[]).append(initial)
                    ordinary=metric_reload(label,'ordinary-reload',p,g,tr,mt)
                    assert ordinary['exactAfter']
                finally:f.close()
                f,p,tr,mt=new_instrumented(label)
                try:
                    g=start(p);setup_fixture(g,p)
                    fixture=metric_reload(label,'fixture-reload',p,g,tr,mt)
                    assert fixture['exactAfter'] and len(fixture['historyBefore'])==0 and len(fixture['historyAfter'])==1
                    assert fixture['metricsTrace'],'no metric capture stack'
                    check(label+' D14 D15 native fresh and synthetic actual reload evidence',True)
                finally:f.close()
                # D16: contiguous scan of *ledger* order, irrespective of
                # the independent metrics anomaly at day 10.
                ctx,p,g,_=boot(label);setup_fixture(g,p)
                found=None
                for day in range(10,101):
                    ss=snap(g,p) if day==10 else actual_step(g,p,1,label,day)[0]
                    before=snap(g,p)
                    probe=g.evaluate("""()=>{
                      const source=structuredClone(S.eventLab.ledger);
                      const out=EventSchedule59.migrateLedger(source);
                      return {before:source,after:out,beforeKeys:Object.keys(source),afterKeys:Object.keys(out)};
                    }""")
                    assert before==snap(g,p),'ledger probe mutated live/native state'
                    reordered=probe['beforeKeys']!=probe['afterKeys']
                    entry={'build':label,'day':day,'keysBefore':probe['beforeKeys'],'keysAfter':probe['afterKeys'],
                           'canonicalEqual':canonical(probe['before'])==canonical(probe['after']),'reordered':reordered}
                    report['boundaries'].append(entry)
                    print('P052_B32R2_BOUNDARY '+json.dumps(entry,ensure_ascii=False),flush=True)
                    if reordered:
                        found=day;bn=native(p)
                        item=fork_at(ctx,label,ss,bn)
                        report.setdefault('ledgerBoot',[]).append(item)
                        print('P052_B32R2_LEDGER_BOOT '+json.dumps(item,ensure_ascii=False),flush=True)
                        assert snap(g,p)==ss and native(p)==bn
                        migrate_cases(g,p,label)
                        a=twin(ctx,label,ss,bn,False);b=twin(ctx,label,ss,bn,True)
                        same=a['initialCanonicalSha']==b['initialCanonicalSha'] and a['steps']==b['steps'] and a['commands']==b['commands']
                        distinct=a['initialKeys']!=b['initialKeys']
                        trial={'build':label,'boundaryDay':day,'distinctOrder':distinct,'equal':same,'actualDecisions':len(a['commands']),'left':a,'right':b}
                        report['orderTrials'].append(trial)
                        print('P052_B32R2_ORDER_TRIAL '+json.dumps(trial,ensure_ascii=False),flush=True)
                        check(label+' D12 distinct-order twin evidence acquired',distinct and len(a['steps'])==len(b['steps'])==7)
                        # Divergence is evidence, not automatically a failure to acquire.
                        assert snap(g,p)==ss and native(p)==bn
                        break
                check(label+' D16 first contiguous ledger boundary located',found is not None,found)
            except Exception as exc:
                errors.append({'build':label,'error':str(exc)})
                check(label+' diagnostic acquisition',False,str(exc))
            finally:
                if ctx:ctx.close()
        browser.close()
    check('D11-D16 required evidence groups',len(report['metricsBoot'])==6 and len(report['migrationCases'])==18 and len(report['orderTrials'])==3 and len(report.get('ledgerBoot',[]))==3)
    check('no page or probe errors',not errors,errors or None)
except Exception as exc:
    errors.append({'fatal':str(exc)})
    check('diagnostic prerequisites and execution',False,str(exc))
finally:
    report['elapsedSeconds']=time.perf_counter()-started
    report['passed']=sum(c['pass'] for c in checks);report['failed']=sum(not c['pass'] for c in checks)
    report['D17']='Pending human/source review; no runtime changes or automatic FIX authorization.'
    (OUT/'reload-diagnostic02.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('P052_B32R2_SUMMARY '+json.dumps({'passed':report['passed'],'failed':report['failed'],
         'metrics':len(report.get('metricsBoot',[])),'migrationCases':len(report.get('migrationCases',[])),
         'orderTrials':len(report.get('orderTrials',[])),'boundaries':len(report.get('boundaries',[])),
         'errors':errors,'elapsedSeconds':report['elapsedSeconds']}),flush=True)
assert report['failed']==0,'RELOAD-01 DIAGNOSTIC-02 acquisition incomplete'
print('P052_B32R2_DIAGNOSTIC02_ACQUIRED — A06 remains suspended; D17 review pending',flush=True)
