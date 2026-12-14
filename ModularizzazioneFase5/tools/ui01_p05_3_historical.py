"""FIX-03: fail-closed, test-only cross-schema comparison boundary.
No runtime imports, save normalization, or same-version exceptions.
"""
import copy, hashlib, json, math
from ui01_p045_reload_alignment import strict_load, members

FIELD='alertEpisodes'
CURRENT='ab81d10a8d1d7f001079256002b03bd0e5384e5dd3f76f71a0278955684ca1cb'
LEGACY={'test_ui01_p02_4c_browser.py': 'ab3b014d59d5b2b4edd83780b41e2aa1d6769c0f789091960d463ea2174103c1', 'test_ui01_p02_4c_perf01_browser.py': '91b91b95191ff58725eface3f8df30235936477db61b5e0b63c8c9ac833f289a', 'test_ui01_p02_5_browser.py': '494bfe23c5aed3ae83a24567c8b17a0e1ed9d746bd7bc0de75a92ce782ccf944', 'test_ui01_p03_2a_browser.py': '636c8eaacd9eaa5dd50583b79187e2a48620a50e11b83c51a1e248b58ef0d144', 'test_ui01_p03_2b_browser.py': '3aeaec9b6aac7dad170d5096a7b3a74756f59e7cd1bf2442c0de3a1151fa8acf', 'test_ui01_p03_3_browser.py': '2da626a06286b615e48d5fb40e3c8514d2d2acfe2587b644149cc4b737b99bf5', 'test_ui01_p03_4_browser.py': 'd7d07d8907a5f867565d037f11ef4a06b8edbdb940c35b3c39b67f4fbfe675c8', 'test_ui01_p04_2_smoke.py': '34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5'}
FAMILIES={'food','health','morale','expedition','hunting','winter','research','attempt'}
STATUSES={'active','unknown','resolved','not-applicable'}
RANK={'attention':1,'critical':2,'grave':3}

def require(ok,message):
    if not ok: raise AssertionError('historical alerts: '+message)

def identity(value):
    return json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)

def integer(v,minimum=0): return type(v) is int and minimum<=v<=9007199254740991

def schema(state):
    m=state[FIELD]
    require(type(m) is dict and set(m)=={'version','serial','items'},'root schema')
    require(type(m['version']) is int and m['version']==1 and integer(m['serial']) and type(m['items']) is dict,'root values')
    ids=set()
    for key,e in m['items'].items():
        require(type(e) is dict and set(e)=={'id','family','scope','status','startDay','revision','ack','severity','cause','facts'},'episode schema')
        require(e['family'] in FAMILIES and type(e['scope']) is list and e['scope'] and all(type(x) in (str,int) and type(x) is not bool for x in e['scope']),'family/scope')
        require(key==json.dumps([e['family'],*e['scope']],ensure_ascii=False,separators=(',',':')),'stable identity')
        require(integer(e['id'],1) and e['id']<=m['serial'] and e['id'] not in ids,'id/serial');ids.add(e['id'])
        require(e['status'] in STATUSES and e['severity'] in RANK and type(e['cause']) is str,'status/severity/cause')
        require(integer(e['startDay'],1) and e['startDay']<=state['day'] and integer(e['revision'],1) and integer(e['ack']) and e['ack']<=e['revision'],'date/revision/ack')
        require(type(e['facts']) is dict,'facts type')
        fields={'losses','day'} if e['family']=='food' else {'wounds','day'} if e['family']=='health' else set()
        require(set(e['facts'])==fields,'facts schema')
        for k,v in e['facts'].items():require(type(v) in (int,float) and math.isfinite(v) and v>=0 and (k!='day' or integer(v,1) and e['startDay']<=v<=state['day']),'facts values')
    return m

