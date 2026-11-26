#!/usr/bin/env python3
"""Collaudo browser reale: HTTP localhost, IndexedDB nativo autorevole, profilo persistente.
Nessuna riscrittura di S o sostituzione di EventLab.commit. Fixture solo dell'evento.
Eseguire con Playwright e Chromium installati. Non modifica i sorgenti del gioco.
"""
import hashlib,json,tempfile,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE=Path(__file__).resolve().parents[1]
HTML=BASE/json.loads((BASE/'manifest.json').read_text())['output']
manifest=json.loads((BASE/'manifest.json').read_text())
SHA=manifest.get('release_sha256',manifest['official_sha256'])
assert hashlib.sha256(HTML.read_bytes()).hexdigest()==SHA
report={'release':SHA,'checks':{},'errors':[],'notes':[]}
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(BASE/'dist'),**kw)
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_address[1]}/{HTML.name}'
def check(name,condition,details=None):
    report['checks'][name]=bool(condition)
    if details is not None:report[name]=details
    if not condition:raise AssertionError(name+': '+str(details))
def frames(page):
    page.goto(url,wait_until='commit')
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
    game=page.frame(name='gameFrame')
    atlas=page.frame(name='atlasFrame')
    assert game and atlas,'Frame mancanti'
    return game,atlas

