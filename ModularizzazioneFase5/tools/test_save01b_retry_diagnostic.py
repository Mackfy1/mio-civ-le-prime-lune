"""Riproduzione isolata SAVE-01B: evidenza del clic, pubblicazione e retry.
C.2.6: lettura autorevole finale verificata; snapshot temporanei della cache verificata.
Nessun motore sostituito; JSON diagnostico minimo, nessuna partita personale.
"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

parser=argparse.ArgumentParser()
parser.add_argument('--repetitions',type=int,default=20)
parser.add_argument('--corrected',action='store_true')
parser.add_argument('--hold-write',action='store_true')
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args()
_,html=compile_html()
# Strumentazione della sola copia compilata in memoria. I callback originali
# vengono chiamati una volta; nessuna modifica a sorgenti/algoritmi del prodotto.
text=html.decode().replace(' function publishRecovery(state,pending){',
    " function publishRecovery(state,pending){window.retryEvidence?.push({event:'publish-start',time:performance.now()});")
text=text.replace('(pending?.onRetry||publish)(state);notify(status());return true;',
    "(pending?.onRetry||publish)(state);window.retryEvidence?.push({event:'publish-end',time:performance.now(),snapshot:window.retrySnapshot?.()});notify(status());return true;")
text=text.replace("return window.MioCivOperations.async('recupero-asincrono',retryAsync,lease);",
    "const result=window.MioCivOperations.async('recupero-asincrono',retryAsync,lease);window.retryObserved=result;result.then(value=>window.retryEvidence?.push({event:'retry-completed',time:performance.now(),value,snapshot:window.retrySnapshot?.()}));return result;")
rows=[];errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for repetition in range(args.repetitions):
        ctx=browser.new_context()
        ctx.route('**/*',lambda r:r.fulfill(body=text,content_type='text/html'))
        page=ctx.new_page();page.set_default_timeout(15000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        page.goto('http://127.0.0.1/retry',wait_until='commit')
        page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        game=page.frame(name='gameFrame')
        game.evaluate("""async()=>{
          mainMenuHide();closeModal();S.pending=null;S.expeditionReports=[];ui.decisionChainActive=false;
          const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
          e.id='save01b-test';e.title='Fixture persistenza';e.delivery='decision';
          e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
          e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
          e.choices=[{id:'consumare',label:'Consumare una unità',description:'Solo fixture del test',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];delete e.effects;
          S.unifiedCatalog.events=[e];S.eventLab.ledger={};S.eventLab.enabled=true;S.eventLab.lastActivationDay=0;S.regions.r1.wood=20;
          UnifiedCatalog44.clean(S.unifiedCatalog);await saveAsync(true);await EventLab.evaluateNowAsync(null,{id:e.id});
          if(!(await SuspendedTrials.suspendAsync())||!(await SuspendedTrials.resumeAsync(0)))throw Error('Rinvio/ripresa fixture non riusciti');
        }""")
        page.evaluate("""()=>{const m=MioCivSaveManager;window.retryBackend=m.backend();m.useAsyncAdapter({read:k=>retryBackend.read(k),remove:k=>retryBackend.remove(k),write(){throw new DOMException('Quota sintetica SAVE-01B','QuotaExceededError')}});}""")
        game.locator('[data-choice="0"]').click()
        page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
        assert game.evaluate('S.pending!==null && S.regions.r1.wood===20')
        assert page.evaluate('JSON.parse(MioCivSaveManager.emergency().raw).regions.r1.wood===19')
        page.evaluate("""()=>{
          MioCivSaveManager.useAsyncAdapter(null);window.retryEvidence=[];
          window.retrySnapshot=()=>{const g=document.getElementById('gameFrame').contentWindow;
            const live=g.MioCivUnifiedGame.snapshot(),raw=MioCivSaveManager.readRaw(),saved=raw===null?null:JSON.parse(raw);
            const pick=s=>s?{pending:s.pending,wood:s.regions.r1.wood,speed:s.speed,day:s.day,ledger:s.eventLab.ledger['save01b-test']}:null;
            return {live:pick(live),persisted:pick(saved),coordinator:MioCivOperations.status(),manager:MioCivSaveManager.status()};};
        }""")
        if args.hold_write:
            page.evaluate("""()=>MioCivSaveManager.useAsyncAdapter({read:k=>retryBackend.read(k),write:(k,v)=>new Promise((resolve,reject)=>{window.releaseRetryWrite=()=>retryBackend.write(k,v).then(resolve,reject);})})""")
        game.get_by_role('button',name='Riprova salvataggio',exact=True).click()
        immediate=page.evaluate('({time:performance.now(),snapshot:retrySnapshot(),completed:retryEvidence.some(e=>e.event==="retry-completed")})')
        if args.hold_write:
            page.wait_for_function('typeof window.releaseRetryWrite==="function"')
            page.evaluate('()=>releaseRetryWrite()')
        if args.corrected:
            page.wait_for_function('!window.MioCivOperations.status().busy')
            assert not page.evaluate('MioCivSaveManager.status().blocked')
            corrected=page.evaluate('({time:performance.now(),snapshot:retrySnapshot()})')
        # Il completamento della Promise è la barriera osservata, non un ritardo.
        completed=page.evaluate('async()=>{const result=await retryObserved;return {result,time:performance.now(),snapshot:retrySnapshot()};}')
        page.wait_for_function('!MioCivOperations.status().busy')
        events=page.evaluate('retryEvidence')
        authoritative=page.evaluate('MioCivSaveManager.exportPersistedAsync().then(JSON.parse)')
        assert authoritative['pending'] is None and authoritative['regions']['r1']['wood']==19
        assert len(authoritative['eventLab']['ledger']['save01b-test']['history'])==1
        def ok(snapshot):
            s=snapshot['live']
            return s['pending'] is None and s['wood']==19 and s['speed']==0
        selected=corrected if args.corrected else immediate
        rows.append({'repetition':repetition+1,'immediate':immediate,'completed':completed,'selected':selected,'events':events,'authoritativeAfter':{'pending':authoritative['pending'],'wood':authoritative['regions']['r1']['wood'],'ledger':authoritative['eventLab']['ledger']['save01b-test']},'originalAssertionPassed':ok(immediate['snapshot']),'selectedAssertionPassed':ok(selected['snapshot'])})
        assert completed['result'] is True and ok(completed['snapshot']),rows[-1]
        assert completed['snapshot']['persisted']['pending'] is None and completed['snapshot']['persisted']['wood']==19
        assert len([e for e in events if e['event']=='publish-end'])==1
        ctx.close()
    browser.close()
assert not errors,errors
result={'repetitions':args.repetitions,'corrected':args.corrected,'controlledWriteBarrier':args.hold_write,
        'immediateFailures':sum(not r['originalAssertionPassed'] for r in rows),
        'selectedFailures':sum(not r['selectedAssertionPassed'] for r in rows),'errors':errors,'rows':rows}
args.output.parent.mkdir(parents=True,exist_ok=True)
args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in result.items() if k!='rows'},ensure_ascii=False))
if args.corrected:assert result['selectedFailures']==0
