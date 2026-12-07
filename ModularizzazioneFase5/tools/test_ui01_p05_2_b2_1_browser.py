#!/usr/bin/env python3
"""B2.1 browser on assembled HTML. Artificial preparation, actual producer and SAVE-01."""
import hashlib,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
manifest,html=compile_html()
assert hashlib.sha256(html).hexdigest()==manifest['release_sha256']
assert html==(ROOT/manifest['output']).read_bytes()
errors=[];checks=[]
def check(name,condition):
    assert condition,name
    checks.append(name);print('PASS',name,flush=True)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context()
    context.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/ui052b21' else r.abort())
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.set_default_timeout(30000)
    page.goto('http://127.0.0.1/ui052b21',wait_until='commit');page.wait_for_function(READY)
    game=page.frame(name='gameFrame')
    print('B2.1_BOOT '+json.dumps(game.evaluate("()=>({day:S.day,devMode:S.devMode??null,memories:S.narrativeMemories,backend:SaveManager.status().backend})")),flush=True)
    check('new game foundation persisted once',game.evaluate("""()=>S.narrativeMemories?.fundamental.filter(r=>r.kind==='new-civilization').length===1&&JSON.parse(SaveManager.readRaw()).narrativeMemories.fundamental.length===1&&SaveManager.status().backend==='indexedDB'"""))
    check('legacy normalization no backfill',game.evaluate("""()=>{const x=structuredClone(S);delete x.narrativeMemories;x.day=20;const before=JSON.stringify(S);NarrativeMemoryEngine.migrate(x);return x.narrativeMemories.startedDay===20&&x.narrativeMemories.fundamental.length===0&&JSON.stringify(S)===before;}"""))
    check('portable rejects unknown schema',game.evaluate("""()=>{const x=structuredClone(S);x.narrativeMemories.version=2;try{window.parent.MioCivPortableV4.checkGame(x);return false;}catch(e){return true;}}"""))
    # Actual technology acquisition in a private candidate. Do not claim natural progression.
    check('canonical producer isolated and lazy record',game.evaluate("""()=>{const next=structuredClone(S),original=JSON.stringify(S);delete next.technologyProgress?.ceramica;NarrativeMemoryEngine.begin(next);const ok=TechnologyEngine.discover('ceramica',next);return ok&&next.narrativeMemories.fundamental.some(r=>r.id===JSON.stringify(['technology-acquired','ceramica']))&&!TechnologyEngine.discover('ceramica',next)&&JSON.stringify(S)===original;}"""))
    check('first preservation continuity and DEV invalidation',game.evaluate("""()=>{const next=structuredClone(S);NarrativeMemoryEngine.begin(next);for(const id of ['essiccazione','affumicatura','salatura','fermentazione'])delete next.technologyProgress?.[id];if(!TechnologyEngine.discover('essiccazione',next)||!next.narrativeMemories.fundamental.some(r=>r.id===JSON.stringify(['technology-acquired','essiccazione'])))return false;const tainted=structuredClone(S);NarrativeMemoryEngine.invalidateContinuity(tainted);NarrativeMemoryEngine.begin(tainted);delete tainted.technologyProgress?.essiccazione;return TechnologyEngine.discover('essiccazione',tainted)&&tainted.narrativeMemories.recent.some(r=>r.id===JSON.stringify(['technology-acquired','essiccazione']))&&tainted.narrativeMemories.completeFromCreation===false;}"""))
    check('DEV producer excluded',game.evaluate("""()=>{const next=structuredClone(S);next.devMode=true;delete next.technologyProgress?.ceramica;NarrativeMemoryEngine.begin(next);TechnologyEngine.discover('ceramica',next);return !next.narrativeMemories.fundamental.some(r=>r.id===JSON.stringify(['technology-acquired','ceramica']));}"""))
    check('actual registry germination setup',game.evaluate("""async()=>{pause();closeModal();S.pending=null;S.expeditionReports=[];const r=Object.values(S.regions).find(r=>r.pop>0),c=CivEngine.ensure(r);c.plantKnowledge={'orzo-selvatico':{recognized:true,foodUse:true,seasonality:false,reproduction:false}};c.botanicalObservation={'orzo-selvatico':12};c.botanicalObservationDays={'orzo-selvatico':12};const id='agri-germogli',key='registry:'+id+':1';S.eventLab.enabled=true;S.eventLab.ledger[id]=EventSchedule59.pending(null,key,S.day);S.pending={kind:'registry-lab',eventId:id,ledgerId:id,occurrenceKey:key};return await saveAsync(true);}"""))
    live=game.evaluate('JSON.stringify(S)');raw=game.evaluate('SaveManager.readRaw()')
    page.evaluate("""()=>{const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async()=>{throw new DOMException('B2.1 controlled failure','QuotaExceededError')}})}""")
    # Real canonical commitFlow, including the actual agricultural learn operation.
    result=game.evaluate("""async()=>await EventLab.commitAsync(S.pending,0,['Riconosci','','riconoscere-legame',null])""")
    check('failed real commit preserves live and authoritative raw',not result.get('ok') and result.get('persistenceError') and game.evaluate('JSON.stringify(S)')==live and game.evaluate('SaveManager.readRaw()')==raw)
    emergency=game.evaluate("""()=>{const x=JSON.parse(SaveManager.emergency().raw);return x.narrativeMemories.recent.filter(r=>r.kind==='new-research-milestone'&&r.eventId==='agri-germogli');}""")
    check('failed candidate contains one causal memory',len(emergency)==1)
    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
    check('retry succeeds',page.evaluate('MioCivSaveManager.retryAsync()'))
    check('retry publishes same fact once',game.evaluate("""e=>JSON.stringify(S.narrativeMemories.recent.filter(r=>r.eventId==='agri-germogli'))===JSON.stringify(e)&&JSON.stringify(JSON.parse(SaveManager.readRaw()).narrativeMemories)===JSON.stringify(S.narrativeMemories)""",emergency))
    saved=game.evaluate('JSON.stringify(S.narrativeMemories)')
    page.reload(wait_until='commit');page.wait_for_function(READY);game=page.frame(name='gameFrame')
    check('authoritative reload retains exact archive',game.evaluate('JSON.stringify(S.narrativeMemories)')==saved)
    check('no page errors',not errors)
    context.close();browser.close()
print('P052_B21_BROWSER_PASS '+json.dumps({'checks':checks,'pageErrors':errors,'scope':'real browser producer and authoritative transaction, prepared prerequisites not natural progression'}),flush=True)
