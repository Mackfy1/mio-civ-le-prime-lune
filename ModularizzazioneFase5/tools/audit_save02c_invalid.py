"""SAVE-02C A09: rejected invalid game imports through the actual entry points."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
_, html=compile_html()
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    ctx=browser.new_context()
    ctx.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/audit' else r.abort())
    page=ctx.new_page()
    page.goto('http://127.0.0.1/audit',wait_until='commit')
    page.wait_for_function('()=>{try{return MioCivShell.status().gameReady&&MioCivShell.status().editorReady&&!MioCivOperations.status().busy}catch(e){return false}}')
    g=page.frame(name='gameFrame')
    for value in [None,[],42,"invalid",{},{"version":1,"regions":{},"priorities":{},"day":1},{"version":2,"regions":{"r1":{}},"priorities":{},"day":1}]:
        before=page.evaluate('async()=>({raw:await MioCivSaveManager.exportPersistedAsync(),rev:MioCivSaveManager.status().authority.session.revision})')
        live=g.evaluate('JSON.stringify(S)')
        rejected=g.evaluate('async value=>{try{return (await MioCivInitialization.importGame(value))===false}catch(e){return true}}',value)
        portable=page.evaluate('async value=>!(await MioCivShell.importPortableFile(new File([JSON.stringify(value)],"invalid.json",{type:"application/json"})))',value)
        after=page.evaluate('async()=>({raw:await MioCivSaveManager.exportPersistedAsync(),rev:MioCivSaveManager.status().authority.session.revision})')
        row={'value':value,'import_rejected':rejected,'portable_rejected':portable,'disk_unchanged':before==after,'ram_unchanged':live==g.evaluate('JSON.stringify(S)')}
        rows.append(row);print(json.dumps(row),flush=True)
    browser.close()
out=Path(__file__).resolve().parents[1]/'reports'/'save02c-invalid.json'
out.write_text(json.dumps(rows,indent=2))
assert all(all(row[k] for k in ['import_rejected','portable_rejected','disk_unchanged','ram_unchanged']) for row in rows)
