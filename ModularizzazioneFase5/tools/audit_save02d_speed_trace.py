"""Trace actual timer commits without changing runtime or suppressing the failing test."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
_,html=compile_html()
out=Path(__file__).resolve().parents[1]/'reports'/'save02d-speed-trace.json'
rows=[]
def diff(a,b,p=''):
    if isinstance(a,dict) and isinstance(b,dict):
        return [v for k in sorted(a.keys()|b.keys()) for v in (diff(a[k],b[k],p+'/'+k) if k in a and k in b else [{'path':p+'/'+k,'before':a.get(k),'after':b.get(k),'before_present':k in a,'after_present':k in b}])]
    if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        return [v for i,(x,y) in enumerate(zip(a,b)) for v in diff(x,y,p+'/'+str(i))]
    return [] if a==b else [{'path':p or '/','before':a,'after':b}]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for mode in ('pause_during_commit','pause_after_commit'):
        ctx=browser.new_context()
        ctx.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/trace' else r.abort())
        page=ctx.new_page()
        page.goto('http://127.0.0.1/trace',wait_until='commit')
        page.wait_for_function('()=>{try{return MioCivShell.status().gameReady&&MioCivShell.status().editorReady&&!MioCivOperations.status().busy}catch(e){return false}}')
        g=page.frame(name='gameFrame')
        g.evaluate("""async()=>{pause();const cat=structuredClone(S.unifiedCatalog),tech=structuredClone(S.technologyCatalog);S=baseState('excel');S.speed=0;S.origin.seen=true;S.unifiedCatalog=cat;S.technologyCatalog=tech;S.eventLab.enabled=false;ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;ui.decisionChainActive=false;mainMenuHide();closeModal();MetricsEngine.capture();renderAll();if(!await saveAsync(true))throw Error('fixture');window.traceRolls=0;let seed=13579;Math.random=()=>{traceRolls++;seed=seed*16807%2147483647;return seed/2147483647;};}""")
        page.wait_for_function('!MioCivOperations.status().busy')
        page.evaluate("""()=>{
          const b=MioCivSaveManager.backend();window.traceBackend=b;window.traceRequests=[];window.traceReleases=[];window.traceCommits=[];
          MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:(k,v)=>{
            const index=traceRequests.length;traceRequests.push({index,key:k,raw:v,operation:MioCivOperations.status(),revision:b.status().session.revision});
            return new Promise((resolve,reject)=>traceReleases.push(async()=>{try{await b.write(k,v);traceCommits.push({index,revision:b.status().session.revision});resolve();}catch(e){reject(e);}}));
          }});
        }""")
        stages=[]
        def snap(label):
            row={'label':label,'live':g.evaluate('({day:S.day,speed:S.speed,generation:autoGeneration,timer:ticker,rolls:traceRolls})'),
                 'storage':page.evaluate("""async()=>{const b=traceBackend,k=traceRequests[0]?.key;const raw=k?await b.read(k):null;let saved=raw?JSON.parse(raw):null;return {requests:traceRequests.map(x=>({index:x.index,day:JSON.parse(x.raw).day,speed:JSON.parse(x.raw).speed,operation:x.operation,revision:x.revision})),commits:traceCommits,queued:traceReleases.length,operation:MioCivOperations.status(),revision:b.status().session.revision,disk:saved?{day:saved.day,speed:saved.speed}:null}}""")}
            stages.append(row)
            print('TRACE '+json.dumps(row,ensure_ascii=False),flush=True)
        if mode=='pause_after_commit':
            # Observe the real scheduling of the second x5 timer. Pause in the
            # same browser turn (microtask), after the completed lease releases,
            # before any 220ms callback can run. All timers remain native.
            g.evaluate("""()=>{
              const native=window.setTimeout;let count=0;
              window.afterCommitPause=null;
              window.setTimeout=function(callback,delay,...args){
                const id=native.call(this,callback,delay,...args);
                if(delay===220 && callback.name==='run' && ++count===2){
                  window.setTimeout=native;
                  queueMicrotask(()=>{
                    window.afterCommitPause={day:S.day,speed:S.speed,busy:Operations.status().busy,timer:ticker};
                    document.getElementById('pauseBtn').click();
                  });
                }
                return id;
              };
            }""")
        g.evaluate('setSpeed(1);setSpeed(5)')
        page.wait_for_function('traceReleases.length===1')
        snap('first-request')
        page.wait_for_timeout(1200)
        snap('old-timer-expired')
        if mode=='pause_during_commit':
            g.locator('#pauseBtn').click()
            snap('paused-before-first-commit')
        page.evaluate('traceReleases.shift()()')
        page.wait_for_function('!MioCivOperations.status().busy || traceReleases.length>0')
        snap('first-commit-complete')
        if mode=='pause_after_commit':
            g.wait_for_function('window.afterCommitPause!==null')
            boundary=g.evaluate('window.afterCommitPause')
            assert boundary['day']==2 and boundary['speed']==5 and not boundary['busy'],boundary
            snap('paused-after-first-commit')
        for i in range(3):
            if not page.evaluate('MioCivOperations.status().busy'):break
            page.wait_for_function('!MioCivOperations.status().busy || traceReleases.length>0')
            if not page.evaluate('traceReleases.length'):break
            snap('additional-request-'+str(i+1))
            page.evaluate('traceReleases.shift()()')
            page.wait_for_function('!MioCivOperations.status().busy || traceReleases.length>0')
        page.wait_for_timeout(1150)
        snap('final')
        payloads=page.evaluate('traceRequests.map(x=>JSON.parse(x.raw))')
        delta=[{'from':i-1,'to':i,'changes':diff(payloads[i-1],payloads[i])} for i in range(1,len(payloads))]
        row={'mode':mode,'stages':stages,'payload_differences':delta,'payloads':payloads}
        rows.append(row)
        print('PAYLOAD_DIFF '+json.dumps({'mode':mode,'delta':delta},ensure_ascii=False),flush=True)
        out.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
        ctx.close()
    browser.close()
for r in rows:
    final=r['stages'][-1]
    assert final['live']['day']==2 and final['live']['speed']==0 and final['live']['timer'] is None,final
    assert not final['storage']['operation']['busy'] and not final['storage']['queued'] and final['storage']['disk']['day']==2,final
    if r['mode']=='pause_during_commit':
        assert len(r['payloads'])==len(final['storage']['commits'])==2
        assert r['payload_differences']==[{'from':0,'to':1,'changes':[{'path':'/speed','before':5,'after':0}]}],r['payload_differences']
        assert final['storage']['disk']['speed']==0
    else:
        assert len(r['payloads'])==len(final['storage']['commits'])==1 and not r['payload_differences']
        # Pause after a completed lease is a transient interface change: the
        # current contract does not issue a standalone save on idle pause.
        assert final['storage']['disk']['speed']==5
print('PASS SAVE-02D: pausa durante e dopo il commit, nessuna alba duplicata',flush=True)
