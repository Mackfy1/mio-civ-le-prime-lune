"""P045 REGRESSION-ALIGN-01. Comparison-only; never modifies game state.
The sole cross-release exception is an exact ledger member permutation at
reload/reopen. The candidate's own reload remains strictly byte-identical.
"""
import json
from ui01_p05_2_fixture import replay_projection, raw_project, check_pair

def unique_pairs(pairs):
    result={}
    for key,value in pairs:
        if key in result:raise ValueError('duplicate JSON member: '+key)
        result[key]=value
    return result

decoder=json.JSONDecoder(object_pairs_hook=unique_pairs)
def strict_load(raw):
    return json.loads(raw,object_pairs_hook=unique_pairs)

def members(raw,start):
    """Literal spans of unique object members; no reserialization."""
    if raw[start]!='{':raise ValueError('expected object')
    i=start+1;result={}
    while True:
        while raw[i].isspace():i+=1
        if raw[i]=='}':return result
        begin=i;k,j=decoder.raw_decode(raw,i);i=j
        if not isinstance(k,str) or k in result:raise ValueError('invalid or duplicate member')
        while raw[i].isspace():i+=1
        if raw[i]!=':':raise ValueError('expected colon')
        i+=1
        while raw[i].isspace():i+=1
        v=i;_,end=decoder.raw_decode(raw,i);result[k]=(begin,v,end);i=end
        while raw[i].isspace():i+=1
        if raw[i]=='}':return result
        if raw[i]!=',':raise ValueError('expected comma')
        i+=1

def ledger_span(raw):
    _,v,_=members(raw,0)['eventLab']
    _,a,b=members(raw,v)['ledger']
    return a,b

def ledger_permutation_only(a,b):
    """Fail closed: equality outside the ledger, literal equality of every member,
    and compact object delimiters. Reject duplicates at ANY nesting level."""
    try:
        strict_load(a);strict_load(b)
        x,y=ledger_span(a);u,v=ledger_span(b)
        ma=members(a,x);mb=members(b,u)
        ra={k:a[s:e] for k,(s,_,e) in ma.items()}
        rb={k:b[s:e] for k,(s,_,e) in mb.items()}
        if a[x:y]!='{'+','.join(ra.values())+'}' or b[u:v]!='{'+','.join(rb.values())+'}':
            return False
        return ra==rb and a[:x]==b[:u] and a[y:]==b[v:]
    except (ValueError,TypeError,KeyError,IndexError):
        return False

def strict_pair(a,b):
    """Historical live/raw pair vs candidate, with only original archive projection."""
    if len(a)!=2 or len(b)!=2:return False
    try:
        for raw in (*a,*b):strict_load(raw)
        check_pair(strict_load(b[0]),b[1])
        return a==(raw_project(b[0]),raw_project(b[1]))
    except (AssertionError,ValueError,TypeError,KeyError,IndexError):
        return False

def compare_replays(historical,candidate):
    """Original start and 3 dawn tuples remain exact including RNG.
    Only indices 3 and 4 (reload/reopen) allow ledger permutation.
    Never use this for same-version checks."""
    try:
        if len(historical)!=2 or len(candidate)!=2:return False
        a,arows=historical;_,brows=candidate
        if len(arows)!=5 or len(brows)!=5:return False
        for rows in (arows,brows):
            for i,row in enumerate(rows):
                if len(row)!=(3 if i<3 else 2):return False
                strict_load(row[0]);strict_load(row[1])
        b,brows=replay_projection(candidate,literal_rows=True)
        if a!=b or arows[:3]!=brows[:3]:return False
        return all(ledger_permutation_only(x,y) for i in (3,4) for x,y in zip(arows[i],brows[i]))
    except (AssertionError,ValueError,TypeError,KeyError,IndexError):
        return False

def native_exact(s):
    try:
        return (s['backend']=='indexedDB' and s['blocked'] is False
                and s['live']==s['raw']==s['native']['current']['raw']
                and type(s['native']['metadata']['revision']) is int
                and s['native']['current']['revision']==s['native']['metadata']['revision'])
    except (KeyError,TypeError):
        return False

def neutral_reload(before,after,trace):
    """No projection whatsoever: complete native current/previous/metadata."""
    return (native_exact(before) and native_exact(after) and not trace
            and before['live']==after['live'] and before['raw']==after['raw']
            and before['native']==after['native'])
