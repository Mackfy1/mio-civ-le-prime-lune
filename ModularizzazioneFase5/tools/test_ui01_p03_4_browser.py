#!/usr/bin/env python3
"""P03.4: real clicks, pure UI, native IndexedDB and exact P03.4 runtime differential.
Fixtures are deliberately controlled; this is not a natural discovery campaign.
"""
import hashlib,json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_3_historical import HistoricalAlerts, contract_checks
from ui01_p05_2_fixture import project as memory_project, check_pair as memory_pair, replay_projection as memory_replay
ROOT=Path(__file__).resolve().parents[1]
manifest,HTML=compile_html()
BASE=(ROOT/'dist/MioCiv_UI01_P03_4_FINAL_POLISH_01_CANDIDATO.html').read_bytes()
assert hashlib.sha256(BASE).hexdigest()=='d7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8'
assert hashlib.sha256(HTML).hexdigest()==manifest['release_sha256'] and HTML==(ROOT/manifest['output']).read_bytes()
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
history=HistoricalAlerts(Path(__file__).name,BASE,HTML)
checks=[];errors=[];measures={}
SCREENSHOTS=Path(os.environ.get('MIOCIV_FP_SCREENSHOTS',str(Path(os.environ.get('RUNNER_TEMP',os.environ.get('TEMP','.')))/'ui01-fp01/screens')))
def capture(page,name):
    page.set_viewport_size({'width':1920,'height':1080})
    if name in ['UX1-andamento','FIX09-asse-temporale']:page.frame(name='gameFrame').locator('.infra-chart-grid-layout').scroll_into_view_if_needed()
    if name=='FIX04-risultati':page.frame(name='gameFrame').locator('#infra-maintenance-r1').scroll_into_view_if_needed()
    SCREENSHOTS.mkdir(parents=True,exist_ok=True)
    page.screenshot(path=str(SCREENSHOTS/(name+'.png')))
def check(label,value):
    assert value,label
    checks.append(label);print('PASS',label,flush=True)
