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

# B2.4-A INVENTORY-01: census of the actual manifest, not just selected files.
# Fail closed on new or missing explicit memory hooks or technology discover
# call sites. Lexical evidence does not establish transitive reachability.
from collections import Counter
memory_expected={
 '055-technologyengine.jsfrag':{'acquired':1},
 '163-eventlab.jsfrag':{'begin':2,'registry':1,'migrate':1,'create':1},
 '166-huntingwatch.jsfrag':{'beforeHunt':1,'recovered':1},
 '176-tech_pie_colors.jsfrag':{'beforeNativeSocial':1,'nativeSocial':1},
 '178-routeengine.jsfrag':{'beforeExpedition':1,'expeditionReturned':1},
 '188-metricsengine.jsfrag':{'invalidateContinuity':1},
 '189-eventactivationinspectorfix4.jsfrag':{'begin':2,'finish':1,'invalidateContinuity':1,'create':1},
}
discover_expected={
 '039-territorialcrops.jsfrag':2,'055-technologyengine.jsfrag':1,
 '086-saltevaporationengine.jsfrag':1,'163-eventlab.jsfrag':3,
 '188-metricsengine.jsfrag':1,'189-eventactivationinspectorfix4.jsfrag':1,
}
patterns={
 'memory':r'\bNarrativeMemoryEngine\s*\.\s*(\w+)\s*\(',
 'technologyDiscover':r'\bTechnologyEngine\s*\.\s*(discover)\s*\(',
 'discoverOther':r'\b(?:this|SaltEvaporationEngine)\s*\.\s*(discover|adopt)\s*\(',
 'context':r'\b(?:OrdinaryCommands\s*\.\s*(?:run|listen)|PersistenceFlow\s*\.\s*(?:run|sync)|GameInitialization\s*\.\s*(?:withCandidate|importGame)|EventLab\s*\.\s*(?:evaluateNow(?:Async)?|commit(?:Async)?|processDeferred(?:Async)?)|(?:resolveExpedition|settleLegacyPending|normalizeSave|tickAsync|tickFlow))\s*\(',
 'technologyDaily':r'\b(?:TechnologyEngine\s*\.\s*finishDay|TerritorialCrops\s*\.\s*step|HuntingWatch\s*\.\s*step|SewingProbabilityEngine\s*\.\s*processDay)\s*\(',
}
rows=[]
for rel in manifest['parts']:
    source=(MOD/rel).read_text(encoding='utf-8')
    for n,line in enumerate(source.splitlines(),1):
        for kind,pattern in patterns.items():
            for match in re.finditer(pattern,line):
                rows.append({'part':rel,'line':n,'column':match.start()+1,'kind':kind,'symbol':match.group(1) if match.lastindex else match.group(0).rstrip(' (')})
actual_memory=Counter((Path(x['part']).name,x['symbol']) for x in rows if x['kind']=='memory')
expected_memory=Counter({(name,method):count for name,methods in memory_expected.items() for method,count in methods.items()})
actual_discover=Counter(Path(x['part']).name for x in rows if x['kind']=='technologyDiscover')
expected_discover=Counter(discover_expected)
for i in range(0,len(rows),30):
    print('P052_B24_INVENTORY_CHUNK '+json.dumps({'offset':i,'rows':rows[i:i+30]},ensure_ascii=False),flush=True)
def delta(actual,expected):
    return {'unreviewed':[(str(k),v) for k,v in (actual-expected).items()],
            'missing':[(str(k),v) for k,v in (expected-actual).items()]}
