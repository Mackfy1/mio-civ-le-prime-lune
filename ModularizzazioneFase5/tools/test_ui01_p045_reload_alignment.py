#!/usr/bin/env python3
"""REGRESSION-ALIGN-01 negative controls, pure Python; no runtime modifications."""
import copy,json
from ui01_p045_reload_alignment import compare_replays, strict_pair, neutral_reload, ledger_permutation_only
def raw(s):return json.dumps(s,separators=(',',':'),ensure_ascii=False)
base={'day':4,'eventLab':{'ledger':{'event-a':{'status':'done','history':[1,2]},'event-b':{'status':'pending','history':[]}}},'other':{'x':1,'y':2}}
archive={'version':1,'startedDay':4,'asOfDay':4,'recent':[],'fundamental':[]}
def cand(s):
    v=copy.deepcopy(s);v['narrativeMemories']=copy.deepcopy(archive);return v
permuted=copy.deepcopy(base);permuted['eventLab']['ledger']=dict(reversed(list(base['eventLab']['ledger'].items())))
h=raw(base);p=raw(permuted);c=raw(cand(base));q=raw(cand(permuted))
rng={'seed':19,'calls':0}
a=(base,[(h,h,rng)]*3+[(p,p)]*2)
b=(cand(base),[(c,c,rng)]*3+[(c,c)]*2)
checks=[]
def check(name,condition):
    assert condition,name
    checks.append(name);print('PASS RALIGN '+name,flush=True)
def altered(change,index=3):
    v=cand(base);change(v);s=raw(v);rows=list(b[1]);rows[index]=(s,s) if index>=3 else (s,s,rng);return b[0],rows
check('exact historical ledger',ledger_permutation_only(h,h))
check('only permitted permutation at both reload rows',compare_replays(a,b))
check('literal initial pair',strict_pair((h,h),(c,c)))
check('permutation forbidden at initial/pre-tick',not strict_pair((h,h),(q,q)))
check('permutation forbidden before reload',not compare_replays(a,altered(lambda x:x['eventLab'].__setitem__('ledger',permuted['eventLab']['ledger']),2)))
check('record value mutation',not compare_replays(a,altered(lambda x:x['eventLab']['ledger']['event-a'].__setitem__('status','pending'))))
check('missing occurrence',not compare_replays(a,altered(lambda x:x['eventLab']['ledger'].pop('event-a'))))
check('added occurrence',not compare_replays(a,altered(lambda x:x['eventLab']['ledger'].__setitem__('event-c',{'status':'done'}))))
check('duplicate occurrence',not ledger_permutation_only(h,h.replace('"event-a":','"event-a":{"status":"done","history":[1,2]},"event-a":',1)))
check('duplicate nested member',not ledger_permutation_only(h,h.replace('"status":"done"','"status":"done","status":"done"',1)))
check('duplicate member outside ledger',not ledger_permutation_only(h,h.replace('"x":1','"x":1,"x":1',1)))
check('history change',not compare_replays(a,altered(lambda x:x['eventLab']['ledger']['event-a']['history'].reverse())))
check('internal record order change',not compare_replays(a,altered(lambda x:x['eventLab']['ledger'].__setitem__('event-a',{'history':[1,2],'status':'done'}))))
check('other object order change',not compare_replays(a,altered(lambda x:x.__setitem__('other',{'y':2,'x':1}))))
check('archive content mutation',not compare_replays(a,altered(lambda x:x['narrativeMemories']['recent'].append({'id':'forbidden'}))))
check('archive version mutation',not compare_replays(a,altered(lambda x:x['narrativeMemories'].__setitem__('version',2))))
check('ledger whitespace change',not ledger_permutation_only(h,h.replace('"event-b":',' "event-b":',1)))
check('numeric formatting outside ledger',not ledger_permutation_only(h,h.replace('"x":1','"x":1.0',1)))
rows=list(b[1]);rows[1]=(c,c,{'seed':20,'calls':1})
check('RNG difference before reload',not compare_replays(a,(b[0],rows)))
check('missing replay row',not compare_replays(a,(b[0],b[1][:-1])))
s={'backend':'indexedDB','blocked':False,'live':c,'raw':c,'native':{'current':{'raw':c,'revision':5},'previous':{'raw':'previous','revision':4},'metadata':{'revision':5,'writerId':'writer'}}}
def modified(change):
    v=copy.deepcopy(s);change(v);return v
check('native exact reload',neutral_reload(s,copy.deepcopy(s),[]))
check('revision increment',not neutral_reload(s,modified(lambda x:x['native']['metadata'].__setitem__('revision',6)),[]))
check('coherent revision increment',not neutral_reload(s,modified(lambda x:(x['native']['metadata'].__setitem__('revision',6),x['native']['current'].__setitem__('revision',6))),[]))
check('superfluous write',not neutral_reload(s,copy.deepcopy(s),[{'phase':'call','method':'put','key':'current'}]))
check('previous overwritten',not neutral_reload(s,modified(lambda x:x['native']['previous'].__setitem__('raw',c)),[]))
check('metadata changed',not neutral_reload(s,modified(lambda x:x['native']['metadata'].__setitem__('writerId','new')),[]))
check('same-version ledger permutation forbidden',not neutral_reload(s,modified(lambda x:(x.update(live=q,raw=q),x['native']['current'].update(raw=q))),[]))
changed=raw({**cand(base),'narrativeMemories':{**archive,'startedDay':3}})
check('same-version archive mutation forbidden even if valid',not neutral_reload(s,modified(lambda x:(x.update(live=changed,raw=changed),x['native']['current'].update(raw=changed))),[]))
check('authority differs',not neutral_reload(s,modified(lambda x:x['native']['current'].__setitem__('raw',h)),[]))
check('blocked backend',not neutral_reload(s,modified(lambda x:x.__setitem__('blocked',True)),[]))
print('P052_RALIGN_CONTRACT_PASS '+json.dumps({'checks':len(checks),'scope':'P045 only; all forbidden changes rejected'}),flush=True)
