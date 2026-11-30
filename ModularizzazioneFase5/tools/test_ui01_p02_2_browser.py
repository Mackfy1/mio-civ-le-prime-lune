#!/usr/bin/env python3
"""P02.2: differential on actual certified FIX-05 and candidate shells.
Controlled short scenario, no writer or full P02 certification; measurements not thresholds.
"""
import json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=(ROOT/'dist/MioCiv_UI01_P01_FINAL_FIX05_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='b37d6f6376945be9293deb28a3733b7c324b546a47e3666996db714b5f391217'
# Checkpoint certificato, non ricompilare i writer delle tranche successive.
HTML=(ROOT/'dist/MioCiv_UI01_P02_2_CANDIDATO.html').read_bytes()
assert hashlib.sha256(HTML).hexdigest()=='e044df5c3fe296d6d6f12d6dd84d7c975707cd04ff00732c5727ef5062411c8f'
checks=[]; errors=[]
def check(label, condition):
    assert condition, label
    checks.append(label); print('PASS',label,flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    def run(data, candidate, initial=None):
        context=browser.new_context()
        context.route('**/*',lambda r:r.fulfill(body=data,content_type='text/html') if r.request.url=='http://127.0.0.1/ui02' else r.abort())
        page=context.new_page(); page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.set_default_timeout(30000)
        page.goto('http://127.0.0.1/ui02',wait_until='commit')
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        game=page.frame(name='gameFrame')
        game.evaluate('''async initial=>{
          pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
          S=baseState('excel');S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;S.origin.seen=true;
          ui.selected='r1';ui.modal=null;ui.reportOpen=false;ui.previousSpeed=null;ui.resumeOnClose=false;
          mainMenuHide();closeModal();
          for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
          S.day=10;S.morale=20;S.regions.r1.civ.morale=20;S.eventLab={enabled:false,ledger:{}};
          S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');
          if(initial)S=initial;
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          if(!await saveAsync(true))throw Error('fixture save');
        }''',initial)
        start=json.loads(game.evaluate('JSON.stringify(S)'))
        if candidate:
            check('candidate exposes read-only architecture',game.evaluate("typeof ObservationReader==='object' && ObservationReader.registerStatus(S)==='missing'"))
            check('actual census and resident scopes',game.evaluate("ObservationReader.read('population.total',S).value===populationCensus(S).total && ObservationReader.read('population.residents',S,'r1').value===S.regions.r1.pop"))
            check('legacy and all flag combinations: no mutation or persistence change',game.evaluate('''()=>{
              const raw=SaveManager.readRaw(),live=S;
              try{S=structuredClone(live);delete S.regions.r1.civ.last;delete S.regions.r1.civ.sexMonths;
                for(const technical of [false,true])for(const dev of [false,true]){
                  S.settings.technical=technical;S.devMode=dev;const before=JSON.stringify(S);
                  for(const id of Object.keys(ObservationReader.definitions))for(const scope of ['global','r1','r2','unknown']){
                    ObservationReader.read(id,S,scope);ObservationReader.sample(id,S,scope,S.day,'final');}
                  if(ObservationReader.read('morale.value',S).status!==(technical?'measured':'hidden')||JSON.stringify(S)!==before)return false;
                }return raw===SaveManager.readRaw()&&!Object.hasOwn(S,'observations');
              }finally{S=live;}
            }'''))
        measure=game.evaluate('''async candidate=>{
          const before=JSON.stringify(S);let start=performance.now();for(let i=0;i<5;i++)JSON.stringify(S);const serializeMs=performance.now()-start;
          start=performance.now();for(let i=0;i<5;i++)structuredClone(S);const cloneMs=performance.now()-start;
          start=performance.now();if(candidate)for(let i=0;i<20;i++)for(const id of Object.keys(ObservationReader.definitions))ObservationReader.read(id,S,id.startsWith('population.')&&!['population.women','population.men'].includes(id)?'global':'r1');
          const readMs=performance.now()-start;
          if(before!==JSON.stringify(S))throw Error('measurement mutated state');
          start=performance.now();if(!await saveAsync(true))throw Error('measurement save');const saveMs=performance.now()-start;
          const raw=SaveManager.readRaw();return {day:S.day,liveBytes:new TextEncoder().encode(before).length,rawBytes:new TextEncoder().encode(raw).length,serializeMs,cloneMs,readMs,saveMs};
        }''',candidate)
        game.evaluate('''async candidate=>{
          for(let i=0;i<3;i++){
            if(S.pending||S.expeditionReports.length)break;
            const old=S.day;await advanceAsync(1);if(S.day!==old+1||SaveManager.status().blocked)throw Error('advance stopped '+S.day);
            if(candidate){const before=JSON.stringify(S),raw=SaveManager.readRaw();for(const id of Object.keys(ObservationReader.definitions))for(const scope of ['global','r1'])ObservationReader.read(id,S,scope);if(before!==JSON.stringify(S)||raw!==SaveManager.readRaw())throw Error('reader changed consuntivo');}
          }
        }''',candidate)
        end=json.loads(game.evaluate('JSON.stringify(S)')); raw=json.loads(game.evaluate('SaveManager.readRaw()'))
        if candidate:
            check('no automatic observational registry after actual advance', 'observations' not in end and 'observations' not in raw)
            # Separate synthetic compatibility probe; not part of differential or an automatic writer.
            fixture=game.evaluate("""async()=>{
              const day=S.day,scope='r1',value=ObservationReader.read('food.stock',S,scope).value;
              if(value===null)throw Error('fixture requires observed stock');
              S.observations=ObservationReader.withSample(null,{metric:'food.stock',scope,day,phase:'final',value});
              if(!await saveAsync(true))throw Error('fixture compatibility save');
              return {day,scope,value,registry:JSON.stringify(S.observations)};
            }""")
            check('synthetic optional registry persisted by authoritative SAVE-01',game.evaluate("""f=>JSON.stringify(JSON.parse(SaveManager.readRaw()).observations)===f.registry && window.parent.MioCivSaveManager.status().backend==='indexedDB'""",fixture))
            page.reload(wait_until='commit')
            page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
            game=page.frame(name='gameFrame')
            check('synthetic registry roundtrip after actual reload',game.evaluate("""f=>{const before=JSON.stringify(S),raw=SaveManager.readRaw(),r=ObservationReader.sample('food.stock',S,f.scope,f.day,'final');return r.status==='measured'&&r.value===f.value&&JSON.stringify(S.observations)===f.registry&&before===JSON.stringify(S)&&raw===SaveManager.readRaw()}""",fixture))
        context.close();return start,end,raw,measure
    baseline=run(BASE,False)
    candidate=run(HTML,True,baseline[0])
    check('identical initial fixture after save',baseline[0]==candidate[0])
    check('at least one actual simulated dawn',baseline[1]['day']>baseline[0]['day'])
    check('same operational state after same seed/commands including ledgers and cohorts',baseline[1]==candidate[1])
    check('same persisted state after same commands',baseline[2]==candidate[2])
    check('initial UTF-8 payload sizes equal',baseline[3]['liveBytes']==candidate[3]['liveBytes'] and baseline[3]['rawBytes']==candidate[3]['rawBytes'])
    check('no uncaught browser errors',not errors)
    print('P02_2_BASELINE',json.dumps({'baseline':baseline[3],'candidate':candidate[3],'endDay':baseline[1]['day']},ensure_ascii=False),flush=True)
    browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
