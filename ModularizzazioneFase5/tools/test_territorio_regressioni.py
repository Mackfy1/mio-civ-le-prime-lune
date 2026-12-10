"""Regressioni territoriali: clic reali Chromium sulla candidata canonica."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

ROOT=Path(__file__).resolve().parents[1]
_,html=compile_html()
checks=[]
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":1000})
    page.set_default_timeout(15000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8') if r.request.url.startswith('http://127.0.0.1/') else r.abort())
    page.goto('http://127.0.0.1/territorio',wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    game=page.frame(name='gameFrame')
    # Fixture iniziale normalizzata, origine già vista/attivata: nessuna campagna naturale.
    game.evaluate("""async()=>{const events=structuredClone(S.unifiedCatalog),tech=structuredClone(S.technologyCatalog);pause();S=baseState('excel');S.speed=0;S.unifiedCatalog=events;S.technologyCatalog=tech;S=normalizeSave(S);S.origin.seen=true;S.origin.activated=true;ui.decisionChainActive=false;ui.previousSpeed=null;ui.resumeOnClose=false;ui.reportOpen=false;mainMenuHide();closeModal();MetricsEngine.capture();await saveAsync(true);renderAll();}""")
    assert game.evaluate("SaveManager.status().backend==='indexedDB'")
    revision=page.evaluate('MioCivSaveManager.status().authority.session.revision')
    target=game.evaluate("Object.keys(S.regions).find(id=>S.regions[id].known===0&&canExplore(id))||Object.keys(S.regions).find(id=>canExplore(id))")
    assert target,'Nessuna regione esplorabile nella fixture'
    game.evaluate("(id)=>focusRegion(id,1)",target)
    region=game.locator('.region-group[data-region="'+target+'"] .region-shape')
    region.click(button='right')
    game.locator('#contextMenu').wait_for(state='visible')
    checks.append('menu contestuale')
    game.locator('#contextMenu [data-action="observe"]').click()
    game.locator('#regionDrawer').wait_for(state='visible')
    assert game.evaluate("ui.selected") == target
    checks.append('osserva territorio')
    game.locator('#regionDrawer [data-action="explore"]').click()
    game.locator('#crewExp').wait_for(state='visible')
    checks.append('esplorazione dalla scheda')
    game.locator('#closeModal').click()
    region.click(button='right')
    game.locator('#contextMenu [data-action="explore"]').click()
    game.locator('#crewExp').wait_for(state='visible')
    checks.append('esplorazione dal menu')
    assert page.evaluate('MioCivSaveManager.status().authority.session.revision') == revision
    checks.append('navigazione senza scritture della partita')
    game.locator('#supplyExp').select_option('nessuna')
    before=game.evaluate('S.expeditions.length')
    populations=game.evaluate('Object.fromEntries(Object.entries(S.regions).map(([id,r])=>[id,r.pop]))')
    game.locator('#startExpedition').click()
    game.wait_for_function("(n)=>!Operations.status().busy&&S.expeditions.length===n+1",arg=before)
    persisted=page.evaluate('MioCivSaveManager.exportPersistedAsync().then(JSON.parse)')
    expedition=game.evaluate('S.expeditions.at(-1)')
    assert persisted['expeditions']==game.evaluate('S.expeditions')
    assert len(persisted['expeditions'])==before+1 and expedition['region']==target
    assert persisted['regions'][expedition['from']]['pop']==populations[expedition['from']]-expedition['crew']
    assert page.evaluate('MioCivSaveManager.status().authority.session.revision') == revision+1
    assert page.evaluate('localStorage.getItem(MioCivSaveManager.key)===null')
    checks.append('partenza e persistenza')
    page.reload(wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    game=page.frame(name='gameFrame')
    assert game.evaluate('S.expeditions')==persisted['expeditions']
    assert page.evaluate('MioCivSaveManager.status().authority.session.revision') == revision+1
    checks.append('ricaricamento IndexedDB senza duplicazioni')
    assert not errors,errors
    checks.append('nessun errore JavaScript')
    browser.close()
report=(Path(os.environ['MIOCIV_TEST_REPORT_DIR']) if os.environ.get('MIOCIV_TEST_REPORT_DIR') else ROOT/'reports')/'territorio_regressioni.json'
report.parent.mkdir(parents=True,exist_ok=True)
report.write_text(json.dumps({'checks':checks,'errors':errors},ensure_ascii=False,indent=2))
print('PASS',checks)