# Read canonical sources on a disposable snapshot, never AlertEpisodes.observe or
# reconcile. Assert both snapshot and actual live/storage remain untouched.
SOURCE_FACTS=r"""state=>{
 const live=S,before=JSON.stringify(S),raw=SaveManager.readRaw(),input=JSON.stringify(state);
 try{S=state;const projects=ProjectCenter.snapshot(),next=SeasonalPlanning.next();
  const result={signals:CommunitySignals.collect(false,true),food:CommunitySignals.food(),health:CommunitySignals.health(),
   expeditions:CommunitySignals.expedition(),hunting:HuntingWatch.current(),next,inWindow:SeasonalPlanning.inWindow(next),
   research:projects.progressive.map(e=>({technology:e.technology,authorized:e.authorized,conditions:ProjectCenter.progressiveConditions(e).map(x=>({region:x.r.id,records:x.records}))})),
   attempts:projects.attempts.map(e=>({technology:e.technology,region:e.region.id,id:e.attempt.id,status:ProjectCenter.attemptCurrentConditions(e).status}))};
  if(JSON.stringify(state)!==input)throw Error('canonical source mutated disposable snapshot');return result;
 }finally{S=live;if(JSON.stringify(S)!==before||SaveManager.readRaw()!==raw)throw Error('historical oracle mutated live/storage');}
}"""

def source_rows(s,f,previous):
    """Independent classification from public canonical facts, no copied engine output."""
    rows=[]
    def add(family,scope,status,severity='attention',cause='',facts=None):
        rows.append(dict(key=json.dumps([family,*scope],ensure_ascii=False,separators=(',',':')),family=family,scope=scope,status=status,severity=severity,cause=cause,facts=facts or {}))
    signals=f['signals'];regions=s.get('regions',{})
    for r in regions.values():
        for family in ('food','health'):
            last=(r.get('civ') or {}).get('last') or {};fresh=last.get('lastAlba')==s['day']
            fact=next((x for x in f[family] if x['region']==r['id']),None)
            item=next((x for x in signals if x.get('kind')==('food' if family=='food' else 'population') and x.get('region')==r['id'] and not x.get('family')),None)
            finite=lambda x:type(x) in (int,float) and math.isfinite(x)
            unknown=not r.get('civ') or (family=='food' and (not fresh or not all(finite(r.get(x)) for x in ('food','protectedFood')))) or (family=='health' and not finite(r.get('medicinal')))
            if not r.get('pop',0)>0: add(family,[r['id']],'not-applicable')
            elif unknown:add(family,[r['id']],'unknown')
            elif not fact:add(family,[r['id']],'resolved')
            else:
                deaths=last.get('hungerDeaths',0) if fresh and finite(last.get('hungerDeaths')) else 0
                grave=fact['hungry'] and (fact['available']<=0 or deaths>0) if family=='food' else fact['grave']>0 and fact['shortage']
                cause=('reserves' if fact['restricted'] else 'shortfall' if fact['hungry'] else 'stocks') if family=='food' else ('remedies' if fact['shortage'] else 'wounds')
                evidence={'losses':deaths,'day':s['day']} if family=='food' else {'wounds':fact['grave'],'day':s['day']}
                add(family,[r['id']],'active','grave' if grave else (item or {}).get('severity','attention'),cause,evidence)
    morale=next((x for x in signals if x.get('kind')=='morale'),None)
    known=type(s.get('morale')) in (int,float) and math.isfinite(s['morale'])
    add('morale',['global'],'unknown' if not known else 'active' if morale else 'resolved',morale['severity'] if morale else 'attention','morale' if morale else '')
    for e in s.get('expeditions',[]):
        if e.get('id') is None:continue
        fact=next((x for x in f['expeditions'] if x['expedition']['id']==e['id']),None)
        item=next((x for x in signals if x.get('expeditionId')==e['id']),{})
        values=[e.get('food'),e.get('hungerDays',0),e.get('survivors',e.get('crew'))]
        known=all(type(x) in (int,float) and math.isfinite(x) for x in values)
        grave=fact and fact['hunger']>0 and e['food']<=0 and e.get('survivors',e.get('crew',0))>0
        add('expedition',[e['id']],'unknown' if not known else 'active' if fact else 'resolved','grave' if grave else item.get('severity','attention'),('hunger' if fact['hunger'] else 'provisions' if fact['lowFood'] else 'injuries') if fact else '')
    for h in f['hunting']:add('hunting',[h['region'],h['species']],'active',h['severity'],'no-catch')
    winter=next((x for x in signals if x.get('family')=='winter'),None)
    if winter:add('winter',[winter['seasonStart']],'active',winter['severity'],'winter')
    for x in f['research']:
        blocked=x['authorized'] and not any(not c['records'] for c in x['conditions'])
        add('research',[x['technology']],'not-applicable' if not x['authorized'] else 'active' if blocked else 'resolved',cause='obstructed' if blocked else '')
    for x in f['attempts']:
        if x.get('id') is not None:add('attempt',[x['technology'],x['region'],x['id']],'active' if x['status']=='Ostacolata' else 'resolved',cause='obstructed' if x['status']=='Ostacolata' else '')
    present={x['key'] for x in rows}
    for key,old in previous['items'].items():
        if key in present:continue
        family=old['family'];scope=old['scope'];status='not-applicable'
        if family=='hunting':
            r=regions.get(scope[0],{});last=(r.get('civ') or {}).get('last') or {}
            caught=last.get('lastAlba')==s['day'] and last.get('huntBySpecies',{}).get(scope[1],0)>0
            status='resolved' if caught else 'unknown' if r.get('pop',0)>0 else 'not-applicable'
        elif family=='winter':
            camps=[r for r in regions.values() if r.get('pop',0)>0]
            status='not-applicable' if f['next']['start']!=scope[0] or not f['inWindow'] or not camps else 'resolved' if all(r.get('civ') and all(type(r.get(k)) in (int,float) and math.isfinite(r[k]) for k in ('food','protectedFood')) for r in camps) else 'unknown'
        elif family=='expedition' and not isinstance(s.get('expeditions'),list):status='unknown'
        add(family,scope,status)
    return rows

