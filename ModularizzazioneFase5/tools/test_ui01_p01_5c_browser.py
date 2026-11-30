#!/usr/bin/env python3
"""P01.5C: real UI cascade, keyboard, scrolling and decision integrity; synthetic game state."""
import json
from build import compile_html
from playwright.sync_api import sync_playwright
_, html=compile_html()
checks,errors=[],[]
def check(label,result):
    assert result is True,(label,result)
    checks.append(label);print('PASS',label,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    for w,h in [(1280,720),(1920,1080),(3440,1440)]:
        ctx=browser.new_context(viewport={'width':w,'height':h})
        page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/p015c' else r.abort())
        page.goto('http://127.0.0.1/p015c',wait_until='commit')
        def idle():page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
        idle();g=page.frame(name='gameFrame');label=f'{w}x{h}'
        g.evaluate('''async()=>{
            const events=structuredClone(S.unifiedCatalog),technologies=structuredClone(S.technologyCatalog);
            pause();S=baseState('excel');S.speed=0;S.origin.seen=true;S.unifiedCatalog=events;S.technologyCatalog=technologies;
            mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;ui.selected='r1';
            PauseCoordinator.cancelResume();closeModal();renderAll();if(!await saveAsync(true))throw Error('fixture save');renderAll();
            window.p015cBefore=JSON.stringify(S);window.p015cRaw=SaveManager.readRaw();
        }''')
        g.locator('#communityBtn').click();g.locator('[data-ui-section="population"]').click()
        check(label+' management palette and sans serif data',g.evaluate('''()=>{const m=document.querySelector('#overlay .modal');return getComputedStyle(m).backgroundColor==='rgb(38, 59, 55)'&&getComputedStyle(m).color==='rgb(234, 225, 202)'&&getComputedStyle(m).fontFamily.includes('system-ui');}'''))
        g.locator('#navigationBack').focus();g.locator('#navigationBack').press('Enter')
        check(label+' keyboard Back uses canonical route',g.evaluate("NavigationRouter.current?.key==='overview:community'"))
        g.locator('#closeModal').click();check(label+' consultation remains pure',g.evaluate('JSON.stringify(S)===p015cBefore&&SaveManager.readRaw()===p015cRaw'))
        g.evaluate('''async()=>{
            const e=structuredClone(S.unifiedCatalog.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
            e.id='ui01-p015c-fixture';e.title='Decisione di collaudo';e.text=Array(14).fill('La comunità osserva il territorio e discute con attenzione le possibilità disponibili prima di prendere una decisione.').join(' ');
            e.delivery='decision';e.deferrable=false;delete e.projectCategory;
            e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
            e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
            e.choices=[{id:'consume',label:'Usare legna',description:'Costo controllato',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
            S.unifiedCatalog.events[0]=e;S.regions.r1.wood=20;S.eventLab={enabled:true,ledger:{},deferred:[]};
            S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'p015c:1',S.day);
            S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'p015c:1'};
            if(!await saveAsync(true))throw Error('fixture save');modalEvent();renderRight();
            window.p015cPending=JSON.stringify(S);window.p015cPendingRaw=SaveManager.readRaw();
        }''')
        check(label+' actual narrative central dark with serif copy',g.evaluate('''()=>{const m=document.querySelector('#overlay .modal'),p=m.querySelector('.ui-narrative-copy'),c=m.querySelector('[data-choice="0"]');return !!p&&!!c&&!m.querySelector('.ui-management-marker')&&m.getBoundingClientRect().width<=681&&getComputedStyle(m).backgroundColor==='rgb(38, 59, 55)'&&getComputedStyle(p).fontFamily.includes('Georgia')&&getComputedStyle(p).color==='rgb(234, 225, 202)'&&getComputedStyle(c).backgroundColor==='rgb(25, 44, 43)';}'''))
        g.evaluate("document.querySelector('#overlay .modal').scrollTop=100000")
        check(label+' close remains within dialog when scrolled',g.evaluate('''()=>{const m=document.querySelector('#overlay .modal').getBoundingClientRect(),x=$('closeModal').getBoundingClientRect();return x.top>=m.top-1&&x.bottom<=m.bottom+1&&x.left>=m.left&&x.right<=m.right;}'''))
        g.locator('#closeModal').click();check(label+' X preserves mandatory decision and raw state',g.evaluate("$('overlay').hidden&&S.pending.occurrenceKey==='p015c:1'&&JSON.stringify(S)===p015cPending&&SaveManager.readRaw()===p015cPendingRaw"))
        g.locator('#pendingDecisionShortcut').click();g.locator('[data-choice="0"]').click();idle()
        check(label+' canonical decision applies once',g.evaluate('!S.pending&&S.regions.r1.wood===19&&S.speed===0'))
        ctx.close()
    check('no uncaught browser errors',not errors);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
