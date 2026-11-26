"""SAVE-02A: inventory and static evidence only; never modifies game sources."""
import json, re, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE='58effe5dcb3e38f1caba027db350a947ebdcbbe0'
def git(*args):
    return subprocess.check_output(['git',*args],cwd=ROOT)
files=git('ls-tree','-r','--name-only','-z',BASE).decode().strip('\0').split('\0')
def read(p): return git('show',f'{BASE}:{p}').decode('utf-8')
prefix='ModularizzazioneFase5/'
manifest=json.loads(read(prefix+'manifest.json'))
canonical=sorted(set(prefix+p for p in manifest['parts'])|set(prefix+p for group in manifest.get('embedded_sources',{}).values() for p in group.values()))
tests=[p for p in files if re.search(r'(^|/)(test[_-]|test\.)[^/]*\.(py|js|cjs|mjs)$',p)]
workflows=[p for p in files if p.startswith('.github/workflows/') and p.endswith(('.yml','.yaml'))]
workflow_text={p:read(p) for p in workflows}
coverage=[{'test':p,'workflow_mentions':[w for w,s in workflow_text.items() if Path(p).name in s]} for p in tests]
patterns={
'storage':r'\blocalStorage\b|\bGAME_SAVE_KEY\b|miociv-v162-unified-pilot-local',
'persist_sync':r'\b(?:save|load|resolveEvent|acknowledgeDiscovery|advance|tick)\s*\(|\b(?:SaveManager|MioCivSaveManager|PersistenceFlow)\.(?:commit|readRaw|read|sync|retry|transact)\s*\(',
'persist_async':r'\b(?:saveAsync|loadAsync|resolveEventAsync|acknowledgeDiscoveryAsync|advanceAsync|tickAsync|exportPersistedAsync|commitAsync|readRawAsync|transactAsync)\s*\(',
'ui_handlers':r'addEventListener\s*\(|\bon(?:click|change|input|submit|keydown)\s*=|dispatchEvent\s*\(|\.click\s*\(',
'state_references':r'\b(?:let|const|var)\s+[^;\n]{0,220}=\s*(?:S(?:\.|\[)|reg\(|(?:Object\.(?:values|entries)\(S\.))|\bS\s*=(?!=)',
'transaction':r'\b(?:OrdinaryCommands|Operations|PersistenceFlow)\.(?:run|async|sync|storage|listen)\s*\(|\byield\s*\{\s*(?:state|stage|call)\s*:',
'waits':r'wait_for_function|waitIdle|waitForMioCivOperation|OPERATION_WAIT_JS|await\s+.*(?:status|save|commit)',
'catalog_assertion':r'(?:events|technologies)\.length\s*[!=<>]=?\s*\d+'
}
compiled={k:re.compile(v) for k,v in patterns.items()}
hits=[]; errors=[]; scanned=[]
for p in sorted(set(canonical)|set(tests)|set(workflows)):
    try: lines=read(p).splitlines()
    except Exception as e:
        errors.append({'path':p,'error':str(e)});continue
    scanned.append({'path':p,'lines':len(lines),'canonical':p in canonical})
    for n,line in enumerate(lines,1):
        for k,rx in compiled.items():
            for match in rx.finditer(line):
                start=max(0,match.start()-80);end=min(len(line),match.end()+120)
                hits.append({'file':p,'line':n,'column':match.start()+1,'kind':k,'excerpt':line[start:end]})
out=ROOT/'save02-audit-evidence';out.mkdir(exist_ok=True)
for name,data in [('inventory',{'baseline':BASE,'tracked_files':files,'canonical':canonical,'tests':tests,'workflows':workflows,'scanned':scanned,'errors':errors}),('coverage',coverage),('hits',hits)]:
    (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
summary={'baseline':BASE,'tracked_files':len(files),'canonical_files':len(canonical),'tests':len(tests),'workflows':len(workflows),'scanned_files':len(scanned),'errors':errors,'hits_by_kind':{k:sum(h['kind']==k for h in hits) for k in patterns}}
(out/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
print(json.dumps(summary,indent=2))
if errors: raise SystemExit(1)