def reference(previous,rows,day):
    """Test oracle for episode transitions; never calls production reconciler."""
    result={'version':1,'serial':previous['serial'],'items':{}}
    require(len({x['key'] for x in rows})==len(rows),'duplicate source identity')
    for row in rows:
        old=previous['items'].get(row['key'])
        continuing=old is not None and old['status'] in ('active','unknown')
        if row['status']!='active':
            if continuing:result['items'][row['key']]={**old,'status':row['status']}
            continue
        changed=not continuing or RANK[row['severity']]>RANK[old['severity']] or old['cause']!=row['cause']
        if continuing and row['severity']==old['severity']=='grave':
            changed|=row['family']=='health' and row['facts']['wounds']>old['facts']['wounds']
            changed|=row['family']=='food' and row['facts']['day']!=old['facts']['day'] and row['facts']['losses']>0
        if not continuing:result['serial']+=1
        result['items'][row['key']]={k:copy.deepcopy(row[k]) for k in ('family','scope','severity','cause','facts')}
        result['items'][row['key']].update(id=old['id'] if continuing else result['serial'],status='active',startDay=old['startDay'] if continuing else day,revision=old['revision']+int(changed) if continuing else 1,ack=old['ack'] if continuing else 0)
    return result

class HistoricalAlerts:
    def __init__(self,consumer,baseline,candidate):
        a,b=hashlib.sha256(baseline).hexdigest(),hashlib.sha256(candidate).hexdigest()
        require(consumer in LEGACY and a==LEGACY[consumer] and b==CURRENT and a!=b,'artifact/consumer provenance')
        # HTML contains escaped game-frame source; engine symbol remains literal.
        require(b'const AlertEpisodes=' not in baseline and b'const AlertEpisodes=' in candidate,'legacy schema provenance')
        self.inputs=(consumer,baseline,candidate);self.first=None;self.valid=set();self.consumer=consumer;self.previous={'version':1,'serial':0,'items':{}};self.day=None
    def validate(self,frame,initial,pairs):
        require(FIELD not in initial,'legacy fixture already has episodes')
        self.valid.add(identity(initial));self.initial=copy.deepcopy(initial)
        for live,raw in pairs:
            s=strict_load(live) if isinstance(live,str) else live
            stored=strict_load(raw) if isinstance(raw,str) else raw
            require(type(s) is dict and type(stored) is dict and s.get(FIELD)==stored.get(FIELD) and s['day']==stored['day'],'live/storage metadata mismatch')
            token=identity(s)
            if token in self.valid:
                require(identity(stored) in self.valid or stored==s,'unvalidated storage');continue
            if FIELD not in s:
                require(s['day']==initial['day'] and not self.previous['items'],'missing dawn metadata')
            else:
                actual=schema(s);schema(stored)
                require(self.day is None or self.day<=s['day']<=self.day+1,'missing checkpoint / time regression')
                facts=frame.evaluate(SOURCE_FACTS,s)
                expected=self.previous if self.day==s['day'] and actual==self.previous else reference(self.previous,source_rows(s,facts,self.previous),s['day'])
                if self.first is None:self.first=(copy.deepcopy(s),copy.deepcopy(facts))
                require(actual==expected,'canonical evidence / lifecycle mismatch on day '+str(s['day'])+' '+str(actual)+' expected '+str(expected))
                self.previous=copy.deepcopy(actual);self.day=s['day']
            self.valid.update((token,identity(stored)))
        return self
    def project(self,state):
        require(identity(state) in self.valid,'snapshot not independently validated')
        return {k:copy.deepcopy(v) for k,v in state.items() if k!=FIELD}
    def raw(self,raw):
        state=strict_load(raw);self.project(state)
        if FIELD not in state:return raw
        start=len(raw)-len(raw.lstrip());spans=members(raw,start);begin,_,end=spans[FIELD]
        if len(spans)==1:out=raw[:begin]+raw[end:]
        elif FIELD==next(iter(spans)):
            comma=end
            while raw[comma].isspace():comma+=1
            require(raw[comma]==',','member separator');out=raw[:begin]+raw[end:comma]+raw[comma+1:]
        else:
            comma=begin-1
            while raw[comma].isspace():comma-=1
            require(raw[comma]==',','member separator');out=raw[:comma]+raw[comma+1:begin]+raw[end:]
        require(strict_load(out)==self.project(state),'literal projection span')
        return out
    def replay(self,result,literal_rows):
        start,rows,*tail=result
        out=[]
        for row in rows:
            if literal_rows:out.append((self.raw(row[0]),self.raw(row[1]),*row[2:]))
            else:out.append((self.project(row[0]),self.project(row[1]),*( [self.raw(row[2]),*row[3:]] if len(row)>2 and isinstance(row[2],str) else row[2:] )))
        return (self.project(start),out,*tail)


