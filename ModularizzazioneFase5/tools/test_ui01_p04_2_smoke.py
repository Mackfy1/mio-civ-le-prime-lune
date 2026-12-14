#!/usr/bin/env python3
"""Targeted integration smoke; visual acceptance remains with player."""
from pathlib import Path
import json,os,hashlib
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_3_historical import HistoricalAlerts, contract_checks
from ui01_p05_2_fixture import project as memory_project, check_pair as memory_pair, replay_projection as memory_replay
from ui01_p045_reload_alignment import compare_replays, strict_pair, neutral_reload, native_exact
ROOT=Path(__file__).resolve().parents[1]
m,html=compile_html(); assert html==(ROOT/m['output']).read_bytes()
errors=[]; checks=[]
def check(name,result):
    assert result,name
    checks.append(name); print('PASS',name,flush=True)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
def polish_geometry(page,g):
    # Isolated presentation fixture; no dawn, persistence or random draw is needed.
    g.evaluate("""()=>{pause();closeModal();for(const k of WORK_NAMES)S.unlocked[k]=true;S.morale=30;S.priorities.artigianato=0;const mf={before:25,after:26,dayStart:25,equilibrium:25,foodImpact:1,stockImpact:-1,housingImpact:0,idleImpact:0,deathImpact:0,saltImpact:0,foodFactor:1,stockDays:3,housingCoverage:1,idleRatio:0};S.observations.workLife.days[S.day].regions.r1.morale=mf;}""")
    live=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p042Rng.calls')
    g.locator('#communityBtn').click();g.locator('.p04-tabs [data-p04-target="skills"]').click()
    check('AB desktop actual three-column compact grid',g.evaluate("(()=>{const a=[...document.querySelectorAll('.p044-skill')].slice(0,4).map(e=>e.getBoundingClientRect());return a.length===4&&Math.abs(a[0].top-a[1].top)<1&&Math.abs(a[1].top-a[2].top)<1&&a[0].right<=a[1].left&&a[1].right<=a[2].left&&a[3].top>a[0].top})()"))
    check('AB nine monochrome shared icons and visible known applications',g.locator('.p044-skill h4 .mc-category-icon').count()==9 and g.locator('[data-skill="manualita"] > .p044-skill-apps').inner_text()=='Artigianato · Costruzione')
    check('NA full screen title preserved and short nav labels',g.locator('#managementTitle h2').inner_text()=='Abilità' and g.locator('.p04-tabs').inner_text().splitlines()==['Panoramica','Bisogni','Alimentazione','Salute','Protezione','Demografia','Morale','Abilità','Capacità lavorativa'])
    check('NA desktop navigation territory and date share actual row',g.evaluate("(()=>{const a=document.querySelector('.p04-tabs').getBoundingClientRect(),b=document.querySelector('.p04-context').getBoundingClientRect();return b.left>=a.right&&b.top<a.bottom&&a.top<b.bottom})()"))
    g.locator('#p04-skill-manualita > summary').click();g.locator('#p04-skill-raccolta > summary').click()
    check('AB independent disclosures and actual compact contextual link',g.evaluate("(()=>{const a=$('p04-skill-manualita'),b=$('p04-skill-raccolta'),l=a.querySelector('.p044-context-link');return a.open&&b.open&&l.getBoundingClientRect().width<a.getBoundingClientRect().width*.85})()"))
    g.locator('#p04-skill-manualita [data-p04-target="work"]').click();g.locator('#navigationBack').click()
    check('AB contextual return preserves both expanded cards',g.evaluate("$('p04-skill-manualita').open&&$('p04-skill-raccolta').open"))
    page.set_viewport_size({'width':768,'height':1000})
    check('AB tablet actual two-column grid without overflow',g.evaluate("(()=>{const a=[...document.querySelectorAll('.p044-skill')].slice(0,3).map(e=>e.getBoundingClientRect()),p=document.querySelector('.p04-community');return Math.abs(a[0].top-a[1].top)<1&&a[2].top>a[0].top&&p.scrollWidth<=p.clientWidth+1})()"))
    check('NA tablet toolbar wraps without overlap or overflow',g.evaluate("(()=>{const p=document.querySelector('.p04-toolbar'),a=p.querySelector('nav').getBoundingClientRect(),b=p.querySelector('.p04-context').getBoundingClientRect();return p.scrollWidth<=p.clientWidth+1&&(b.top>=a.bottom||b.left>=a.right)})()"))
    page.set_viewport_size({'width':1920,'height':1080})
    g.locator('.p04-tabs [data-p04-target="spirit"]').click()
    check('MO actual state and regional trend beside each other',g.evaluate("(()=>{const a=document.querySelector('.p044-spirit-summary>.mc-metrics').getBoundingClientRect(),b=document.querySelector('.p044-trends').getBoundingClientRect();return a.right<=b.left&&b.top<a.bottom})()") and 'Preoccupato' in g.locator('.p044-spirit-summary').inner_text())
    check('MO actual positive negative sections side by side and sober distinct borders',g.evaluate("(()=>{const a=document.querySelector('.p044-positive'),b=document.querySelector('.p044-negative'),x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return Math.abs(x.top-y.top)<1&&x.right<=y.left&&getComputedStyle(a).borderLeftColor!==getComputedStyle(b).borderLeftColor})()"))
    check('MO destinations alongside factors with genuinely compact controls',g.evaluate("[...document.querySelectorAll('.p044-factor-line')].every(e=>{const a=e.querySelector('span').getBoundingClientRect(),b=e.querySelector('button').getBoundingClientRect();return b.width<e.clientWidth*.8&&a.right<=b.left&&a.top<b.bottom&&b.top<a.bottom})") and g.locator('.p044-factor-line button').all_text_contents()==['Alimentazione','Scorte alimentari'])
    g.locator('.p044-factor-line [data-p04-target="nutrition"]').click();g.locator('#navigationBack').click()
    check('MO contextual return retains morale screen',g.evaluate("NavigationRouter.current.key==='info:morale'"))
    g.locator('.p04-tabs [data-p04-target="demography"]').click()
    check('DE actual totals above pyramid and missing facts wording',g.locator('.p044-sex-total').count()==2 and 'Gli abitanti e i viaggiatori' not in g.locator('#modalContent').inner_text())
    g.locator('.p04-tabs [data-p04-target="capacity"]').click()
    check('CL actual current versus observed work labels and units preserved','Capacità lavorativa attuale' in g.locator('#modalContent').inner_text() and 'Capacità disponibile nell’ultima alba' in g.locator('#modalContent').inner_text() and 'unità di lavoro' in g.locator('#modalContent').inner_text())
    g.locator('#closeModal').click()
    check('POLISH01 UI geometry and navigation pure live raw RNG',g.evaluate('JSON.stringify(S)')==live and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p042Rng.calls')==rng)

def resource_checks(g):
    g.evaluate("""()=>{pause();closeModal();const r=S.regions.r2;r.pop=15;r.civ=CivEngine.createState(15);CivEngine.ensure(r);r.foodLots=[];FoodLotEngine.add(r,'gathering','seedsGrains',11);FoodLotEngine.sync(r);r.protectedFood=1;r.wood=8;r.material=9;r.animalMaterial=2;S.regions.r3.known=2;S.regions.r3.pop=0;window.p045hidden=q=>{const r=S.regions.r3;for(const k of ['food','wood','material','fibers','animalMaterial','clay','stone','salt','medicinal','forage'])r[k]=q;r.foodLots=[{quantity:q,reserved:0,method:'fresh',source:'gathering',category:'meat'}];r.advancedStocks={charcoal:q,ceramics:q,copper:q}};p045hidden(123456.78);renderAll()}""")
    for technical in [False,True]:
        g.evaluate('(x)=>{S.settings.technical=x;renderAll()}',technical)
        state=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p042Rng.calls')
        header=g.locator('.topbar').inner_text();tooltip=g.locator('#foodBtn').get_attribute('title')
        g.locator('#resourcesBtn').click()
        check('P045 actual overview access technical='+str(technical),g.evaluate("NavigationRouter.current.key==='overview:resources'"))
        for area in ['food','materials','work','production','logistics']:
            g.locator('.p04-tabs [data-p045-area="'+area+'"]').click()
            check('P045 real view '+area+' technical='+str(technical),g.locator('.p045-resources').count()==1 and '123456' not in g.locator('#modalContent').inner_text())
            check('P045 inhabited territory options '+area+' technical='+str(technical),g.locator('#p045-territory option[value="r3"]').count()==0)
        g.locator('#closeModal').click()
        check('P045 UI consultation pure technical='+str(technical),g.evaluate('JSON.stringify(S)')==state and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p042Rng.calls')==rng)
        a=g.evaluate("RegionalLabResourceCards.render(S.regions.r3,EXCEL_REGION_MODEL.regions.r3)")
        project=g.evaluate("ProjectCenter.attemptCurrentConditions({region:S.regions.r3,technology:'evaporazione-sale',attempt:{status:'queued',method:'sole'}})")
        g.evaluate('p045hidden(876543.21);renderAll()')
        check('P045 actual header and tooltip metamorphic technical='+str(technical),g.locator('.topbar').inner_text()==header and g.locator('#foodBtn').get_attribute('title')==tooltip)
        check('P045 DEV territorial resource cards also conceal abandoned stocks',g.evaluate("RegionalLabResourceCards.render(S.regions.r3,EXCEL_REGION_MODEL.regions.r3)")==a)
        check('P045 project impediments do not leak abandoned resource deficits',g.evaluate("ProjectCenter.attemptCurrentConditions({region:S.regions.r3,technology:'evaporazione-sale',attempt:{status:'queued',method:'sole'}})")==project)
        g.evaluate('p045hidden(123456.78)')
    g.locator('#resourcesBtn').click();g.locator('.p04-tabs [data-p045-area="food"]').click();g.locator('#p045-territory').select_option('r2')
    g.locator('#p045-food-r2 > summary').click();g.locator('[data-p045-area="infra"]').click();g.locator('#navigationBack').click()
    check('P045 food infrastructure Back restores territory and open disclosure',g.locator('#p045-territory').input_value()=='r2' and g.locator('#p045-food-r2').evaluate('(e)=>e.open'))
    check('P045 canonical reserve release button preserved',g.locator('[data-stock-open="r2"]').count()==1)
    g.locator('.p04-tabs [data-p045-area="materials"]').click()
    check('P045 collapsed material summary keeps quantity visible',g.locator('[data-material="wood"] > .p045-amount').inner_text()=='8 unità')
    g.locator('.p04-tabs [data-p045-area="work"]').click();g.locator('[data-p045-area="capacity"]').click();g.locator('#navigationBack').click()
    check('P045 WorkDashboard remains single operational route',g.evaluate("NavigationRouter.current.key==='work:r2'"))
    g.locator('#closeModal').click()
    g.evaluate('async()=>{S=normalizeSave(S);MetricsEngine.capture();WorkMetricsEngine.capture();if(!await saveAsync(true))throw Error("resource fixture save")}')
    g.locator('#resourcesBtn').click();g.locator('.p04-tabs [data-p045-area="food"]').click();g.locator('#p045-territory').select_option('r2');g.locator('#p045-food-r2 > summary').click()
    policy=g.evaluate('S.policy');food=g.evaluate('S.regions.r2.food')
    g.locator('[data-stock-open="r2"]').click()
    g.wait_for_function("S.regions.r2.protectedFood===0&&!window.parent.MioCivOperations.status().busy")
    check('P045 canonical async reserve release preserves food and policy',g.evaluate('S.regions.r2.food')==food and g.evaluate('S.policy')==policy)
    expected=g.evaluate('JSON.stringify(S)');page=g.page;page.reload(wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    if json.loads(g.evaluate('JSON.stringify(S)'))!=json.loads(expected):
        def differences(a,b,path=''):
            if isinstance(a,dict) and isinstance(b,dict):return sum((differences(a.get(k),b.get(k),path+'/'+k) for k in a.keys()|b.keys()),[])
            if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):return sum((differences(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
            return [] if a==b else [(path,a,b)]
        print('P045_RELOAD_DIFF',differences(json.loads(expected),json.loads(g.evaluate('JSON.stringify(S)')))[:8],flush=True)
    check('P045 released reserve and hidden stocks persist after IndexedDB reload',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and g.evaluate('S.regions.r3.wood')==123456.78 and g.evaluate('S.regions.r2.protectedFood')==0)
    return g


def polish_resource_checks(page,g):
    g.evaluate('mainMenuHide();closeModal();pause()')
    before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p042Rng.calls') if g.evaluate("typeof p042Rng!=='undefined'") else None
    g.locator('#resourcesBtn').click()
    check('PA six icon overview cards and collapsed territorial comparison',g.locator('.ui-section-card[data-p045-area]').count()==6 and g.locator('.ui-section-card .mc-category-icon').count()==6 and not g.locator('#p045-compare').evaluate('(e)=>e.open'))
    g.locator('.p04-tabs [data-p045-area="food"]').click()
    check('AL visible thematic food sections and meaningful category chart',all(g.locator('h3',has_text=t).count()>0 for t in ['Composizione delle provviste','Conservazione degli alimenti','Protezione delle scorte','Come sono cambiate le provviste']) and g.locator('.p045-stack').count()>0)
    check('AL policies and release actions immediately reachable',g.locator('[data-p045-area="policies"]').first.is_visible() and g.locator('[data-stock-open]').first.is_visible())
    g.locator('.p04-tabs [data-p045-area="materials"]').click()
    check('MA actual three-column material cards',g.evaluate("(()=>{const a=[...document.querySelectorAll('.p045-card-grid>.p045-card')].slice(0,3).map(e=>e.getBoundingClientRect());return a.length===3&&Math.abs(a[0].top-a[1].top)<1&&Math.abs(a[1].top-a[2].top)<1&&a[0].right<=a[1].left&&a[1].right<=a[2].left})()"))
    page.set_viewport_size({'width':768,'height':1000})
    check('MA actual two-column tablet cards without overflow',g.evaluate("(()=>{const es=[...document.querySelectorAll('.p045-card-grid>.p045-card')].slice(0,3).map(e=>e.getBoundingClientRect()),p=document.querySelector('.p045-card-grid');return Math.abs(es[0].top-es[1].top)<1&&es[2].top>es[0].top&&p.scrollWidth<=p.clientWidth+1})()"))
    page.set_viewport_size({'width':1280,'height':720})
    g.locator('.p04-tabs [data-p045-area="work"]').click()
    geometry=g.evaluate("(()=>{const h=$('managementHeader').getBoundingClientRect(),c=$('modalContent').getBoundingClientRect(),n=document.querySelector('.p04-tabs').getBoundingClientRect();return {header:h.bottom,content:c.top,nav:n.top}})()")
    check('LA08 navigation initially below fixed header',geometry['nav']>=geometry['header']-1 and geometry['content']>=geometry['header']-1)
    g.locator('#p045-work-accounting-r1 > summary').click()
    g.evaluate("$('modalContent').scrollTop=$('modalContent').scrollHeight")
    check('LA08 scrolling content never overlaps fixed header and close',g.evaluate("(()=>{const h=$('managementHeader').getBoundingClientRect(),c=$('modalContent').getBoundingClientRect(),x=$('closeModal').getBoundingClientRect();return $('modalContent').scrollTop>0&&c.top>=h.bottom-1&&x.top>=0&&x.bottom<=innerHeight})()"))
    g.locator('#closeModal').click();page.set_viewport_size({'width':1920,'height':1080})
    check('POLISH resource consultation remains pure',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw)
    # Controlled, unsaved journey records: test presentation, never start an order.
    g.evaluate("""()=>{S.expeditions=[{id:'polish-e',from:'r1',region:'r2',survivors:2,crew:2,started:S.day-1,food:4,phase:'outbound',log:[{day:S.day,type:'evento',phase:'outbound',text:'Notizia specifica del gruppo'}]}];S.migrations=[{from:'r1',to:'r2',people:3,started:S.day-1,cargo:{food:5},delivered:false}];S.transfers=[{from:'r1',to:'r2',carriers:1,started:S.day-1,cargo:{food:5,wood:3},delivered:false,returned:false}];}""")
    trips=g.evaluate('JSON.stringify(S)');g.locator('#resourcesBtn').click();g.locator('.p04-tabs [data-p045-area="logistics"]').click()
    check('LO actual active groups and compact horizontal filters',g.locator('[data-p045-kind]').count()==6 and g.locator('.p045-card').count()==3 and g.evaluate("[...document.querySelectorAll('[data-p045-kind]')].every(e=>e.getBoundingClientRect().width<e.parentElement.clientWidth*.6)"))
    g.locator('[data-p045-kind="exploration"]').click();g.locator('[data-exp-log="polish-e"]').click();g.locator('#navigationBack').click()
    check('LO Back from canonical journal restores exploration filter',g.locator('[data-p045-kind="exploration"]').get_attribute('aria-pressed')=='true' and g.locator('.p045-card').count()==1)
    g.locator('.p04-tabs [data-p045-area="materials"]').click();g.locator('#navigationBack').click()
    check('LO Back from other management view retains filter',g.locator('[data-p045-kind="exploration"]').get_attribute('aria-pressed')=='true')
    check('LO active journey consultation is pure',g.evaluate('JSON.stringify(S)')==trips)
    g.evaluate('S.transfers[0].delivered=true');g.locator('[data-p045-kind="transfer"]').click()
    check('LO delivered cargo absent while returning carrier visible','Carico già consegnato' in g.locator('.p045-card').inner_text() and g.locator('.p045-card details[id^="p045-cargo"]').count()==0)
    g.locator('#closeModal').click()

def polish02_resource_checks(page,g):
    g.evaluate('S.settings.technical=false')
    page.set_viewport_size({'width':1920,'height':1080})
    before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate("typeof p042Rng==='undefined'?null:p042Rng.calls")
    g.locator('#resourcesBtn').click()
    check('PA06 desktop actual three by two equal cards',g.evaluate("(()=>{const a=[...document.querySelectorAll('.p045-overview-grid>.ui-section-card')].map(e=>e.getBoundingClientRect());return a.length===6&&a.slice(0,3).every(e=>Math.abs(e.top-a[0].top)<1)&&a.slice(3).every(e=>Math.abs(e.top-a[3].top)<1)&&a[3].top>a[0].bottom&&a.every(e=>Math.abs(e.height-a[0].height)<1)})()"))
    for width,cols in [(768,2),(420,1)]:
        page.set_viewport_size({'width':width,'height':1000})
        check('PA06 responsive columns '+str(cols),g.evaluate("getComputedStyle(document.querySelector('.p045-overview-grid')).gridTemplateColumns.split(' ').length")==cols)
    page.set_viewport_size({'width':1920,'height':1080})
    g.locator('.p04-tabs [data-p045-area="food"]').click()
    check('AL08 multiple camps side by side',g.evaluate("(()=>{const a=[...document.querySelectorAll('.p045-storage-grid>.p045-card')].map(e=>e.getBoundingClientRect());return a.length===2&&Math.abs(a[0].top-a[1].top)<1&&a[0].right<=a[1].left})()"))
    check('AL09 current and observed capacity side by side',g.evaluate("[...document.querySelectorAll('.p045-storage-kpis')].every(p=>{const a=[...p.querySelectorAll('.mc-metric')].map(e=>e.getBoundingClientRect());return a.length===2&&Math.abs(a[0].top-a[1].top)<1&&a[0].right<=a[1].left})"))
    g.locator('.p04-tabs [data-p045-area="materials"]').click()
    check('MA09 material cards compact computed padding',g.evaluate("[...document.querySelectorAll('.p045-card-grid>.p045-card')].every(e=>parseFloat(getComputedStyle(e).paddingTop)<=10)"))
    check('MA10 accounting note hidden in ordinary view',g.locator('#p045-material-accounting').count()==0)
    g.locator('.p04-tabs [data-p045-area="logistics"]').click()
    check('LO08 four actual KPI on same desktop row',g.evaluate("(()=>{const a=[...document.querySelectorAll('.p045-logistics-metrics>.mc-metric')].map(e=>e.getBoundingClientRect());return a.length===4&&a.every(e=>Math.abs(e.top-a[0].top)<1)&&a.slice(1).every((e,i)=>e.left>=a[i].right)})()"))
    g.locator('[data-p045-kind="migration"]').click()
    check('LO09 selected filter matches active navigation computed colors',g.evaluate("(()=>{const a=getComputedStyle(document.querySelector('.p045-kind-filters [aria-pressed=true]')),b=getComputedStyle(document.querySelector('.p04-tabs strong'));return a.backgroundColor===b.backgroundColor&&a.color===b.color})()"))
    g.locator('#closeModal').click()
    check('POLISH02 resource consultations preserve live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate("typeof p042Rng==='undefined'?null:p042Rng.calls")==rng)
    # Controlled presentation fixture: one inhabited field, no simulation or persistence write.
    old_pop=g.evaluate('S.regions.r2.pop');g.evaluate('S.regions.r2.pop=0')
    g.locator('#resourcesBtn').click();g.locator('.p04-tabs [data-p045-area="food"]').click()
    check('AL08 single camp actually occupies full storage width',g.evaluate("(()=>{const p=document.querySelector('.p045-storage-grid'),a=p.querySelectorAll(':scope>.p045-card');return a.length===1&&Math.abs(a[0].getBoundingClientRect().width-p.getBoundingClientRect().width)<2})()"))
    g.locator('#closeModal').click();g.evaluate('(n)=>S.regions.r2.pop=n',old_pop)
    g.locator('[data-open="costruzione"]').first.click()
    check('CO01 construction compact title and shared icon',g.locator('#managementTitle .modal-kicker').count()==0 and g.locator('#managementTitle [data-category-icon="work"]').count()==1)
    g.locator('[data-directive-region="r1"] > summary').click()
    for summary in g.locator('[data-unified-directive="costruzione"] .mc-construction-group > summary').all():
        if summary.is_visible():summary.click()
    check('CO02 actual visible construction priority rows compact',g.evaluate("(()=>{const a=[...document.querySelectorAll('[data-unified-directive=costruzione] label.check-row')].filter(e=>e.getClientRects().length);return a.length>10&&a.every(e=>e.getBoundingClientRect().height<=42)&&a.every(e=>e.querySelector('select').getBoundingClientRect().height>=30)})()"))
    check('CO03 caption and R1 inheritance controls retained',g.evaluate("(()=>{const t=$('modalContent').innerText;return t.includes('Manutenzione delle strutture')&&!t.includes('Manutenzione degli edifici')&&t.includes('Prima conta la priorità del gruppo')&&t.includes('segue la direttiva generale')&&!!document.querySelector('[data-internal-region=r1] option[value=inherit]')})()"))
    check('CO04 confirmation and construction sections remain available',g.locator('[data-unified-directive="costruzione"] .mc-construction-group').count()>0 and g.locator('#modalContent [data-close="1"]').is_visible())
    g.locator('#modalContent [data-close="1"]').click()
    check('CO consultation does not mutate live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate("typeof p042Rng==='undefined'?null:p042Rng.calls")==rng)

TRACE = """(()=>{
  const tag='__B32R_IDB__';
  const p=IDBObjectStore.prototype, seen=new WeakSet();
  const emit=x=>{try{console.debug(tag+JSON.stringify(x))}catch(_){}};
  for(const method of ['put','add','delete','clear']){
    const original=p[method];
    p[method]=function(...args){
      const tx=this.transaction;
      const watch=tx.db.name==='MioCiv-Game-State'&&this.name==='snapshots';
      if(watch){
        const value=method==='put'||method==='add'?args[0]:null;
        const key=method==='put'||method==='add'?args[1]:args[0];
        emit({phase:'call',method,key:key??null,revision:value?.revision??null,
          day:value?.day??value?.lastPersistedDay??null,
          rawLength:typeof value?.raw==='string'?value.raw.length:null,
          stack:new Error().stack});
        if(!seen.has(tx)){
          seen.add(tx);
          for(const type of ['complete','abort','error'])tx.addEventListener(type,()=>emit({phase:type,error:tx.error?.name??null}),{once:true});
        }
      }
      return Reflect.apply(original,this,args);
    };
  }
})()"""
NATIVE = """()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('MioCiv-Game-State');
  req.onupgradeneeded=()=>{req.transaction.abort();reject(Error('missing existing database'))};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
    const db=req.result;
    try{
      const tx=db.transaction('snapshots','readonly'),s=tx.objectStore('snapshots'),out={};
      for(const k of ['current','previous','metadata']){
        const q=s.get(k);q.onsuccess=()=>{out[k]=q.result??null};
      }
      tx.oncomplete=()=>{db.close();resolve(out)};
      tx.onabort=tx.onerror=()=>{db.close();reject(tx.error??Error('native read failed'))};
    }catch(e){db.close();reject(e)}
  };
})"""

def native_capture(g,p):
    state=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),backend:SaveManager.status().backend,blocked:SaveManager.status().blocked})""")
    state['native']=p.evaluate(NATIVE)
    return state

def check_neutral(name,before,after,trace):
    check(name,neutral_reload(before,after,trace))
    print('P052_RALIGN_NATIVE '+json.dumps({'phase':name,'revisionBefore':before['native']['metadata']['revision'],'revisionAfter':after['native']['metadata']['revision'],'rawShaBefore':hashlib.sha256(before['raw'].encode()).hexdigest(),'rawShaAfter':hashlib.sha256(after['raw'].encode()).hexdigest(),'nativeExact':before['native']==after['native'],'writes':len(trace)}),flush=True)

def replay(browser,content,candidate,initial=None):
    context=browser.new_context(viewport={'width':1280,'height':720})
    trace=[]
    if candidate:
        context.add_init_script(TRACE)
        context.on('console',lambda msg:trace.append(json.loads(msg.text[len('__B32R_IDB__'):])) if msg.text.startswith('__B32R_IDB__') else None)
    context.route('**/*',lambda r:r.fulfill(body=content,content_type='text/html') if r.request.url=='http://127.0.0.1/p043' else r.abort())
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p043',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    g.evaluate('''async initial=>{pause();const cat={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};S=normalizeSave(baseState('excel'));S.speed=0;S.origin.seen=true;S.origin.activated=true;S.unlocked.artigianato=true;S.unifiedCatalog=cat.events;S.technologyCatalog=cat.technologies;S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.morale=S.regions.r1.civ.morale=20;if(initial){S=initial;if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);}ui.selected='r1';mainMenuHide();closeModal();window.p043rng={seed:19,calls:0};Math.random=()=>{p043rng.seed=(Math.imul(p043rng.seed,1664525)+1013904223)>>>0;p043rng.calls++;return p043rng.seed/4294967296};if(!await saveAsync(true))throw Error('fixture save');renderAll()}''',initial)
    start=json.loads(g.evaluate('JSON.stringify(S)'));before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p043rng')
    initial_pair=(before,raw)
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
        check('P043 food stock remains separate',g.evaluate("NavigationRouter.current.key==='info:food:r1'"))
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

    pre_tick_pair=(g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()'))
    snapshots=[]
    for _ in range(3):
        day=g.evaluate('S.day');g.evaluate('async()=>await tickAsync()')
        check(('candidate' if candidate else 'P04.2')+' actual ordinary dawn',g.evaluate('S.day')==day+1)
        snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()'),g.evaluate('p043rng')))
    expected=g.evaluate('JSON.stringify(S)');saved=g.evaluate('SaveManager.readRaw()')
    if candidate:
        native_before=native_capture(g,page)
        check('P045 candidate pre-reload native exact',native_exact(native_before))
        trace.clear()
    page.reload(wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    if candidate:
        check_neutral('P045 candidate reload literal full native invariant',native_before,native_capture(g,page),trace)
        trace.clear()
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
    if candidate:
        check_neutral('P045 candidate reopen literal full native invariant',native_before,native_capture(g,page),trace)
    if candidate:history.validate(g,start,[initial_pair,pre_tick_pair,*[(x[0],x[1]) for x in snapshots]])
    context.close();return (start,snapshots),initial_pair,pre_tick_pair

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
    polish_geometry(page,g)
    g=resource_checks(g)
    polish_resource_checks(page,g)
    polish02_resource_checks(page,g)
    check('no page errors',not errors)
    p043_count=len(checks)
    reference=(ROOT/'dist/MioCiv_UI01_P04_4_FINAL_POLISH_01_CANDIDATO.html').read_bytes()
    assert hashlib.sha256(reference).hexdigest()=='34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5'
    history=HistoricalAlerts(Path(__file__).name,reference,html)
    a,ai,ap=replay(browser,reference,False);b,bi,bp=replay(browser,html,True,a[0])
    check('P045 strict initial live/raw historical comparison',strict_pair(ai,tuple(history.raw(x) for x in bi)))
    check('P045 strict pre-tick live/raw historical comparison',strict_pair(ap,tuple(history.raw(x) for x in bp)))
    check('P045 full literal differential; only proven ledger permutation at historical reload/reopen',compare_replays(a,history.replay(b,literal_rows=True)))
    print('P052_RALIGN_P045_PASS',flush=True)
    check('P043 zero page errors',not errors)
    print('P04_3_BROWSER_PASS',len(checks)-p043_count,flush=True)
    browser.close()
print('P04_2_SMOKE_PASS',len(checks))
