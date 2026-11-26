"""Rifiniture UI: quattro gruppi mirati, senza simulazione economica o collaudo visivo completo."""
from playwright.sync_api import sync_playwright
from browser_operation_wait import PERSISTENCE_TEST_JS
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/dev-salt.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady&&!window.MioCivOperations.status().busy;}catch(e){return false;}}', polling=100)
    game = page.frame(name='gameFrame')
    assert game
    game.evaluate(PERSISTENCE_TEST_JS)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    result=game.evaluate("""async () => {
      const check=(v,m)=>{if(!v)throw Error(m);};const catalog=S.unifiedCatalog,techs=S.technologyCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=techs;S.origin.seen=true;mainMenuHide();closeModal();
      const a=S.regions.r1,b=S.regions.r2;b.pop=20;b.civ=CivEngine.createState(20);for(const r of [a,b]){r.ecology.deposits.sale={kind:'brine',stock:0,scoperto:true};CivEngine.ensure(r);}
      TechnologyEngine.discover('evaporazione-sale');S.unlocked.pesca=true;S.unlocked.allevamento=true;S.unlocked.coltivazione=true;S.settings.technical=true;
      for(const kind of WORK_NAMES){showDirective(kind);const panel=document.querySelector('[data-unified-directive]');check(panel&&panel.querySelector('.mc-directive-legend'),'Legenda mancante '+kind);
        for(const select of panel.querySelectorAll('select.mc-priority-select')){
          check(select.querySelector('option[value="0"]').textContent==='-','Trattino diverso da zero');
          if(select.querySelector('option[value="inherit"]'))check(select.querySelector('option[value="inherit"]').textContent==='↳','Eredità non compatta');
          for(let n=1;n<=4;n++)check(select.querySelector('option[value="'+n+'"]').textContent===String(n),'Priorità alterata');
        }
        check([...panel.querySelectorAll('details[data-directive-region]')].every(d=>!d.open),'Regioni aperte');
      }
      showDirective('produzione');let panel=document.querySelector('[data-unified-directive]');check([...panel.querySelectorAll('h4')].filter(x=>x.textContent==='Sale per evaporazione').length===3,'Lavorazione non identificata');
      check(panel.querySelectorAll('[data-production-setting]').length===6,'Controlli duplicati');
      check(panel.querySelector('[data-production-setting=method]').textContent.includes('Al sole')&&panel.querySelector('[data-production-setting=method]').textContent.includes('Con il fuoco'),'Metodo alterato');
      check(panel.querySelector('[data-production-region=r1][data-production-setting=method] option[value=inherit]').textContent.includes('Generale'),'Metodo scambiato per priorità');
      check(panel.textContent.includes('Scorta di sale')&&panel.textContent.includes('Lavoro residuo'),'Stato produttivo perso');
      let el=panel.querySelector('[data-production-region=r1][data-production-setting=priority]');el.value='0';el.dispatchEvent(new Event('change',{bubbles:true}));await window.waitForMioCivOperation();check(S.regions.r1.saltProduction.priority===0,'Zero non salvato');
      el=document.querySelector('[data-production-region=r2][data-production-setting=priority]');check(el.value==='inherit','Seconda regione non eredita');
      if(!await saveAsync())throw Error('Commit fixture fallito');S=normalizeSave((await window.readMioCivPersisted()));check(S.regions.r1.saltProduction.priority===0&&S.regions.r2.saltProduction?.priority===undefined,'Persistenza errata');
      showDirective('costruzione');panel=document.querySelector('[data-unified-directive]');for(const scope of [panel.querySelector('section'),...panel.querySelectorAll('details[data-directive-region]')]){
        const headings=[...scope.querySelectorAll('.mc-directive-section > h4')].map(x=>x.textContent);
        check(headings.join('|')==='Come utilizzare il lavoro|Nuove costruzioni|Manutenzione degli edifici','Livelli confusi '+headings);
        check(scope.querySelector('[data-internal-section=repairBuildings]'),'Priorità riparazioni assente');
        const controls=[...scope.querySelectorAll('select[data-internal-section]')].map(x=>x.dataset.internalSection+'|'+x.dataset.internalKey);check(new Set(controls).size===controls.length,'Controlli edilizi duplicati');
      }
      const r=S.regions.r1;setLocalDirective(r.id,'priorities','costruzione','inherit');const template=document.createElement('template');template.innerHTML=localDirectivesHtml(r.id);
      for(const select of template.content.querySelectorAll('.mc-priority-select')){check(select.querySelector('[value=inherit]').textContent==='↳','Pannello territorio incoerente');check(select.querySelector('[value="0"]').textContent==='-','Zero territorio incoerente');}
      check(!template.content.querySelector('[data-local-kind=policy]').classList.contains('mc-priority-select'),'Politica scorte trattata come priorità');
      return {groups:4,labels:'0→-, inherit→↳',production:'Sale per evaporazione',construction:'tre livelli reali',persistence:'valori tecnici invariati'};
    }""")
    # Misure DOM mirate: non è una revisione estetica né una suite visiva.
    for width in [1024,480]:
        page.set_viewport_size({'width':width,'height':900})
        game.evaluate("showDirective('costruzione');document.querySelectorAll('details').forEach(d=>d.open=true)")
        sizes=game.locator('select.mc-priority-select').evaluate_all("els=>els.map(e=>({w:e.getBoundingClientRect().width,p:e.parentElement.getBoundingClientRect().right,r:e.getBoundingClientRect().right}))")
        legend=game.locator('.mc-directive-legend').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
        assert legend, ('Legenda fuori finestra',width)
        assert sizes and all(x['w']>=80 and x['r']<=x['p']+1 for x in sizes), (width,sizes)
    assert not errors,errors
    print('PASS rifiniture direttive',result,'larghezze 1024/480')
    browser.close()
