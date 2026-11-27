#!/usr/bin/env python3
"""DIARIO-01: shared browser scenario; runnable without DEV event replay."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_operation_wait import OPERATION_WAIT_JS

ROOT=Path(__file__).resolve().parents[1]
READY="() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy"

def verify_diary(page,game,errors,reload_candidate):
    # Reconstruct the reported two attempts as a presentation fixture, then use the real Projects UI.
    game.evaluate("""async () => {
      const t='conservazione-alimenti',r=devRegion(),track=TechnologyAttemptEngine.ensure(r,t);
      const base={status:'done',technology:t,actualDuration:7,workCompleted:0,workRequired:0,
        cost:{wood:.8,fiber:.2,material:0,animal:0,food:.9},
        environmentSnapshot:{temperatureC:19,relativeHumidityPct:72,precipitationMm:2},
        observations:['smoke-change-observed'],reviewed:true};
      track.attempts=[
        {...base,id:'test-23',startedDay:16,completedDay:23,method:'sun-thin',outcome:'partial',sample:{category:'rootsTubers',quality:70}},
        {...base,id:'test-30',startedDay:23,completedDay:30,method:'air',outcome:'useful',sample:{category:'freshPlants',quality:94}},
        {id:'test-legacy',status:'done',technology:t,completedDay:17,reviewed:true},
        {...base,id:'test-31',completedDay:31,method:'hearth-distant',sample:{category:'meat',quality:80},outcome:'poor',reviewed:false}
      ];
      track.lastAttemptReviewed=false;
      S.devMode=false;
      await saveAsync(true);
    }""")
    for width in (1280, 390):
        page.set_viewport_size({'width': width, 'height': 780})
        page=reload_candidate(page)
        game=page.frame(name='gameFrame')
        assert game
        game.evaluate("mainMenuHide(); ProjectCenter.show('completed')")
        game.get_by_text('Confronta due prove della stessa ricerca',exact=True).click()
        first=game.locator('[data-project-compare="first"]')
        second=game.locator('[data-project-compare="second"]')
        first.select_option(label=next(x for x in first.locator('option').all_text_contents() if 'Alba 23' in x))
        second.select_option(label=next(x for x in second.locator('option').all_text_contents() if 'Alba 30' in x))
        comparison=game.locator('[data-project-comparison]')
        table=comparison.locator('table')
        assert table.locator('thead th').count()==3
        # EFG G01: i costi reali e la durata sono informazioni gestionali,
        # mentre misure ambientali grezze, qualità e lavoro interno restano tecnici.
        for value in ['Sole, pezzi sottili','All’aria','Risultato parziale','Risultato utile',
                      'Radici e tuberi','Frutti e vegetali','Temperatura mite','Aria ordinaria','Pioggia',
                      'Legname','Fibre','Campione alimentare','7 albe']:
            assert value in table.inner_text(),value
        def cells(label):
            row=table.locator('tbody tr').filter(has=game.get_by_role('rowheader',name=label,exact=True))
            assert row.count()==1,label
            return row.locator('td').all_inner_texts()
        assert cells('Condizioni all’avvio')==['Temperatura mite · Aria ordinaria · Pioggia']*2
        assert cells('Durata')==['7 albe']*2
        assert cells('Risorse impiegate')==['Legname 0,80 · Fibre 0,20 · Campione alimentare 0,90']*2
        assert all(v not in table.inner_text() for v in ['72% umidità','19 °C','0 / 0','qualità 70','qualità 94'])
        assert game.get_by_text('Risultato da esaminare',exact=True).count()==1
        assert 'Tentativo inefficace' not in game.locator('#overlay').inner_text()
        second.select_option(label=next(x for x in second.locator('option').all_text_contents() if 'Alba 17' in x))
        assert cells('Condizioni all’avvio')==['Temperatura mite · Aria ordinaria · Pioggia','Condizioni non registrate.']
        if width==390:
            assert comparison.locator('.mc-project-comparison').evaluate('e => e.clientWidth<e.scrollWidth && e.clientWidth<=innerWidth')
    assert not errors,errors
    print('PASS DIARIO-01, esiti distinti e salvataggio, tabella a 1280 e 390 px')
    return page,game

def main():
    output=ROOT/json.loads((ROOT/'manifest.json').read_text())['output']
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        context=browser.new_context()
        context.add_init_script(OPERATION_WAIT_JS)
        def open_page(url,viewport=None):
            page=context.new_page()
            if viewport: page.set_viewport_size(viewport)
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.on('dialog',lambda dialog:dialog.accept())
            page.goto(url)
            page.wait_for_function(READY)
            return page
        def reload_candidate(page):
            url,viewport=page.url,page.viewport_size
            page.close()
            return open_page(url,viewport)
        page=open_page(output.as_uri())
        game=page.frame(name='gameFrame')
        assert game
        game.evaluate("""() => {
            const catalog=S.unifiedCatalog,tech=S.technologyCatalog;
            S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=tech;
            S.origin.seen=true;S.pending=null;S.devMode=false;S.settings.technical=false;
            ui.selected='r1';mainMenuHide();closeModal();
        }""")
        page,game=verify_diary(page,game,errors,reload_candidate)
        assert not errors,errors
        browser.close()

if __name__=='__main__':
    main()
