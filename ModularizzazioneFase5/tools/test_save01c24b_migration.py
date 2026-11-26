"""Native Chromium/IndexedDB; disposable file:// origin and test-only databases.
Uses the actual C.1 backend and canonical checkGame, never the user's storage.
"""
from pathlib import Path
import json
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = r'''async () => {
 const edit=async(b,fn)=>{const name=b.status().databaseName;await new Promise((resolve,reject)=>{const q=indexedDB.open(name,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const conn=q.result;const tx=conn.transaction('snapshots','readwrite');tx.oncomplete=()=>{conn.close();resolve();};tx.onabort=()=>{conn.close();reject(tx.error);};fn(tx.objectStore('snapshots'));};});};
 return MioCivMigrationScenarios.run({migration:MioCivMigration,backendFactory:MioCivIndexedDBBackend.create,storage:localStorage,edit,validate:canonicalCheckGame});
}'''
RELOAD = r'''async () => MioCivMigrationScenarios.reopen({migration:MioCivMigration,backendFactory:MioCivIndexedDBBackend.create,storage:localStorage,validate:canonicalCheckGame})'''
MANAGER = r'''async () => MioCivMigrationScenarios.managerChecks({migration:MioCivMigration,backendFactory:MioCivIndexedDBBackend.create,storage:localStorage,validate:canonicalCheckGame,manager:MioCivSaveManager,operations:MioCivOperations})'''


def main():
    shell = (ROOT / 'src/05-script.htmlpart').read_text(encoding='utf-8')
    start = shell.index(' function checkGame(')
    end = shell.index('\n function ', start + 1)
    validator = shell[start:end]  # actual canonical validator, not a copy
    backend = (ROOT / 'experimental/save01c1/indexeddb-backend.js').read_text(encoding='utf-8')
    migration = (ROOT / 'experimental/save01c24b/migration.js').read_text(encoding='utf-8')
    scenarios = (ROOT / 'tools/save01c24b_scenarios.js').read_text(encoding='utf-8')
    gate = (ROOT / 'experimental/save01c2_2/operation-gate.js').read_text(encoding='utf-8')
    manager = shell[shell.index('window.MioCivOperations='):shell.index('window.MioCivPortableV4=')]
    assert 'readAsync(validate' in manager, 'Current SaveManager required'
    html = '<!doctype html><meta charset="utf-8"><script>' + backend + '\n' + migration + '\n' + scenarios + '\nconst isObject=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);\n' + validator + '\nwindow.canonicalCheckGame=checkGame;window.MioCivPortableV4={checkGame};\n' + gate + '\n' + manager + '</script>'
    with tempfile.TemporaryDirectory(prefix='miociv-migration-') as td, sync_playwright() as p:
        path = Path(td) / 'diagnostica.html'
        path.write_text(html, encoding='utf-8')
        opts = {'headless': True}
        if os.environ.get('MIOCIV_CHROMIUM_EXECUTABLE'):
            opts['executable_path'] = os.environ['MIOCIV_CHROMIUM_EXECUTABLE']
        browser = p.chromium.launch(**opts)
        try:
            page = browser.new_page()
            page.set_default_timeout(30000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            if os.environ.get("MIOCIV_TEST_HTTP") == "1":
                page.route("http://miociv-migration.test/**", lambda route: route.fulfill(status=200, content_type="text/html", body=html))
                page.goto("http://miociv-migration.test/diagnostica.html")
            else:
                page.goto(path.as_uri())
            results = page.evaluate(JS)
            page.reload()
            results.append(page.evaluate(RELOAD))
            results.extend(page.evaluate(MANAGER))
            assert not errors, errors
            assert len(results) == 48, results
            print(json.dumps({'browser': browser.version, 'origin': page.url.split(':', 1)[0], 'checks': results, 'count': len(results), 'pageErrors': errors}, ensure_ascii=False, indent=2))
        finally:
            browser.close()


if __name__ == '__main__':
    main()
