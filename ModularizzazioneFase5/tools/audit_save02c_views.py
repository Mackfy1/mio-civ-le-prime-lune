"""Read-only views on an actual new game; classify changes without ignoring them."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
_,html=compile_html()
rows=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for command in ["showDirective('costruzione')","showDirective('produzione')","showPolicies()"]:
        ctx=browser.new_context()
        ctx.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/audit' else r.abort())
        page=ctx.new_page()
        page.goto('http://127.0.0.1/audit',wait_until='commit')
        page.wait_for_function('()=>{try{return MioCivShell.status().gameReady&&MioCivShell.status().editorReady&&!MioCivOperations.status().busy}catch(e){return false}}')
        g=page.frame(name='gameFrame')
        g.evaluate('mainMenuHide();closeModal()')
        read=lambda:page.evaluate('async()=>({raw:JSON.parse(await MioCivSaveManager.exportPersistedAsync()),revision:MioCivSaveManager.status().authority.session.revision})')
        before=read();live=g.evaluate('JSON.parse(JSON.stringify(S))')
        g.evaluate(command)
        g.evaluate(command)  # anche la seconda apertura deve essere neutrale
        after=read();observed=g.evaluate('JSON.parse(JSON.stringify(S))')
        def diff(a,b,p=''):
            if isinstance(a,dict) and isinstance(b,dict):
                return [x for k in sorted(a.keys()|b.keys()) for x in (diff(a[k],b[k],p+'/'+k) if k in a and k in b else [{'path':p+'/'+k,'before':a.get(k),'after':b.get(k),'before_present':k in a,'after_present':k in b}])]
            return [] if a==b else [{'path':p,'before':a,'after':b}]
        row={'view':command,'initial_delta':diff(before['raw'],live),'view_delta':diff(live,observed),'disk_unchanged':before==after}
        rows.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
        ctx.close()
    browser.close()
out=Path(__file__).resolve().parents[1]/'reports'/'save02c-views.json'
out.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
assert all(r['disk_unchanged'] for r in rows),'A read-only view wrote to storage'

assert all(not r['initial_delta'] and not r['view_delta'] for r in rows), 'A10: consultazione o rendering modifica la partita'
