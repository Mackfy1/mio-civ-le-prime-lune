"""Clic UI reali: avvio prima dello studio, arresto su decisione e ricerca autorizzata.
Nessuna chiamata interna al preparatore o all'avanzamento, né override del RNG.
"""
import json
import subprocess
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

subprocess.run(["node","-e",'\nconst fs=require(\'fs\'),vm=require(\'vm\'),a=require(\'node:assert/strict\');\nconst runtime=\'ModularizzazioneFase5/src/gioco/runtime/\';\nconst source=fs.readFileSync(runtime+\'196-mio_civ_save_before_restore.jsfrag\',\'utf8\');\nconst guardStart=source.indexOf(\' function ordinaryAdvanceBlock(){\'),guardEnd=source.indexOf(\' function advanceAgriculture(\');\na(guardStart>=0&&guardEnd>guardStart,\'Confini della guardia non individuati\');\nconst guard=source.slice(guardStart,guardEnd);\nconst metrics=fs.readFileSync(runtime+\'188-metricsengine.jsfrag\',\'utf8\');\nconst renderer=metrics.slice(metrics.indexOf(\'function developerChainPanel(){\'),metrics.indexOf(\'const devStockLabels=\'));\nlet domain={domain:\'progressive\',region:{id:\'r1\'}},phase=\'awaiting-start\',noSave=false;\nconst globals={S:{regions:{r1:{pop:40}},pending:null,expeditionReports:[],unifiedCatalog:{events:[{id:\'pending-test\',title:\'Scelta pendente\'}]}},ui:{modal:\'action\'},\n domainContext:()=>domain,canSave:()=>!globals.S.pending&&!globals.ui.decisionChainActive&&!noSave,\n esc:x=>String(x??\'\').replaceAll(\'&\',\'&amp;\').replaceAll(\'<\',\'&lt;\').replaceAll(\'>\',\'&gt;\'),displayName:x=>x,fmt:x=>String(x),BotanicalSpeciesCatalog:{},window:{}};\nconst c=vm.createContext(globals);vm.runInContext(guard+renderer,c);\nglobals.window.MioCivEventTestV5={chainStatus:()=>({ordinary:true,phase,entry:\'start\'}),ordinaryAdvanceBlock:c.ordinaryAdvanceBlock};\nconst check=(pattern)=>{const reason=c.ordinaryAdvanceBlock(),html=c.developerChainPanel();a(reason&&pattern.test(reason),String(reason));a(/id="devAdvanceOrdinary"[^>]*disabled/.test(html));a(html.includes(\'id="devOrdinaryAdvanceReason"\')&&html.includes(reason));};\na.equal(c.ordinaryAdvanceBlock(),null);a(!/id="devAdvanceOrdinary"[^>]*disabled/.test(c.developerChainPanel()));\nphase=\'research-active\';a.equal(c.ordinaryAdvanceBlock(),null);\nglobals.S.pending={eventId:\'pending-test\'};check(/Scelta pendente/);globals.S.pending=null;\nglobals.ui.decisionChainActive=true;check(/sequenza/);globals.ui.decisionChainActive=false;\nglobals.S.expeditionReports=[{}];check(/rapporto/);globals.S.expeditionReports=[];\nglobals.S.regions.r1.pop=0;check(/comunità/);globals.S.regions.r1.pop=40;\nnoSave=true;check(/salvataggio/);noSave=false;\ndomain=null;check(/catena DEV/);domain={domain:\'agriculture\',region:{id:\'r1\'}};a.equal(c.ordinaryAdvanceBlock(),null);\nconsole.log(\'PASS guardie e rendering reali: 6 impedimenti con motivo, awaiting-start e ricerca autorizzata abilitati, pannello non bloccante\');\n'],cwd=Path(__file__).resolve().parents[2],check=True)