def diff(a,b,path=''):
    if type(a)!=type(b):return [(path,a,b)]
    if isinstance(a,dict):return sum((diff(a.get(k),b.get(k),path+'/'+k) for k in sorted(a.keys()|b.keys())),[])
    if isinstance(a,list):return [(path+'/length',len(a),len(b))] if len(a)!=len(b) else sum((diff(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
    return [] if a==b else [(path,a,b)]
def run(browser,content,candidate,initial=None):
    ctx=browser.new_context(viewport={'width':1920,'height':1080})
    ctx.route('**/*',lambda r:r.fulfill(body=content,content_type='text/html') if r.request.url=='http://127.0.0.1/p034' else r.abort())
    page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p034',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    g.evaluate('''async initial=>{
      pause();const catalogs={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};
      S=normalizeSave(baseState('excel'));S.speed=0;S.unifiedCatalog=catalogs.events;S.technologyCatalog=catalogs.technologies;
      S.origin.seen=true;S.origin.activated=true;
      const r=S.regions.r1,c=r.civ;c.skills.manualita=50;r.wood=r.material=r.fibers=r.clay=r.stone=10000;
      r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',2000);FoodLotEngine.sync(r);
      S.workDirectives.infrastructure=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,k==='ripari'?1:0]));
      EquipmentEngine.craft(r,c,{costruzione:100},EquipmentEngine.prepare(c,{}),0,'construction',false);
      EquipmentEngine.wearHousing(c);c.buildProgress.ripari=.1;
      S.morale=c.morale=20;S.priorities.costruzione=0;ui.selected='r1';mainMenuHide();closeModal();
      if(initial){S=initial;if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);}
      window.p034Rng={seed:19,calls:0};Math.random=()=>{p034Rng.seed=(Math.imul(p034Rng.seed,1664525)+1013904223)>>>0;p034Rng.calls++;return p034Rng.seed/4294967296;};
      if(!await saveAsync(true))throw Error('fixture save');renderAll();
    }''',initial)
    start=json.loads(g.evaluate('JSON.stringify(S)'))
    if not candidate:
        reference_state=g.evaluate('JSON.stringify(S)');reference_raw=g.evaluate('SaveManager.readRaw()')
        g.locator('#resourcesBtn').click();g.locator('[data-ui-section="infrastructure"]').click()
        for area in ['overview','types','works','maintenance','territories']:
            g.locator('[data-infra-area="'+area+'"]').click()
            check('reference P03.4 real consultation '+area,g.evaluate('NavigationRouter.current.key').startswith('infrastructure:'+area+':'))
            if area=='maintenance':
                g.locator('[data-infra-link="feasibility"]').first.click()
                check('reference canonical preview is explicit and pure',g.locator('.infra-panel [role="status"]').first.inner_text()!='' and g.evaluate('JSON.stringify(S)')==reference_state)
        g.locator('#closeModal').click()
        check('reference five-screen consultation preserves complete live/raw',g.evaluate('JSON.stringify(S)')==reference_state and g.evaluate('SaveManager.readRaw()')==reference_raw)
    if candidate:
        raw=g.evaluate('SaveManager.readRaw()');before=g.evaluate('JSON.stringify(S)')
        g.locator('#resourcesBtn').click();g.locator('[data-p045-area="infra"]').click()
        check('Resources opens canonical infrastructure management',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:global'&&!!$('modalContent').querySelector('.ui-management-marker')"))
        check('all five areas exposed',g.locator('[data-infra-area]').count()==5)
        check('unacquired housing techniques never anticipated',not g.locator('.infra-panel').inner_text().find('Terra cruda')>=0)
        check('real local housing deficit and maintenance links',g.locator('[data-infra-link="maintenance"]').count()>0)
        g.locator('[data-infra-area="types"]').click()
        capture(page,'UX2-catalogo')
        check('canonical elementary catalog identity once',g.locator('[data-infra-type="ripari|elementary"]').count()==1)
        g.locator('[data-infra-type="ripari|elementary"]').click()
        check('type details initially collapsed',g.locator('.infra-panel details[open]').count()==0)
        check('four approved type disclosures and no duplicate title',all(g.locator('#infra-'+key).count()==1 for key in ['characteristics','distribution','conditions','origin']) and g.locator('#modalTitle').inner_text() not in g.locator('.infra-panel').inner_text())
        capture(page,'UX2-scheda')
        g.locator('#infra-characteristics > summary').click()
        g.locator('#infra-conditions > summary').click()
        g.locator('[data-infra-link="directive"]').click()
        check('one canonical directive surface',g.evaluate("NavigationRouter.current.key==='directive:costruzione'"))
        return_scroll=g.evaluate('NavigationRouter.history.at(-1).scroll')
        g.locator('#navigationBack').click()
        check('Back restores type expansions and route',g.evaluate("$('infra-characteristics').open&&$('infra-conditions').open&&NavigationRouter.current.key.includes('ripari|elementary')"))
        check('Back restores exact captured scroll',abs(g.evaluate("NavigationRouter.scrollSurface().scrollTop")-return_scroll)<1)
        g.locator('[data-infra-area="works"]').click()
        capture(page,'UX3-opere')
        check('work progress shown without a fictitious completion',g.locator('.infra-work .infra-meter').count()>0 and '100%' not in g.locator('.infra-work .infra-meter').first.inner_text())
        g.locator('.infra-work details > summary').first.click()
        check('actual incomplete progress and no fictitious completion date','Lavoro efficace accumulato' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-area="maintenance"]').click()
        capture(page,'UX4-manutenzione')
        check('current policy distinguished from observed results','La verifica riguarda il tipo di struttura' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-link="feasibility"]').first.click()
        check('canonical feasibility preview is explicit and non-mutating',g.locator('.infra-panel [role="status"]').first.inner_text()!='' and g.evaluate('JSON.stringify(S)')==before)
        g.locator('[data-infra-scope]').select_option('r1')
        check('territory context survives selection',g.evaluate("NavigationRouter.current.key==='infrastructure:maintenance:r1'&&ui.selected==='r1'"))
        g.locator('[data-infra-link="directive"]').click()
        check('contextual directive opens exact inhabited region',g.locator('[data-directive-region="r1"]').evaluate('(e)=>e.open'))
        g.locator('#navigationBack').click()
        g.locator('[data-infra-area="territories"]').click()
        capture(page,'UX5-territori')
        check('only inhabited region in selector',g.locator('[data-infra-scope] option').count()==2)
        g.locator('.infra-territory-main').first.click()
        check('territory card reuses canonical regional overview',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:r1'"))
        g.locator('[data-infra-link="needs"]').first.click()
        check('housing link opens canonical needs for exact territory',g.evaluate("NavigationRouter.current.key==='needs:r1'&&ui.selected==='r1'"))
        g.locator('#navigationBack').click()
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        check('history loaded on request with two essential charts',g.locator('[data-infra-history-load]').count()==0 and 'Numero complessivo' in g.locator('.infra-panel').inner_text())
        check('historical table is restricted to technical mode and initially collapsed there',g.locator('#infra-history-table').count()==int(g.evaluate('!!S.settings.technical')) and (not g.evaluate('!!S.settings.technical') or not g.locator('#infra-history-table').evaluate('(e)=>e.open')))
        g.locator('[data-infra-area="maintenance"]').click();g.locator('#navigationBack').click()
        check('Back restores loaded history without losing expansion',g.locator('[data-infra-history-load]').count()==0 and g.locator('#infra-history').evaluate('(e)=>e.open'))
        for width,height in [(1280,720),(1366,768),(1920,1080),(2560,1440),(3840,2160),(3440,1440)]:
            page.set_viewport_size({'width':width,'height':height});g.locator('[data-infra-area="overview"]').click()
            geometry=g.evaluate("(()=>{const m=$('overlay').querySelector('.modal'),r=m.getBoundingClientRect(),b=$('closeModal').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&b.top>=0&&b.bottom<=innerHeight&&m.scrollWidth<=m.clientWidth+2})()")
            check(f'desktop {width}x{height}: bounded scroll and close reachable',geometry)
            g.evaluate("$('modalTitle').textContent+=' · Un titolo di collaudo molto lungo per verificare la lettura e lo scorrimento'.repeat(3)")
            check(f'desktop {width}x{height}: Back never overlaps content with long title',g.evaluate("(()=>{const b=$('navigationBack').getBoundingClientRect(),v=NavigationRouter.scrollSurface().getBoundingClientRect(),t=$('modalTitle').getBoundingClientRect(),separate=r=>Math.min(b.right,r.right)<=Math.max(b.left,r.left)||Math.min(b.bottom,r.bottom)<=Math.max(b.top,r.top);return separate(t)&&separate(v)&&[...$('modalContent').querySelectorAll('.infra-nav,.infra-kpi,.infra-family')].every(e=>{const r=e.getBoundingClientRect();return separate({left:Math.max(r.left,v.left),right:Math.min(r.right,v.right),top:Math.max(r.top,v.top),bottom:Math.min(r.bottom,v.bottom)});});})()"))
            g.evaluate("(()=>{const m=NavigationRouter.scrollSurface();m.scrollTop=Math.min(300,m.scrollHeight-m.clientHeight);})()")
            check(f'desktop {width}x{height}: scrolled Back never overlays cards',g.evaluate("(()=>{const b=$('navigationBack').getBoundingClientRect(),v=NavigationRouter.scrollSurface().getBoundingClientRect(),t=$('modalTitle').getBoundingClientRect(),separate=r=>Math.min(b.right,r.right)<=Math.max(b.left,r.left)||Math.min(b.bottom,r.bottom)<=Math.max(b.top,r.top);return separate(t)&&separate(v)&&[...$('modalContent').querySelectorAll('.infra-nav,.infra-kpi,.infra-family')].every(e=>{const r=e.getBoundingClientRect();return separate({left:Math.max(r.left,v.left),right:Math.min(r.right,v.right),top:Math.max(r.top,v.top),bottom:Math.min(r.bottom,v.bottom)});});})()"))
        g.locator('[data-infra-area="maintenance"]').focus();g.locator('[data-infra-area="maintenance"]').press('Enter')
        check('keyboard activates area and heading receives focus',g.evaluate("NavigationRouter.current.key.startsWith('infrastructure:maintenance')&&document.activeElement?.tagName==='H2'"))
        g.locator('#closeModal').click()
        check('all interface consultation leaves live and persisted state exact',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw)
        check('report guard refuses view without replacing protected surface',g.evaluate("(()=>{ui.reportOpen=true;try{return InfrastructureView.show()===false;}finally{ui.reportOpen=false;}})()"))
        # Isolated visibility/territorial fixtures, restored before exact differential.
        g.evaluate("TechnologyEngine.ensure('prime-abitazioni').discovered=true;InfrastructureView.show('types')")
        g.locator('[data-infra-type="abitazioni|elementary"]').click()
        check('acquired technique with zero exemplars remains accessible','Strutture presenti' in g.locator('.infra-panel').inner_text() and 'Nessun esemplare presente' in g.locator('.infra-panel').inner_text())
        g.locator('#infra-origin > summary').click()
        g.locator('[data-infra-link="knowledge"]').click()
        check('knowledge link lands on acquired knowledge',g.evaluate("NavigationRouter.current.key==='projects:completed'&&!!$('projectAcquiredHeading')"))
        g.locator('#navigationBack').click();g.locator('#closeModal').click()
        for dev,technical in [(False,False),(True,False),(False,True),(True,True)]:
            g.evaluate("x=>{S.devMode=x[0];S.settings.technical=x[1];InfrastructureView.show('types','r1','ripari|elementary')}",[dev,technical])
            check(f'independent modes DEV={dev} technical={technical}',g.locator('#infra-technical').count()==int(technical) and 'Terra cruda' not in g.locator('.infra-panel').inner_text())
        g.locator('#closeModal').click()
        g.evaluate('''()=>{const r=S.regions.r2;r.civ.infrastructure.ripari=100;r.pop=0;InfrastructureView.show('territories')}''')
        check('abandoned capacity excluded from totals and links',g.locator('[data-infra-scope] option').count()==2 and not g.evaluate("InfrastructureView.show('overview','r2')"))
        g.locator('#closeModal').click()
        g.evaluate("S.regions.r2.pop=5;InfrastructureView.show('territories')")
        check('reoccupied territory shown with actual capacity',g.locator('[data-infra-scope] option').count()==3)
        g.locator('#closeModal').click()
        # Additional coherent UI snapshots; original full-catalog fixture is retained below.
        g.evaluate('''s=>{S=s;S.settings.technical=false;S.devMode=false;
          const c=S.regions.r1.civ;c.infrastructure.ripari=41.6;c.infrastructureDamage={ripari:{elementary:2.4}};
          c.infrastructureInventory={version:1,baseline:'virgin',families:{ripari:{coverage:'complete',equivalents:11,nominal:44,techniques:{elementary:{equivalents:11,nominal:44}}}}};
          InfrastructureView.show('overview','r1');
        }''',start)
        check('FP02 eleven structures and 41 whole places for40 residents',g.locator('.infra-housing-note .infra-housing-balance > strong').inner_text()=='41 posti per 40 abitanti' and '11' in g.locator('.infra-kpis').inner_text())
        check('capacity bar uses actual41.6 over44, not rounded slots','94,5%' in g.locator('.infra-housing-note').inner_text())
        capture(page,'UX1-panoramica')
        g.evaluate("window.fpCfg=structuredClone(S.regions.r1.civ.infrastructureConfig.ripari);S.regions.r1.civ.buildProgress.ripari=fpCfg.workLot*(1-1e-8);S.regions.r1.wood=0;InfrastructureView.show('works','r1')")
        check('FP04 incomplete work never rounds to100 percent','99,9%' in g.locator('.infra-work').inner_text() and '100%' not in g.locator('.infra-work').inner_text())
        g.locator('.infra-work details > summary').click()
        check('FP04 stock shortage is shown without inventing causal block','Legname: 0' in g.locator('.infra-work').inner_text() and 'bloccata' not in g.locator('.infra-work').inner_text().lower())
        g.evaluate("delete S.regions.r1.civ.infrastructureConfig.ripari;InfrastructureView.show('works','r1')")
        check('FP04 absent denominator produces no invented progress bar',g.locator('.infra-work .infra-meter').count()==0 and 'Avanzamento non misurabile' in g.locator('.infra-work').inner_text())
        g.evaluate("S.regions.r1.civ.infrastructureConfig.ripari=fpCfg;delete S.regions.r1.civ.infrastructureDamage.ripari;InfrastructureView.show('maintenance','r1');window.fpMissingBefore=JSON.stringify(S)")
        g.locator('[data-infra-link="feasibility"]').click()
        check('FP05 unknown damage never reported as zero or repaired','non è registrato' in g.locator('.infra-panel [role="status"]').inner_text() and g.evaluate('JSON.stringify(S)===fpMissingBefore'))
        g.evaluate("S.regions.r1.civ.infrastructureInventory.families.ripari={coverage:'partial',equivalents:1,nominal:4};InfrastructureView.show('overview','r1')")
        check('partial coverage remains distinct from zero','Copertura parziale' in g.locator('.infra-kpis').inner_text())
        g.evaluate("EquipmentEngine.setDirective(S.regions.r1.civ,'constructionPolicy','maintenance',0);EquipmentEngine.setDirective(S.regions.r1.civ,'repairBuildings','ripari',0);InfrastructureView.show('maintenance','r1')")
        check('FP05 explicit regional zero remains an inactive choice, not a warning','La manutenzione è disattivata per scelta' in g.locator('.infra-panel').inner_text() and '— · inattiva (regionale)' in g.locator('.infra-maintenance-card').inner_text() and g.locator('.infra-attention').count()==0)
        g.evaluate("EquipmentEngine.setDirective(S.regions.r1.civ,'constructionPolicy','maintenance','inherit');EquipmentEngine.setDirective(S.regions.r1.civ,'repairBuildings','ripari','inherit');InfrastructureView.show('maintenance','r1')")
        check('FP05 inherited policy and preference are explicitly labelled','Per la manutenzione il campo segue la direttiva generale' in g.locator('.infra-panel').inner_text() and 'Preferenza di riparazione: 1 (generale)' in g.locator('.infra-maintenance-card').inner_text())
        g.evaluate('''()=>{for(const [id,pop,capacity,nominal,equivalents] of [['r1',40,100.6,104,26],['r2',20,8.7,12,3]]){const r=S.regions[id],c=r.civ;r.pop=pop;r.known=100;c.infrastructure.ripari=capacity;c.infrastructureDamage={ripari:{elementary:nominal-capacity}};c.infrastructureInventory={version:1,baseline:'virgin',families:{ripari:{coverage:'complete',equivalents,nominal,techniques:{elementary:{equivalents,nominal}}}}};}InfrastructureView.show('territories')}''')
        capture(page,'UX5-territori')
        check('FP06 global surplus does not hide local shortage',g.locator('.infra-territory-main').count()==2 and '12 posti mancanti' in g.locator('[data-infra-link="overview"][data-infra-region="r2"]').inner_text())
        g.locator('[data-infra-link="overview"][data-infra-region="r2"]').click()
        check('FP06 territorial card opens same UX1 with exact context',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:r2'"))
        g.locator('#navigationBack').click()
        check('FP06 Back restores territorial comparison',g.evaluate("NavigationRouter.current.key==='infrastructure:territories:global'"))
        g.evaluate("TechnologyEngine.ensure('depositi-dedicati').discovered=true;InfrastructureView.show('types','r1','stoccaggio|elementary')")
        check('FP03 storage uses its own units, never housing places','posti' not in g.locator('.infra-panel').inner_text().lower() and 'scorta' in g.locator('.infra-panel').inner_text())
        g.locator('#closeModal').click()
        # FIX.01–FIX.10 controlled presentation fixtures, no new ordinary mechanic.
        g.evaluate('s=>{S=structuredClone(s);S.settings.technical=false;S.devMode=false;InfrastructureView.show("overview","r1")}',start)
        for area in ['overview','types','works','maintenance','territories']:
            g.locator('[data-infra-area="'+area+'"]').click()
            check('FIX01/02/03 ordinary '+area+' has no diagnostic quantity labels, including collapsed/aria',g.evaluate("(()=>{const e=$('modalContent').querySelector('.infra-panel'),s=e.textContent+' '+[...e.querySelectorAll('[aria-label],[title]')].map(e=>(e.getAttribute('aria-label')||'')+' '+(e.title||'')).join(' ');return !/posti interi|Patrimonio permanente misurato|Capacità nominale|arrotondamento/i.test(s)})()"))
        g.locator('[data-infra-area="types"]').click();g.locator('[data-infra-type="ripari|elementary"]').click()
        g.locator('#infra-characteristics > summary').click()
        expected_recipe=g.evaluate("(()=>{const c=S.regions.r1.civ,r=ConstructionTechniqueEngine.cost('elementary',null,c.infrastructureConfig.ripari);return [PresentationNumbers.places(r.capacityLot),PresentationNumbers.fraction(r.workLot),PresentationNumbers.fraction(r.costM*r.realWorkLot),PresentationNumbers.fraction(r.costW*r.realWorkLot)]})()")
        check('FIX07 compact recipe matches contextual capacity work and resources',g.locator('.infra-recipe-item strong').all_inner_texts()==expected_recipe and g.locator('.infra-recipe-item [aria-hidden="true"]').count()==4)
        capture(page,'FIX07-costi')
        g.evaluate("TechnologyEngine.ensure('progettazione-edilizia').discovered=true;InfrastructureView.show('types','r1','ripari|elementary')")
        g.locator('#infra-characteristics > summary').click()
        planned=g.evaluate("(()=>{const c=S.regions.r1.civ,r=ConstructionTechniqueEngine.cost('elementary',null,c.infrastructureConfig.ripari);return [PresentationNumbers.places(r.capacityLot),PresentationNumbers.distinct(r.workLot,r.realWorkLot),PresentationNumbers.distinct(r.realWorkLot,r.workLot),PresentationNumbers.fraction(r.costM*r.realWorkLot),PresentationNumbers.fraction(r.costW*r.realWorkLot)]})()")
        check('FIX07 canonical planning modifiers and effective/operational work stay distinct',g.locator('.infra-recipe-item strong').all_inner_texts()==planned and 'Lavoro operativo' in g.locator('.infra-recipe').inner_text())
        g.evaluate("S.settings.technical=true;S.regions.r1.civ.infrastructure.ripari=41.5991;S.regions.r1.civ.infrastructureDamage={ripari:{elementary:2.4009}};InfrastructureView.show('types','r1','ripari|elementary')")
        g.locator('#infra-technical > summary').click();g.locator('#infra-conditions > summary').click()
        check('FIX03/04 technical mode retains exact capacity and loss','41,5991' in g.locator('.infra-panel').inner_text() and '2,4009' in g.locator('.infra-panel').inner_text())
        g.locator('[data-infra-area="overview"]').click();g.locator('#infra-technical > summary').click()
        check('FIX03 representation explanation belongs to technical view','prima dell’arrotondamento' in g.locator('#infra-technical').inner_text())
        g.evaluate('s=>{S=structuredClone(s);S.settings.technical=false;S.day=11;delete S.observations;for(const kind of ["new","conversion","repair"])if(!ProtectionStockObservations.construction(S,S.regions.r1,kind))throw Error("record fixture failed "+kind);InfrastructureView.show("overview","r1")}',start)
        g.locator('#infra-last-work > summary').click()
        ordinary_sections=g.locator('#infra-last-work .infra-dawn-summary > section').all_inner_texts()
        ordinary_zero=all(any(title in block and 'Nessuna' in block for block in ordinary_sections) for title in ['Nuove costruzioni','Riparazioni']) and not any('Conversioni' in block for block in ordinary_sections)
        g.evaluate("S.settings.technical=true;InfrastructureView.show('overview','r1')")
        if not g.locator('#infra-last-work').evaluate('(e)=>e.open'):g.locator('#infra-last-work > summary').click()
        technical_sections=g.locator('#infra-last-work .infra-dawn-summary > section').all_inner_texts()
        check('FIX06 observed zero results have specific categories; irrelevant conversion retained in technical mode',ordinary_zero and all(any(title in block and 'Nessuna' in block for block in technical_sections) for title in ['Nuove costruzioni','Conversioni','Riparazioni']) and 'Nessun intervento registrato' not in g.locator('#infra-last-work').inner_text())
        g.evaluate("S.settings.technical=false")
        g.evaluate("ProtectionStockObservations.construction(S,S.regions.r1,'repair','ripari','elementary',{capacity:.3513,work:.02,wood:.001,material:0});ProtectionStockObservations.maintenanceWear(S,S.regions.r1,'housing',false,{'ripari|elementary':.1753});InfrastructureView.show('maintenance','r1')")
        g.locator('#infra-maintenance-r1 > summary').click()
        check('FIX02/04 observed natural wear and repair retain unit and two decimals',all(x in g.locator('#infra-maintenance-r1').inner_text() for x in ['Capacità recuperata: 0,35 unità','Usura naturale','0,18 unità di capacità perse','Ostacoli alle riparazioni']))
        capture(page,'FIX04-risultati')
        g.evaluate("S.observations.protectionStock.days[S.day].regions.r1.maintenance.housing.cause='unknown';InfrastructureView.show('maintenance','r1')")
        g.locator('#infra-maintenance-r1 > summary').click()
        check('FIX02 unknown cause never presented as natural wear','Usura naturale' not in g.locator('#infra-maintenance-r1').inner_text() and 'Perdite di capacità' in g.locator('#infra-maintenance-r1').inner_text())
        g.evaluate("delete S.observations;InfrastructureView.show('overview','r1')")
        g.locator('#infra-last-work > summary').click()
        check('FIX06 missing record never rendered as no interventions','Informazioni non disponibili' in g.locator('#infra-last-work').inner_text() and not any('Nessuna' in block for block in g.locator('#infra-last-work .infra-dawn-summary > section').all_inner_texts()))
        g.evaluate('s=>{S=structuredClone(s);S.settings.technical=false;for(const [id,pop,capacity] of [["r1",36,41.6],["r2",20,8.7]]){S.regions[id].pop=pop;S.regions[id].known=100;S.regions[id].civ.infrastructure.ripari=capacity;S.regions[id].civ.infrastructureInventory={version:1,baseline:"virgin",families:{ripari:{coverage:"complete",equivalents:id==="r1"?11:3,nominal:id==="r1"?44:12,techniques:{elementary:{equivalents:id==="r1"?11:3,nominal:id==="r1"?44:12}}}}};}InfrastructureView.show("territories")}',start)
        check('FIX08 surplus and local shortage remain separate','+5 posti disponibili rispetto agli abitanti' in g.locator('[data-infra-link="overview"][data-infra-region="r1"]').inner_text() and '12 posti mancanti' in g.locator('[data-infra-link="overview"][data-infra-region="r2"]').inner_text())
        capture(page,'FIX08-disponibilita')
        g.evaluate("S.regions.r1.civ.infrastructure.ripari=36;InfrastructureView.show('territories')")
        check('FIX08 equal places and residents have neutral sufficient state','Posti sufficienti per tutti gli abitanti' in g.locator('[data-infra-link="overview"][data-infra-region="r1"]').inner_text())
        g.evaluate('s=>{S=s;ui.selected="r1";renderAll()}',start)
        before=g.evaluate('JSON.stringify(S)')
        g.evaluate('()=>{window.fpOriginalPreview=constructionRepairStatus;window.fpPreviewCalls=0;constructionRepairStatus=(...args)=>{fpPreviewCalls++;return fpOriginalPreview(...args)}}')
        timing=g.evaluate("(()=>{const t=performance.now();for(let i=0;i<20;i++)InfrastructureView.show('overview');return performance.now()-t})()")
        check('20 repeated overview renders are non-mutating',g.evaluate('JSON.stringify(S)')==before)
        check('FP05 overview rendering never calls feasibility automatically',g.evaluate('fpPreviewCalls===0'))
        g.evaluate('window.fpBeforePreview=JSON.stringify(S)')
        g.locator('[data-infra-area="maintenance"]').click();g.locator('[data-infra-link="feasibility"]').first.click()
        check('FP05 one explicit request calls canonical preview exactly once',g.evaluate('fpPreviewCalls===1&&JSON.stringify(S)===fpBeforePreview'))
        g.evaluate('()=>{constructionRepairStatus=fpOriginalPreview}')
        g.locator('[data-infra-area="overview"]').click()
        measures['overview20ms']=timing
        page.set_viewport_size({'width':1920,'height':1080})
        page.screenshot(path=str(Path(os.environ.get('TEMP','.'))/'miociv-p034-overview.png'))
        g.locator('#closeModal').click()
    snapshots=[];times=[]
    for _ in range(3):
        day=g.evaluate('S.day');t=time.perf_counter();g.evaluate('async()=>await tickAsync()');times.append((time.perf_counter()-t)*1000)
        check(('candidate' if candidate else 'P03.4 runtime')+' ordinary dawn advances',g.evaluate('S.day')==day+1)
        snapshots.append((json.loads(g.evaluate('JSON.stringify(S)')),json.loads(g.evaluate('SaveManager.readRaw()')),g.evaluate('SaveManager.readRaw()')))
    rng=g.evaluate('p034Rng');expected=g.evaluate('JSON.stringify(S)')
    page.reload(wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    delta=diff(json.loads(expected),json.loads(g.evaluate('JSON.stringify(S)')))
    if delta:print('RELOAD_DIFFERENCES',json.dumps(delta[:10]),flush=True)
    check(('candidate' if candidate else 'P03.4 runtime')+' exact IndexedDB reload',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and g.evaluate("SaveManager.status().backend==='indexedDB'"))
    page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.goto('http://127.0.0.1/p034',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    check(('candidate' if candidate else 'P03.4 runtime')+' close and reopen page preserves complete IndexedDB document',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected))
    if candidate:
        g.locator('#menuContinue').click()
        g.locator('#resourcesBtn').click();g.locator('[data-p045-area="infra"]').click()
        check('infrastructure remains usable after native reload',g.locator('[data-infra-area]').count()==5)
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        check('two A09 graphs use actual recorded values',g.locator('.infra-panel svg[role="img"]').count()==2)
        check('FP08 axes have dark-theme readable contrast',g.evaluate("(()=>{const lum=c=>{const a=c.match(/[\\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});return .2126*a[0]+.7152*a[1]+.0722*a[2]};return [...document.querySelectorAll('.infra-chart svg text')].every(t=>{const a=lum(getComputedStyle(t).fill),b=lum(getComputedStyle(t.closest('.infra-chart')).backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5;});})()"))
        for chart in g.locator('.infra-chart').all():
            days=chart.locator('.infra-chart-day').all_text_contents()
            check('FIX09 short-domain labels are distinct real days with intermediate reference',len(days)>=3 and len(set(days))==len(days) and all(1<=int(x)<=g.evaluate('S.day') for x in days))
        history_mode=g.evaluate('S.settings.technical')
        g.evaluate("S.settings.technical=false;InfrastructureView.show('overview')")
        if not g.locator('#infra-history').evaluate('(e)=>e.open'):g.locator('#infra-history > summary').click()
        if g.locator('[data-infra-history-load]').count():g.locator('[data-infra-history-load]').click()
        ordinary_history=g.locator('#infra-history-table').count()==0 and g.locator('.infra-panel svg[role="img"]').count()==2
        g.evaluate("S.settings.technical=true;InfrastructureView.show('overview')")
        if not g.locator('#infra-history').evaluate('(e)=>e.open'):g.locator('#infra-history > summary').click()
        if g.locator('[data-infra-history-load]').count():g.locator('[data-infra-history-load]').click()
        g.locator('#infra-history-table > summary').click()
        check('FIX01 expanded technical history removes legacy places label; ordinary charts remain',ordinary_history and 'posti interi' not in g.locator('#infra-history-table').inner_text().lower())
        g.locator('#infra-history-table > summary').click()
        g.evaluate("mode=>{S.settings.technical=mode;InfrastructureView.show('overview')}",history_mode)
        chart_state=g.evaluate('JSON.stringify(S)')
        g.evaluate("window.fixChartState=structuredClone(S);window.fixSample=structuredClone(S.observations.protectionStock.days[S.day]);S.day=360;S.observations.protectionStock.days=Object.fromEntries(Array.from({length:360},(_,i)=>[i+1,structuredClone(fixSample)]));delete S.observations.protectionStock.days[180];InfrastructureView.show('overview')")
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        for width,height in [(1280,720),(1920,1080),(3840,2160)]:
            page.set_viewport_size({'width':width,'height':height})
            check(f'FIX09 360-day ticks {width}: distinct, bounded and non-overlapping',g.evaluate("[...document.querySelectorAll('.infra-chart')].every(c=>{const es=[...c.querySelectorAll('.infra-chart-day')],days=es.map(e=>Number(e.textContent)),boxes=es.map(e=>e.getBoundingClientRect());return es.length===5&&days[0]===1&&days.at(-1)===360&&new Set(days).size===5&&boxes.every((r,i)=>!i||r.left>boxes[i-1].right);})"))
        check('FIX09 recorded gap stays split in both chart series',g.evaluate("[...document.querySelectorAll('.infra-chart')].every(c=>c.querySelectorAll('polyline').length===2*c.querySelectorAll('.infra-chart-legend span').length)"))
        capture(page,'FIX09-asse-temporale')
        g.evaluate("S.day=1;S.observations.protectionStock.days={1:structuredClone(fixSample)};InfrastructureView.show('overview')")
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        check('FIX09 one actual day gives one label, not duplicate endpoints',g.evaluate("[...document.querySelectorAll('.infra-chart')].every(c=>c.querySelectorAll('.infra-chart-day').length===1&&c.querySelector('.infra-chart-day').textContent==='1')"))
        g.evaluate("S=fixChartState;InfrastructureView.show('overview')")
        check('FIX09 synthetic long chart probe restores full live state',g.evaluate('JSON.stringify(S)')==chart_state)
        g.locator('#infra-history > summary').click();g.locator('[data-infra-history-load]').click()
        capture(page,'UX1-andamento')
        g.locator('#closeModal').click()
        g.evaluate('''async()=>{
          const e=structuredClone(S.unifiedCatalog.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
          e.id='ui01-p034-pending';e.delivery='decision';e.deferrable=false;delete e.projectCategory;
          e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
          e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
          e.choices=[{id:'consume',label:'Usare legna',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
          S.unifiedCatalog.events[0]=e;S.eventLab={enabled:true,ledger:{},deferred:[]};
          S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'p034:1',S.day);
          S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'p034:1'};
          if(!await saveAsync(true))throw Error('pending fixture save');modalEvent();renderRight();
        }''')
        pending=g.evaluate('JSON.stringify(S)');pending_raw=g.evaluate('SaveManager.readRaw()')
        g.locator('#closeModal').click();g.locator('#resourcesBtn').click();g.locator('[data-p045-area="infra"]').click()
        g.locator('#infra-last-work > summary').click()
        check('pending decision can interrupt infrastructure consultation',g.evaluate("PauseCoordinator.reopen()&&ui.modal==='event'&&S.pending.occurrenceKey==='p034:1'"))
        g.locator('#closeModal').click()
        check('interrupted infrastructure route and expansions restored',g.evaluate("NavigationRouter.current.key==='infrastructure:overview:global'&&$('infra-last-work').open"))
        g.evaluate('async()=>await advanceAsync(1)')
        check('pending guard preserves time ledger and persisted state',g.evaluate('JSON.stringify(S)')==pending and g.evaluate('SaveManager.readRaw()')==pending_raw)
    measures['candidate' if candidate else 'baseline']={'tickWallMs':times,'rawBytes':len(expected.encode('utf-8')),'rng':rng}
    if candidate:history.validate(g,start,[(x[0],x[1]) for x in snapshots])
    ctx.close();return start,snapshots,rng
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    baseline=run(browser,BASE,False);candidate=run(browser,HTML,True,baseline[0])
    checked_candidate=memory_replay(history.replay(candidate,literal_rows=False),literal_rows=False)
    check('identical initial fixture apart from independently validated memory archive',baseline[0]==checked_candidate[0])
    check('all operative and persisted states exact versus P03.4 runtime except validated memory archive',baseline[1]==checked_candidate[1])
    check('identical RNG state and draw count',baseline[2]==candidate[2])
    check('zero uncaught browser errors',not errors);browser.close()
print('P03_4_BROWSER_MEASURES',json.dumps(measures))
print(json.dumps({'count':len(checks),'pageErrors':errors}))
