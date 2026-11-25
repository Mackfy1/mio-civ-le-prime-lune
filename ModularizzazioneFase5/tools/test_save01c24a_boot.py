"""SAVE-01C.2.4a: avvio reale con fixture minime; nessuna campagna."""
import json
from playwright.sync_api import sync_playwright
from build import compile_html

_, HTML = compile_html()
checks = []
errors = []

def check(name, value):
    assert value, name
    checks.append(name)
    print('PASS', name)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    def open_game(raw=None, mode='', reverse=False, legacy=None):
        injection = """(async()=>{
window.fixtureRaw=RAW;window.fixtureMode=MODE;window.writes=[];window.reads=[];
const base=MioCivSaveManager.backend();window.localBootBackend=base;
MioCivSaveManager.useAsyncAdapter({read:async k=>{if(k===MioCivSaveManager.key)throw Error('Lettura sincrona nascosta');return await base.read(k);},write:()=>{throw Error('Scrittura sincrona nascosta');},remove:k=>base.remove(k)});
return MioCivSaveManager.useAsyncAdapter({async read(k){reads.push(k);if(k!==MioCivSaveManager.key)return LEGACY;
 if(fixtureMode==='delay')await new Promise(r=>window.releaseRead=r);
 if(fixtureMode==='denied')throw new DOMException('Accesso negato','SecurityError');return fixtureRaw;},
 async write(k,v){writes.push(v);if(fixtureMode==='fail-write')throw new DOMException('Quota fixture','QuotaExceededError');fixtureRaw=v;}});

})()""".replace('RAW', json.dumps(raw)).replace('MODE', json.dumps(mode)).replace('LEGACY', json.dumps(legacy))
        text = HTML.decode().replace("const html=template.replaceAll", "const html=template.replace('const GameInitialization=', 'window.bootBindCount=0;window.bootLabCount=0;window.bootTutorialCount=0;const realBootTutorial=TutorialEngine.show;TutorialEngine.show=function(){bootTutorialCount++;return realBootTutorial.call(this)};const realBootBind=bind,realBootLab=initRegionLab;bind=function(){bootBindCount++;return realBootBind()};initRegionLab=function(){bootLabCount++;return realBootLab()};const GameInitialization=').replaceAll").replace(" displayFrame($('gameFrame'),gameTemplate,project);", injection+";\n displayFrame($('gameFrame'),gameTemplate,project);")
        if reverse:
            text = text.replace(" displayFrame($('gameFrame'),gameTemplate,project);\n displayFrame($('atlasFrame'),atlasTemplate,project);", " displayFrame($('atlasFrame'),atlasTemplate,project);\n setTimeout(()=>displayFrame($('gameFrame'),gameTemplate,project),50);")
        ctx=browser.new_context()
        ctx.route('**/*',lambda r:r.fulfill(body=text,content_type='text/html'))
        page=ctx.new_page();page.set_default_timeout(10000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        page.goto('http://127.0.0.1/boot',wait_until='load')
        return page
    def ready(p):
        p.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        return p.frame(name='gameFrame')
    def recovery(p):
        p.wait_for_function('window.MioCivShell?.status().gameRecovery && !MioCivOperations.status().busy')
        return p.frame(name='gameFrame')

    page=open_game();game=ready(page)
    check('prima apertura: commit async, 99 eventi e tempo fermo',game.evaluate('S.day===1 && S.speed===0 && ticker===null && S.unifiedCatalog.events.length===99') and page.evaluate('writes.length>=1'))
    baseline=game.evaluate('JSON.stringify(S)')
    page2=open_game(baseline,'delay',True)
    page2.wait_for_function('typeof window.releaseRead==="function" && window.MioCivShell.status().gameInterfaceReady')
    g2=page2.frame(name='gameFrame')
    check('API prima del dato; iframe Atlante prima del Gioco',page2.evaluate('!MioCivShell.status().gameReady && MioCivShell.status().editorReady'))
    check('attesa protetta senza timer, scritture o mutazioni',g2.evaluate("""(async()=>{return (S===null && ticker===null && await advanceAsync(1)===false);})()""") and page2.evaluate('writes.length===0'))
    check('backup e test respinti prima della disponibilità',page2.evaluate('()=>{let n=0;try{MioCivShell.makePortableArchive()}catch(e){n++}try{MioCivShell.testEventSync("governo-fondazione","natural")}catch(e){n++}return n===2;}'))
    page2.evaluate('()=>{fixtureMode="";releaseRead();}');g2=ready(page2)
    check('caricamento valido e parità normalizzazione',g2.evaluate('(raw)=>{const live=S;const w=JSON.stringify(S.world);const n=normalizeSave(JSON.parse(raw));return JSON.stringify(n)===JSON.stringify(live) && JSON.stringify(S.world)===w;}',baseline))
    check('chiave storica consultata solo se corrente assente',page2.evaluate('reads.every(k=>k===MioCivSaveManager.key)'))
    # Stato pendente autentico prodotto dal dispatcher, su catalogo fixture.
    game.evaluate('''()=>{const e=structuredClone(S.unifiedCatalog.events[0]);e.id='boot-decision';e.delivery='decision';e.mode='registry';delete e.triggerSource;
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',value:1,target:'global',context:''}];e.choices=[{id:'wait',label:'Attendere',description:'Fixture avvio',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      S.unifiedCatalog.events[0]=e;S.origin.seen=true;}''')
    # La facciata sync usa un backend bloccato: il test impiega l'API async reale.
    game.evaluate('''async()=>{S.pending=null;await EventLab.evaluateNowAsync(null,{id:'boot-decision'});}''')
    pending=game.evaluate('JSON.stringify(S)')
    pp=open_game(pending,'delay');pp.wait_for_function('typeof releaseRead==="function"');pp.evaluate('()=>{fixtureMode="";releaseRead();}');gp=ready(pp)
    check('decisione pendente presentata dopo DOMContentLoaded',gp.evaluate('!!S.pending && ui.modal==="event" && !document.getElementById("overlay").hidden'))
    # Dati correnti illeggibili: nessun fallback, nessuna sovrascrittura.
    bad=open_game('{corrotto');gb=recovery(bad)
    check('corrotto: originale intatto e nessuna nuova partita',gb.evaluate('S===null && SaveManager.emergency().raw==="{corrotto"') and bad.evaluate('writes.length===0 && reads.length===1'))
    check('recovery: export e ripristino disponibili',gb.locator('[data-save-export]').is_visible() and bad.locator('#importPortable').is_enabled())
    bad.evaluate('(raw)=>{fixtureRaw=raw;}',baseline);gb.locator('[data-save-retry]').click();gb=ready(bad)
    check('retry caricamento realmente asincrono',gb.evaluate('S.day===1 && !SaveManager.status().blocked'))
    denied=open_game(baseline,'denied');gd=recovery(denied)
    check('accesso negato: nessuna creazione o scrittura',gd.evaluate('S===null && SaveManager.status().loadState==="inaccessible"') and denied.evaluate('writes.length===0'))
    # Una volta rilevato un originale, la sua scomparsa non e un recupero.
    missing=open_game('{corrotto');gm=recovery(missing);missing.evaluate('fixtureRaw=null');gm.locator('[data-save-retry]').click();recovery(missing)
    check('scomparsa inattesa non interpretata come successo',gm.evaluate('S===null && SaveManager.status().blocked') and missing.evaluate('writes.length===0'))
    # Errore di normalizzazione dopo una lettura valida: nessuna geografia pubblicata.
    malformed=json.loads(baseline);malformed['world']['defs'][0]['polygon']='non valida'
    nf=open_game(json.dumps(malformed));gn=recovery(nf)
    check('normalizzazione fallita conserva originale',gn.evaluate('S===null && JSON.parse(SaveManager.emergency().raw).world.defs[0].polygon==="non valida"') and nf.evaluate('writes.length===0'))
    # Nuovo mondo: un commit fallito, retry senza generazione o RNG ripetuti.
    g2.evaluate('mainMenuHide();closeModal();showNewWorldDialog()');g2.locator('#worldMode').select_option('excel')
    old=g2.evaluate('JSON.stringify({state:S,defs:REGION_DEFS,model:EXCEL_REGION_MODEL.regions})')
    page2.evaluate('fixtureMode="fail-write"');g2.locator('#confirmNewWorld').click();recovery(page2)
    check('nuovo mondo fallito conserva partita e geografia',g2.evaluate('JSON.stringify({state:S,defs:REGION_DEFS,model:EXCEL_REGION_MODEL.regions})')==old)
    g2.evaluate('()=>{window.generateOriginal=WorldGen.generate;WorldGen.generate=()=>{throw Error("Rigenerazione vietata nel retry")};}')
    page2.evaluate('fixtureMode=""');g2.locator('[data-save-retry]').click();g2=ready(page2)
    check('retry nuovo mondo pubblica candidata senza rigenerare',g2.evaluate('S.world.mode==="excel" && S.speed===0 && REGION_DEFS.length===S.world.defs.length'))
    g2.evaluate('()=>{WorldGen.generate=generateOriginal;}')
    # Primo commit di un nuovo mondo riuscito, con seed esplicito.
    g2.evaluate('mainMenuHide();closeModal();showNewWorldDialog()');g2.locator('#worldSeed').fill('SAVE24A-WORLD');g2.locator('#worldMode').select_option('procedurale')
    g2.locator('#confirmNewWorld').click();g2=ready(page2)
    check('nuovo mondo procedurale pubblicato dopo commit',g2.evaluate('S.world.seed==="SAVE24A-WORLD" && S.speed===0') and page2.evaluate('JSON.parse(fixtureRaw).world.seed==="SAVE24A-WORLD"'))
    # Resoconto e prove sospese: fixture di stato, rendering e normalizzazione reali.
    report=json.loads(baseline)
    report['expeditionReports']=[{'id':'report-boot','day':1,'region':'r1','title':'Resoconto fixture','severity':'danger','data':{'survivors':0,'initialFood':3}}]
    rp=open_game(json.dumps(report));gr=ready(rp)
    check('resoconto di spedizione persistente presentato',gr.evaluate('S.expeditionReports.length===1 && ui.modal==="report" && ui.reportOpen'))
    trial=json.loads(baseline)
    for field,eventid in [('suspendedTrials','cucitura-pelli-primo-tentativo'),('activeProjects','conservazione-alimenti-primo-tentativo')]:
        tag='registry:'+eventid+':1'
        p={'kind':'registry-lab','eventId':eventid,'ledgerId':eventid,'occurrenceKey':tag}
        trial['eventLab']['ledger'][eventid]={'status':'pending','key':tag,'day':1,'lastTriggeredDay':1,'occurrences':1}
        trial[field]=[{**p,**({'suspendedDay':1,'pending':p} if field=='suspendedTrials' else {})}]
    trial['pending']=None
    tp=open_game(json.dumps(trial));gt=ready(tp)
    check('progetti e prove sospese conservati',gt.evaluate('S.suspendedTrials.length===1 && S.activeProjects.length===1'))
    lp=open_game(None,legacy=baseline);gl=ready(lp)
    check('fallback storico solo in assenza del corrente',lp.evaluate('reads.length>=2 && reads[1]==="miociv-v110-social-local"') and gl.evaluate('S.day===1'))
    # Nuovo DEV predisposto: configuratore reale e replay edilizio originale.
    g2.evaluate("""()=>{mainMenuHide();closeModal();showDeveloperSetup(false);devEventSuggestion={eventId:'prime-abitazioni-osservazione-ripari'};
      devScenarioMode='prepared';launchAsDeveloper=true;applyDevDraftOnLaunch=true;devDraft.resources.wood=200;devDraft.resources.material=200;
      showNewWorldDialog();}""")
    count=page2.evaluate('writes.length');g2.locator('#worldMode').select_option('excel');g2.locator('#confirmNewWorld').click();g2=ready(page2)
    check('nuovo DEV con replay reale e pubblicazione finale unica',g2.evaluate('S.devMode && S.day>=120 && S.devConfiguration.scenarioPreparation.applied.length>0 && !TechnologyEngine.known("prime-abitazioni")') and page2.evaluate('(n)=>writes.length===n+1',count))
    check('mondo DEV e geografia coerenti dopo gli await',g2.evaluate('REGION_DEFS.length===S.world.defs.length && S.world.defs.every(d=>EXCEL_REGION_MODEL.regions[d.id])'))
    check('listener e laboratorio inizializzati una sola volta',g2.evaluate('bootBindCount===1 && bootLabCount===1'))
    # Ripristino autorizzato in recovery con backend localStorage nativo.
    native=browser.new_context();native.add_init_script("if(!localStorage.getItem('fixture-set')){localStorage.setItem('miociv-v162-unified-pilot-local','{corrotto');localStorage.setItem('fixture-set','1');}")
    native.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html'))
    np=native.new_page();np.on('dialog',lambda d:d.accept());np.on('pageerror',lambda e:errors.append(str(e)));np.goto('http://127.0.0.1/native')
    ng=recovery(np)
    check('recovery reale esporta originale senza scritture',ng.evaluate('SaveManager.emergency().raw==="{corrotto" && S===null'))
    np.evaluate("async raw=>{await MioCivShell.importPortableFile(new File([raw],'backup.json',{type:'application/json'}));}",baseline)
    ng=ready(np)
    check('ripristino autorizzato disponibile prima della ready',ng.evaluate('S.day===1 && !SaveManager.status().blocked'))
    check('tutorial iniziale presentato una sola volta',game.evaluate('bootTutorialCount===1'))
    natural=open_game(baseline);gnat=ready(natural)
    gnat.evaluate("""()=>{mainMenuHide();closeModal();showDeveloperSetup(false);devEventSuggestion={eventId:'prime-abitazioni-osservazione-ripari'};
      devScenarioMode='natural';launchAsDeveloper=true;applyDevDraftOnLaunch=true;devDraft.resources.wood=77;showNewWorldDialog();}""")
    gnat.locator('#worldMode').select_option('excel');gnat.locator('#confirmNewWorld').click();gnat=ready(natural)
    check('nuovo DEV naturale conserva risorse manuali senza replay',gnat.evaluate('S.devMode && S.day===1 && S.regions.r1.wood===77 && S.devConfiguration.scenarioPreparation.applied.length===0'))
    check('nessun errore JavaScript',not errors)
    browser.close()
print('PASS SAVE-01C.2.4a:',len(checks),'controlli mirati')
