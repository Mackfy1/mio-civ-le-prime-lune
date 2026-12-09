#!/usr/bin/env python3
"""Compare independently completed paired B3.2-B runner reports."""
import argparse,json
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--input',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
reports=[json.loads(x.read_text()) for x in sorted(a.input.rglob('pilot.json'))]
assert len(reports)==3 and {r['run'] for r in reports}=={1,2,3},'three completed independent runs required'
reports.sort(key=lambda r:r['run'])
for r in reports:
    assert r['failed']==0 and not r['errors'] and len(r['daily'])==1448 and len(r['rows'])==40 and len(r['comparisons'])==3 and all(c['equal'] for c in r['comparisons'])
    assert len(r['reloads'])==2 and all(x['exact'] and x['nativeExact'] and not x['writeTrace'] for x in r['reloads'])
    assert r['identities']['B2FIX']['sha256']=='97bd1395f57153a004abd92739c99c52208f0aa53d27e79174614c4af487dcfa'
def signature(r,b):
    return [(x['day'],x['rawSha256'],x['operationalSha256'],x['revision'],x['rng'],x['archive']) for x in r['daily'] if x['build']==b]
def commands(r,b):
    return [{k:v for k,v in x.items() if k not in ('run','build','elapsedMs')} for x in r['actions'] if x['build']==b]
for b in ('P04','P05.1','B2','B2FIX'):
    assert all(signature(reports[0],b)==signature(r,b) and commands(reports[0],b)==commands(r,b) and len(signature(r,b))==362 for r in reports),('replay mismatch',b)
    print('PASS B32B independent replay '+b,flush=True)
summary={'runs':3,'tickCount':4332,'days':sum(len(r['daily']) for r in reports),'checkpoints':sum(len(r['rows']) for r in reports),'pairedComparisons':9,'sameBuildReplays':4,'reloads':6,'actions':sum(len(r['actions']) for r in reports),'samples':sum(len(r['samples']) for r in reports),'checks':sum(r['passed'] for r in reports),'environments':[r['environment'] for r in reports],'coverage':[{'run':r['run'],**r['coverage']} for r in reports],'scope':'M02 retention to d371 only; no dense count-cap or performance budget certification; do not pool across runner environments'}
a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print('P052_B32B_RETENTION_BOUNDARY_PASS '+json.dumps(summary,ensure_ascii=False),flush=True)
