#!/usr/bin/env python3
"""Targeted integration smoke; visual acceptance remains with player."""
from pathlib import Path
import json,os,hashlib
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
m,html=compile_html(); assert html==(ROOT/m['output']).read_bytes()
errors=[]; checks=[]
def check(name,result):
    assert result,name
    checks.append(name); print('PASS',name,flush=True)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
def replay(browser,content,candidate,initial=None):
    context=browser.new_context(viewport={'width':1280,'height':720})
    context.route('**/*',lambda r:r.fulfill(body=content,content_type='text/html') if r.request.url=='http://127.0.0.1/p043' else r.abort())
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p043',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    g.evaluate('''async initial=>{pause();const cat={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};S=normalizeSave(baseState('excel'));S.speed=0;S.origin.seen=true;S.origin.activated=true;S.unlocked.artigianato=true;S.unifiedCatalog=cat.events;S.technologyCatalog=cat.technologies;S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.morale=S.regions.r1.civ.morale=20;if(initial)S=initial;ui.selected='r1';mainMenuHide();closeModal();window.p043rng={seed:19,calls:0};Math.random=()=>{p043rng.seed=(Math.imul(p043rng.seed,1664525)+1013904223)>>>0;p043rng.calls++;return p043rng.seed/4294967296};if(!await saveAsync(true))throw Error('fixture save');renderAll()}''',initial)
    start=json.loads(g.evaluate('JSON.stringify(S)'));before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p043rng')
    if candidate:
        g.locator('[data-open="artigianato"]').first.click()
        g.locator('[data-directive-region="r1"] > summary').click()
        check('AR real profession controls expose summary in inhabited region',g.locator('[data-directive-region="r1"] .p043-craft-protection').count()==1)
        check('AR no duplicate title and shared craft icon',g.locator('#managementTitle .modal-kicker').count()==0 and g.locator('#managementTitle [data-category-icon="work"]').count()==1)
        check('AR confirmation is compact',g.evaluate("(()=>{const b=$('modalContent').querySelector('[data-close]');return b.getBoundingClientRect().width<$('modalContent').clientWidth*.6})()"))
        check('AR08 actual check-row height compact globally and locally',g.evaluate("[...$('modalContent').querySelectorAll('[data-unified-directive=artigianato] label.check-row')].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height<=42)"))
        check('AR09 regional explanation simplified, priority and inheritance legend kept',g.evaluate("(()=>{const t=$('modalContent').innerText;return t.includes('Priorità effettiva della professione')&&t.includes('segue la direttiva generale')&&!t.includes('Ogni voce Generale segue dinamicamente')&&!t.includes('Le eccezioni lavorative si modificano')})()"))
        g.locator('[data-directive-region="r1"] [data-p04-target="protection"]').click()
        check('PR06 two links actually side by side at desktop width',g.evaluate("(()=>{const es=[...document.querySelectorAll('.p043-related-links>button')],a=es[0].getBoundingClientRect(),b=es[1].getBoundingClientRect();return Math.abs(a.top-b.top)<1&&a.right<=b.left&&a.width+b.width<es[0].parentElement.clientWidth})()"))
        check('PR07 correct distinct shared icons',g.locator('.p043-related-links [data-p04-target="infra"] [data-category-icon="housing"]').count()==1 and g.locator('.p043-related-links [data-p04-target="maintenance"] [data-category-icon="work"]').count()==1)
        check('AR real link preserves protection territory',g.evaluate("NavigationRouter.current.key==='community:protection:r1'"))
        g.locator('#navigationBack').click()
        check('AR Back restores directive and open territory',g.evaluate("NavigationRouter.current.key==='directive:artigianato'&&$('modalContent').querySelector('[data-directive-region=\"r1\"]').open"))
        g.locator('#closeModal').click()
        check('AR full consultation preserves live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p043rng')==rng)
        g.locator('#communityBtn').click()
        for area in ['nutrition','health','protection']:
            g.locator('.p04-tabs [data-p04-target="'+area+'"]').click()
            check('P043 real navigation '+area,g.evaluate('NavigationRouter.current.key')=='community:'+area+':global')
            check('P043 compact title and canonical icon '+area,g.locator('#managementTitle h2 .mc-category-icon').count()==1)
            g.locator('#p04-territory').select_option('r1')
            check('P043 local route '+area,g.evaluate('NavigationRouter.current.key')=='community:'+area+':r1')
            g.locator('#navigationBack').click()
            check('P043 Back restores scope '+area,g.locator('#p04-territory').input_value()=='global')
        g.locator('.p04-tabs [data-p04-target="nutrition"]').click();g.locator('#p04-territory').select_option('r1')
        g.locator('#p04-meal-numbers > summary').click();g.locator('[data-p04-target="food"]').click()
        check('P043 food stock remains separate',g.evaluate("NavigationRouter.current.key==='info:food'"))
        g.locator('#navigationBack').click()
        check('P043 Back restores nutrition context and detail',g.evaluate("NavigationRouter.current.key==='community:nutrition:r1'&&$('p04-meal-numbers').open"))
        g.locator('[data-p04-target="policies"]').click()
        check('P043 canonical policies retains requested food region',g.evaluate("NavigationRouter.current.key==='policies'&&ui.foodPreservationRegion==='r1'"))
        g.locator('#navigationBack').click()
        check('P043 policy Back restores nutrition detail',g.evaluate("NavigationRouter.current.key==='community:nutrition:r1'&&$('p04-meal-numbers').open"))
        g.locator('.p04-tabs [data-p04-target="protection"]').click();g.locator('#p04-heating > summary').click();g.locator('[data-p04-target="maintenance"]').click()
        check('P043 maintenance canonical context',g.evaluate("NavigationRouter.current.key==='infrastructure:maintenance:r1'"))
        g.locator('#navigationBack').click()
        check('P043 Back restores protection detail',g.evaluate("NavigationRouter.current.key==='community:protection:r1'&&$('p04-heating').open"))
        g.locator('#closeModal').click()
        check('P043 consultation pure full live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p043rng')==rng)
        g.locator('#communityBtn').click()
        g.locator('[data-ui-section="population"]').click()
        check('P044 equivalent population card opens new demography',g.evaluate("NavigationRouter.current.key==='info:population'") and g.locator('.p044-pyramid').count()==1)
        g.locator('#navigationBack').click()
        for area,global_key in [('demography','info:population'),('spirit','info:morale'),('skills','community:skills:global'),('capacity','community:capacity:global')]:
            g.locator('.p04-tabs [data-p04-target="'+area+'"]').click()
            check('P044 real global navigation '+area,g.evaluate('NavigationRouter.current.key')==global_key and g.locator('#managementTitle h2 .mc-category-icon').count()==1)
            g.locator('#p04-territory').select_option('r1')
            check('P044 real local navigation '+area,g.evaluate('NavigationRouter.current.key')=='community:'+area+':r1')
            if area=='demography':
                g.locator('#p04-population-history > summary').click()
                g.locator('[data-p04-target="population-history"]').click()
                check('P044 history loaded only by real click',g.locator('[data-p04-target="population-history"]').count()==0 and 'Nessun censimento finale' in g.locator('#p044-history').inner_text())
                g.locator('#p04-population-compare > summary').click()
                check('P044 disclosures independent',g.locator('#p04-population-history').evaluate('(e)=>e.open') and g.locator('#p04-population-compare').evaluate('(e)=>e.open'))
            if area=='skills':
                g.locator('#p04-skill-manualita > summary').click()
                check('P044 ordinary DEV cannot bypass reader skill visibility',g.locator('.p044-skill pre').count()==0 and g.locator('.p044-skill h4',has_text='Manualità').count()==1)
                g.locator('#p04-skill-manualita [data-p04-target="work"]').click()
                check('P044 existing operational work preserved',g.evaluate("NavigationRouter.current.key==='work:r1'"))
                g.locator('#navigationBack').click()
                check('P044 skill context and disclosure restored',g.evaluate("NavigationRouter.current.key==='community:skills:r1'&&$('p04-skill-manualita').open"))
            if area=='capacity':
                g.locator('#p04-capacity-directives > summary').click()
                g.locator('[data-p04-target="directive"][data-p04-focus="raccolta"]').click()
                check('P044 canonical directive linked',g.evaluate("NavigationRouter.current.key==='directive:raccolta'"))
                g.locator('#navigationBack').click()
                check('P044 Back restores capacity directives',g.evaluate("NavigationRouter.current.key==='community:capacity:r1'&&$('p04-capacity-directives').open"))
            g.locator('#navigationBack').click()
            check('P044 Back restores global scope '+area,g.locator('#p04-territory').input_value()=='global')
        g.locator('#closeModal').click()
        g.evaluate("showInfo('population')")
        check('P044 old population command routes to new view',g.evaluate("NavigationRouter.current.key==='info:population'") and g.locator('.p044-pyramid').count()==1)
        g.locator('#closeModal').click();g.evaluate("showInfo('morale')")
        check('P044 old morale command routes to new view',g.evaluate("NavigationRouter.current.key==='info:morale'") and g.locator('#p04-territory').count()==1)
        g.locator('#closeModal').click()
        check('P044 four views preserve literal full live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p043rng')==rng)

    snapshots=[]
    for _ in range(3):
        day=g.evaluate('S.day');g.evaluate('async()=>await tickAsync()')
        check(('candidate' if candidate else 'P04.2')+' actual ordinary dawn',g.evaluate('S.day')==day+1)
        snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()'),g.evaluate('p043rng')))
    expected=g.evaluate('JSON.stringify(S)');saved=g.evaluate('SaveManager.readRaw()')
    page.reload(wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    if json.loads(g.evaluate('JSON.stringify(S)'))!=json.loads(expected):
        def delta(a,b,path=''):
            if isinstance(a,dict) and isinstance(b,dict):return sum((delta(a.get(k),b.get(k),path+'/'+k) for k in a.keys()|b.keys()),[])
            if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):return sum((delta(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
            return [] if a==b else [(path,a,b)]
        print('RELOAD_DELTA',delta(json.loads(expected),json.loads(g.evaluate('JSON.stringify(S)')))[:8],flush=True)
    check(('candidate' if candidate else 'P04.2')+' complete IndexedDB reload',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and json.loads(g.evaluate('SaveManager.readRaw()'))==json.loads(saved))
    snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()')))
    page.close();page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1/p043',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    check(('candidate' if candidate else 'P04.2')+' complete close and reopen',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and json.loads(g.evaluate('SaveManager.readRaw()'))==json.loads(saved))
    snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()')))
    context.close();return start,snapshots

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
    check('no page errors',not errors)
    p043_count=len(checks)
    reference=(ROOT/'dist/MioCiv_UI01_P04_3_FINAL_POLISH_02_CANDIDATO.html').read_bytes()
    assert hashlib.sha256(reference).hexdigest()=='c21fa5a39b4b20a2b33641c8e7319ec4db197075d112a262a0df9acc7c10aade'
    a=replay(browser,reference,False);b=replay(browser,html,True,a[0])
    check('P044 full live and literal raw differential vs certified P04.3',a==b)
    check('P043 zero page errors',not errors)
    print('P04_3_BROWSER_PASS',len(checks)-p043_count,flush=True)
    browser.close()
print('P04_2_SMOKE_PASS',len(checks))
