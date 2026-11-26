"""Native IndexedDB, localStorage and Web Locks in a disposable Chromium profile.

The suite never opens the game or the user's real database. The file-origin
capability is reported separately from the required loopback-origin tests.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import tempfile
import threading

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

SCENARIOS = r"""async () => {
 const api=MioCivRestoreJournal;
 let ds=0,es=0,ls=0;
 const makeBackend=async kind=>MioCivIndexedDBBackend.create({
  databaseName:'MioCiv-SAVE01C25a-Test-'+kind+'-'+(++ds)
 });
 const makeEditor=async()=>{
  const prefix='SAVE01C25a-Test-editor-'+(++es)+':';
  return {read:k=>localStorage.getItem(prefix+k),write:(k,v)=>localStorage.setItem(prefix+k,v),remove:k=>localStorage.removeItem(prefix+k)};
 };
 const makeLock=()=>api.webLock(navigator.locks,'MioCiv-SAVE01C25a-Test-lock-'+(++ls));
 return MioCivRestoreJournalScenarios.run({api,makeBackend,makeEditor,makeLock,validateGame:canonicalCheckGame});
}"""

START_INTERRUPTED = r"""async () => {
 const api=MioCivRestoreJournal;
 const journal=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE01C25a-Reopen-Journal'});
 const game=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE01C25a-Reopen-Game'});
 const key='restore-reopen-editor',old='{"version":"old"}',next='{"version":"new"}';
 const state=day=>JSON.stringify({version:1,day,regions:{r1:{pop:40}},priorities:{}},null,2)+'\n';
 try{
  await game.write(state(644),{expectedRevision:0});
  localStorage.setItem(key,old);
  const adapter=api.create({journal,game,editor:{
   read:k=>localStorage.getItem(k),write:()=>{throw Object.assign(Error('Interrupted before editorial write'),{name:'AbortError'});},
   remove:k=>localStorage.removeItem(k)
  },exclusive:api.webLock(navigator.locks,'MioCiv-SAVE01C25a-Reopen-lock'),allowedKeys:[key],
  validateGame:canonicalCheckGame,validateEditor:(k,v)=>v===null||!!JSON.parse(v)});
  let rejected=false;
  try{await adapter.start({id:'reopen-test',gameRaw:state(100),editorEntries:[{key,raw:next}]});}catch(e){if(e.name!=='AbortError')throw e;rejected=true;}
  const g=await game.read(),status=await adapter.inspect();
  if(!rejected||g.revision!==2||g.current.raw!==state(100)||g.previous.raw!==state(644)||status.phase!=='pending'||localStorage.getItem(key)!==old)throw Error('Interrupted state was not preserved');
  return '43 native pending journal after committed game and before editor';
 }finally{journal.close();game.close();}
}"""

RESUME_INTERRUPTED = r"""async () => {
 const api=MioCivRestoreJournal;
 const journal=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE01C25a-Reopen-Journal'});
 const game=MioCivIndexedDBBackend.create({databaseName:'MioCiv-SAVE01C25a-Reopen-Game'});
 const key='restore-reopen-editor';
 const state=day=>JSON.stringify({version:1,day,regions:{r1:{pop:40}},priorities:{}},null,2)+'\n';
 try{
  const adapter=api.create({journal,game,editor:{
   read:k=>localStorage.getItem(k),write:(k,v)=>localStorage.setItem(k,v),remove:k=>localStorage.removeItem(k)
  },exclusive:api.webLock(navigator.locks,'MioCiv-SAVE01C25a-Reopen-lock'),allowedKeys:[key],
  validateGame:canonicalCheckGame,validateEditor:(k,v)=>v===null||!!JSON.parse(v)});
  if((await adapter.inspect()).phase!=='pending')throw Error('Pending journal missing on browser reopen');
  const result=await adapter.resume(),g=await game.read(),j=await journal.read();
  if(result.phase!=='complete'||g.revision!==2||g.current.raw!==state(100)||g.previous.raw!==state(644)||
     j.revision!==2||localStorage.getItem(key)!=='{"version":"new"}')throw Error('Reopened restore failed');
  return '44 browser/profile reopen completes exact restore without repeating game commit';
 }finally{journal.close();game.close();}
}"""

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def html_source():
    shell = (ROOT / "src/05-script.htmlpart").read_text(encoding="utf-8")
    start = shell.index(" function checkGame(")
    end = shell.index("\n function ", start + 1)
    scripts = [
        (ROOT / "experimental/save01c1/indexeddb-backend.js").read_text(encoding="utf-8"),
        (ROOT / "experimental/save01c25a/restore-journal.js").read_text(encoding="utf-8"),
        (ROOT / "tools/save01c25a_scenarios.js").read_text(encoding="utf-8"),
        'const isObject=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);',
        shell[start:end],
        "window.canonicalCheckGame=checkGame;",
    ]
    return '<!doctype html><meta charset="utf-8"><script>' + "\n".join(scripts) + "</script>"


def cross_tab_lock(first, second, name):
    first.evaluate("""name=>{
      window.lockHeld=false;window.lockProblem=null;
      window.lockWork=MioCivRestoreJournal.webLock(navigator.locks,name)(()=>new Promise(resolve=>{
        window.releaseTestLock=resolve;window.lockHeld=true;
      })).catch(e=>{window.lockProblem=e.name+': '+e.message;});
    }""", name)
    first.wait_for_function("window.lockHeld || window.lockProblem", timeout=10000)
    problem = first.evaluate("window.lockProblem")
    if problem:
        raise RuntimeError(problem)
    try:
        rejected = second.evaluate("""async name=>{
          try{await MioCivRestoreJournal.webLock(navigator.locks,name)(()=>true);return false;}
          catch(e){return e.name==='BusyError';}
        }""", name)
        if not rejected:
            raise AssertionError("Second tab acquired an already held lock")
    finally:
        first.evaluate("window.releaseTestLock()")
        first.evaluate("window.lockWork")
    if not second.evaluate("""name=>MioCivRestoreJournal.webLock(navigator.locks,name)(()=>true)""", name):
        raise AssertionError("Lock was not released")


def main():
    with tempfile.TemporaryDirectory(prefix="miociv-restore-") as td, sync_playwright() as pw:
        temp = Path(td)
        www = temp / "www"
        www.mkdir()
        html = www / "restore.html"
        html.write_text(html_source(), encoding="utf-8")
        profile = temp / "profile"
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(www)))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        url = f"http://127.0.0.1:{server.server_port}/restore.html"
        errors = []
        context = None
        file_probe = {"certified": False, "scope": "Linux Chromium file:// lock capability only"}
        try:
            context = pw.chromium.launch_persistent_context(str(profile), headless=True)
            page = context.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(url)
            assert page.evaluate("isSecureContext && !!navigator.locks && !!window.indexedDB")
            results = page.evaluate(SCENARIOS)
            other = context.new_page()
            other.on("pageerror", lambda e: errors.append(str(e)))
            other.goto(url)
            cross_tab_lock(page, other, "MioCiv-SAVE01C25a-CrossTab")
            results.extend(["41 native Web Lock rejects simultaneous second tab", "42 native Web Lock released and reusable"])
            other.close()
            results.append(page.evaluate(START_INTERRUPTED))
            context.close()
            context = None

            # Real browser/profile reopen, not just a new JavaScript adapter.
            context = pw.chromium.launch_persistent_context(str(profile), headless=True)
            page = context.new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(url)
            results.append(page.evaluate(RESUME_INTERRUPTED))
            assert len(results) == 44, results
            assert not errors, errors

            # File-origin support is not inferred from the successful HTTP tests.
            # A negative result is explicit and must block file-mode activation
            # until an appropriate cross-context lock is certified.
            file1 = context.new_page()
            file2 = context.new_page()
            try:
                file1.goto(html.as_uri(), timeout=10000)
                file2.goto(html.as_uri(), timeout=10000)
                file_probe["capabilities"] = file1.evaluate(
                    "()=>({origin:location.origin,secure:isSecureContext,locks:!!navigator.locks,indexedDB:!!window.indexedDB})"
                )
                cross_tab_lock(file1, file2, "MioCiv-SAVE01C25a-File-CrossTab")
                file_probe["certified"] = True
            except Exception as error:
                file_probe["reason"] = str(error)
            finally:
                file1.close()
                file2.close()
            print(json.dumps({"origin": url, "checks": results, "count": len(results),
                              "fileLockProbe": file_probe, "pageErrors": errors},
                             ensure_ascii=False, indent=2))
        finally:
            if context is not None:
                context.close()
            server.shutdown()
            server.server_close()
            thread.join(timeout=5)


if __name__ == "__main__":
    main()
