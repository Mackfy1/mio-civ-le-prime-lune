"""Contratto semantico e sincronizzazione soltanto; nessuna partita simulata."""
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/contract.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady&&!window.MioCivOperations.status().busy;}catch(e){return false;}}', polling=100)
    result = page.evaluate("""async () => {
      const game=document.getElementById('gameFrame').contentWindow;
      const atlas=document.getElementById('atlasFrame').contentWindow;
      const pack=MioCivShell.exportProject();
      if(pack.events.events.length!==99)throw Error('Eventi persi');
      if(pack.technologies.technologies.some(t=>t.id==='salatura-alimenti'))throw Error('Conoscenza duplicata');
      atlas.MioCivAtlasProject.validate(structuredClone(pack));
      const contract=game.MioCivUnifiedGame.contract(pack);
      if(!contract.accepted||contract.events!==99)throw Error('Contratto rifiutato');
      for(const action of [
        {op:'technology.attempt.start',technology:'famiglia-inesistente',method:'salt-rub'},
        {op:'technology.attempt.review',technology:'salatura'},
        {op:'technology.discover',technology:'salatura-alimenti'}]){
        const invalid=structuredClone(pack);
        invalid.events.events.find(e=>e.id==='salatura-primo-tentativo').choices[0].actions=[action];
        let rejected=false;try{game.MioCivUnifiedGame.contract(invalid);}catch(e){rejected=true;}
        if(!rejected)throw Error('Operazione invalida accettata '+action.op);
      }
      const edited=structuredClone(pack);
      edited.events.events.find(e=>e.id==='salatura-primo-tentativo').text+=' Verifica editoriale.';
      atlas.MioCivAtlasProject.install(edited);
      if(!await MioCivShell.syncAsync())throw Error('Sincronizzazione fallita: '+MioCivShell.status().message);
      if(!game.MioCivUnifiedGame.currentProject().events.events.find(e=>e.id==='salatura-primo-tentativo').text.endsWith('Verifica editoriale.'))
        throw Error('Modifica Atlante non trasferita');
      return {accepted:contract.accepted,events:contract.events,negative:3,synchronized:true};
    }""")
    assert page.frame(name='gameFrame').evaluate("!!TechnologyEngine.definitions.salatura && !TechnologyEngine.definitions['salatura-alimenti']")
    print('PASS contratto famiglie e Atlante → Gioco', result)
    browser.close()
