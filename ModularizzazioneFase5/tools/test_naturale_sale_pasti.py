"""Partita ordinaria tramite UI: nessuna risorsa, esperienza o conoscenza aggiunta."""
from pathlib import Path
import json,tempfile
from playwright.sync_api import sync_playwright
from browser_operation_wait import PERSISTENCE_TEST_JS
from build import compile_html

_,html=compile_html()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('dialog',lambda dialog:dialog.accept())
    page.route('**/*',lambda route:route.fulfill(status=200,content_type='text/html; charset=utf-8',body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/natural.html',wait_until='commit')
    page.wait_for_function('() => {try{const s=MioCivShell.status();return s.gameReady&&s.editorReady&&!window.MioCivOperations.status().busy;}catch(e){return false;}}',polling=100)
    game=page.frame(name='gameFrame')
    assert game
    game.evaluate(PERSISTENCE_TEST_JS)
    # Uniform PRNG for reproducible ordinary draws; no probability or outcome replaced.
    game.evaluate("""() => {let seed=20261106;Math.random=()=>{seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}""")
    game.get_by_role('button',name='Nuova partita',exact=True).click()
    game.locator('#worldSeed').fill('RICERCA02-PASTI-NATURALE-20261106')
    game.get_by_role('button',name='Genera nuova partita',exact=True).click()
    game.evaluate('window.waitForMioCivOperation()')
    decisions=[]
    for step in range(700):
        result=game.evaluate("""async () => {
          await window.waitForMioCivOperation();
          const visible=e=>e&&e.getClientRects().length;
          if(S.day>=121||populations()<=0)return {stop:true};
          const tutorial=document.getElementById('tutorialSkip');if(visible(tutorial)){tutorial.click();return {action:'tutorial-skip'};}
          if(!S.origin?.seen&&visible(document.getElementById('originContinue'))){document.getElementById('originContinue').click();return {action:'origin'};}
          if(visible(document.getElementById('closeModal'))&&ui.modal!=='event'){document.getElementById('closeModal').click();return {action:'close'};}
          if(!S.pending){document.getElementById('dayBtn').click();return {action:'dawn',day:S.day};}
          modalEvent();
          const ack=document.querySelector('[data-ack-discovery]');
          if(visible(ack)){const id=S.pending.eventId;ack.click();return {action:'ack',id};}
          const buttons=[...document.querySelectorAll('[data-choice]')].filter(b=>visible(b)&&!b.disabled);
          const event=pendingEventData();
          const harmless=event?.choices?.findIndex(c=>c[2]==='rinviare');
          const chosen=(harmless>=0?buttons.find(b=>Number(b.dataset.choice)===harmless):null)||buttons[0];
          if(!chosen)throw Error('Nessuna scelta praticabile '+JSON.stringify(S.pending));
          const id=S.pending.eventId,day=S.day,label=chosen.querySelector('strong')?.textContent;
          chosen.click();await window.waitForMioCivOperation();
          if(S.pending?.eventId===id){const defer=document.querySelector('[data-trial-defer]');if(visible(defer)){defer.click();await window.waitForMioCivOperation();}else throw Error('Scelta bloccata '+id+' '+document.getElementById('toast').textContent);}
          return {action:'choice',id,day,label};
        }""")
        if result.get('action') in ('choice','ack'):
            decisions.append(result)
        if result.get('stop'):
            break
    game.evaluate('window.waitForMioCivOperation()')
    final=game.evaluate("""() => ({day:S.day,population:populations(),dev:S.devMode===true,seed:S.world.seed,
      regions:Object.values(S.regions).filter(r=>r.pop>0).map(r=>({id:r.id,pop:r.pop,food:r.food,salt:r.salt||0,uses:r.mealSaltExperience?.usedDays||0})),
      pending:S.pending?.eventId||null,information:S.eventLab.ledger['sale-sapore-nuovo']?.status||null,
      known:TechnologyEngine.known('salatura'),catalog:S.unifiedCatalog.events.length})""")
    assert final['day']>=121 or final['population']<=0,final
    assert not final['dev'] and not errors,errors
    out={'worldSeed':final['seed'],'rngSeed':20261106,'policy':'priorità ordinarie; prima scelta disponibile, rinviare le prove opzionali; nessuna direttiva automatica di emergenza',
         'final':final,'decisions':decisions,'errors':errors}
    path=Path(tempfile.gettempdir())/'miociv-ricerca02-naturale-20261106.json'
    path.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
    print('PASS partita naturale ordinaria',json.dumps(final,ensure_ascii=False),str(path),flush=True)
    browser.close()
