#!/usr/bin/env python3
"""Targeted integration smoke; visual acceptance remains with player."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
m,html=compile_html(); assert html==(ROOT/m['output']).read_bytes()
errors=[]; checks=[]
def check(name,result):
    assert result,name
    checks.append(name); print('PASS',name,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,**({'executable_path':os.environ['MIOCIV_CHROMIUM']} if os.environ.get('MIOCIV_CHROMIUM') else {}))
    ctx=browser.new_context(viewport={'width':1920,'height':1080})
    ctx.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/p042' else r.abort())
    page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p042',wait_until='commit');page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy',timeout=60000);g=page.frame(name='gameFrame')
    g.evaluate('''async ()=>{pause();const cat={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};S=normalizeSave(baseState('excel'));S.speed=0;S.unifiedCatalog=cat.events;S.technologyCatalog=cat.technologies;S.origin.seen=true;S.origin.activated=true;S.settings.technical=false;ui.selected='r1';mainMenuHide();closeModal();window.p042Rng={seed:19,calls:0};Math.random=()=>{p042Rng.seed=(Math.imul(p042Rng.seed,1664525)+1013904223)>>>0;p042Rng.calls++;return p042Rng.seed/4294967296;};if(!await saveAsync(true))throw Error('fixture save');renderAll();}''')
    before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p042Rng.calls')
    g.locator('#communityBtn').click();check('canonical overview',g.evaluate("NavigationRouter.current.key==='overview:community' && !!$('modalContent').querySelector('.ui-management-marker')"))
    check('current census without undefined',g.evaluate("!$('modalContent').innerText.includes('undefined') && $('modalContent').innerText.includes('Popolazione complessiva')"))
    g.locator('[data-p04-target="needs"]').first.click();check('canonical needs route',g.evaluate("NavigationRouter.current.key==='needs'"));check('new game missing observations', 'Ancora da conoscere' in g.locator('#modalContent').inner_text())
    g.locator('#p04-meal summary').click();g.locator('#p04-housing summary').click();g.locator('[data-p04-target="infra"]').click();check('canonical infrastructure link',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:global'"))
    g.locator('#navigationBack').click();check('Back restores details',g.evaluate("NavigationRouter.current.key==='needs' && $('p04-meal').open && $('p04-housing').open"));g.locator('#navigationBack').click();check('Back overview',g.evaluate("NavigationRouter.current.key==='overview:community'"))
    g.locator('#p04-territory').select_option('r1');check('local route',g.evaluate("NavigationRouter.current.key==='overview:community:r1'"));g.locator('#navigationBack').click();check('Back restores scope',g.locator('#p04-territory').input_value()=='global')
    g.locator('#closeModal').click();check('consultation pure live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p042Rng.calls')==rng)
    # Native producer: perform one real regional dawn, then consult actual records.
    g.evaluate('''()=>{S.day=2;EnvironmentEngine.step(S.environment,S.world,2);CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);}''')
    check('native meal captured',g.evaluate("ObservationReader.meal(S,'r1').status==='measured'"));g.locator('#communityBtn').click();g.locator('[data-p04-target="needs"]').first.click();check('native meal projected',g.evaluate("!$('modalContent').innerText.includes('undefined') && CommunityView.readRegion(S.regions.r1).meal!==null"));g.locator('#closeModal').click()
    check('no page errors',not errors);browser.close()
print('P04_2_SMOKE_PASS',len(checks))
