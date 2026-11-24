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
    before=page.evaluate("JSON.stringify(MioCivShell.exportProject())")
    assert not atlas.locator("#mcResearchLabOpen").is_visible()
    atlas.get_by_role("button",name="Tecnologie",exact=True).filter(visible=True).click()
    atlas.locator("#technologyToolbar .tech-tabs #mcResearchLabOpen").click()
    panel=atlas.locator("#mcResearchLab")
    assert panel.is_visible()
    assert panel.evaluate("(e) => getComputedStyle(e).backgroundColor") == "rgb(23, 38, 37)"
    assert panel.locator(".lab-section").count() == 7
    assert panel.locator("input[type=number]").count() == 25
    panel.locator("select").first.select_option("prime-abitazioni")
    panel.get_by_role("button",name="Simula",exact=True).click()
    from playwright.sync_api import expect
    expect(panel.get_by_role("status")).to_contain_text("Simulazione completata",timeout=30000)
    with page.expect_download() as download:
        panel.get_by_role("button",name="Esporta rapporto JSON").click()
    report=json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
    expected=json.loads((html.parent/"rapporto-riferimento.json").read_text(encoding="utf-8"))
    assert report.pop("technology")=="prime-abitazioni"
    assert report==expected, "CLI e Atlante non coincidono"
    assert report["percentiles"]["p50"]==192
    assert page.evaluate("JSON.stringify(MioCivShell.exportProject())")==before
    panel.get_by_role("button",name="Chiudi",exact=True).click()
    assert not panel.is_visible()
    assert not errors, errors
    print("PASS apertura offline, simulazione, esportazione, parita CLI, catalogo invariato")
    browser.close()
