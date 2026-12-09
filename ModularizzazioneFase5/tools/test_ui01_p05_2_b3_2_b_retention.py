#!/usr/bin/env python3
"""B3.2-B retention boundaries; M02 native progression, no fabricated memories."""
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
OUT.add_argument('--run',type=int,choices=(1,2,3),required=True)
ARGS=OUT.parse_args();RUN=ARGS.run;OUT=ARGS.out
OUT.mkdir(parents=True,exist_ok=True)
URL='http://127.0.0.1/ui052b32a'
END=371
CHECKPOINTS=(10,100,179,180,181,360,361,369,370,371)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
SPECS={
    'P04':('dist/MioCiv_UI01_P04_5_FINAL_POLISH_02_CANDIDATO.html',3911697,'068e9c25b705fc267e4b5dc62c83c34e3d1a0d21b6fb2a5a978305bc06cd83d2','023ace743708b6201caa99d59fadec4a05b027ed'),
    'P05.1':('dist/MioCiv_UI01_P05_1_E_FINAL_AUDIT_01_FIX_01_CANDIDATO.html',3912388,'1049381876dd2767514c4da4f0017a59808b92c008ba489ed28ee4bf4af6d8d2','12677ab4199df892a02dda38db2fff963132dfd3'),
    'B2':('dist/MioCiv_UI01_P05_2_B2_3_A_CANDIDATO.html',3995130,'7a8efb6884b15c2e04c783323db3d3a5959f8539bacfeba4b12af2ad06923e2e','6a061a1d0de4710fdde1d6e833f0a63284ee1ceb'),
}
ORDERS=[('P04','P05.1','B2','B2FIX'),('P05.1','B2','B2FIX','P04'),('B2','B2FIX','P04','P05.1')]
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
    print(('PASS ' if condition else 'FAIL ')+' B32B '+name,flush=True)
