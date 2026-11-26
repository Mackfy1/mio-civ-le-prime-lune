"""Smoke test del vero HTML unificato, senza modificare il catalogo."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
html=Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    ctx=browser.new_context(accept_downloads=True)
    ctx.route("http**/*",lambda route:route.abort())
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(html.as_uri(),wait_until="load")
    page.wait_for_function("() => window.MioCivShell?.status().editorReady && window.MioCivShell?.status().gameReady",timeout=60000)
    page.locator("#showAtlas").click()
    atlas=page.frame(name="atlasFrame")
    assert atlas is not None
    page.wait_for_function("() => !window.MioCivOperations?.status().busy")
    before=page.evaluate("JSON.stringify(MioCivShell.exportProject())")
    game=page.frame(name="gameFrame")
    assert game is not None
    state=game.evaluate("JSON.stringify(S)")
    assert state and state!="null"
    save=page.evaluate("MioCivSaveManager.exportPersistedAsync()")
    revision=page.evaluate("MioCivSaveManager.status().authority.session.revision")
    assert page.evaluate("MioCivSaveManager.status().backend")== "indexedDB"
    assert revision>=1
    assert not atlas.locator("#mcResearchLab").is_visible()
    atlas.locator("#atlasStudioApp .st-rail button").filter(has_text="Tecnologie").click()
    tabs=atlas.locator("#technologyToolbar .tech-tabs")
    tabs.get_by_role("button",name="Laboratorio di bilanciamento",exact=True).click()
    panel=atlas.locator("#mcResearchLab")
    assert panel.is_visible()
    assert panel.evaluate("(e) => getComputedStyle(e).backgroundColor") == "rgb(23, 38, 37)"
    assert panel.locator(".lab-body > .lab-section").count() == 11
    assert panel.locator("input[type=number]").count() == 85
    panel.locator("select").first.select_option("prime-abitazioni")
    panel.get_by_role("button",name="Simula",exact=True).click()
    from playwright.sync_api import expect
    expect(panel.locator("#mcLabSingleStatus")).to_contain_text("Simulazione completata",timeout=30000)
    with page.expect_download() as download:
        panel.get_by_role("button",name="Esporta rapporto JSON").click()
    report=json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
    expected=json.loads((Path(sys.argv[2]) if len(sys.argv)>2 else html.parent/"rapporto-riferimento.json").read_text(encoding="utf-8"))
    assert report.pop("technology")=="prime-abitazioni"
    assert report==expected, "CLI e Atlante non coincidono"
    assert report["percentiles"]["p50"]==192
    assert page.evaluate("JSON.stringify(MioCivShell.exportProject())")==before
    assert panel.evaluate("(e) => e.tagName") == "SECTION"
    tabs.get_by_role("button",name="Tecnologie sviluppabili",exact=True).click()
    assert not panel.is_visible()
    assert atlas.locator("#technologyColumns").is_visible()
    tabs.get_by_role("button",name="Laboratorio di bilanciamento",exact=True).click()
    assert panel.is_visible()
    assert panel.locator("#mcLabSingleStatus").inner_text().startswith("Simulazione completata")
    assert panel.locator("select").first.input_value()=="prime-abitazioni"
    comparison=panel.locator("#mcLabComparison")
    comparison.get_by_role("button",name="Confronta comunità").click()
    expect(comparison.get_by_role("status")).to_contain_text("Confronto completato")
    with page.expect_download() as dl:
        comparison.get_by_role("button",name="Esporta confronto JSON").click()
    compared=json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
    assert [s["percentiles"]["p50"] for s in compared["scenarios"]]==[192,55,32]
    comparison.get_by_role("button",name="Aggiungi scenario").click()
    assert comparison.get_by_role("button",name="Rimuovi scenario").count()==4
    comparison.get_by_role("button",name="Rimuovi scenario").last.click()
    assert comparison.get_by_role("button",name="Rimuovi scenario").count()==3
    eventlab=panel.locator("#mcLabEvents")
    eventlab.get_by_role("button",name="Valuta eventi informativi").click()
    expect(eventlab.get_by_role("status")).to_contain_text("Analisi eventi completata")
    with page.expect_download() as dl:
        eventlab.get_by_role("button",name="Esporta analisi eventi JSON").click()
    event_report=json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
    assert len(event_report["policies"])==3
    assert all([s["percentiles"]["p50"] for s in p["scenarios"]]==[192,55,32] for p in event_report["policies"])
    assert page.evaluate("JSON.stringify(MioCivShell.exportProject())")==before
    chainlab=panel.locator("#mcLabChain")
    chainlab.get_by_role("button",name="Simula catena").click()
    expect(chainlab.get_by_role("status")).to_contain_text("Catene simulate")
    with page.expect_download() as dl:
        chainlab.get_by_role("button",name="Esporta catena JSON").click()
    chain_report=json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
    assert all(len(s["stages"])==5 for s in chain_report["scenarios"])
    assert all(s["stages"][-1]["id"]=="muratura-pietra" for s in chain_report["scenarios"])
    assert all(s["completed"]==10000 for s in chain_report["scenarios"])
    assert page.evaluate("JSON.stringify(MioCivShell.exportProject())")==before
    dynlab=panel.locator("#mcLabDynamic")
    dynlab.get_by_role("button",name="Simula comunità dinamiche").click()
    expect(dynlab.get_by_role("status")).to_contain_text("Simulazione dinamica completata",timeout=30000)
    with page.expect_download() as dl:
        dynlab.get_by_role("button",name="Esporta dinamica JSON").click()
    dyn_report=json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
    assert len(dyn_report["scenarios"])==3
    assert all(s["mode"]=="dynamic-expected-cohorts" and len(s["stages"])==5 for s in dyn_report["scenarios"])
    assert all(s["meanEndWood"]>=0 and s["meanEndMaterial"]>=0 for s in dyn_report["scenarios"])
    assert page.evaluate("JSON.stringify(MioCivShell.exportProject())")==before
    panel.locator("select").first.select_option("prime-abitazioni")
    panel.get_by_role("button",name="Carica parametri RICERCA-03",exact=True).click()
    panel.get_by_role("button",name="Simula",exact=True).click()
    expect(panel.locator("#mcLabSingleStatus")).to_contain_text("Simulazione completata",timeout=30000)
    with page.expect_download() as dl:
        panel.get_by_role("button",name="Esporta rapporto JSON").click()
    lab08=json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
    assert lab08.pop("technology")=="prime-abitazioni"
    assert lab08["percentiles"]["p50"]==286
    if len(sys.argv)>3:
        assert lab08==json.loads(Path(sys.argv[3]).read_text(encoding="utf-8")), "Preset LAB-08 diverso dalla CLI"
    tabs.get_by_role("button",name="Mappa delle tecnologie",exact=True).click()
    assert not panel.is_visible()
    tabs.get_by_role("button",name="Laboratorio di bilanciamento",exact=True).click()
    assert panel.is_visible() and panel.count()==1
    assert game.evaluate("JSON.stringify(S)")==state
    assert page.evaluate("MioCivSaveManager.exportPersistedAsync()")==save
    assert page.evaluate("MioCivSaveManager.status().authority.session.revision")==revision
    assert page.evaluate("JSON.stringify(MioCivShell.exportProject())")==before
    assert not errors, errors
    print("PASS apertura offline, simulazione, esportazione, parita CLI, catalogo invariato")
    browser.close()