mem_delta=delta(actual_memory,expected_memory);tech_delta=delta(actual_discover,expected_discover)
print('P052_B24_INVENTORY_SUMMARY '+json.dumps({'parts':len(manifest['parts']),'rows':len(rows),'kinds':dict(Counter(x['kind'] for x in rows)),'memoryDelta':mem_delta,'technologyDelta':tech_delta,'scope':'manifest lexical census, no transitive reachability certification'}),flush=True)
assert actual_memory==expected_memory,('unreconciled narrative hook inventory',mem_delta)
assert actual_discover==expected_discover,('unreconciled direct discover inventory',tech_delta)
# Guard the observed ownership boundaries; do not broaden them in this audit.
runtime=MOD/'src/gioco/runtime'
engine=(runtime/'054a-narrativememoryengine.jsfrag').read_text(encoding='utf-8')
events=(runtime/'163-eventlab.jsfrag').read_text(encoding='utf-8')
tick=(runtime/'189-eventactivationinspectorfix4.jsfrag').read_text(encoding='utf-8')
assert 'candidates.has(s)' in engine and 'candidates.add(s)' in engine
assert "s.devMode!==true&&s.testScenario?.synthetic!==true" in engine
assert "forceEventId===null&&!target)NarrativeMemoryEngine.begin(next)" in events
assert 'PersistenceFlow.run(make(),owner,structuredClone(S))' in events
assert 'NarrativeMemoryEngine.begin(privateContext.state)' in tick
assert 'NarrativeMemoryEngine.begin(candidate);NarrativeMemoryEngine.finish(candidate)' in tick
assert "SaveManager.commitAsync(candidate,'alba',undefined,owner)" in tick
# FIX-01: reconcile the actual DEV-profile producer without authorizing it.
# Scope the order check to the canonical function; exact anchors must occur
# once, in order, and all lexical site comparisons above remain mandatory.
dev=(runtime/'188-metricsengine.jsfrag').read_text(encoding='utf-8')
def dev_setup_order(source):
    start='function* applyDeveloperSetupFlow(initializing=false){'
    end='\nfunction developerSuggestionSummary('
    assert source.count(start)==1
    tail=source.split(start,1)[1]
    assert tail.count(end)==1
    body=tail.split(end,1)[0]
    anchors=["S.devMode=true;","NarrativeMemoryEngine.invalidateContinuity(S);","applyDeveloperResources(r,d);","S.devConfiguration={schema:'miociv-dev-profile/1.0',synthetic:true,","if(active&&!TechnologyEngine.known(id))TechnologyEngine.discover(id);"]
    assert all(body.count(anchor)==1 for anchor in anchors)
    positions=[body.index(anchor) for anchor in anchors]
    assert positions==sorted(positions) and len(set(positions))==len(positions)
    assert len(re.findall(r'\bTechnologyEngine\s*\.\s*discover\s*\(',body))==1
    assert len(re.findall(r'\bNarrativeMemoryEngine\s*\.\s*invalidateContinuity\s*\(',body))==1
dev_setup_order(dev)
# Negative controls exercise the order assertion itself; no runtime is executed.
setup_start=dev.index('function* applyDeveloperSetupFlow(initializing=false){')
setup_prefix,setup_tail=dev[:setup_start],dev[setup_start:]
for broken in [
    setup_prefix+setup_tail.replace('S.devMode=true;', 'S.devMode=false;',1),
    setup_prefix+setup_tail.replace('S.devMode=true;', 'S.devMode=true;TechnologyEngine.discover(id);',1),
]:
    assert broken!=dev
    try:dev_setup_order(broken)
    except AssertionError:pass
    else:raise AssertionError('DEV order guard accepted mutated fixture')
print('P052_B24_FIX01_DEV_ORDER_PASS '+json.dumps({'devBeforeInvalidation':True,'syntheticBeforeDiscover':True,'singleDiscoverSite':True,'negativeProbes':2,'scope':'static function anchors, not runtime execution'}),flush=True)
print('P052_B24_INVENTORY_PASS '+json.dumps({'explicitMemoryHooks':sum(actual_memory.values()),'directDiscoverSites':sum(actual_discover.values()),'ownershipAnchors':True,'unreviewedExplicitSites':0,'scope':'static explicit calls only; indirect paths and dynamic diagnostics remain'}),flush=True)
