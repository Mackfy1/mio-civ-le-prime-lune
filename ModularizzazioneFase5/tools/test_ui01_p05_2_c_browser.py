#!/usr/bin/env python3
"""P05.2-C UI only. Explicit synthetic historical records, no simulated ticks.
Real assembled shell/iframe, real memory validator, router and persistence authority.
"""
import hashlib,json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
m,html=compile_html()
assert hashlib.sha256(html).hexdigest()==m['release_sha256']
assert html==(ROOT/m['output']).read_bytes()
checks=[];errors=[];started=time.monotonic()
def check(name,condition):
    assert condition,name
    checks.append(name)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context(viewport={'width':1280,'height':800})
    context.route('**/*',lambda route:route.fulfill(body=html,content_type='text/html') if route.request.url=='http://127.0.0.1/p052c' else route.abort())
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1/p052c',wait_until='commit')
    page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !window.MioCivOperations.status().busy')
    game=page.frame(name='gameFrame')
    check('real new-game foundation readable',game.evaluate("window.parent.MioCivNarrativeMemoryCore.store.project(S).archive.some(r=>r.kind==='new-civilization')"))
    # Prepared historical presentation fixture, not evidence of authentic events.
    game.evaluate("""()=>{pause();mainMenuHide();ui.modal=null;ui.reportOpen=false;$('overlay').hidden=true;S.pending=null;S.expeditionReports=[];NavigationRouter.reset();
      S.day=450;const row=(i,permanent)=>({id:'UI-only:'+i,sourceRef:'synthetic-ui-fixture:'+i,day:1+i*3,ordinal:0,category:i%2?'connaissance-fixture':'comunita',kind:'ui-fixture',eventId:null,title:'Racconto di prova '+i,text:'Testo storico di prova '+i+'\\nUna seconda riga rimasta immutata. '+('La memoria continua. '.repeat(16)),dateLabel:'Alba storica '+(1+i*3),periodKey:'fixture-period:'+Math.floor(i/2),periodLabel:'Periodo attestato '+Math.floor(i/2),region:{id:i%2?'r2':'r1',name:i%2?'Luogo storico lontano':'Nome storico del campo'}});
      S.narrativeMemories={version:1,startedDay:1,asOfDay:450,recent:Array.from({length:18},(_,i)=>row(100+i,false)),fundamental:Array.from({length:58},(_,i)=>row(i,true))};
      window.parent.MioCivNarrativeMemoryCore.store.validate(S.narrativeMemories,S.day);
      ui.tab='cronaca';renderRight();window.p052Before={live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:S.rngState};}""")
    check('12 initial recent cards',game.locator('#feed [data-memory-id]').count()==12)
    check('two-line preview CSS',game.locator('#feed .memory-preview').first.evaluate("e=>getComputedStyle(e).webkitLineClamp==='2'"))
    game.locator('#feed [data-memory-id]').first.click()
    check('recent card opens full historical story',game.locator('.memory-story-date').inner_text().find('Alba storica 352')>=0)
    game.locator('#closeModal').click()
    game.locator('[data-memory-more="recent"]').click()
    check('12 more recent cards',game.locator('#feed [data-memory-id]').count()==18)
    game.locator('[data-memory-archive]').click()
    check('archive uses management router',game.evaluate("NavigationRouter.current.key==='memory:archive' && !!$('managementTitle').querySelector('#modalTitle')"))
    check('archive text uses management palette',game.locator('.memory-archive').evaluate("e=>getComputedStyle(e).color===getComputedStyle(document.querySelector('.modal')).color"))
    check('archive count and initial24',game.locator('[data-memory-count]').inner_text().startswith('58 ') and game.locator('#modalContent [data-memory-id]').count()==24)
    check('descending archive ordering',game.locator('#modalContent [data-memory-id]').first.get_attribute('data-memory-id')=='UI-only:57')
    check('periods initially closed',game.locator('#modalContent details[open]').count()==0)
    check('known category options only',game.locator('[data-memory-filter="category"] option').count()==3)
    check('historical territory names only',game.locator('[data-memory-filter="region"]').inner_text().find('Nome storico del campo')>=0)
    game.locator('[data-memory-more="archive"]').click()
    check('archive increments24',game.locator('#modalContent [data-memory-id]').count()==48)
    check('long chronology groups12 without invented years',game.locator('.memory-period-range').count()==2 and 'Anno' not in game.locator('[data-memory-results]').inner_text())
    game.locator('[data-memory-filter="category"]').select_option('comunita')
    game.locator('[data-memory-filter="region"]').select_option('r1')
    game.locator('[data-memory-filter="query"]').fill('prova 2')
    game.locator('[data-memory-filter="query"]').press('Tab')
    check('combined filters',game.locator('[data-memory-count]').inner_text().startswith('6 '))
    game.locator('[data-memory-filter="period"]').select_option(json.dumps(['fixture-period:10','Periodo attestato 10'],separators=(',',':')))
    check('combined period filter',game.locator('[data-memory-count]').inner_text().startswith('1 '))
    game.locator('[data-memory-filter="order"]').select_option('asc')
    game.locator('.memory-period>summary').first.click()
    game.locator('[data-memory-id]').filter(has_text='Racconto di prova 20').click()
    check('full historical text and date',game.locator('.memory-story').inner_text().find('Alba storica 61')>=0 and game.locator('.memory-story-text').inner_text().count('La memoria continua.')==16)
    check('full story uses approved parchment palette',game.locator('.modal').evaluate("e=>getComputedStyle(e).getPropertyValue('--ui-bg').trim()==='#f8f1df'"))
    check('historical name no hidden management link',game.locator('.memory-story').inner_text().find('Nome storico del campo')>=0 and game.locator('.memory-story [data-view-region]').count()==0)
    game.locator('#navigationBack').click()
    check('back preserves filters order and period expansion',game.locator('[data-memory-filter="query"]').input_value()=='prova 2' and game.locator('[data-memory-filter="order"]').input_value()=='asc' and game.locator('#modalContent details[open]').count()==1)
    game.locator('[data-memory-filter="query"]').fill('non esiste una memoria con questa frase')
    game.locator('[data-memory-filter="query"]').press('Tab')
    check('zero results explicit',game.locator('[data-memory-count]').inner_text().startswith('0 ') and game.locator('[data-memory-results]').inner_text().startswith('Nessun racconto'))
    game.locator('[data-memory-reset]').click()
    check('reset filters and pagination',game.locator('[data-memory-filter="query"]').input_value()=='' and game.locator('#modalContent [data-memory-id]').count()==24)
    game.locator('[data-memory-filter="order"]').select_option('asc')
    check('ascending archive ordering',game.locator('#modalContent [data-memory-id]').first.get_attribute('data-memory-id')=='UI-only:0')
    # Open a period and scroll archive, then navigate using actual clicks.
    game.locator('.memory-period>summary').first.click()
    game.evaluate("NavigationRouter.scrollSurface().scrollTop=170")
    game.locator('#modalContent [data-memory-id]').first.click()
    remembered_scroll=game.evaluate('NavigationRouter.history.at(-1).scroll')
    game.locator('#navigationBack').click()
    check('back preserves actual captured scroll',game.evaluate('NavigationRouter.scrollSurface().scrollTop')==remembered_scroll)
    check('back retains opened period',game.locator('#modalContent details[open]').count()==1)
    check('consultation does not mutate live/raw/RNG',game.evaluate('JSON.stringify(S)===p052Before.live && SaveManager.readRaw()===p052Before.raw && S.rngState===p052Before.rng'))
    game.locator('#closeModal').click()
    check('close uses canonical router reset',game.evaluate("!NavigationRouter.current && $('overlay').hidden"))
    # Mandatory pending guard is a UI fixture, not a resolved or invented ledger event.
    game.evaluate("S.pending={kind:'registry-lab',eventId:'alimenti-cambiano',ledgerId:'ui-guard-fixture',occurrenceKey:'ui-guard-fixture'};ui.pendingConsultation=true")
    game.locator('[data-memory-archive]').click()
    check('pending consultation preserves decision and pause',game.evaluate("S.pending.occurrenceKey==='ui-guard-fixture' && S.speed===0"))
    game.locator('#closeModal').click()
    check('close cannot resolve pending decision',game.evaluate("S.pending.occurrenceKey==='ui-guard-fixture' && S.speed===0"))
    # No provenance invention on legacy empty archives, zero is not missing.
    game.evaluate("S.pending=null;ui.pendingConsultation=false;S.narrativeMemories={version:1,startedDay:450,asOfDay:450,recent:[],fundamental:[]};renderRight()")
    check('empty recent does not backfill old feed',game.locator('#feed [data-memory-id]').count()==0)
    game.locator('[data-memory-archive]').click()
    check('empty archive no spoiler filters',game.locator('[data-memory-filter="category"] option').count()==1 and game.locator('[data-memory-count]').inner_text().startswith('0 '))
    page.set_viewport_size({'width':900,'height':760})
    check('tablet filters fit content width',game.locator('.memory-filters').evaluate('e=>e.scrollWidth<=e.clientWidth+1'))
    check('no page errors',not errors)
    context.close();browser.close()
result={'status':'PASS','checks':checks,'pageErrors':errors,'seconds':round(time.monotonic()-started,3),'scope':'synthetic presentation fixture; actual assembled UI clicks/router/authority; zero game ticks; not natural event certification'}
out=Path(os.environ.get('P052C_EVIDENCE_DIR','/tmp/miociv-p052c'));out.mkdir(parents=True,exist_ok=True)
(out/'browser.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
print('P052_C_BROWSER_PASS',len(checks),round(time.monotonic()-started,3))
