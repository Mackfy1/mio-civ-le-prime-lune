"""FIX-03: comparison-only helpers for controlled historical fixtures.
Actual archive is created by the candidate's real migration, never by this helper.
Same-version purity, rollback, retry and reload assertions remain unprojected.
"""
import json

FIELD='narrativeMemories'

def assert_legacy(s, *, initial=False):
    # These fixtures prepare work, transfers, construction and presentation,
    # not a new civilization or narrative event. Reject invented memories.
    assert FIELD in s, 'candidate archive missing'
    m=s[FIELD]
    assert set(m)=={'version','startedDay','asOfDay','recent','fundamental'}, 'unexpected archive schema in legacy fixture'
    assert type(m['version']) is int and m['version']==1
    assert type(m['startedDay']) is int and type(m['asOfDay']) is int
    assert 1<=m['startedDay']<=m['asOfDay']<=s['day']
    assert m['recent']==[] and m['fundamental']==[], ('unexpected narrative record in historical fixture',m)
    if initial:
        assert m['startedDay']==m['asOfDay']==s['day'], 'migration must start at imported fixture day'
    return m

def project(s, *, initial=False):
    assert_legacy(s,initial=initial)
    return {k:v for k,v in s.items() if k!=FIELD}

def raw_project(raw):
    """Remove just the top-level archive member from literal JSON.
    Preserve every other byte, including number formatting and key order.
    """
    assert_legacy(json.loads(raw))
    decoder=json.JSONDecoder()
    def ws(i):
        while i<len(raw) and raw[i].isspace():i+=1
        return i
    i=ws(0);assert raw[i]=='{';i=ws(i+1)
    previous_comma=None
    while raw[i]!='}':
        start=i;key,end=decoder.raw_decode(raw,i)
        assert isinstance(key,str)
        colon=ws(end);assert raw[colon]==':'
        _,end=decoder.raw_decode(raw,ws(colon+1))
        delimiter=ws(end)
        if key==FIELD:
            if raw[delimiter]==',':
                projected=raw[:start]+raw[ws(delimiter+1):]
            else:
                assert raw[delimiter]=='}' and previous_comma is not None
                projected=raw[:previous_comma]+raw[end:]
            assert json.loads(projected)==project(json.loads(raw))
            return projected
        if raw[delimiter]=='}':break
        assert raw[delimiter]==','
        previous_comma=delimiter;i=ws(delimiter+1)
    raise AssertionError('top-level archive not found')

def check_pair(live,raw):
    a=assert_legacy(live)
    b=assert_legacy(json.loads(raw) if isinstance(raw,str) else raw)
    assert a==b,'archive differs between live and authoritative raw'

def replay_projection(result, *, literal_rows):
    """Only for cross-version comparisons of existing replay tuples."""
    start,rows,*tail=result
    projected=[]
    for row in rows:
        if literal_rows:
            live,raw,*rest=row
            check_pair(json.loads(live),raw)
            projected.append((raw_project(live),raw_project(raw),*rest))
        else:
            live,raw,literal,*rest=row
            check_pair(live,raw);check_pair(live,literal)
            projected.append((project(live),project(raw),raw_project(literal),*rest))
    return (project(start,initial=True),projected,*tail)
