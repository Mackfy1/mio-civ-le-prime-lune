"""Nuovi stock e caricamento soltanto, senza avanzamento delle albe."""
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    page.goto('http://127.0.0.1:8765/fibres.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady;}catch(e){return false;}}', polling=100)
    game = page.frame(name='gameFrame')
    assert game
    game.evaluate("""async () => {
      for(const mode of ['excel','procedurale']){
        S=baseState(mode,'fibre-iniziali');
        const r=Object.values(S.regions).find(r=>r.pop>0);
        if(r.fibers!==2||Object.values(S.regions).some(x=>x!==r&&x.fibers!==0))throw Error('Dotazione iniziale errata');
        mainMenuHide();closeModal();showDeveloperSetup(true);
        if(!await applyDeveloperSetupAsync(true)||r.fibers!==2)throw Error('Default DEV perde le fibre');
        for(const quantity of [2,0,7]){
          r.fibers=quantity;await saveAsync(true);
          const loaded=normalizeSave(JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local')));
          if(loaded.regions[r.id].fibers!==quantity||normalizeSave(loaded).regions[r.id].fibers!==quantity)
            throw Error('Fibre aggiunte al caricamento');
        }
      }
    }""")
    browser.close()
print('PASS nuove partite Excel/procedurale e DEV: 2 fibre; caricamenti ripetuti conservano 2, 0 e 7 senza aggiunte')