try:
  with tempfile.TemporaryDirectory(prefix='miociv-browser-profile-') as folder, sync_playwright() as pw:
    ctx=pw.chromium.launch_persistent_context(folder,headless=True,args=['--no-sandbox'])
    ctx.route("**/*",lambda route:route.continue_() if route.request.url.startswith("http://127.0.0.1:") else route.abort())
    p=ctx.pages[0] if ctx.pages else ctx.new_page()
    p.on('pageerror',lambda e:report['errors'].append(str(e)))
    p.on('dialog',lambda d:d.accept())
    g,a=frames(p)
    check('origin_http_reale',p.evaluate("location.origin.startsWith('http://127.0.0.1:')"))
    check('storage_nativo_accessibile',p.evaluate("""() => {
      localStorage.setItem('miociv-native-probe','prima-sessione');
      return localStorage.getItem('miociv-native-probe')==='prima-sessione';
    }"""))
    g.get_by_role('button',name='Nuova partita',exact=True).click()
    g.get_by_role('button',name='Genera nuova partita',exact=True).click()
    p.wait_for_function('MioCivShell.status().gameReady && !MioCivOperations.status().busy')
    if g.locator('#tutorialSkip').is_visible():
        g.locator('#tutorialSkip').click()
        g.wait_for_function('!parent.MioCivOperations.status().busy')
    check('partita_nuova',g.evaluate('S.day===1&&Object.keys(S.regions).length===30'))
    # Modifica un vero titolo Atlante attraverso editor UI
    p.locator('#showAtlas').click()
    a.locator('#stSearch').fill('La Prima Voce')
    a.get_by_role('button',name='La Prima Voce',exact=False).first.click()
    title=a.locator('input[data-kind="event"][data-key="title"]')
    t1=title.input_value()+' - Persistenza CI'
    title.fill(t1);title.dispatch_event('change')
    p.locator('#showGame').click()
    g.wait_for_function("t=>S.unifiedCatalog.events.find(e=>e.id==='governo-fondazione')?.title===t && !Operations.status().busy", arg=t1)
    check('modifica_editor_applicata',g.evaluate("""t => S.unifiedCatalog.events.find(e=>e.id==='governo-fondazione')?.title===t""",t1))
    # Per i prerequisiti del test si usa una fixture dichiarativa; tutta la gestione e' reale.
    setup=g.evaluate("""async () => {
      const base=EventLab.current().drafts.find(e=>e.id==='cucitura-pelli-primo-tentativo');
      if(!base)return {error:'evento originale assente'};
      const e=JSON.parse(JSON.stringify(base));
      e.mode='registry';e.id='cucitura-pelli-primo-tentativo';e.title='Prova CI protetta';
      e.text='Prova CI';
      // Condizione sempre vera, ma formalmente valida secondo UnifiedCatalog44.clean.
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
      e.projectCategory='technology';e.deferrable=true;
      // Manteniamo tutte le cinque scelte originali, compresa "rinviare",
      // gia' validata e senza costi. Non creare scelte artificiali.
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      const originals=S.unifiedCatalog.events;
      // Isolare SOLO il contesto della fixture al momento dell'attivazione.
      // Il motore e il catalogo ufficiale tornano immediatamente invariati.
      S.unifiedCatalog.events=[e];
      S.eventLab.enabled=true;S.pending=null;S.eventLab.lastActivationDay=0;
      // Fixture sintetica: prepara esclusivamente la disponibilità del tiro e
      // i campioni necessari al gate STEP12, senza sostituire EventLab.
      const region=TechnologyAttemptEngine.main(S);
      const before={animalMaterial:region.animalMaterial,fibers:region.fibers};
      const recipe=TechnologyAttemptEngine.recipe('cucitura-pelli','holes-strip');
      region.animalMaterial=Math.max(region.animalMaterial||0,recipe.animal);
      region.fibers=Math.max(region.fibers||0,recipe.fiber);
      SewingProbabilityEngine.ensure(region).readyDay=S.day;
      const fired=await EventLab.evaluateNowAsync();
      Object.assign(S.regions[region.id],before);
      S.unifiedCatalog.events=originals.map(x=>x.id===e.id?e:x);
      UnifiedCatalog44.clean(S.unifiedCatalog); // Nessun ripristino con fixture invalida.
      await saveAsync(true);
      return {fired,active:S.activeProjects?.length||0,event:S.pending?.eventId};
    }""")
    check('attivazione_projectcenter_reale',setup['active']==0 and setup['fired'] and setup['event']=='cucitura-pelli-primo-tentativo',setup)
    g.evaluate('modalEvent()')
    check('pulsante_sospensione',g.locator('[data-trial-defer]').count()==1)
    g.evaluate("""document.querySelector('[data-trial-defer]').click()""")
    g.wait_for_function('S.suspendedTrials?.length===1 && !S.pending && !Operations.status().busy')
    check('sospensione_reale',g.evaluate("S.suspendedTrials?.length===1 && (S.activeProjects?.length||0)===0 && !S.pending"))
    # Modifica protetta nell'Atlante, senza perdere il nuovo testo editoriale.
    p.locator('#showAtlas').click()
    a.locator('#stSearch').fill('Le pelli che non bastano')
    a.get_by_role('button',name='Le pelli che non bastano',exact=False).first.click()
    x=a.locator('input[data-kind="event"][data-key="title"]')
    techTitle=x.input_value()+' - Aggiornato CI'
    x.fill(techTitle);x.dispatch_event('change')
    p.locator('#showGame').click()
    p.wait_for_function("MioCivShell.status().message.includes('Sincronizzazione rinviata') && !MioCivOperations.status().busy")
    before=g.evaluate("""() => ({
      day:S.day, suspended:S.suspendedTrials?.length||0,
      gameTitle:S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo')?.title,
      govTitle:S.unifiedCatalog.events.find(e=>e.id==='governo-fondazione')?.title
    })""")
    check('guard_sincronizzazione_attivo',before['suspended']==1 and before['gameTitle']=='Prova CI protetta',before)
    check('editor_modifica_protetta_conservata',a.evaluate("""title => MioCivAtlasProject.exportProject().events.events.find(e=>e.id==='cucitura-pelli-primo-tentativo').title===title""",techTitle))
    g.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    check('salvataggio_nativo_presente',g.evaluate("async()=>!!(await parent.MioCivSaveManager.exportPersistedAsync())"))
    report['prima_chiusura']=before
    report['storage_prima_chiusura']=g.evaluate("""async () => ({
      savedTitle:JSON.parse(await parent.MioCivSaveManager.exportPersistedAsync()).unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo')?.title,
      savedSuspended:JSON.parse(await parent.MioCivSaveManager.exportPersistedAsync()).suspendedTrials?.length||0
    })""")
    ctx.close()
    # Nuovo processo Chrome, medesimo profilo del browser. Nessuno shim storage.
    ctx2=pw.chromium.launch_persistent_context(folder,headless=True,args=['--no-sandbox'])
    p2=ctx2.pages[0] if ctx2.pages else ctx2.new_page()
    p2.on('pageerror',lambda e:report['errors'].append(str(e)))
    p2.on('dialog',lambda d:d.accept())
    g2,a2=frames(p2)
    check('localstorage_dopo_riapertura',p2.evaluate("localStorage.getItem('miociv-native-probe')==='prima-sessione'"))
    check('salvataggio_presente_dopo_riapertura',g2.evaluate("async()=>!!(await parent.MioCivSaveManager.exportPersistedAsync())"))
    # Riaprire la partita dal menu, se necessario.
    menu=g2.locator('#menuContinue')
    if menu.is_visible():
        menu.click()
        g2.wait_for_function('!parent.MioCivOperations.status().busy')
    restored=g2.evaluate("""() => ({
      day:S?.day, regions:Object.keys(S?.regions||{}).length,
      suspended:S?.suspendedTrials?.length||0,active:S?.activeProjects?.length||0,
      gameTitle:S?.unifiedCatalog?.events?.find(e=>e.id==='cucitura-pelli-primo-tentativo')?.title
    })""")
    check('partita_e_progetto_ripristinati',restored['regions']==30 and restored['suspended']==1,restored)
    report['protezione_catalogo_dopo_riapertura']=(restored['gameTitle']=='Prova CI protetta')
    report['storage_dopo_riapertura']=g2.evaluate("""async () => ({
      savedTitle:JSON.parse(await parent.MioCivSaveManager.exportPersistedAsync()).unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo')?.title,
      savedSuspended:JSON.parse(await parent.MioCivSaveManager.exportPersistedAsync()).suspendedTrials?.length||0
    })""")
    report['stato_shell_dopo_riapertura']=p2.evaluate("MioCivShell.status()")
    check('editor_persistito_dopo_riapertura',a2.evaluate("""title=>MioCivAtlasProject.exportProject().events.events.find(e=>e.id==='cucitura-pelli-primo-tentativo').title===title""",techTitle))
    # La ripresa usa l'effettivo EventLab.commit; niente mock.
    g2.evaluate("ProjectCenter.show('suspended')")
    check('pulsante_ripresa',g2.locator('[data-project-resume]').count()==1)
    g2.evaluate("document.querySelector('[data-project-resume]').click()")
    g2.wait_for_function('!parent.MioCivOperations.status().busy')
    g2.locator('[data-choice]').first.wait_for(state='visible')
    assert g2.evaluate("S.pending?.resumingSuspended && S.suspendedTrials.length===1")
    assert g2.locator('[data-choice]').count()==5
    g2.get_by_role('button',name='Continuare a usare pelli intere',exact=False).click()
    g2.wait_for_function('!parent.MioCivOperations.status().busy')
    resolved=g2.evaluate("""() => ({
      suspended:S.suspendedTrials?.length||0,
      done:S.eventLab.ledger['cucitura-pelli-primo-tentativo']?.count||0,
      results:S.projectResults?.filter(p=>p.eventId==='cucitura-pelli-primo-tentativo').length||0
    })""")
    check('commit_reale_unica_conseguenza',resolved['suspended']==0 and resolved['done']==1 and resolved['results']==1,resolved)
    p2.locator('#showAtlas').click();p2.locator('#showGame').click()
    g2.wait_for_function("title => S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo')?.title===title && !Operations.status().busy",arg=techTitle)
    applied=g2.evaluate("""() => ({
      title:S.unifiedCatalog.events.find(e=>e.id==='cucitura-pelli-primo-tentativo')?.title,
      done:S.eventLab.ledger['cucitura-pelli-primo-tentativo']?.count||0,
      results:S.projectResults?.filter(p=>p.eventId==='cucitura-pelli-primo-tentativo').length||0
    })""")
    check('sync_post_ripresa_applicato',applied['title']==techTitle and applied['done']==1 and applied['results']==1,applied)
    check('nessun_errore_js',not report['errors'],report['errors'])
    ctx2.close()
finally:
    server.shutdown()
    output=BASE/'reports/integrazione_browser_nativo.json'
    output.parent.mkdir(exist_ok=True)
    output.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps(report,ensure_ascii=False,indent=2))