def contract_checks(history):
    """Parametrized safety cases on the actual first replay checkpoint, no new dawns.
    Called by the existing P02.4C gate, so no additional workflow/invocation.
    """
    s,facts=copy.deepcopy(history.first);initial=history.initial;passed=[]
    class FrozenFacts:
        def evaluate(self,script,state):
            require(script==SOURCE_FACTS,'oracle source');return copy.deepcopy(facts)
    def validator(state,stored=None):
        h=HistoricalAlerts(*history.inputs)
        h.validate(FrozenFacts(),initial,[(state,copy.deepcopy(state) if stored is None else stored)])
        return h
    def reject(name,fn):
        try:fn()
        except (AssertionError,ValueError,TypeError,KeyError,IndexError):passed.append(name);return
        raise AssertionError('FIX03 negative accepted: '+name)
    h=validator(s);require(h.project(s)=={k:v for k,v in s.items() if k!=FIELD},'positive projection');passed.append('valid independently checked checkpoint')
    key=next(iter(s[FIELD]['items']));episode=s[FIELD]['items'][key]
    mutations=[('version',lambda x:x[FIELD].update(version=2)),('extra root',lambda x:x[FIELD].update(extra=1)),('serial type',lambda x:x[FIELD].update(serial=True)),('serial regression',lambda x:x[FIELD].update(serial=0)),('missing root',lambda x:x.pop(FIELD)),('extra episode field',lambda x:x[FIELD]['items'][key].update(extra=1)),('family',lambda x:x[FIELD]['items'][key].update(family='unqualified')),('scope',lambda x:x[FIELD]['items'][key].update(scope=['other'])),('future day',lambda x:x[FIELD]['items'][key].update(startDay=x['day']+1)),('backdated start',lambda x:x[FIELD]['items'][key].update(startDay=1)),('revision',lambda x:x[FIELD]['items'][key].update(revision=2)),('ack ahead',lambda x:x[FIELD]['items'][key].update(ack=2)),('invented acknowledgement',lambda x:x[FIELD]['items'][key].update(ack=1)),('unattested resolved',lambda x:x[FIELD]['items'][key].update(status='resolved')),('unattested uncertainty',lambda x:x[FIELD]['items'][key].update(status='unknown')),('missing episode',lambda x:x[FIELD].update(items={})),('duplicate id',lambda x:x[FIELD]['items'].update({'["morale","other"]':{**episode,'scope':['other']}}))]
    for name,change in mutations:
        bad=copy.deepcopy(s);change(bad);reject(name,lambda:validator(bad))
    bad=copy.deepcopy(s);bad[FIELD]['items'][key]['ack']=1
    reject('live/storage divergence',lambda:validator(s,bad))
    reject('same-version pair',lambda:HistoricalAlerts(history.consumer,history.inputs[2],history.inputs[2]))
    reject('unknown provenance',lambda:HistoricalAlerts(history.consumer,b'unknown',history.inputs[2]))
    reject('unapproved consumer',lambda:HistoricalAlerts('other',*history.inputs[1:]))
    raw=json.dumps(s,ensure_ascii=False,separators=(',',':'))
    expected=json.dumps({k:v for k,v in s.items() if k!=FIELD},ensure_ascii=False,separators=(',',':'))
    require(h.raw(raw)==expected,'literal exact remaining bytes');passed.append('literal exact remaining bytes')
    # Reordering/whitespace outside the projected member must survive literally.
    reordered=dict(reversed(list(s.items())))
    literal=json.dumps(reordered,ensure_ascii=False,separators=(',', ': '))
    actual=h.raw(literal)
    require(actual!=expected and strict_load(actual)==strict_load(expected),'literal layout retained');passed.append('literal whitespace/order retained')
    require(h.raw(raw).encode()==expected.encode(),'UTF8 byte identity');passed.append('UTF8 byte identity')
    reject('duplicate root member',lambda:h.raw(raw[:-1]+',"alertEpisodes":'+json.dumps(s[FIELD])+'}'))
    nested=copy.deepcopy(s);nested['nested']={FIELD:{'preserve':1}};hn=validator(nested)
    require(hn.project(nested)['nested']==nested['nested'] and '"nested"' in hn.raw(json.dumps(nested)), 'nested homonym retained');passed.append('nested homonym retained')
    for name,change in [('wood',lambda x:x['regions']['r1'].update(wood=x['regions']['r1']['wood']+1)),('food',lambda x:x['regions']['r1'].update(food=x['regions']['r1']['food']+1)),('population',lambda x:x['regions']['r1'].update(pop=x['regions']['r1']['pop']+1)),('priorities',lambda x:x['priorities'].update(raccolta=3)),('previous registry',lambda x:x['observations']['samples'].update({'unapproved':1})),('ledger',lambda x:x['eventLab']['ledger'].update({'unapproved':{'status':'resolved'}})),('catalog',lambda x:x['unifiedCatalog']['events'][0].update(title='foreign change'))]:
        bad=copy.deepcopy(s);change(bad);hb=validator(bad)
        require(hb.project(bad)!=h.project(s),name+' operational differential retained');passed.append(name+' operational differential retained')
    reject('literal numeric normalization forbidden',lambda:h.raw(raw.replace('"day":'+str(s['day'])+',','"day":'+str(s['day'])+'.0,',1)))
    for name in ('technologyCatalog','rng','cohorts','knowledge'):
        bad=copy.deepcopy(s)
        # Whole-state comparisons retain every operational member, even one not
        # consulted by the alerts. This synthetic mutation is never a game fixture.
        bad[name]={'foreign_operational_change':True}
        hb=validator(bad);require(hb.project(bad)!=h.project(s),name+' retained');passed.append(name+' retained')
    # Lifecycle oracle: unknown retains all metadata; attested resolution closes;
    # terminal marker expires, recurrence gets a new identity, ack cannot reset.
    meta=s[FIELD];base_row=dict(key=key,family=episode['family'],scope=episode['scope'],severity=episode['severity'],cause=episode['cause'],facts=episode['facts'])
    unknown=reference(meta,[{**base_row,'status':'unknown'}],s['day']+1)
    require(unknown['items'][key]=={**episode,'status':'unknown'},'unknown continuity')
    active=reference(unknown,[{**base_row,'status':'active'}],s['day']+2)
    require(active['items'][key]['id']==episode['id'],'active continuity')
    resolved=reference(active,[{**base_row,'status':'resolved'}],s['day']+3)
    require(resolved['items'][key]['status']=='resolved','attested resolution')
    expired=reference(resolved,[{**base_row,'status':'resolved'}],s['day']+4)
    require(not expired['items'],'terminal expiration')
    recurrence=reference(expired,[{**base_row,'status':'active'}],s['day']+5)
    require(recurrence['items'][key]['id']>episode['id'] and recurrence['items'][key]['startDay']==s['day']+5,'new recurrence identity');passed.append('unknown/resolved/expiry/recurrence oracle')
    require(s==history.first[0],'input purity');passed.append('input purity')
    print('FIX03_CONTRACT '+json.dumps({'count':len(passed),'checks':passed}),flush=True)
    return True
