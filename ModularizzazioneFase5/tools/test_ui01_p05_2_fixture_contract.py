#!/usr/bin/env python3
"""FIX-03 fixture contract, fail-closed projections and repository-wide lexical inventory."""
import copy,json,re,subprocess
from pathlib import Path
from ui01_p05_2_fixture import project,raw_project,assert_legacy,check_pair
ROOT=Path(__file__).resolve().parents[2]
MOD=ROOT/'ModularizzazioneFase5'
manifest=json.loads((MOD/'manifest.json').read_text())
fixture={'day':1,'food':1,'rng':{'seed':19},'feed':[{'narrativeMemories':'nested field preserved'}],'observations':{'samples':{}},'narrativeMemories':{'version':1,'startedDay':1,'asOfDay':1,'recent':[],'fundamental':[]}}
expected={k:v for k,v in fixture.items() if k!='narrativeMemories'}
before=copy.deepcopy(fixture)
assert project(fixture,initial=True)==expected and fixture==before
def rejected(fn):
    try:fn()
    except (AssertionError,KeyError,TypeError):return
    raise AssertionError('projection accepted invalid or nonempty archive')
for k,v in [('version',2),('startedDay',2),('asOfDay',0),('recent',[{'id':'invented'}]),('fundamental',[{'id':'invented'}]),('completeFromCreation',True)]:
    s=copy.deepcopy(fixture);s['narrativeMemories'][k]=v
    rejected(lambda:project(s))
rejected(lambda:project(expected))
changed=copy.deepcopy(fixture);changed['day']=2;changed['narrativeMemories']['asOfDay']=2
rejected(lambda:check_pair(fixture,changed))
# Exact literal bytes, not a canonicalized comparison.
member='"narrativeMemories":'+json.dumps(fixture['narrativeMemories'],separators=(',',':'))
for raw,exp in [
    ('{'+member+',"day":1,"food":1.0,"nested":{"narrativeMemories":"retain"}}','{"day":1,"food":1.0,"nested":{"narrativeMemories":"retain"}}'),
    ('{"day":1,'+member+',"food":1.0}','{"day":1,"food":1.0}'),
    ('{"day":1,"food":1.0,'+member+'}','{"day":1,"food":1.0}')
]:
    assert raw_project(raw)==exp
node=r"""
const fs=require('node:fs'),assert=require('node:assert/strict');
const h=require('./ModularizzazioneFase5/tools/ui01_p05_2_fixture.cjs');
const parent={};assert.equal(h.install(fs.readFileSync(process.argv[1],'utf8'),parent),true);
const real=parent.MioCivNarrativeMemoryCore;
const f={day:1,feed:[{narrativeMemories:'nested'}],rng:{seed:19},food:1};
const x=JSON.parse(JSON.stringify(real.store.prepareCandidate(f,[],{origin:'migration'}).candidate));
assert.deepEqual(h.project(x),f);assert.ok(x.narrativeMemories);
assert.throws(()=>h.project(f));assert.throws(()=>h.project({...x,narrativeMemories:{...x.narrativeMemories,recent:[{id:'false'}]}}));
assert.equal(h.install('<html></html>',{}),false);
assert.throws(()=>h.install('const NarrativeMemoryEngine=(()=>{})()',{}));
console.log('P052_FIX03_VM_CORE_PASS');
"""
subprocess.run(['node','-e',node,str(MOD/manifest['output'])],cwd=ROOT,check=True)
# Lexical inventory of all tracked tests, including non-UI and historical suites.
# Not a call graph; enumerate uncertain cases instead of silently excluding them.
vm_reviewed=["test_ui01_p02_4c_protection_stock.cjs","test_ui01_p02_4c_perf01.cjs","test_ui01_p02_5_history.cjs","test_ui01_p03_2a_construction.cjs","test_ui01_p03_2b_inventory.cjs","test_ui01_p03_3_maintenance.cjs","test_ui01_p03_4_view.cjs","test_ui01_p04_2_view.cjs"]
browser_reviewed=["test_ui01_p02_4c_browser.py","test_ui01_p02_4c_perf01_browser.py","test_ui01_p02_5_browser.py","test_ui01_p03_2a_browser.py","test_ui01_p03_2b_browser.py","test_ui01_p03_3_browser.py","test_ui01_p03_4_browser.py","test_ui01_p04_2_smoke.py"]
inventory=[]
for rel in subprocess.check_output(['git','ls-files','-z'],cwd=ROOT).decode().split('\0'):
    if not rel or not rel.endswith(('.cjs','.js','.mjs','.py')):continue
    p=ROOT/rel
    if not p.is_file():continue
    if not (p.name.startswith(('test','audit','browser_probe','COLLAUDO_','REGRESSIONE_','SIMULAZIONE_')) or rel.startswith('Test/')):continue
    s=p.read_text(encoding='utf-8',errors='replace')
    game='gameHtmlTemplate' in s
    vm=bool(re.search(r'\bvm\.(?:createContext|runInContext|runInNewContext)',s))
    current=bool(re.search(r"(?:manifest|m)\s*(?:\.output|\[['\"]output['\"]\])|compile_html\(",s))
    normalize='normalizeSave(' in s
    if game and vm:
        status='adapted' if p.name in vm_reviewed else 'review-current' if current else 'historical-or-specialized'
        inventory.append({'path':rel,'type':'compiled-VM','current':current,'normalizes':normalize,'status':status})
    elif current and p.suffix=='.py':
        status='adapted' if p.name in browser_reviewed else 'other-current-consumer'
        inventory.append({'path':rel,'type':'current-python','normalizes':normalize,'status':status})
unknown=[x for x in inventory if x['type']=='compiled-VM' and x['status']=='review-current' and x['normalizes']]
print('P052_FIX03_INVENTORY '+json.dumps(inventory,ensure_ascii=False),flush=True)
assert not unknown,('unreconciled current full-game VM',unknown)
print('P052_FIX03_FIXTURE_PASS '+json.dumps({'vm':len(vm_reviewed),'browser':len(browser_reviewed),'inventory':len(inventory),'unreconciledCurrentVm':unknown,'negativeProbes':True,'exactLiteralRaw':True,'scope':'fixture contract and lexical inventory; cumulative execution separate'}),flush=True)
