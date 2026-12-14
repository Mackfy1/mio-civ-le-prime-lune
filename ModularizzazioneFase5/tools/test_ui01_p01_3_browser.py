#!/usr/bin/env python3
"""P01.3: browser reale, fixture sintetica di una decisione con costo."""
from playwright.sync_api import sync_playwright
from build import compile_html
import json

_, html = compile_html()
checks, errors = [], []
def check(label, result):
    assert result is True, (label, result)
    checks.append(label)
    print('PASS', label, flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page()
    page.set_default_timeout(30000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url == 'http://127.0.0.1/p013' else r.abort())
    def idle():
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    page.goto('http://127.0.0.1/p013', wait_until='commit')
    idle()
    game = page.frame(name='gameFrame')
    game.evaluate('window.p013Catalog={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)}')
    game.evaluate('''async()=>{
      pause();S=baseState('excel');S.speed=0;S.origin.seen=true;
      S.unifiedCatalog=structuredClone(p013Catalog.events);S.technologyCatalog=structuredClone(p013Catalog.technologies);
      mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;PauseCoordinator.cancelResume();
      closeModal();await saveAsync(true);renderAll();
    }''')
    check('automatic pause, nested screens and restored speed', game.evaluate('''()=>{
      const day=S.day;setSpeed(3);showInfo('population');
      if(S.speed!==0||ui.previousSpeed!==3)return false;
      showInfo('food');if(S.speed!==0||ui.previousSpeed!==3)return false;
      closeModal();const ok=S.speed===3&&S.day===day;pause();return ok;
    }'''))
    game.evaluate('''async()=>{
      const e=structuredClone(p013Catalog.events.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
      e.id='ui01-p013-fixture';e.title='Decisione di collaudo';e.delivery='decision';e.deferrable=false;delete e.projectCategory;
      e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
      e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
      e.choices=[{id:'consume',label:'Usare legna',description:'Costo controllato',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
      S.unifiedCatalog.events[0]=e;S.regions.r1.wood=20;S.eventLab={enabled:true,ledger:{},deferred:[]};
      S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'p013:1',S.day);
      S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'p013:1'};
      if(!await saveAsync(true))throw Error('fixture save');modalEvent();renderRight();
      window.p013State=JSON.stringify(S);window.p013Raw=SaveManager.readRaw();
    }''')
    game.locator('#closeModal').click()
    check('X hides mandatory decision without consuming it', game.evaluate("$('overlay').hidden&&ui.pendingConsultation&&S.pending.occurrenceKey==='p013:1'&&JSON.stringify(S)===p013State"))
    check('consultation is read-only and manual or fast time stays blocked', game.evaluate('''async()=>{
      showInfo('food');closeModal();showInfo('population');closeModal();
      setSpeed(5);await advanceAsync(3);return JSON.stringify(S)===p013State&&SaveManager.readRaw()===p013Raw&&$('overlay').hidden;
    }'''))
    check('operational rejection before generator execution', game.evaluate('''async()=>{
      let ran=false;const result=await MioCivOrdinaryCommands.run('p013-test',()=>{ran=true;return(function*(){S.regions.r1.wood+=100;return yield* ordinarySaveFlow(true);})();});
      return result===false&&!ran&&JSON.stringify(S)===p013State&&SaveManager.readRaw()===p013Raw;
    }'''))
    game.locator('#pendingDecisionShortcut').click()
    check('shortcut restores same occurrence', game.evaluate("!$('overlay').hidden&&ui.modal==='event'&&S.pending.occurrenceKey==='p013:1'"))
    game.locator('[data-choice="0"]').click()
    idle()
    check('canonical choice applies cost once', game.evaluate("!S.pending&&S.regions.r1.wood===19&&S.speed===0"))
    page.reload(wait_until='commit');idle();game=page.frame(name='gameFrame')
    check('choice persisted after reload', game.evaluate('!S.pending&&S.regions.r1.wood===19'))
    check('no uncaught browser errors', not errors)
    from ui01_p05_4_decisions import qualify_p054
    qualify_p054(browser, html)
    browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
