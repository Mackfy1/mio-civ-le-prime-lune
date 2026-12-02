#!/usr/bin/env python3
"""Diagnostic-only replay of the untouched canonical chronology test on B and C.
No production source or canonical timeout/assertion changes. All added probes
are scoped to the agriculture scenario; timings include profiling overhead.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import time

ROOT = Path(__file__).resolve().parents[3]
TOOLS = ROOT / 'ModularizzazioneFase5/tools'
CANON = TOOLS / 'test_cronologia_sintetica_dev.py'
EXPECTED = {'B': 'ab3b014d59d5b2b4edd83780b41e2aa1d6769c0f789091960d463ea2174103c1',
            'C': '91b91b95191ff58725eface3f8df30235936477db61b5e0b63c8c9ac833f289a'}
CANON_HASH = '987b6c8d0fc4aa16032f7bf3ce9fb2fc5a6a207261b5c5530104847f9ab86baa'
PROBE = r'''(() => {
 if(globalThis.__perf01)return;
 const p={counters:{},samples:[],tickMs:0,ticks:0};
 const full=x=>x!==null&&typeof x==='object'&&Number.isSafeInteger(x.day)&&!!x.regions&&!!x.world;
 const record=(key,ms)=>{const a=p.counters[key]??={count:0,ms:0};a.count++;a.ms+=ms;};
 p.stringify=JSON.stringify.bind(JSON);p.parse=JSON.parse.bind(JSON);p.clone=structuredClone.bind(globalThis);
 JSON.stringify=function(...args){const isFull=full(args[0]);if(!isFull)return p.stringify(...args);const t=performance.now();try{return p.stringify(...args);}finally{record('state.stringify',performance.now()-t);}};
 JSON.parse=function(...args){const t=performance.now(),v=p.parse(...args);if(full(v))record('state.parse',performance.now()-t);return v;};
 globalThis.structuredClone=function(...args){const isFull=full(args[0]);if(!isFull)return p.clone(...args);const t=performance.now();try{return p.clone(...args);}finally{record('state.clone',performance.now()-t);}};
 const transaction=IDBDatabase.prototype.transaction;
 IDBDatabase.prototype.transaction=function(...args){
  const t=performance.now(),tx=Reflect.apply(transaction,this,args),key='idb.'+this.name+'.'+tx.mode;
  tx.addEventListener('complete',()=>record(key+'.complete',performance.now()-t),{once:true});
  tx.addEventListener('abort',()=>record(key+'.abort',performance.now()-t),{once:true});
  return tx;
 };
 globalThis.__perf01=p;
})()'''
TICK = r'''() => {
 const p=globalThis.__perf01;if(!p)throw Error('PERF-01 probe not installed');
 if(p.installed)throw Error('duplicate tick probe');p.installed=true;
 const bytes=x=>new TextEncoder().encode(x).length;
 const digest=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
 const strip=raw=>{const x=p.parse(raw);if(x.observations)delete x.observations.protectionStock;return p.stringify(x);};
 p.snapshot=async label=>{
  const raw=SaveManager.readRaw(),live=p.stringify(S);
  if(typeof raw!=='string')throw Error('missing authoritative raw');
  return {label,day:S.day,pop:populations(),backend:SaveManager.status().backend,rawBytes:bytes(raw),liveBytes:bytes(live),
   ...(label==='botanical'||label==='after-botanical-reload'||(label==='dawn'&&S.day===100)?{pathState:{live:strip(live),raw:strip(raw)}}:{}),
   registerBytes:Object.fromEntries(Object.entries(S.observations||{}).filter(([k])=>k!=='version').map(([k,v])=>[k,bytes(p.stringify(v))])),
   operationalHash:await digest(strip(live)),rawOperationalHash:await digest(strip(raw)),
   liveHash:await digest(live),rawHash:await digest(raw),
   observationsHash:await digest(p.stringify(S.observations??null)),rawObservationsHash:await digest(p.stringify(p.parse(raw).observations??null)),ticks:p.ticks,tickMs:p.tickMs,
   gameCounters:p.clone(p.counters),shellCounters:p.clone(parent.__perf01.counters)};
 };
 const original=tickAsync;
 tickAsync=async function(...args){const before=S.day,t=performance.now(),v=await Reflect.apply(original,this,args),elapsed=performance.now()-t;
  if(S.day!==before){p.ticks++;p.tickMs+=elapsed;if([10,100,250,500,818].includes(S.day))p.samples.push(await p.snapshot('dawn'));}
  return v;
 };
}'''


def checked_source(variant):
    html = ROOT / 'ModularizzazioneFase5/dist' / f'MioCiv_UI01_P02_4{variant}_CANDIDATO.html'
    assert hashlib.sha256(html.read_bytes()).hexdigest() == EXPECTED[variant], 'HTML hash mismatch'
    assert hashlib.sha256(CANON.read_bytes()).hexdigest() == CANON_HASH, 'canonical test changed'
    src = CANON.read_text(encoding='utf-8')
    def replace(old, new):
        nonlocal src
        assert src.count(old) == 1, f'nonunique anchor: {old[:80]}'
        src = src.replace(old, new, 1)
    replace("OUTPUT = ROOT / json.loads((ROOT / 'manifest.json').read_text())['output']", f'OUTPUT = Path({str(html)!r})')
    replace('    botanical = game.evaluate(', '    perf_start(context, page, game)\n    botanical = game.evaluate(')
    anchor = '    page=reload_candidate(page)\n    game = page.frame(name=\'gameFrame\')\n    assert game.evaluate("""() => ({history:S.regions.r1.agricultureExperience,'
    replace(anchor, '    perf_flush(game, "botanical")\n' + anchor)
    replace('    agricultural_run = game.evaluate(', '    perf_install(game)\n    perf_flush(game, "after-botanical-reload")\n    agricultural_run = game.evaluate(')
    replace("    print('AGRI riapertura dal salvataggio nel contesto Chromium esistente', flush=True)",
            "    perf_flush(game, 'before-reload')\n    perf_mark_reload()\n    print('AGRI riapertura dal salvataggio nel contesto Chromium esistente', flush=True)")
    replace("    print('PASS catena agricola 11 eventi, raccolti, conoscenza e ricarica')",
            "    perf_finish_reload(game)\n    print('PASS catena agricola 11 eventi, raccolti, conoscenza e ricarica')")
    # No canonical assertion removed. Stop collecting measurements after agriculture.
    return compile(src, str(CANON), 'exec')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--variant', choices=EXPECTED, required=True)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--validate', action='store_true')
    args = parser.parse_args()
    code = checked_source(args.variant)
    if args.validate:
        print('PERF01 anchor/hash/compile PASS', args.variant)
        return
    report = {'variant': args.variant, 'htmlSha256': EXPECTED[args.variant], 'stages': {}, 'canonicalReplayComplete': False}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    def persist():
        args.out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')
    def perf_install(game):
        game.evaluate(TICK)
    def perf_start(context, page, game):
        context.add_init_script(PROBE)
        page.evaluate(PROBE)
        game.evaluate(PROBE)
        perf_install(game)
    def perf_flush(game, stage):
        values = game.evaluate('async label=>({samples:__perf01.samples,stageEnd:await __perf01.snapshot(label)})', stage)
        # State snapshots are diagnostic fixtures only; keep them out of artifacts/logs.
        scratch = args.out.parent.parent / 'perf01-state'
        scratch.mkdir(parents=True, exist_ok=True)
        for snapshot in [*values['samples'], values['stageEnd']]:
            state = snapshot.pop('pathState', None)
            if state is None:
                continue
            label = 'day100' if snapshot['label']=='dawn' else snapshot['label']
            for kind, raw in state.items():
                target = scratch / f'{args.variant}-{label}-{kind}.json'
                target.write_text(raw, encoding='utf-8')
        report['stages'][stage] = values
        persist()
        print('PERF01', stage, json.dumps(values), flush=True)
    started = None
    def perf_mark_reload():
        nonlocal started
        started = time.perf_counter()
    def perf_finish_reload(game):
        report['reloadWallMs'] = (time.perf_counter() - started) * 1000
        perf_install(game)
        perf_flush(game, 'after-reload')
        # Hooks live only in diagnostic documents. Canonical code continues unchanged.
    sys.path.insert(0, str(TOOLS))
    sys.argv = [str(CANON)]
    ns = dict(__name__='__main__', __file__=str(CANON), perf_start=perf_start, perf_install=perf_install,
              perf_flush=perf_flush, perf_mark_reload=perf_mark_reload, perf_finish_reload=perf_finish_reload)
    persist()
    try:
        exec(code, ns)
        report['canonicalReplayComplete'] = True
        days = {s['day'] for stage in report['stages'].values() for s in stage['samples']}
        assert {10, 100, 250, 500, 818}.issubset(days), f'missing checkpoints: {days}'
        assert all(v['stageEnd']['backend']=='indexedDB' for v in report['stages'].values())
    finally:
        persist()


if __name__ == '__main__':
    main()