_,html=compile_html()
trace=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page();page.set_default_timeout(8000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:d.accept())
    page.route('**/*',lambda r:r.fulfill(status=200,content_type='text/html; charset=utf-8',body=html)
               if r.request.url.startswith('http://127.0.0.1:') else r.abort())
    page.goto('http://127.0.0.1:8765/advance.html',wait_until='commit')
    page.wait_for_function('()=>window.MioCivShell?.status().gameReady&&window.MioCivShell?.status().editorReady')
    page.get_by_role('button',name='Atlante Studio',exact=True).click()
    atlas=page.frame(name='atlasFrame');game=page.frame(name='gameFrame')
    event='prime-abitazioni-osservazione-ripari'
    atlas.locator('#stSearch').fill(event);atlas.locator('.st-event').click()
    atlas.get_by_role('button',name='Verifica',exact=True).click()
    atlas.get_by_role('button',name='Prepara partita di test',exact=True).click()
    game.locator('#devScenarioMode').select_option('prepared')
    game.locator('#devSetupConfirmAgain').click();game.locator('#devStartNew').click()
    seed='PR95-UI-prime-abitazioni-osservazione-ripari'
    game.locator('#worldSeed').fill(seed);game.locator('#confirmNewWorld').click()
    def wait_idle():
        game.wait_for_function('!parent.MioCivOperations.status().busy')
    wait_idle()
    def state():
        return game.evaluate("""() => ({day:S.day,pending:S.pending?{id:S.pending.eventId,kind:S.pending.kind}:null,
          canSave:canSave(),decisionChain:!!ui.decisionChainActive,modal:ui.modal,
          research:structuredClone(S.technologyProgress?.['prime-abitazioni']||{}),
          work:Object.values(S.regions).filter(r=>r.pop>0).map(r=>({id:r.id,work:r.civ.last?.constructionDetails?.research?.workUsed||0})),
          chances:S.unifiedCatalog.events.filter(e=>e.id.startsWith('prime-abitazioni-')&&e.delivery==='decision').map(e=>e.activation.chance),
          block:window.MioCivEventTestV5.ordinaryAdvanceBlock()})""")
    def tools():
        if not game.get_by_role('heading',name='Strumenti sviluppatore',exact=True).is_visible():
            game.locator('#devBanner').click()
        assert game.get_by_role('heading',name='Strumenti sviluppatore',exact=True).is_visible()
    def decisions():
        for _ in range(30):
            current=state();pending=current['pending']
            if not pending:return
            if pending['kind']=='registry-discovery':
                game.locator('[data-ack-discovery]').click();wait_idle();continue
            buttons=game.locator('[data-choice]')
            buttons.first.wait_for(state='visible')
            assert buttons.count(),pending
            if pending['id'] in ['prime-abitazioni-osservazione-ripari','prime-abitazioni-riparo-instabile','prime-abitazioni-giunture','prime-abitazioni-prove']:
                game.locator('[data-choice="1"]').click()
            else:
                # Use a canonical option without starting an unrelated paid experiment, when available.
                safe=game.evaluate("""() => {const e=S.unifiedCatalog.events.find(e=>e.id===S.pending.eventId);return (e?.choices||[]).findIndex(c=>(c.actions||[]).length===0);} """)
                button=game.locator('[data-choice="'+str(safe)+'"]') if safe>=0 else buttons.first
                if not button.count() or not button.is_visible():button=buttons.first
                button.click()
            wait_idle()
            trace.append({'choice':pending['id'],'day':current['day']})
        raise AssertionError('Sequenza decisionale non conclusa')
    def advance(label):
        tools();before=state();button=game.locator('#devAdvanceOrdinary')
        assert button.is_enabled(),before
        button.click();wait_idle();after=state()
        assert before['day']<after['day']<=before['day']+7,(before,after)
        assert all(c==8 for c in after['chances']),after
        trace.append({'phase':label,'before':before['day'],'after':after['day'],'pending':after['pending'],
                      'paid':after['research'].get('progressive',{}).get('paidProgress',0)})
        if after['pending']:
            assert after['block'] and 'decisione' in after['block'],after
            controls=game.locator('[data-ack-discovery]' if after['pending']['kind']=='registry-discovery' else '[data-choice]')
            controls.first.wait_for(state='visible')
            assert game.locator('[data-choice],[data-ack-discovery]').count()>0
        return before,after

    initial=state();assert initial['day']==123 and not initial['pending'] and initial['canSave'],initial
    assert not initial['research'].get('experimentAvailable')
    before,after=advance('awaiting-start')
    assert after['day']==124 and after['pending'],after
    assert after['research'].get('progressive',{}).get('paidProgress',0)==0
    assert not after['research'].get('discovered')
    decisions()
    # Continue only through ordinary day buttons until a real opening is offered; fixed seed, original 8%.
    for _ in range(20):
        if state()['research'].get('experimentAvailable'):break
        advance('awaiting-start');decisions()
    assert state()['research'].get('experimentAvailable'),state()
    assert not state()['research'].get('experimentEnabled') and not state()['research'].get('discovered')
    tools();game.locator('#closeModal').click()
    # Normal profession priority and normal study authorization; no technology flag or paid progress writes.
    game.locator('[data-p="costruzione"]').select_option('1')
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    game.locator('#projectsBtn').click()
    game.locator('[data-project-tab="suspended"]').click()
    game.locator('[data-project-research="prime-abitazioni"][data-project-research-enable="1"]').click()
    game.locator('[data-project-research="prime-abitazioni"][data-project-research-enable="0"]').wait_for(state='visible')
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    before_suspend=state()['research']
    game.locator('[data-project-research="prime-abitazioni"][data-project-research-enable="0"]').click()
    game.locator('[data-project-research="prime-abitazioni"][data-project-research-enable="1"]').wait_for(state='visible')
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    suspended=state()['research']
    assert not suspended['experimentEnabled'] and suspended['progressive']['paidProgress']==before_suspend['progressive']['paidProgress'],suspended
    game.locator('[data-project-research="prime-abitazioni"][data-project-research-enable="1"]').click()
    game.locator('[data-project-research="prime-abitazioni"][data-project-research-enable="0"]').wait_for(state='visible')
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert state()['research']['experimentEnabled'] and state()['research']['progressive']['paidProgress']==before_suspend['progressive']['paidProgress'],state()
    game.locator('[data-close]').last.click()
    assert state()['research'].get('experimentEnabled'),state()
    before,after=advance('research-active')
    assert after['research']['progressive']['totalWork']>before['research']['progressive']['totalWork'],(before,after)
    assert after['research']['progressive']['paidProgress']>before['research']['progressive']['paidProgress'],(before,after)
    assert not after['research']['discovered'] and not errors,errors
    # Observe a full seven-day batch as well, resolving only the real intervening decisions.
    for _ in range(6):
        if any(t.get('after',0)-t.get('before',0)==7 for t in trace):break
        decisions();_,after=advance('research-active')
    assert any(t.get('after',0)-t.get('before',0)==7 for t in trace),trace
    assert not errors,errors
    result={'seed':seed,'trace':trace,'initial':initial,'final':after,'errors':errors}
    out=(Path(os.environ['MIOCIV_TEST_REPORT_DIR']) if os.environ.get('MIOCIV_TEST_REPORT_DIR') else Path(__file__).resolve().parents[1]/'reports')/'ricerca03_avanzamento_ui.json'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('PASS clic ordinario prima/durante la ricerca, albe reali, arresto sulle decisioni, probabilità 8%;',trace)
    browser.close()
