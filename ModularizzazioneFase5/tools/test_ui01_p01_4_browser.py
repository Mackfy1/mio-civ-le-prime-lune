#!/usr/bin/env python3
"""P01.4: real compiled shell, real controls, synthetic state and baseline measurement."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_, html = compile_html()
base = (Path(__file__).resolve().parents[1]/'dist/MioCiv_UI01_P01_3_CANDIDATO.html').read_bytes()
checks, errors = [], []
def check(label, result):
    assert result is True, (label, result)
    checks.append(label)
    print('PASS', label, flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context(viewport={'width': 1366, 'height': 768})
    context.route('**/*', lambda r: r.fulfill(body=html if r.request.url.endswith('/p014') else base, content_type='text/html') if r.request.url in ['http://127.0.0.1/p014','http://127.0.0.2/p013'] else r.abort())
    page = context.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_default_timeout(30000)
    def idle():
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    def fresh(url):
        page.goto(url, wait_until='commit'); idle()
        g=page.frame(name='gameFrame')
        g.evaluate('''async()=>{
          const events=structuredClone(S.unifiedCatalog),technologies=structuredClone(S.technologyCatalog);
          pause();S=baseState('excel');S.speed=0;S.origin.seen=true;S.unifiedCatalog=events;S.technologyCatalog=technologies;
          mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;ui.selected='r1';
          PauseCoordinator.cancelResume();closeModal();renderAll();
          S.feed.unshift({id:'p014-feed',type:'cronaca',title:'Memoria di collaudo',text:'Ricordo sintetico del campo.',region:'r1',day:S.day});
          if(!await saveAsync(true))throw Error('fixture save');renderAll();
        }''')
        return g
    def benchmark(g):
        return g.evaluate('''()=>{
          const before=JSON.stringify(S),raw=SaveManager.readRaw(),t=performance.now();
          for(let i=0;i<10;i++){showInfo('population');showInfo('food');closeModal();}
          return {iterations:10,totalMs:performance.now()-t,stateUnchanged:before===JSON.stringify(S),rawUnchanged:raw===SaveManager.readRaw()};
        }''')
    g=fresh('http://127.0.0.2/p013')
    old=benchmark(g)
    check('baseline P01.3 repeated consultation is pure', old['stateUnchanged'] and old['rawUnchanged'])
    g=fresh('http://127.0.0.1/p014')
    new=benchmark(g)
    check('P01.4 repeated consultation is pure', new['stateUnchanged'] and new['rawUnchanged'])
    print('UI01_P014_BENCHMARK',json.dumps({'baseline':old,'candidate':new}),flush=True)
    g.evaluate('window.p014Before=JSON.stringify(S);window.p014Raw=SaveManager.readRaw()')
    g.locator('#policiesBtn').click()
    g.locator('#policyStockSection > summary').click()
    g.locator('#policyGuideOpen').click()
    check('real contextual control creates one route',g.evaluate("NavigationRouter.current.key==='policy-guide'&&NavigationRouter.history.length===1&&S.speed===0"))
    g.locator('#navigationBack').click()
    check('Back restores expanded group and no simulation writes',g.evaluate("NavigationRouter.current.key==='policies'&&$('policyStockSection').open&&JSON.stringify(S)===p014Before&&SaveManager.readRaw()===p014Raw"))
    check('contextual destination changes and restores territory and scroll',g.evaluate('''()=>{
      const target=Object.values(S.regions).find(r=>r.id!==ui.selected&&r.known>0);if(!target)return false;
      const selected=ui.selected,m=$('overlay').querySelector('.modal');m.scrollTop=100;const old=m.scrollTop;
      if(!ProjectCenter.navigate({destination:'population',region:target.id})||ui.selected!==target.id)return false;
      return NavigationRouter.back()&&ui.selected===selected&&$('policyStockSection').open&&m.scrollTop===old&&JSON.stringify(S)===p014Before;
    }'''))
    g.locator('#closeModal').click();g.locator('#policiesBtn').click()
    check('X discards expansion memory; fresh opening is ordered',g.evaluate("NavigationRouter.history.length===0&&[...document.querySelectorAll('.policy-group')].every(x=>!x.open)"))
    # Confirm a real policy command, then navigate and return: data is not rolled back.
    ration=g.locator('[data-ration]:not([aria-pressed="true"])').first
    ration.locator('xpath=ancestor::details[1]/summary').click()
    selected_ration=ration.get_attribute('data-ration');ration.click();idle()
    g.locator('#policyGuideOpen').click();g.locator('#navigationBack').click()
    check('confirmed command survives Back and storage round trip',g.evaluate("v=>S.rationPolicy===v&&JSON.parse(SaveManager.readRaw()).rationPolicy===v",selected_ration))
    g.locator('#closeModal').click()
    g.evaluate("setSpeed(3);showFeedEvent('p014-feed')")
    g.locator('[data-view-region="r1"]').click()
    check('map link retains the pause and canonical context',g.evaluate("ui.modal==='navigation-map'&&ui.selected==='r1'&&S.speed===0&&ui.previousSpeed===3&&setSpeed(5)===false"))
    g.locator('#mapNavigationBack').click()
    check('map Back restores live memory',g.evaluate("NavigationRouter.current.key==='feed:p014-feed'&&ui.modal==='action'&&S.speed===0"))
    g.locator('#closeModal').click()
    check('final X resumes exactly the prior speed',g.evaluate("(()=>{const ok=S.speed===3;pause();return ok})()"))
    # Real pending occurrence, hide and consult, interrupt and return to the same consultation.
    g.evaluate('''async()=>{
      const e=structuredClone(S.unifiedCatalog.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
      e.id='ui01-p014-fixture';e.title='Decisione di collaudo P01.4';e.delivery='decision';e.deferrable=false;delete e.projectCategory;
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'consume',label:'Usare legna',description:'Costo controllato',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
      S.unifiedCatalog.events[0]=e;S.regions.r1.wood=20;S.eventLab={enabled:true,ledger:{},deferred:[]};
      S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'p014:1',S.day);
      S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'p014:1'};
      if(!await saveAsync(true))throw Error('fixture save');modalEvent();renderRight();
      window.p014Pending=JSON.stringify(S);window.p014PendingRaw=SaveManager.readRaw();
    }''')
    g.locator('#closeModal').click();g.locator('#policiesBtn').click();g.locator('#policyStockSection > summary').click();g.locator('#policyGuideOpen').click()
    # The canonical reopen method is the same one used by the shortcut and decision links.
    check('pending decision can interrupt a route',g.evaluate("PauseCoordinator.reopen()&&ui.modal==='event'&&S.pending.occurrenceKey==='p014:1'"))
    g.locator('#closeModal').click();g.locator('#navigationBack').click()
    check('protected route restored without writes or time',g.evaluate('''async()=>{
      let ran=false;const ok=await MioCivOrdinaryCommands.run('p014-guard',()=>{ran=true;return(function*(){return true})()});
      await advanceAsync(1);return NavigationRouter.current.key==='policies'&&$('policyStockSection').open&&ok===false&&!ran&&JSON.stringify(S)===p014Pending&&SaveManager.readRaw()===p014PendingRaw;
    }'''))
    g.locator('#closeModal').click();g.locator('#pendingDecisionShortcut').click();g.locator('[data-choice="0"]').click();idle()
    check('original decision commits exactly once',g.evaluate('!S.pending&&S.regions.r1.wood===19'))
    page.reload(wait_until='commit');idle();g=page.frame(name='gameFrame')
    check('reload keeps confirmed state, not route history',g.evaluate('!S.pending&&S.regions.r1.wood===19&&NavigationRouter.history.length===0&&NavigationRouter.current===null'))
    check('no uncaught browser errors',not errors)
    browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
