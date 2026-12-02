"""SAVE-01C.2.3c: DEV, sandbox e staging reali; fixture brevi, nessuna campagna."""
import json
from playwright.sync_api import sync_playwright
from build import compile_html
from browser_operation_wait import OPERATION_WAIT_JS
_, HTML=compile_html()
checks=[];errors=[]
def check(name,value):
    assert value,name
    checks.append(name)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context()
    context.add_init_script(OPERATION_WAIT_JS)
    context.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html') if r.request.url=='http://127.0.0.1/time' else r.abort())
    page=context.new_page();page.set_default_timeout(10000)
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/time',wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady')
    game=page.frame(name='gameFrame')
    game.evaluate('window.timeCatalog=structuredClone(S.unifiedCatalog);window.timeTech=structuredClone(S.technologyCatalog);window.trueRandom=Math.random')
    page.evaluate('window.localTimeBackend=MioCivSaveManager.backend()')
    def physical_checkpoint(label):
        import os,json
        if os.environ.get('MIOCIV_SAVE02_FULL')!='1':return
        disk=page.evaluate('async()=>JSON.parse(await MioCivSaveManager.exportPersistedAsync())')
        live=game.evaluate('JSON.parse(JSON.stringify(S))')
        def diff(a,b,p=''):
            if isinstance(a,dict) and isinstance(b,dict):return [q for k in sorted(a.keys()|b.keys()) for q in (diff(a[k],b[k],p+'/'+k) if k in a and k in b else [p+'/'+k])]
            return [] if a==b else [p or '/']
        delta=diff(disk,live)
        print('SAVE02C checkpoint '+json.dumps({'label':label,'differences':delta[:100]}),flush=True)
        assert not delta,label+': '+str(delta[:30])
    def fresh():
        page.evaluate("""(async()=>{MioCivSaveManager.useAsyncAdapter(null);return MioCivSaveManager.useAsyncAdapter(localTimeBackend)
})()""")
        game.evaluate("""async () => {pause();Math.random=trueRandom;S=baseState('excel');S.speed=0;S.origin.seen=true;
          S.unifiedCatalog=structuredClone(timeCatalog);S.technologyCatalog=structuredClone(timeTech);S.eventLab.enabled=false;
          ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;ui.decisionChainActive=false;
          mainMenuHide();closeModal();MetricsEngine.capture();await saveAsync(true);renderAll();
          window.rngCount=0;let seed=13579;Math.random=()=>{rngCount++;seed=(seed*16807)%2147483647;return seed/2147483647;};
        }""")
    def track(fail_at=0, delayed=False):
        page.evaluate("""({failAt,delayed}) => {
          window.writes=[];window.releases=[];
          const b=localTimeBackend;
          const write=async (k,v)=>{const n=writes.length+1;writes.push(v);if(n===failAt)throw new DOMException('Guasto temporale controllato','QuotaExceededError');await b.write(k,v);};
          MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),write:async (k,v)=>delayed?new Promise((yes,no)=>releases.push(async ()=>{try{await write(k,v);yes();}catch(e){no(e);}})):await write(k,v)});
        }""",{'failAt':fail_at,'delayed':delayed})
    def release_one():page.evaluate('releases.shift()()')
    def settled():page.wait_for_function('!MioCivOperations.status().busy')
    def retry():
        page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
        game.locator('[data-save-retry]').click()
        page.wait_for_function('!MioCivOperations.status().busy && !MioCivSaveManager.status().blocked')
    fresh()
    game.evaluate("""async ()=>{
      const e=structuredClone(S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo'));
      e.id='context-fixture';e.conditions=[];e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[1,2].map(n=>({id:'c'+n,label:'Costo '+n,description:'Fixture',actions:[{op:'stock.wood.delta',target:'main',value:-n}]}));
      S.unifiedCatalog.events[0]=e;S.regions.r1.wood=20;await saveAsync(true);window.realBefore=JSON.stringify(S);window.realRaw=SaveManager.readRaw();
    }""")
    page.evaluate("""()=>{window.realWrites=0;const b=MioCivSaveManager.backend();MioCivSaveManager.useAsyncAdapter({read:async k=>await b.read(k),async write(k,v){realWrites++;await b.write(k,v);}});window.realStatus=JSON.stringify(MioCivSaveManager.status());}""")
    result=game.evaluate("MioCivEventTestV5.runAsync('context-fixture','natural')")
    assert result['activated'],result
    assert [x['execution']['stocks']['wood'] for x in result['choices']]==[19,18],result
    assert page.evaluate('realWrites===0 && JSON.stringify(MioCivSaveManager.status())===realStatus')
    assert game.evaluate('JSON.stringify(S)===realBefore && SaveManager.readRaw()===realRaw')
    print('PASS sandbox async: due scelte indipendenti, zero scritture reali e stato/diagnostica invariati')
    check('isolamento byte e diagnostica',page.evaluate('realWrites===0 && JSON.stringify(MioCivSaveManager.status())===realStatus') and game.evaluate('SaveManager.readRaw()===realRaw && JSON.stringify(S)===realBefore'))
    game.evaluate("""()=>{window.commitBeforeSandbox=EventLab.commitAsync;window.sandboxCalls=[];
      EventLab.commitAsync=(...args)=>new Promise((yes,no)=>{sandboxCalls.push(args[1]);window.releaseSandbox=()=>commitBeforeSandbox.apply(EventLab,args).then(yes,no);});
      window.pendingSandbox=MioCivEventTestV5.runAsync('context-fixture','natural');
    }""")
    game.wait_for_function('typeof window.releaseSandbox==="function"')
    check('stato reale leggibile durante await sandbox',game.evaluate('JSON.stringify(S)===realBefore && SaveManager.emergency().raw===realRaw && MioCivUnifiedGame.snapshot().day===S.day'))
    check('diagnostica reale invariata durante attesa',page.evaluate('JSON.stringify(MioCivSaveManager.status())===realStatus && realWrites===0'))
    check('comandi concorrenti respinti',game.evaluate('advanceAsync(1).then(r=>r===false)'))
    check('scelte sequenziali non avviate insieme',game.evaluate('sandboxCalls.length===1'))
    game.evaluate('releaseSandbox();releaseSandbox=null')
    game.wait_for_function('sandboxCalls.length===2 && typeof releaseSandbox==="function"')
    check('seconda scelta parte dopo la prima',game.evaluate('sandboxCalls.join(",")==="0,1"'))
    game.evaluate('releaseSandbox()');game.evaluate('pendingSandbox');game.evaluate('()=>{EventLab.commitAsync=commitBeforeSandbox;}')
    check('ripristino dopo attesa senza scritture reali',game.evaluate('JSON.stringify(S)===realBefore && SaveManager.readRaw()===realRaw') and page.evaluate('realWrites===0'))
    # Errore di una scelta, seguito da una terza scelta indipendente.
    game.evaluate("""async ()=>{const e=S.unifiedCatalog.events[0];e.choices.push({...structuredClone(e.choices[0]),id:'c3',actions:[{op:'stock.wood.delta',target:'main',value:-3}]});await saveAsync(true);
      window.originalCommit=EventLab.commitAsync;EventLab.commitAsync=(p,i,...rest)=>{if(i===1)throw Error('Errore controllato di scelta');return originalCommit.call(EventLab,p,i,...rest);};}
    """)
    page.evaluate('realWrites=0')  # esclude il commit esplicito della fixture dal contatore della sandbox
    failed=game.evaluate("MioCivEventTestV5.runAsync('context-fixture','natural').finally(()=>{EventLab.commitAsync=originalCommit;})")
    check('errore scelta isolato e terza scelta indipendente',not failed['choices'][1]['execution']['ok'] and failed['choices'][2]['execution']['stocks']['wood']==17)
    before=page.evaluate('JSON.stringify(MioCivSaveManager.status())')
    isolated_failure=page.evaluate("""()=>MioCivOperations.runAsync('guasto-isolato',async lease=>{const c=MioCivSaveManager.createIsolated(lease);const x={};x.loop=x;let failed;
      try{failed=!(await c.manager.commitAsync(x,'guasto',undefined,lease))&&c.manager.status().blocked;}finally{await c.closeAsync();}return failed;})""")
    check('errore e recupero privati non contaminano la diagnostica reale',isolated_failure['value'] and page.evaluate('JSON.stringify(MioCivSaveManager.status())')==before)
    closed=page.evaluate("""()=>MioCivOperations.runAsync('chiusura-isolata',async lease=>{const c=MioCivSaveManager.createIsolated(lease);c.state=JSON.parse(MioCivSaveManager.readRaw());const p=c.manager.commitAsync(c.state,'RAM',undefined,lease);let rejected=false;try{c.close();}catch(e){rejected=true;}await c.closeAsync();await p;return rejected&&c.state===null;})""")
    check('chiusura solo dopo operazioni pendenti',closed['value'])
    before=page.evaluate('JSON.stringify(MioCivSaveManager.status())')
    legacy=page.evaluate("""()=>MioCivOperations.runAsync('sandbox-legacy',async lease=>{const isolated=MioCivSaveManager.isolate(lease);try{await MioCivSaveManager.commitAsync({day:777},'non-consentito',undefined,lease);return false;}catch(e){return true;}finally{isolated.close();}})""")
    check('sandbox sync non puo usare un adattatore async reale',legacy['value'] and page.evaluate('realWrites===0') and page.evaluate('JSON.stringify(MioCivSaveManager.status())')==before)
    game.evaluate("""()=>{window.syncCommitForFault=EventLab.commitAsync;EventLab.commitAsync=(p,i,...args)=>{if(i===0)throw Error('Guasto sync controllato');return syncCommitForFault.call(EventLab,p,i,...args);};}""")
    legacy_fault=game.evaluate("""(async()=>{return (await MioCivEventTestV5.runAsync('context-fixture','natural'));})()""")
    game.evaluate("""()=>{EventLab.commitAsync=syncCommitForFault;}""")
    check('finally preservato nella sandbox asincrona con autorità IDB',not legacy_fault['choices'][0]['execution']['ok'] and legacy_fault['choices'][1]['execution']['stocks']['wood']==18 and page.evaluate('realWrites===0 && !MioCivSaveManager.status().blocked'))
    # Avanzamento ordinario DEV reale e arresto su evento.
    fresh()
    game.evaluate("S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{id:'prime-abitazioni-osservazione-ripari',origin:'atlas',preparationMode:'prepared'}}")
    day=game.evaluate('S.day');result=game.evaluate('MioCivEventTestV5.advanceAgricultureAsync()')
    check('avanzamento DEV fino a sette albe reali',result and 1<=game.evaluate('S.day')-day<=7)
    fresh()
    game.evaluate("""()=>{S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{id:'prime-abitazioni-osservazione-ripari',origin:'atlas',preparationMode:'prepared'}};
      const e=structuredClone(S.unifiedCatalog.events[0]);e.id='dev-stop';e.mode='registry';e.delivery='decision';e.triggerSource=null;delete e.triggerSource;
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:2,context:''}];e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'wait',label:'Attendere',description:'Fixture',actions:[]}];S.unifiedCatalog.events[0]=e;S.eventLab.enabled=true;}
    """)
    game.evaluate('MioCivEventTestV5.advanceAgricultureAsync()')
    check('comando DEV ordinario si arresta sulla decisione reale',game.evaluate('S.day===2 && S.pending?.eventId==="dev-stop"'))
    # Tentativo reale, costo gia impegnato, avanzamento su copia e retry.
    def experiment():
        fresh()
        return game.evaluate("""async ()=>{S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{id:'conservazione-alimenti-primo-tentativo',origin:'atlas',preparationMode:'prepared'}};
          const a=S.unifiedCatalog.events.find(e=>e.id==='conservazione-alimenti-primo-tentativo').choices.flatMap(c=>c.actions).find(a=>a.op==='technology.attempt.start');
          const r=TechnologyAttemptEngine.main(S);r.material=100;r.wood=100;const start=TechnologyAttemptEngine.start(S,a.technology,a.method);await saveAsync(true);return start;}
        """)
    check('avvio sperimentale con costi originali',experiment()['ok'])
    before=game.evaluate('({day:S.day,wood:S.regions.r1.wood,food:S.regions.r1.food})');track(delayed=True)
    game.evaluate('()=>{window.chainAdvance=MioCivEventTestV5.advanceChainAsync();}')
    check('alba sperimentale non pubblicata durante la scrittura',game.evaluate('S.day')==before['day'])
    release_one();settled()
    check('avanzamento sperimentale reale persistito',game.evaluate('S.day')==before['day']+1 and game.evaluate('S.regions.r1.wood')==before['wood'])
    experiment();before=game.evaluate('({day:S.day,food:S.regions.r1.food})');track(fail_at=1)
    game.evaluate('()=>{window.failedExperiment=MioCivEventTestV5.advanceChainAsync();}')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('esperimento fallito mantiene lo stato precedente',game.evaluate('S.day')==before['day'])
    retry()
    check('retry sperimentale pubblica una sola alba',game.evaluate('S.day')==before['day']+1 and game.evaluate('S.regions.r1.food')==before['food'])
    # Modifica risorse dal pulsante reale, con log e fallimento.
    def resource():
        fresh();game.evaluate('S.devMode=true;devControls()');game.locator('[data-dev-section="resources"]').click()
        game.locator('#devResourceOperation').select_option('add');game.locator('#devResourceStock').select_option('wood');game.locator('#devResourceAmount').fill('3')
    resource();wood=game.evaluate('S.regions.r1.wood');track(delayed=True);game.locator('#devApplyResource').click()
    check('risorsa DEV su copia fino al commit',game.evaluate('S.regions.r1.wood')==wood)
    release_one();settled()
    check('risorsa e registro DEV persistiti insieme',game.evaluate('S.regions.r1.wood')==wood+3 and game.evaluate('S.devResourceLog.length===1 && JSON.parse(SaveManager.readRaw()).devResourceLog.length===1'))
    resource();wood=game.evaluate('S.regions.r1.wood');track(fail_at=1);game.locator('#devApplyResource').click();page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('risorsa DEV rifiutata non pubblicata',game.evaluate('S.regions.r1.wood')==wood)
    retry();check('retry risorsa senza doppia aggiunta',game.evaluate('S.regions.r1.wood')==wood+3 and game.evaluate('S.devResourceLog.length===1'))
    # Configuratore corrente: un solo parametro, successo e fallimento.
    def configure():
        fresh();game.evaluate('showDeveloperSetup(false)')
        field=game.locator('[data-dev-config-skill="caccia"]')
        for d in field.locator('xpath=ancestor::details').all():
            if d.get_attribute('open') is None:d.locator('summary').first.click()
        field.fill('65');game.locator('#devSetupConfirmAgain').click()
    configure();track(delayed=True);game.locator('#devApplyCurrent').click()
    check('configuratore non dichiara successo anticipato',game.evaluate('CivEngine.ensure(S.regions.r1).skills.caccia!==65') and game.locator('#devSetupScreen').is_visible())
    release_one();settled();check('configuratore corrente persistito',game.evaluate('CivEngine.ensure(S.regions.r1).skills.caccia===65 && JSON.parse(SaveManager.readRaw()).regions.r1.civ.skills.caccia===65'))
    configure();track(fail_at=1);game.locator('#devApplyCurrent').click();page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('configuratore fallito conserva lo stato precedente',game.evaluate('CivEngine.ensure(S.regions.r1).skills.caccia!==65'))
    retry();game.evaluate('closeDeveloperSetup()');check('retry configuratore pubblica solo la candidata',game.evaluate('CivEngine.ensure(S.regions.r1).skills.caccia===65'))
    fresh()
    # Campo maturo come fixture iniziale: semina reale, eta iniziale controllata.
    def crop():
        fresh()
        return game.evaluate("""async ()=>{S.devMode=true;S.devConfiguration={synthetic:true,appliedTo:'new',eventTarget:{id:'agri-germogli',origin:'atlas',preparationMode:'prepared'}};
          const r=S.regions.r1,id='orzo-selvatico',c=CivEngine.ensure(r);for(const k of ['recognized','foodUse','reproduction','seasonality'])BotanicalKnowledge.learn(c,id,k);
          TechnologyEngine.ensure('semina-intenzionale').experimentAvailable=true;FoodLotEngine.add(r,'developer','seedsGrains',10,'fresh',id);
          const planted=TerritorialCrops.sow(r,id,1);if(!planted.ok)return planted;r.fieldCrops[id].age=TerritorialCrops.species[id].growthDays-1;
          r.local={priorities:{coltivazione:2,raccolta:1},harvest:{legname:3}};window.originalLocal=JSON.stringify(r.local);await saveAsync(true);return planted;}
        """)
    check('fixture agricola seminata dal motore',crop()['ok'])
    track(delayed=True);game.evaluate('()=>{window.harvest=MioCivEventTestV5.waitForAgriculturalHarvestAsync();}')
    check('direttiva ripristinata prima della scrittura finale',game.evaluate('JSON.stringify(S.regions.r1.local)===originalLocal'))
    game.evaluate('pause()')
    release_one();settled();check('direttiva originale persistita dopo attesa raccolto e pausa',game.evaluate('JSON.stringify(JSON.parse(SaveManager.readRaw()).regions.r1.local)===originalLocal'))
    crop();game.evaluate("S.eventLab.deferred=[{id:'crop-fault',eventId:'fixture',choiceId:'a',dueDay:2,status:'pending',action:{op:'morale.delta',value:1}}]")
    track(fail_at=1);game.evaluate('()=>{window.cropFault=MioCivEventTestV5.waitForAgriculturalHarvestAsync();}')
    page.wait_for_function('MioCivSaveManager.status().blocked && !MioCivOperations.status().busy')
    check('commit agricolo intermedio fallito con direttiva pulita nel recupero',game.evaluate('JSON.stringify(S.regions.r1.local)===originalLocal && JSON.stringify(JSON.parse(SaveManager.emergency().raw).regions.r1.local)===originalLocal'))
    day=game.evaluate('JSON.parse(SaveManager.emergency().raw).day');assert game.evaluate('S.day')+1==day;retry();check('retry agricolo non ripete alba e non rende permanente la direttiva',game.evaluate('S.day')==day and game.evaluate('JSON.stringify(S.regions.r1.local)===originalLocal'))
    physical_checkpoint('retry agricolo')
    crop();game.evaluate("()=>{window.realTickForFault=SocialEngine.tick;SocialEngine.tick=()=>{throw Error('Interruzione agricola controllata')};}")
    thrown=game.evaluate("MioCivEventTestV5.waitForAgriculturalHarvestAsync().then(()=>false,()=>true).finally(()=>{SocialEngine.tick=realTickForFault;})")
    check('eccezione agricola ripristina la direttiva',thrown and game.evaluate('JSON.stringify(S.regions.r1.local)===originalLocal && !Operations.status().busy'))
    # Operazione del laboratorio regionale: cattura originale, esito non forzato.
    fresh()
    lab=game.evaluate("""async ()=>{S.devMode=true;BreedingDiscovery.mark();const r=S.regions.r1;
      const name=Object.entries(r.faunaState.populations).find(([n,p])=>p.value>=2&&(EXCEL_FAUNA_MODEL.species[n]?.addomesticabilita||0)>0)?.[0];
      if(!name)throw Error('Nessuna fauna fixture');(S.domestication.species[name]??={}).unlocked=true;r.faunaKnowledge[name]='studiata';
      document.getElementById('regionLabSelect').value=r.id;renderRegionLab();await saveAsync(true);return !!document.getElementById('captureAnimal');}
    """)
    check('comando cattura regionale realmente presente',lab)
    lab_live=game.evaluate('JSON.stringify(S)');lab_raw=game.evaluate('SaveManager.readRaw()')
    track(delayed=True);game.evaluate("document.getElementById('captureAnimal').click()")
    # Il click avvia un comando asincrono: attendere il confine reale di scrittura,
    # non presumere che sia gia stato raggiunto al ritorno di evaluate.
    try:
        page.wait_for_function('releases.length>0')
    except Exception:
        print('SAVE01 LAB staging '+json.dumps({'releases':page.evaluate('releases.length'),'writes':page.evaluate('writes.length'),'operations':page.evaluate('MioCivOperations.status()'),'save':page.evaluate('MioCivSaveManager.status()'),'pageErrors':errors}),flush=True)
        raise
    check('laboratorio attende la persistenza',page.evaluate('releases.length===1 && writes.length===0') and game.evaluate('Operations.status().busy'))
    check('cattura non pubblicata prima della persistenza',game.evaluate('JSON.stringify(S)')==lab_live and game.evaluate('SaveManager.readRaw()')==lab_raw)
    release_one();settled();check('operazione regionale persistita',game.evaluate("JSON.parse(SaveManager.readRaw()).feed[0].title.startsWith('Cattura')"))
    check('cattura persistita una sola volta',page.evaluate('writes.length===1 && releases.length===0'))
    # Preparatore async naturale/predisposto: niente modifica dell'avvio globale.
    fresh()
    game.evaluate("S.devMode=true;S.devConfiguration={schema:'miociv-dev-profile/1.0',synthetic:true,appliedTo:'new',eventTarget:{schema:'miociv-dev-event-target/1.0',id:'prime-abitazioni-osservazione-ripari',origin:'atlas',status:'pending',preparationMode:'natural'}}")
    prepared=game.evaluate('MioCivEventTestV5.attemptNewScenarioAsync()')
    check('scenario naturale non riceve adattamenti sintetici',game.evaluate('S.devConfiguration.scenarioPreparation.applied.length===0 && S.day===1') and prepared['status']!='activated')
    check('API sync residue restano sync',game.evaluate("()=>{const live=S,ram=SaveManager.isolate();try{S=structuredClone(live);return typeof MioCivEventTestV5.advanceChain().then==='undefined' && typeof save(true)==='boolean';}finally{S=live;ram.close();}}"))
    game.evaluate('closeDeveloperSetup()')
    fresh()
    fresh()
    game.evaluate("""()=>{S.devMode=true;S.regions.r1.wood=200;S.regions.r1.material=200;
      S.devConfiguration={schema:'miociv-dev-profile/1.0',synthetic:true,appliedTo:'new',eventTarget:{schema:'miociv-dev-event-target/1.0',id:'prime-abitazioni-osservazione-ripari',origin:'atlas',status:'pending',preparationMode:'prepared',manualResources:['wood','material']}};}
    """)
    built=game.evaluate('MioCivEventTestV5.attemptNewScenarioAsync()')
    check('preparatore async conserva il replay edilizio originale',game.evaluate('S.devConfiguration.scenarioPreparation.applied.length>=1 && CivEngine.ensure(S.regions.r1).technologyExperience.shelterOccupiedDays>=120 && !TechnologyEngine.known("prime-abitazioni")'))
    check('metadati scenario async persistiti dopo il dispatcher',game.evaluate('JSON.parse(SaveManager.readRaw()).devConfiguration.eventTarget.status===S.devConfiguration.eventTarget.status'))
    fresh()
    # Ingresso effettivo dell'Atlante al rapporto asincrono.
    page.get_by_role('button',name='Atlante Studio',exact=True).click();atlas=page.frame(name='atlasFrame')
    atlas.locator('#stSearch').fill('governo-fondazione');atlas.locator('.st-event').click();atlas.get_by_role('button',name='Verifica',exact=True).click()
    atlas.locator('[data-mctest="natural"]').click();atlas.locator('#mcTestV5Download').wait_for()
    check('Testa evento dal pulsante Atlante restituisce un rapporto effettivo',bool(atlas.locator('#mcTestV5Report').inner_text()) and page.evaluate('!MioCivOperations.status().busy'))
    check('nessun errore JavaScript',not errors)
    browser.close()
print('PASS SAVE-01C.2.3c:',len(checks),'controlli mirati; sandbox reale isolata, nessuna campagna')
