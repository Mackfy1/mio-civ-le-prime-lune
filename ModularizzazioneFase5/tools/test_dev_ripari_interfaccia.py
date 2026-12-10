"""Regressione reale UI: nessuna chiamata alle funzioni interne del preparatore.
I soli evaluate leggono lo stato risultante dalle azioni del giocatore.
"""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_, html=compile_html()
EVENTS=['prime-abitazioni-osservazione-ripari','prime-abitazioni-riparo-instabile','prime-abitazioni-giunture','prime-abitazioni-prove',
        'prime-abitazioni-rami','prime-abitazioni-copertura','prime-abitazioni-sostegni','prime-abitazioni-imitare','scoperta-prime-abitazioni']
records=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    def run(event,seed,mode='prepared',stock=None,wood=None):
        context=browser.new_context()
        page=context.new_page();page.set_default_timeout(5000);errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        context.route('**/*',lambda r:r.fulfill(status=200,content_type='text/html; charset=utf-8',body=html)
                      if r.request.url.startswith('http://127.0.0.1:') else r.abort())
        page.goto('http://127.0.0.1:8765/dev-shelters.html',wait_until='commit')
        page.wait_for_function('()=>window.MioCivShell?.status().gameReady&&window.MioCivShell?.status().editorReady')
        page.get_by_role('button',name='Atlante Studio',exact=True).click()
        atlas=page.frame(name='atlasFrame')
        atlas.locator('#stSearch').fill(event)
        atlas.locator('.st-event').click()
        atlas.get_by_role('button',name='Verifica',exact=True).click()
        atlas.get_by_role('button',name='Prepara partita di test',exact=True).click()
        game=page.frame(name='gameFrame')
        game.locator('#devScenarioMode').select_option(mode)
        for key,value in [('material',stock),('wood',wood)]:
            if value is None:continue
            # Explicit manual stock through the existing configurator.
            field=game.locator('[data-dev-stock="'+key+'"]')
            if not field.is_visible():field.locator('xpath=ancestor::details[1]/summary').click()
            field.fill(str(value))
        game.locator('#devSetupConfirmAgain').click()
        game.locator('#devStartNew').click()
        game.locator('#worldSeed').fill(seed)
        game.locator('#confirmNewWorld').click()
        game.wait_for_function('S.devConfiguration?.scenarioPreparation && !parent.MioCivOperations.status().busy')
        assert game.evaluate('async()=>{const stored=JSON.parse(await parent.MioCivSaveManager.exportPersistedAsync());return stored.day===S.day && JSON.stringify(stored.devConfiguration)===JSON.stringify(S.devConfiguration);}')
        state=game.evaluate("""() => ({day:S.day,events:S.unifiedCatalog.events.length,
          report:S.devConfiguration.scenarioPreparation,pending:S.pending?.eventId,
          research:structuredClone(S.technologyProgress?.['prime-abitazioni']||{}),
          regions:Object.values(S.regions).filter(r=>r.pop>0).map(r=>({id:r.id,pop:r.pop,wood:r.wood,material:r.material,animal:r.animalMaterial,
            history:structuredClone(r.civ.technologyExperience||{}),capacity:r.civ.infrastructure.ripari,damage:structuredClone(r.civ.infrastructureDamage||{}),
            progress:structuredClone(r.civ.buildProgress),priorities:structuredClone(r.local?.priorities||{}),directiveOverrides:structuredClone(r.civ.directiveOverrides)}))})""")
        # Enter the actual developer tools. If the canonical popup was selected, accept the real opening choice first.
        if state.get('pending'):
            assert state['pending'] in EVENTS[:4],state
            game.locator('[data-choice="1"]').click()
            game.wait_for_function('!parent.MioCivOperations.status().busy')
        if not game.get_by_role('heading',name='Strumenti sviluppatore',exact=True).is_visible():
            game.locator('#devBanner').click()
        assert game.get_by_role('heading',name='Strumenti sviluppatore',exact=True).is_visible()
        if mode=='prepared':
            assert game.locator('#devOpenChainDecision').is_visible()
            game.locator('#devOpenChainDecision').click()
            game.wait_for_function('!parent.MioCivOperations.status().busy')
        else:
            assert not game.locator('#devOpenChainDecision').count()
        after=game.evaluate("""() => ({known:S.technologyProgress?.['prime-abitazioni']?.discovered===true,
          paid:S.technologyProgress?.['prime-abitazioni']?.progressive?.paidProgress||0,
          history:structuredClone(Object.values(S.regions).find(r=>r.pop>0).civ.technologyExperience||{})})""")
        assert not after['known'] and after['paid']==0,after
        assert not errors,errors
        record={'target':event,'seed':seed,'mode':mode,'manualMaterial':stock,'manualWood':wood,**state}
        records.append(record)
        context.close()
        return record

    for event in EVENTS:
        row=run(event,'PR95-UI-'+event)
        report=row['report'];applied={a['id']:a for a in report['applied']}
        assert report['validation']['eligible'],row
        assert {'dev-shelter-stocks','dev-shelter-replay'}<=applied.keys(),row
        assert not report['skipped'],row
        replay=applied['dev-shelter-replay'];days=replay['days']
        assert [d['day'] for d in days]==list(range(2,row['day']+1)),row
        assert len({d['day'] for d in days})==len(days)
        region=row['regions'][0]
        for requirement in report['validation']['requirements']:
            assert requirement['pass'],requirement
        assert region['history']['shelterBuilt']==sum(d['built'] for d in days)
        assert abs(region['history']['shelterWork']-sum(d['work'] for d in days))<1e-8
        for key,used in [('wood','woodUsed'),('material','materialUsed')]:
            assert abs(replay['opening'][key]-replay['closing'][key]-sum(d[used] for d in days))<1e-7
        assert not region['priorities'] and region['directiveOverrides']=={},region
        if not row.get('pending'):
            assert 'Probabilità non superata' in report['attempt']['reason'],row
        assert row['events']==99 and row['research'].get('progressive',{}).get('paidProgress',0)==0
        if event not in EVENTS[:4]:assert report['eventId']==EVENTS[0],row
        print('PASS UI',event,row['day'],report['attempt']['status'])

    # Preserve manually reduced stocks and natural mode; report the actual impediment.
    row=run(EVENTS[0],'PR95-UI-manual-zero',stock=0)
    assert row['day']==1 and row['regions'][0]['material']==0 and not row['report']['applied'],row
    assert any('personalizzate insufficienti' in r['reason'] for r in row['report']['skipped']),row
    row=run(EVENTS[0],'PR95-UI-manual-sufficient',stock=18,wood=19)
    assert row['report']['validation']['eligible'],row
    stock_adapter=next(a for a in row['report']['applied'] if a['id']=='dev-shelter-stocks')
    assert stock_adapter['added']=={} and set(stock_adapter['manualPreserved'])=={'wood','material'},row
    replay=next(a for a in row['report']['applied'] if a['id']=='dev-shelter-replay')
    assert replay['opening']=={'wood':19,'material':18},row
    row=run(EVENTS[0],'PR95-UI-natural',mode='natural')
    assert row['day']==1 and not row['report']['applied'] and row['regions'][0]['material']==12,row
    assert not row['regions'][0]['history'] and row['regions'][0]['capacity']==0,row
    # Observe a favorable original 8% roll through real UI (no scheduler or RNG override).
    for i in range(40):
        if any(r.get('pending') for r in records if r['mode']=='prepared' and r['manualMaterial'] is None):break
        run(EVENTS[0],'PR95-UI-favorable-'+str(i))
    assert any(r.get('pending') for r in records), 'Nessun popup osservato nei seed documentati'
    assert any(not r.get('pending') and r['report']['validation']['eligible'] for r in records), 'Esito sfavorevole non osservato'
    browser.close()

out=(Path(os.environ['MIOCIV_TEST_REPORT_DIR']) if os.environ.get('MIOCIV_TEST_REPORT_DIR') else Path(__file__).resolve().parents[1]/'reports')/'ricerca03_dev_ripari_ui.json'
out.parent.mkdir(parents=True,exist_ok=True)
# Preserve measured totals without committing a repeated full history for every opening target.
for record in records:
    for applied in record['report']['applied']:
        if 'days' in applied:
            days=applied.pop('days')
            applied['processedDays']={'count':len(days),'first':days[0]['day'],'last':days[-1]['day']}
            applied['totals']={key:sum(d[key] for d in days) for key in ['built','work','woodUsed','materialUsed']}
out.write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('PASS percorso UI completo, nove eventi, probabilità originale, risorse manuali e modalità naturale; scenari',len(records))
