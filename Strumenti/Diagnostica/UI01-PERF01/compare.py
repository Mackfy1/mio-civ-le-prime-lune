#!/usr/bin/env python3
"""Fail closed on missing checkpoints or changed operational state."""
import json
from pathlib import Path
import sys
root = Path(sys.argv[1])
b, c = [json.loads((root / (v+'.json')).read_text()) for v in ('B','C')]
assert b['canonicalReplayComplete'] and c['canonicalReplayComplete'], 'incomplete replay'
def checkpoints(r):
    return {s['day']: s for stage in r['stages'].values() for s in stage['samples']}
B, C = checkpoints(b), checkpoints(c)
assert set(B) == set(C) == {10,100,250,500,818}, 'missing or unexpected checkpoint'
rows=[]
for d in sorted(B):
    x,y=B[d],C[d]
    rows.append({'day':d,'baselineBytes':x['rawBytes'],'candidateBytes':y['rawBytes'],
        'deltaBytes':y['rawBytes']-x['rawBytes'],'baselineRegisterBytes':x['registerBytes'],
        'candidateRegisterBytes':y['registerBytes'],
        'operationalParity':x['operationalHash']==y['operationalHash'],
        'rawParity':x['rawOperationalHash']==y['rawOperationalHash']})
for r in (b,c):
    before=r['stages']['before-reload']['stageEnd'];after=r['stages']['after-reload']['stageEnd']
    assert before['day']==after['day']==818, 'different endpoint'
    assert before['rawObservationsHash']==after['rawObservationsHash']==after['observationsHash'], 'persisted observation reload mismatch'
report={'checkpoints':rows,'reloadWallMs':{'B':b['reloadWallMs'],'C':c['reloadWallMs']},
        'rawUnchangedOnReload':{v:r['stages']['before-reload']['stageEnd']['rawHash']==r['stages']['after-reload']['stageEnd']['rawHash'] for v,r in (('B',b),('C',c))},
        'endpointParity':{k:b['stages']['before-reload']['stageEnd'][k]==c['stages']['before-reload']['stageEnd'][k]
                          for k in ('operationalHash','rawOperationalHash')}}
(root/'comparison.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(x['operationalParity'] and x['rawParity'] for x in rows) and all(report['endpointParity'].values()), 'operational differential differs: investigate, do not claim matched run'