def write_report():
    (OUT/'pilot.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (OUT/'samples.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=['run','build','day','metric','sample','value','unit','batchOps','elapsedMs'])
        writer.writeheader();writer.writerows(samples)
    lines=['# B3.2-B retention boundaries — measured, not a performance budget approval','',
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
            'Controlled M02 fixture, retention boundary through 371 only; not 818-day growth or dense synthetic benchmark.',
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
    report['scope']='M02 B3.2-B one of 3 independent paired runs; 4 pinned builds; retention through day371'
    builds={}
    for label,(path,size,digest,commit) in SPECS.items():
        data=(ROOT/path).read_bytes()
        identities[label]={'path':path,'certifiedCommit':commit,'bytes':len(data),'sha256':sha(data)}
        assert len(data)==size and sha(data)==digest,('identity',label,identities[label])
        builds[label]=data
        check(label+' pinned certified HTML identity',True)
    check('current strict compiled bytes match FIX-01 manifest and distinct artifact',
          compiled==builds['B2FIX'] and builds['B2FIX']!=builds['B2'] and sha(compiled)=='97bd1395f57153a004abd92739c99c52208f0aa53d27e79174614c4af487dcfa' and len(manifest['parts'])==286)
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
                print('P052_B32B_ACTION '+json.dumps(item,ensure_ascii=False),flush=True)
                assert result['result'] is not False and exact(after) and n['day']==day and progress and after['revision']>before['revision'], ('dispatcher no exact progress',item)
                metric(run,label,day,'dispatchEndToEnd',[elapsed])
                # Compare semantic commands/results and revisions/RNG, not timing.
                trace.append({k:v for k,v in item.items() if k not in ('run','build','elapsedMs')})
            raise RuntimeError('64-command guard reached; do not skip pending')
        report['retention']=[];report['coverage']={}
        def must(name,condition,detail=None):
            check(name,condition,detail)
            assert condition,(name,detail)
        def observation_rows(st):
            # Known daily fields only; retain permanent passages / future schema.
            o=st.get('observations',{});rows={}
            def add(name,days,fields):
                for d,row in days.items():
                    if d.isdigit() and isinstance(row,dict):
                        for k in fields:
                            if k in row:rows[(name,int(d),k)]=row[k]
            for region,ds in o.get('nutritionHealth',{}).get('regions',{}).items():
                add('nutritionHealth:'+region,ds,('meal','care','injuries'))
            add('workLife',o.get('workLife',{}).get('days',{}),('regions','moraleFinal','effects'))
            add('protectionStock',o.get('protectionStock',{}).get('days',{}),('operations',))
            for d,r in o.get('protectionStock',{}).get('days',{}).items():
                if d.isdigit() and isinstance(r,dict):
                    for rid,rr in r.get('regions',{}).items():
                        if isinstance(rr,dict):
                            for k,v in rr.items():
                                if k in ('construction','inventory','maintenance') and (not isinstance(v,dict) or v.get('version')!=1):continue
                                rows[('protectionStock:'+rid,int(d),k)]=v
            add('demography',o.get('demography',{}).get('days',{}),('final',))
            return rows
        def permanent_movements(st):
            out={}
            ordinary={'expedition-departure','expedition-return','expedition-abandoned-return','carrier-departure','carrier-delivery','carrier-return','carrier-abandoned-return'}
            for d,row in st.get('observations',{}).get('demography',{}).get('days',{}).items():
                if not isinstance(row,dict):continue
                for k,v in row.get('movements',{}).items():
                    try:ident=json.loads(k)
                    except (TypeError,ValueError):ident=None
                    if isinstance(ident,list) and len(ident)==3 and ident[0] in ordinary:continue
                    out[(d,k)]=v
            return out
        # The observations retention is 360 inclusive days; real first observed
        # rows at d11 may not expire until d371. Record both absolute and
        # relative boundaries. No synthetic data or direct archive mutation.
        run=RUN
        order=ORDERS[run-1]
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
                  ui.selected='r1';ui.previousSpeed=null;ui.resumeOnClose=false;mainMenuHide();closeModal();
                  return {saved:await saveAsync(true),fixed}}""",source)
                page.wait_for_function(READY);seed(game)
                must('B01 '+label+' canonical native fixture',prep['saved'] and prep['fixed'] and exact(snap(game,page)))
                metric(run,label,10,'coldBoot',[boot_ms]);metric(run,label,10,'fixtureSaveEndToEnd',[(time.perf_counter()-t)*1000])
                prev_recent={};prev_fund={};prev_obs={};prev_movements={};seen_recent={};expired=[];capped=[];obs_expired=[];relative=set()
                for day in range(10,END+1):
                    last_day=day;tick_ms=None;tick_result=None;pre_commands=0
                    if day!=10:
                        before=snap(game,page);prior=json.loads(before['raw'])
                        assert prior['day']==day-1 and not prior.get('pending') and not prior.get('expeditionReports')
                        t=time.perf_counter();tick_result=game.evaluate('async()=>await tickAsync()');page.wait_for_function(READY)
                        tick_ms=(time.perf_counter()-t)*1000;metric(run,label,day,'tickEndToEnd',[tick_ms])
                        tick=snap(game,page);ts=json.loads(tick['raw'])
                        must(f'B02 {label} d{day} actual dawn and native revision',exact(tick) and ts['day']==day and tick['revision']>before['revision'] and ts['eventLab']['enabled'])
                        assert tick_result is not False or ts.get('pending') or ts.get('expeditionReports')
                        trace=drain(game,page,run,label,day);command_trace.extend(trace);pre_commands=len(trace)
                    ss=snap(game,page);state=json.loads(ss['raw']);pop=sum(r['pop'] for r in state['regions'].values())
                    must(f'B02 {label} d{day} settled native state',exact(ss) and state['day']==day and state['eventLab']['enabled'] and not state.get('pending') and not state.get('expeditionReports') and pop>0)
                    m=archive_valid(game);boundary=[]
                    if m:
                        archive=state['narrativeMemories'];recent={x['id']:x for x in archive['recent']};fund={x['id']:x for x in archive['fundamental']}
                        first=max(m['startedDay'],m['asOfDay']-179)
                        must(f'B03 {label} d{day} exact retained records and permanent history',len(recent)==len(archive['recent'])<=180 and len(fund)==len(archive['fundamental']) and all(fund.get(k)==v for k,v in prev_fund.items()) and all(recent[k]==v for k,v in seen_recent.items() if k in recent) and all(first<=v['day']<=m['asOfDay']<=day for v in recent.values()))
                        if day==10:must('B01 '+label+' empty legacy archive without backfill',m['startedDay']==m['asOfDay']==10 and not recent and not fund)
                        # Validate precisely which PREVIOUS records disappeared:
                        # eligible old records plus newly observed retained records
                        # must yield the last 180 by canonical store order.
                        combined={**prev_recent,**recent};eligible=sorted((v for v in combined.values() if v['day']>=first),key=lambda v:(v['day'],v['ordinal'],v['id']))
                        expected={v['id']:v for v in eligible[-180:]}
                        must(f'B03 {label} d{day} age/count intersection exact',recent==expected)
                        for k,v in prev_recent.items():
                            if k in recent:continue
                            reason='age' if v['day']<first else 'count'
                            event={'build':label,'day':day,'id':k,'recordDay':v['day'],'asOfDay':m['asOfDay'],'inclusiveAge':m['asOfDay']-v['day']+1,'reason':reason}
                            (expired if reason=='age' else capped).append(event);boundary.append(event)
                            print('P052_B32B_EVICTION '+json.dumps(event,ensure_ascii=False),flush=True)
                        seen_recent.update(recent)
                        # Measure real ages 179/180/181, not just absolute albe.
                        for v in seen_recent.values():
                            if day-v['day']+1 in (179,180,181):relative.add(day)
                        must(f'B04 {label} d{day} budget accounting',m['temporaryBytes']==m['recentBytes']+m['metadataBytes'] and m['totalBytes']==m['temporaryBytes']+m['fundamentalBytes'] and m['reviewRequired']==(m['temporaryBytes']>131072))
                        prev_recent=recent;prev_fund=fund
                    else:must(f'B01 {label} d{day} historical archive absent','narrativeMemories' not in state)
                    obs=observation_rows(state);movements=permanent_movements(state)
                    # No old known ordinary fields beyond 360; permanent movement
                    # and unknown future schema are explicitly not age-pruned.
                    cutoff=max(1,day-359)
                    lost=set(prev_obs)-set(obs)
                    must(f'B05 {label} d{day} observational age bound and no premature loss',all(k[1]>=cutoff for k in obs) and all(k[1]<cutoff for k in lost),{'lost':len(lost),'old':sum(k[1]<cutoff for k in obs)})
                    must(f'B05 {label} d{day} permanent movement retention',all(movements.get(k)==v for k,v in prev_movements.items()))
                    if lost:
                        event={'build':label,'day':day,'oldest':min(k[1] for k in lost),'count':len(lost),'firstRetainedDay':cutoff,'groups':sorted({k[0] for k in lost})}
                        obs_expired.append(event);print('P052_B32B_OBSERVATION_EVICTION '+json.dumps(event),flush=True)
                    prev_obs=obs;prev_movements=movements
                    op=sha(canonical(project(state)))
                    item={'run':run,'build':label,'day':day,'rawBytes':len(ss['raw'].encode()),'rawSha256':sha(ss['raw']),'operationalSha256':op,'revision':ss['revision'],'rng':ss['rng'],'archive':m,'tickMs':tick_ms,'commands':pre_commands,'population':pop,'inhabitedRegions':sum(r['pop']>0 for r in state['regions'].values()),'eventLedgerCount':len(state['eventLab']['ledger']),'feedCount':len(state.get('feed') or []),'observations':{'knownFields':len(obs),'oldest':min((k[1] for k in obs),default=None),'permanentMovements':len(movements)},'tickResult':tick_result}
                    daily.append(item);replay[day]={'op':op,'rng':ss['rng'],'revision':ss['revision']}
                    if day in CHECKPOINTS or day in relative or boundary or lost:
                        checkpoints[day]=project(state)
                        # Full benchmark only at fixed absolute checkpoints;
                        # relative/eviction evidence still records raw, archive and observations.
                        if day in CHECKPOINTS:
                            section_bytes,ms,batches,resolution=bench(game,page,ss['raw'],run,label,day)
                            item={**item,'sectionBytes':section_bytes,'microStats':ms,'batchOps':batches,'timerResolutionMs':resolution}
                            post=snap(game,page)
                            must(f'B06 {label} d{day} measurement purity',all(ss[k]==post[k] for k in ('raw','live','authority','revision','rng')))
                            rows.append(item)
                        print('P052_B32B_BOUNDARY '+json.dumps(item,ensure_ascii=False),flush=True)
                    else:print('P052_B32B_DAY '+json.dumps(item,ensure_ascii=False),flush=True)
                must('B02 '+label+' continuous 10..371',list(replay)==list(range(10,END+1)))
                must('B05 '+label+' actual observational eviction observed',bool(obs_expired))
                if label in ('B2','B2FIX'):
                    must('B03 '+label+' real narrative age eviction observed',bool(expired))
                    must('B03 '+label+' real permanent records retained',bool(prev_fund))
                last=snap(game,page)
                report['coverage'][label]={'ageEvictions':expired,'countEvictions':capped,'observationEvictions':obs_expired,'relativeDays':sorted(relative),'rng':last['rng'],'commands':len(command_trace),'permanentMovements':len(prev_movements)}
                print('P052_B32B_COVERAGE '+json.dumps({'build':label,**report['coverage'][label]},ensure_ascii=False),flush=True)
                if label=='B2FIX':
                    # Candidate alone must retain the exact full save on two reloads.
                    # Historical builds are comparison controls before any reload.
                    context.add_init_script(TRACE);write_trace=[]
                    context.on('console',lambda msg:write_trace.append(json.loads(msg.text[len('__B32R_IDB__'):])) if msg.text.startswith('__B32R_IDB__') else None)
                    original_native=page.evaluate(NATIVE)
                    for attempt in (1,2):
                        before=snap(game,page);bn=page.evaluate(NATIVE);write_trace.clear();t=time.perf_counter()
                        page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
                        after=snap(game,page);an=page.evaluate(NATIVE);elapsed=(time.perf_counter()-t)*1000
                        item={'build':label,'attempt':attempt,'day':END,'beforeRevision':before['revision'],'afterRevision':after['revision'],'beforeSha':sha(before['raw']),'afterSha':sha(after['raw']),'ms':elapsed,'exact':exact(after) and before['raw']==after['raw']==last['raw'] and before['revision']==after['revision']==last['revision'] and bn==an==original_native and not write_trace,'nativeExact':bn==an==original_native,'writeTrace':list(write_trace)}
                        reloads.append(item);print('P052_B32B_RELOAD '+json.dumps(item),flush=True)
                        must('B07 candidate exact reload '+str(attempt),item['exact'],item)
            except Exception as exc:
                errors.append({'run':run,'build':label,'day':last_day,'error':str(exc)})
                check('B08 '+label+' trajectory complete',False,str(exc))
            finally:
                if context is not None:context.close()
                cost={'run':run,'build':label,'seconds':time.perf_counter()-t_case,'lastDay':last_day};costs.append(cost)
                print('P052_B32B_CASE_COST '+json.dumps(cost),flush=True)
        for label in ('P05.1','B2','B2FIX'):
            a=replays[run].get('P04',{});b=replays[run].get(label,{})
            mismatches=[day for day in range(10,END+1) if day not in a or day not in b or a[day]!=b[day]]
            commands_equal=action_sequences[run]['P04']==action_sequences[run][label]
            diff={'run':run,'build':label,'equal':not mismatches and commands_equal,'mismatchDays':mismatches,'commandsEqual':commands_equal}
            comparisons.append(diff);check('B08 P04 vs '+label+' daily operational/revision/RNG and dispatch exact',diff['equal'],diff)
            print('P052_B32B_DIFFERENTIAL '+json.dumps(diff),flush=True)
        a=[(r['day'],r['rawSha256'],r['archive'],r['rng'],r['revision']) for r in daily if r['build']=='B2']
        b=[(r['day'],r['rawSha256'],r['archive'],r['rng'],r['revision']) for r in daily if r['build']=='B2FIX']
        check('B08 B2 vs FIX full raw and narrative trajectory before reload',len(a)==END-9 and a==b)
        browser.close()
    check('B08 all daily states and fixed checkpoints',len(daily)==4*(END-9) and len(rows)==4*len(CHECKPOINTS))
    check('B07 candidate reloads exact',len(reloads)==2 and all(r['exact'] for r in reloads))
    check('B06 all measurements finite and nonnegative',bool(samples) and all(math.isfinite(x['value']) and x['value']>=0 for x in samples))
    check('B08 no page or probe errors',not errors,errors or None)
except Exception as exc:
    errors.append({'fatal':str(exc)});check('B08 prerequisites and execution',False,str(exc))
finally:
    report['elapsedSeconds']=time.perf_counter()-started;report['environment']['utcEnd']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())
    report['aggregate']=aggregate();report['passed']=sum(c['pass'] for c in checks);report['failed']=sum(not c['pass'] for c in checks)
    report['run']=RUN
    print('P052_B32B_ENV '+json.dumps({**report['environment'],'chromium':report.get('chromium')}),flush=True)
    write_report()
    print('P052_B32B_SUMMARY '+json.dumps({'run':RUN,'passed':report['passed'],'failed':report['failed'],'days':len(daily),'checkpoints':len(rows),'comparisons':len(comparisons),'samples':len(samples),'actions':len(actions),'reloads':len(reloads),'errors':errors,'elapsedSeconds':report['elapsedSeconds'],'reviewRequired':[{'build':r['build'],'day':r['day'],'bytes':r['archive']['temporaryBytes']} for r in daily if r.get('archive') and r['archive']['reviewRequired']]}),flush=True)
assert report['failed']==0,'B3.2-B boundary run failed or coverage insufficient; no further phases'
print('P052_B32B_RUN_PASS '+json.dumps({'run':RUN,'days':len(daily),'checkpoints':len(rows),'scope':'M02 through 371; no dense count-cap certification'}),flush=True)
