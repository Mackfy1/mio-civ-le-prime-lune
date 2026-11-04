#!/usr/bin/env python3
"""Chromium su HTML candidato. Le scorte della prova positiva sono una fixture esplicita."""
from contextlib import contextmanager
import functools
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / json.loads((ROOT / 'manifest.json').read_text())['output']
SOURCE = ROOT / 'src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag'
EVENT = 'cucitura-pelli-primo-tentativo'

@contextmanager
def serve_candidate():
    handler = functools.partial(SimpleHTTPRequestHandler, directory=OUTPUT.parent)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever)
        thread.start()
        try:
            yield server
        finally:
            server.shutdown()
            thread.join()


with serve_candidate() as server, sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('dialog', lambda dialog: dialog.accept())
    page.goto(f'http://127.0.0.1:{server.server_port}/{OUTPUT.name}')
    game = page.frame(name='gameFrame')
    assert game
    ui = game.evaluate("""id => {
        MioCivEventTestV5.prepare(id,'prepare');
        document.getElementById('devSetupConfirmAgain').click();
        document.getElementById('devStartNew').click();
        document.getElementById('confirmNewWorld').click();
        return {day:S.day,report:S.devConfiguration.scenarioPreparation};
    }""", EVENT)
    assert ui['day'] == 1 and not ui['report']['historicalFixture']
    assert any('Scorte insufficienti' in row['reason'] for row in ui['report']['skipped'])
    print('PASS ingresso configuratore e diagnosi delle scorte iniziali')

    helper = """id => {
        window.makeHistoryTest = (mode, options={}) => {
            const catalog = S.unifiedCatalog;
            S = baseState('procedurale','MC-MW186KXB-1WDD5','auto',options.population??40);
            S.unifiedCatalog = structuredClone(catalog);
            S.devMode = true;
            S.demographySeason = DemographySeasonEngine.initial();
            S.devConfiguration = {synthetic:true,appliedTo:'new',eventTarget:{
                schema:'miociv-dev-event-target/1.0',id:options.id??id,origin:'atlas',
                mode:'initial-dispatch',status:'pending',preparationMode:mode}};
            const region = S.regions.r1;
            if (!options.id) Object.assign(region,{animalMaterial:10,fibers:10});
            else if (options.food!==undefined) {
                FoodLotEngine.add(region,'gathering','freshPlants',options.food);
                FoodLotEngine.sync(region);
            }
            if (options.minDay) S.unifiedCatalog.events.find(e=>e.id===id).conditions.push({op:'day.gte',value:options.minDay});
            S.day = options.day??1;
            const before = {food:region.food,wood:region.wood,material:region.material,
                animalMaterial:region.animalMaterial,fibers:region.fibers,pop:region.pop};
            const target = MioCivEventTestV5.attemptNewScenario();
            const r = S.regions.r1;
            const after = Object.fromEntries(Object.keys(before).map(key=>[key,r[key]]));
            return {target,report:S.devConfiguration.scenarioPreparation,day:S.day,before,after,
                population:populations(),ledger:S.eventLab.ledger,practice:r.normalizedPractice,
                ready:r.sewingProbability?.readyDay??null,pending:S.pending,
                environment:EnvironmentEngine.read(S.environment,'r1')?.day,
                lotDays:r.foodLots.map(lot=>lot.createdDay),demographyDay:S.demographySeason.startDay};
        };
    }"""
    game.evaluate(helper, EVENT)

    natural = game.evaluate("makeHistoryTest('natural')")
    assert natural['day'] == 1 and not natural['report']['historicalFixture']
    assert not (natural.get('practice') or {}).get('recent')
    for options, reason in (({'population': 41}, 'Attrezzature'), ({'day': 2}, 'alba 1'),
                            ({'minDay': 31}, 'requisiti temporali')):
        rejected = game.evaluate("options => makeHistoryTest('prepared',options)", options)
        assert rejected['day'] == options.get('day', 1)
        assert not rejected['report']['historicalFixture']
        assert any(reason in row['reason'] for row in rejected['report']['skipped']), rejected
        assert not (rejected.get('practice') or {}).get('recent')
    # Ripristina il catalogo dopo la variante di calendario prima della prova canonica.
    page.reload()
    game = page.frame(name='gameFrame')
    assert game
    # Reinstallazione del solo helper JS dopo il reload.
    game.evaluate(helper, EVENT)
    prepared = game.evaluate("makeHistoryTest('prepared')")
    report = prepared['report']
    fixture = report['historicalFixture']
    assert fixture and fixture['source'] == 'synthetic', prepared
    assert len({(r['day'], r['key']) for r in fixture['rows']}) == len(fixture['rows']) == 90
    assert all(0 < r['work'] <= r['availableWork'] and 1 <= r['day'] <= 30 for r in fixture['rows'])
    assert prepared['day'] == prepared['target']['day'] == prepared['environment'] == prepared['demographyDay'] == 30
    assert set(prepared['lotDays']) == {30}
    assert prepared['before'] == prepared['after']
    assert prepared['population'] == natural['population'] == 40
    checks = [r for r in report['validation']['requirements'] if r['adapter'] == 'dev-work-history']
    assert len(checks) == 6 and all(r['pass'] and r['status'] == 'predisposto' for r in checks), checks
    assert prepared['target']['status'] == 'not-eligible' and not prepared['pending'] and prepared['ready'] is None
    assert EVENT not in prepared['ledger']
    assert report['validation']['guards'][0]['status'] == 'non_soddisfatto'
    assert game.evaluate('MioCivEventTestV5.attemptNewScenario()') is None
    print('PASS cronologia canonica, soglie del bridge, guardia non pronta e nessuna seconda attivazione')
    print([(r['id'],r['context'],r['actual']) for r in checks])

    # Invoca il validatore privato senza esportarlo nel prodotto.
    code = SOURCE.read_text(encoding='utf8').split(' function replaySyntheticPractice', 1)[1].split(
        '\n function prepareSewingHistory', 1)[0]
    duplicate = game.evaluate("""({code,id}) => {
        const sewingPracticeKeys=['crafting','crafting.animalMaterials','crafting.fibers'];
        const replay=eval('(function replaySyntheticPractice'+code+')');
        const r=S.regions.r1,before=JSON.stringify(r.normalizedPractice);
        const rows=Array.from({length:30},()=>({day:30,key:'crafting',work:1,availableWork:2}));
        return !replay(r,{eventId:id,regionId:r.id,startDay:1,endDay:30,rows}) &&
            before===JSON.stringify(r.normalizedPractice);
    }""", {'code': code, 'id': EVENT})
    assert duplicate
    assert game.evaluate('save(true)')
    page.reload()
    game = page.frame(name='gameFrame')
    assert game
    restored = game.evaluate("""() => ({practice:S.regions.r1.normalizedPractice,
        fixture:S.devConfiguration.scenarioPreparation.historicalFixture,day:S.day,
        repeated:MioCivEventTestV5.attemptNewScenario()})""")
    assert restored == {'practice': prepared['practice'], 'fixture': fixture, 'day': 30, 'repeated': None}
    tick = game.evaluate("""() => {
        tick();
        return {day:S.day,weather:EnvironmentEngine.read(S.environment,'r1').day,
            sewing:S.regions.r1.sewingProbability?.lastProcessedDay};
    }""")
    assert tick == {'day': 31, 'weather': 31, 'sewing': 31}, tick
    print('PASS righe duplicate, scenario naturale, rollback, salvataggio, ricarica e tick reale 31')

    # Regressioni degli adattatori già presenti; nessuna storia viene aggiunta.
    game.evaluate(helper, EVENT)
    for mode, food, expected in [('prepared', 1000, 1), ('natural', 1000, 0), ('prepared', 0, 0)]:
        result = game.evaluate("""([mode,food]) => makeHistoryTest(mode,
            {id:'depositi-dedicati-osservazione',food})""", [mode, food])
        assert result['day'] == 1 and not result['report']['historicalFixture']
        assert len(result['report']['applied']) == expected, result
    print('PASS depositi (scorte sufficienti, naturale, scorte insufficienti)')
    # Partita ordinaria via interfaccia, nessuna fixture alimentare.
    ordinary_page = browser.new_page()
    ordinary_page.on('pageerror', lambda error: errors.append(str(error)))
    ordinary_page.on('dialog', lambda dialog: dialog.accept())
    ordinary_page.goto(f'http://127.0.0.1:{server.server_port}/{OUTPUT.name}')
    ordinary = ordinary_page.frame(name='gameFrame')
    assert ordinary
    ordinary.locator('#menuNew').click()
    ordinary.locator('#worldSeed').fill('MC-MW186KXB-1WDD5')
    ordinary.locator('#confirmNewWorld').click()
    if ordinary.locator('#tutorialSkip').is_visible():
        ordinary.locator('#tutorialSkip').click()
    while ordinary.evaluate('S.day<30 && !S.pending'):
        ordinary.evaluate('advance(1)')
    conservation = ordinary.evaluate("""() => ({day:S.day,event:S.pending?.eventId,
        preparation:S.devConfiguration?.scenarioPreparation??null})""")
    assert conservation['event'] == 'conservazione-alimenti-primo-tentativo', conservation
    assert conservation['day'] > 1 and conservation['preparation'] is None
    standalone = browser.new_page()
    standalone.on('pageerror', lambda error: errors.append(str(error)))
    standalone.goto(OUTPUT.as_uri())
    assert standalone.frame(name='gameFrame') and standalone.frame(name='atlasFrame')
    assert standalone.frame(name='gameFrame').evaluate('S.unifiedCatalog.events.length') == 91
    assert not errors, errors
    print(f"PASS conservazione naturale all'alba {conservation['day']} e nessun errore JavaScript")
    browser.close()

