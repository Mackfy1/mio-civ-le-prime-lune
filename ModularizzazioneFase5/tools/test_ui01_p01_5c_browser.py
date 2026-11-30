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
        visual=g.evaluate('''()=>{const m=document.querySelector('#overlay .modal'),p=m.querySelector('.ui-narrative-copy'),c=m.querySelector('[data-choice="0"]');const ps=p&&getComputedStyle(p);return {title:m.querySelector('#modalTitle')?.textContent||null,hasNarrative:!!p,hasChoice:!!c,management:!!m.querySelector('.ui-management-marker'),width:m.getBoundingClientRect().width,background:getComputedStyle(m).backgroundColor,font:ps?.fontFamily||null,color:ps?.color||null,fontSize:ps?.fontSize||null,lineHeight:ps?.lineHeight||null,choiceBackground:c?getComputedStyle(c).backgroundColor:null,textLength:p?.textContent.length||0,scrollHeight:m.scrollHeight,clientHeight:m.clientHeight};}''')
        print('UI01_FIX02_NARRATIVE',label,json.dumps(visual,ensure_ascii=False),flush=True)
        check(label+' actual narrative present',visual['hasNarrative'])
        check(label+' actual choice present',visual['hasChoice'])
        check(label+' narrative is not management',not visual['management'])
        check(label+' central narrative width',visual['width']<=681)
        check(label+' narrative dialog background',visual['background']=='rgb(240, 232, 214)')
        check(label+' narrative serif family','Georgia' in (visual['font'] or ''))
        check(label+' narrative primary text',visual['color']=='rgb(36, 61, 51)')
        check(label+' narrative choice background',visual['choiceBackground']=='rgb(248, 241, 223)')
        check(label+' narrative typography size and leading',visual['fontSize']=='17px' and abs(float(visual['lineHeight'].removesuffix('px'))-28.9)<0.1)
        check(label+' long narrative fixture',visual['title']=='Decisione di collaudo' and visual['textLength']>1000)
        scroll=g.evaluate("()=>{const m=document.querySelector('#overlay .modal');m.scrollTop=100000;return {top:m.scrollTop,height:m.scrollHeight,client:m.clientHeight};}")
        print('UI01_FIX02_SCROLL',label,json.dumps(scroll),flush=True)
        check(label+' long narrative actually scrolls when needed',scroll['height']<=scroll['client'] or scroll['top']>0)
        check(label+' close remains within dialog when scrolled',g.evaluate('''()=>{const m=document.querySelector('#overlay .modal').getBoundingClientRect(),x=$('closeModal').getBoundingClientRect();return x.top>=m.top-1&&x.bottom<=m.bottom+1&&x.left>=m.left&&x.right<=m.right;}'''))
        g.locator('#closeModal').click();check(label+' X preserves mandatory decision and raw state',g.evaluate("$('overlay').hidden&&S.pending.occurrenceKey==='p015c:1'&&JSON.stringify(S)===p015cPending&&SaveManager.readRaw()===p015cPendingRaw"))
        g.locator('#pendingDecisionShortcut').click();g.locator('[data-choice="0"]').click();idle()
        check(label+' canonical decision applies once',g.evaluate('!S.pending&&S.regions.r1.wood===19&&S.speed===0'))
        # Check the semantic exception and DEV without modifying any real operation.
        g.locator('#settingsBtn').click()
        check(label+' operational settings stay dark',g.evaluate("getComputedStyle($('overlay').querySelector('.modal')).backgroundColor==='rgb(38, 59, 55)'"))
        g.locator('#closeModal').click()
        toolbar=g.evaluate("""()=>{const r=e=>e.getBoundingClientRect(),t=document.querySelector('.top-actions'),m=document.querySelector('.ui-toolbar-macros'),a=r(t),b=r(m);return {centerError:Math.abs((a.left+a.right-b.left-b.right)/2),buttons:[...m.querySelectorAll('button')].map(e=>{const q=r(e);return Math.max(...[...e.children].map(c=>{const p=r(c);return Math.abs((q.top+q.bottom-p.top-p.bottom)/2)}))})}}""")
        print('UI01_FIX03_TOOLBAR',label,json.dumps(toolbar),flush=True)
        check(label+' macro group centered',toolbar['centerError']<=2)
        check(label+' macro content centered',max(toolbar['buttons'])<=2)
        g.evaluate('S.devMode=true;mainMenuHide();window.p015cDevBefore=JSON.stringify(S);window.p015cDevRaw=SaveManager.readRaw()')
        g.locator('#devBanner').click()
        check(label+' DEV extended dark and unique controls',g.evaluate("""()=>{const m=$('overlay').querySelector('.modal');return !!m.querySelector('.ui-dev-marker')&&m.getBoundingClientRect().width>680&&getComputedStyle(m).backgroundColor==='rgb(38, 59, 55)'&&['devResourceRegion','devSpecies','devSow','devSaveSkills','devResetMenu'].every(id=>m.querySelectorAll('#'+id).length===1)&&m.querySelectorAll('[data-dev-section]').length===5}"""))
        for key in ('tech','botany','resources','skills','chain'):
            g.locator('[data-dev-section="'+key+'"]').click()
            check(label+' DEV navigates '+key,g.evaluate("""key=>{const el=$('devSection-'+key),m=$('overlay').querySelector('.modal').getBoundingClientRect(),r=el.getBoundingClientRect();return document.activeElement===el&&r.bottom>m.top&&r.top<m.bottom}""",key))
        g.locator('#closeModal').click()
        check(label+' DEV presentation does not mutate state or save',g.evaluate('JSON.stringify(S)===p015cDevBefore&&SaveManager.readRaw()===p015cDevRaw'))
        ctx.close()
    check('no uncaught browser errors',not errors);browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
