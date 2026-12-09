#!/usr/bin/env python3
"""Read-only P045 regression acquisition; original P045 predicate unchanged."""
from pathlib import Path
import argparse,hashlib,json,os,subprocess,time
from playwright.sync_api import sync_playwright
from build import compile_html
from ui01_p05_2_fixture import replay_projection as memory_replay,raw_project,assert_legacy
ROOT=Path(__file__).resolve().parents[1]
arg=argparse.ArgumentParser();arg.add_argument('--out',required=True);OUT=Path(arg.parse_args().out);OUT.mkdir(parents=True,exist_ok=True)
READY='window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy'
errors=[];checks=[];captures={};comparisons=[]
def check(name,result):
    assert result,name
    checks.append(name);print('PASS RDIAG '+name,flush=True)
def sha(s):return hashlib.sha256(s.encode() if isinstance(s,str) else s).hexdigest()
def receive(msg,trace):
    if msg.text.startswith('__B32R_IDB__'):trace.append(json.loads(msg.text[len('__B32R_IDB__'):]))
TRACE = """(()=>{
  const tag='__B32R_IDB__';
  const p=IDBObjectStore.prototype, seen=new WeakSet();
  const emit=x=>{try{console.debug(tag+JSON.stringify(x))}catch(_){}};
  for(const method of ['put','add','delete','clear']){
    const original=p[method];
    p[method]=function(...args){
      const tx=this.transaction;
      const watch=tx.db.name==='MioCiv-Game-State'&&this.name==='snapshots';
      if(watch){
        const value=method==='put'||method==='add'?args[0]:null;
        const key=method==='put'||method==='add'?args[1]:args[0];
        emit({phase:'call',method,key:key??null,revision:value?.revision??null,
          day:value?.day??value?.lastPersistedDay??null,
          rawLength:typeof value?.raw==='string'?value.raw.length:null,
          stack:new Error().stack});
        if(!seen.has(tx)){
          seen.add(tx);
          for(const type of ['complete','abort','error'])tx.addEventListener(type,()=>emit({phase:type,error:tx.error?.name??null}),{once:true});
        }
      }
      return Reflect.apply(original,this,args);
    };
  }
})()"""
NATIVE = """()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('MioCiv-Game-State');
  req.onupgradeneeded=()=>{req.transaction.abort();reject(Error('missing existing database'))};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
    const db=req.result;
    try{
      const tx=db.transaction('snapshots','readonly'),s=tx.objectStore('snapshots'),out={};
      for(const k of ['current','previous','metadata']){
        const q=s.get(k);q.onsuccess=()=>{out[k]=q.result??null};
      }
      tx.oncomplete=()=>{db.close();resolve(out)};
      tx.onabort=tx.onerror=()=>{db.close();reject(tx.error??Error('native read failed'))};
    }catch(e){db.close();reject(e)}
  };
})"""

def capture(label,phase,g,p,trace):
    state=g.evaluate("""()=>({live:JSON.stringify(S),raw:SaveManager.readRaw(),rng:typeof p043rng==='undefined'?null:structuredClone(p043rng),backend:SaveManager.status().backend,blocked:SaveManager.status().blocked,day:S.day})""")
    native=p.evaluate(NATIVE);state['native']=native;state['revision']=native['metadata']['revision'];state['trace']=list(trace);trace.clear()
    check(label+' '+phase+' native authority matches raw',state['backend']=='indexedDB' and not state['blocked'] and native['current']['raw']==state['raw'])
    folder=OUT/label/phase;folder.mkdir(parents=True,exist_ok=True)
    for k in ('live','raw'):(folder/(k+'.json')).write_bytes(state[k].encode())
    (folder/'native.json').write_text(json.dumps(native,ensure_ascii=False),encoding='utf-8')
    (folder/'trace.json').write_text(json.dumps(state['trace'],ensure_ascii=False),encoding='utf-8')
    captures[label][phase]=state
    raw=json.loads(state['raw'])
    if label!='P04.4':assert_legacy(raw,initial=phase=='initial');assert_legacy(json.loads(state['live']),initial=phase=='initial')
    print('P052_RDIAG_CAPTURE '+json.dumps({'build':label,'phase':phase,'day':state['day'],'revision':state['revision'],'rawSha':sha(state['raw']),'liveSha':sha(state['live']),'previousSha':sha(native['previous']['raw']) if native['previous'] else None,'metadata':native['metadata'],'rng':state['rng'],'trace':state['trace'],'ledgerKeys':list(raw['eventLab']['ledger']),'liveRawExact':state['live']==state['raw']},ensure_ascii=False),flush=True)
def differences(a,b,path='$'):
    if type(a)!=type(b):return [{'path':path,'kind':'type','left':type(a).__name__,'right':type(b).__name__}]
    if isinstance(a,dict):
        out=[{'path':path+'/'+k,'kind':'missing-right'} for k in a.keys()-b.keys()]+[{'path':path+'/'+k,'kind':'missing-left'} for k in b.keys()-a.keys()]
        for k in sorted(a.keys()&b.keys()):out.extend(differences(a[k],b[k],path+'/'+k))
        return out
    if isinstance(a,list):
        out=[] if len(a)==len(b) else [{'path':path,'kind':'length','left':len(a),'right':len(b)}]
        for i,(x,y) in enumerate(zip(a,b)):out.extend(differences(x,y,path+'/'+str(i)))
        return out
    return [] if a==b else [{'path':path,'kind':'value','left':a,'right':b}]
def orders(a,b,path='$'):
    out=[]
    if isinstance(a,dict) and isinstance(b,dict):
        if list(a)!=list(b):out.append({'path':path,'left':list(a),'right':list(b)})
        for k in sorted(a.keys()&b.keys()):out.extend(orders(a[k],b[k],path+'/'+k))
    elif isinstance(a,list) and isinstance(b,list):
        for i,(x,y) in enumerate(zip(a,b)):out.extend(orders(x,y,path+'/'+str(i)))
    return out
# Locate JSON member spans without reserializing any surrounding data.
decoder=json.JSONDecoder()
def members(raw,start):
    assert raw[start]=='{';i=start+1;result={}
    while True:
        while raw[i].isspace():i+=1
        if raw[i]=='}':return result
        begin=i;k,j=decoder.raw_decode(raw,i);i=j
        while raw[i].isspace():i+=1
        assert raw[i]==':';i+=1
        while raw[i].isspace():i+=1
        v=i;_,end=decoder.raw_decode(raw,i);result[k]=(begin,v,end);i=end
        while raw[i].isspace():i+=1
        if raw[i]=='}':return result
        assert raw[i]==',';i+=1
def ledger_span(raw):
    _,v,_=members(raw,0)['eventLab']
    _,a,b=members(raw,v)['ledger'];return a,b
def ledger_order_only(a,b):
    # Diagnostic proof only: replace exactly one raw object with its counterpart,
    # after checking identical record bytes and keys; no gate or source is changed.
    x,y=ledger_span(a);u,v=ledger_span(b);ma=members(a,x);mb=members(b,u)
    same=set(ma)==set(mb) and all(a[ma[k][0]:ma[k][2]]==b[mb[k][0]:mb[k][2]] for k in ma)
    return same and a[:x]+b[u:v]+a[y:]==b
def compare(left,right,phase,field):
    a=captures[left][phase][field];b=captures[right][phase][field]
    if left=='P04.4':b=raw_project(b)
    x,y=json.loads(a),json.loads(b);sem=differences(x,y);order=orders(x,y)
    aa,bb=a.encode(),b.encode();i=next((i for i,(u,v) in enumerate(zip(aa,bb)) if u!=v),min(len(aa),len(bb)))
    item={'left':left,'right':right,'phase':phase,'field':field,'exact':aa==bb,'semanticEqual':not sem,'semanticPaths':sem,'keyOrder':order,'firstByteOffset':None if aa==bb else i,'leftSha':sha(a),'rightSha':sha(b),'bytes':[len(aa),len(bb)],'ledgerOnlyExactProof':ledger_order_only(a,b)}
    comparisons.append(item)
    print('P052_RDIAG_COMPARE '+json.dumps(item,ensure_ascii=False),flush=True)
    return item

def replay(browser,content,candidate,label,initial=None):
    context=browser.new_context(viewport={'width':1280,'height':720})
    context.add_init_script(TRACE)
    trace=[]
    context.on('console',lambda msg:receive(msg,trace))
    context.route('**/*',lambda r:r.fulfill(body=content,content_type='text/html') if r.request.url=='http://127.0.0.1/p043' else r.abort())
    page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
    page.goto('http://127.0.0.1/p043',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    g.evaluate('''async initial=>{pause();const cat={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)};S=normalizeSave(baseState('excel'));S.speed=0;S.origin.seen=true;S.origin.activated=true;S.unlocked.artigianato=true;S.unifiedCatalog=cat.events;S.technologyCatalog=cat.technologies;S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.morale=S.regions.r1.civ.morale=20;if(initial){S=initial;if(typeof NarrativeMemoryEngine!=='undefined')NarrativeMemoryEngine.migrate(S);}ui.selected='r1';mainMenuHide();closeModal();window.p043rng={seed:19,calls:0};Math.random=()=>{p043rng.seed=(Math.imul(p043rng.seed,1664525)+1013904223)>>>0;p043rng.calls++;return p043rng.seed/4294967296};if(!await saveAsync(true))throw Error('fixture save');renderAll()}''',initial)
    start=json.loads(g.evaluate('JSON.stringify(S)'));before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');rng=g.evaluate('p043rng')
    captures[label]={}
    capture(label,'initial',g,page,trace)
    if candidate:
        g.locator('[data-open="artigianato"]').first.click()
        g.locator('[data-directive-region="r1"] > summary').click()
        check('AR real profession controls expose summary in inhabited region',g.locator('[data-directive-region="r1"] .p043-craft-protection').count()==1)
        check('AR no duplicate title and shared craft icon',g.locator('#managementTitle .modal-kicker').count()==0 and g.locator('#managementTitle [data-category-icon="work"]').count()==1)
        check('AR confirmation is compact',g.evaluate("(()=>{const b=$('modalContent').querySelector('[data-close]');return b.getBoundingClientRect().width<$('modalContent').clientWidth*.6})()"))
        check('AR08 actual check-row height compact globally and locally',g.evaluate("[...$('modalContent').querySelectorAll('[data-unified-directive=artigianato] label.check-row')].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height<=42)"))
        check('AR09 regional explanation simplified, priority and inheritance legend kept',g.evaluate("(()=>{const t=$('modalContent').innerText;return t.includes('Priorità effettiva della professione')&&t.includes('segue la direttiva generale')&&!t.includes('Ogni voce Generale segue dinamicamente')&&!t.includes('Le eccezioni lavorative si modificano')})()"))
        g.locator('[data-directive-region="r1"] [data-p04-target="protection"]').click()
        check('PR06 two links actually side by side at desktop width',g.evaluate("(()=>{const es=[...document.querySelectorAll('.p043-related-links>button')],a=es[0].getBoundingClientRect(),b=es[1].getBoundingClientRect();return Math.abs(a.top-b.top)<1&&a.right<=b.left&&a.width+b.width<es[0].parentElement.clientWidth})()"))
        check('PR07 correct distinct shared icons',g.locator('.p043-related-links [data-p04-target="infra"] [data-category-icon="housing"]').count()==1 and g.locator('.p043-related-links [data-p04-target="maintenance"] [data-category-icon="work"]').count()==1)
        check('AR real link preserves protection territory',g.evaluate("NavigationRouter.current.key==='community:protection:r1'"))
        g.locator('#navigationBack').click()
        check('AR Back restores directive and open territory',g.evaluate("NavigationRouter.current.key==='directive:artigianato'&&$('modalContent').querySelector('[data-directive-region=\"r1\"]').open"))
        g.locator('#closeModal').click()
        check('AR full consultation preserves live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p043rng')==rng)
        g.locator('#communityBtn').click()
        for area in ['nutrition','health','protection']:
            g.locator('.p04-tabs [data-p04-target="'+area+'"]').click()
            check('P043 real navigation '+area,g.evaluate('NavigationRouter.current.key')=='community:'+area+':global')
            check('P043 compact title and canonical icon '+area,g.locator('#managementTitle h2 .mc-category-icon').count()==1)
            g.locator('#p04-territory').select_option('r1')
            check('P043 local route '+area,g.evaluate('NavigationRouter.current.key')=='community:'+area+':r1')
            g.locator('#navigationBack').click()
            check('P043 Back restores scope '+area,g.locator('#p04-territory').input_value()=='global')
        g.locator('.p04-tabs [data-p04-target="nutrition"]').click();g.locator('#p04-territory').select_option('r1')
        g.locator('#p04-meal-numbers > summary').click();g.locator('[data-p04-target="food"]').click()
        check('P043 food stock remains separate',g.evaluate("NavigationRouter.current.key==='info:food:r1'"))
        g.locator('#navigationBack').click()
        check('P043 Back restores nutrition context and detail',g.evaluate("NavigationRouter.current.key==='community:nutrition:r1'&&$('p04-meal-numbers').open"))
        g.locator('[data-p04-target="policies"]').click()
        check('P043 canonical policies retains requested food region',g.evaluate("NavigationRouter.current.key==='policies'&&ui.foodPreservationRegion==='r1'"))
        g.locator('#navigationBack').click()
        check('P043 policy Back restores nutrition detail',g.evaluate("NavigationRouter.current.key==='community:nutrition:r1'&&$('p04-meal-numbers').open"))
        g.locator('.p04-tabs [data-p04-target="protection"]').click();g.locator('#p04-heating > summary').click();g.locator('[data-p04-target="maintenance"]').click()
        check('P043 maintenance canonical context',g.evaluate("NavigationRouter.current.key==='infrastructure:maintenance:r1'"))
        g.locator('#navigationBack').click()
        check('P043 Back restores protection detail',g.evaluate("NavigationRouter.current.key==='community:protection:r1'&&$('p04-heating').open"))
        g.locator('#closeModal').click()
        check('P043 consultation pure full live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p043rng')==rng)
        g.locator('#communityBtn').click()
        g.locator('[data-ui-section="population"]').click()
        check('P044 equivalent population card opens new demography',g.evaluate("NavigationRouter.current.key==='info:population'") and g.locator('.p044-pyramid').count()==1)
        g.locator('#navigationBack').click()
        for area,global_key in [('demography','info:population'),('spirit','info:morale'),('skills','community:skills:global'),('capacity','community:capacity:global')]:
            g.locator('.p04-tabs [data-p04-target="'+area+'"]').click()
            check('P044 real global navigation '+area,g.evaluate('NavigationRouter.current.key')==global_key and g.locator('#managementTitle h2 .mc-category-icon').count()==1)
            g.locator('#p04-territory').select_option('r1')
            check('P044 real local navigation '+area,g.evaluate('NavigationRouter.current.key')=='community:'+area+':r1')
            if area=='demography':
                g.locator('#p04-population-history > summary').click()
                g.locator('[data-p04-target="population-history"]').click()
                check('P044 history loaded only by real click',g.locator('[data-p04-target="population-history"]').count()==0 and 'Nessun censimento finale' in g.locator('#p044-history').inner_text())
                g.locator('#p04-population-compare > summary').click()
                check('P044 disclosures independent',g.locator('#p04-population-history').evaluate('(e)=>e.open') and g.locator('#p04-population-compare').evaluate('(e)=>e.open'))
            if area=='skills':
                g.locator('#p04-skill-manualita > summary').click()
                check('P044 ordinary DEV cannot bypass reader skill visibility',g.locator('.p044-skill pre').count()==0 and g.locator('.p044-skill h4',has_text='Manualità').count()==1)
                g.locator('#p04-skill-manualita [data-p04-target="work"]').click()
                check('P044 existing operational work preserved',g.evaluate("NavigationRouter.current.key==='work:r1'"))
                g.locator('#navigationBack').click()
                check('P044 skill context and disclosure restored',g.evaluate("NavigationRouter.current.key==='community:skills:r1'&&$('p04-skill-manualita').open"))
            if area=='capacity':
                g.locator('#p04-capacity-directives > summary').click()
                g.locator('[data-p04-target="directive"][data-p04-focus="raccolta"]').click()
                check('P044 canonical directive linked',g.evaluate("NavigationRouter.current.key==='directive:raccolta'"))
                g.locator('#navigationBack').click()
                check('P044 Back restores capacity directives',g.evaluate("NavigationRouter.current.key==='community:capacity:r1'&&$('p04-capacity-directives').open"))
            g.locator('#navigationBack').click()
            check('P044 Back restores global scope '+area,g.locator('#p04-territory').input_value()=='global')
        g.locator('#closeModal').click()
        g.evaluate("showInfo('population')")
        check('P044 old population command routes to new view',g.evaluate("NavigationRouter.current.key==='info:population'") and g.locator('.p044-pyramid').count()==1)
        g.locator('#closeModal').click();g.evaluate("showInfo('morale')")
        check('P044 old morale command routes to new view',g.evaluate("NavigationRouter.current.key==='info:morale'") and g.locator('#p04-territory').count()==1)
        g.locator('#closeModal').click()
        check('P044 four views preserve literal full live raw RNG',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('p043rng')==rng)

    capture(label,'pre-tick',g,page,trace)
    snapshots=[]
    for i in range(3):
        day=g.evaluate('S.day');g.evaluate('async()=>await tickAsync()')
        check(('candidate' if candidate else 'P04.2')+' actual ordinary dawn',g.evaluate('S.day')==day+1)
        snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()'),g.evaluate('p043rng')))
        capture(label,'tick-'+str(i+1),g,page,trace)
    expected=g.evaluate('JSON.stringify(S)');saved=g.evaluate('SaveManager.readRaw()')
    page.reload(wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    capture(label,'reload',g,page,trace)
    if json.loads(g.evaluate('JSON.stringify(S)'))!=json.loads(expected):
        def delta(a,b,path=''):
            if isinstance(a,dict) and isinstance(b,dict):return sum((delta(a.get(k),b.get(k),path+'/'+k) for k in a.keys()|b.keys()),[])
            if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):return sum((delta(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
            return [] if a==b else [(path,a,b)]
        print('RELOAD_DELTA',delta(json.loads(expected),json.loads(g.evaluate('JSON.stringify(S)')))[:8],flush=True)
    check(('candidate' if candidate else 'P04.2')+' complete IndexedDB reload',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and json.loads(g.evaluate('SaveManager.readRaw()'))==json.loads(saved))
    snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()')))
    page.close();page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1/p043',wait_until='commit');page.wait_for_function(READY);g=page.frame(name='gameFrame')
    capture(label,'reopen',g,page,trace)
    check(('candidate' if candidate else 'P04.2')+' complete close and reopen',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(expected) and json.loads(g.evaluate('SaveManager.readRaw()'))==json.loads(saved))
    snapshots.append((g.evaluate('JSON.stringify(S)'),g.evaluate('SaveManager.readRaw()')))
    context.close();return start,snapshots


started=time.perf_counter()
try:
    m,html=compile_html()
    check('R01 fixed artifact strict identity',html==(ROOT/m['output']).read_bytes() and len(html)==3996080 and sha(html)==m['release_sha256']=='97bd1395f57153a004abd92739c99c52208f0aa53d27e79174614c4af487dcfa')
    old=(ROOT/'dist/MioCiv_UI01_P04_4_FINAL_POLISH_01_CANDIDATO.html').read_bytes()
    b2=(ROOT/'dist/MioCiv_UI01_P05_2_B2_3_A_CANDIDATO.html').read_bytes()
    check('R02 pinned P04.4 and B2',sha(old)=='34745a2c8abd7432706d0a1d75b4b427c68e82c3b5d0c50c760b95d3245af5c5' and sha(b2)=='7a8efb6884b15c2e04c783323db3d3a5959f8539bacfeba4b12af2ad06923e2e')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        a=replay(browser,old,False,'P04.4')
        b=replay(browser,b2,True,'B2',a[0])
        c=replay(browser,html,True,'B2FIX',a[0])
        browser.close()
    original={'P04.4_vs_B2':a==memory_replay(b,literal_rows=True),'P04.4_vs_B2FIX':a==memory_replay(c,literal_rows=True)}
    print('P052_RDIAG_ORIGINAL '+json.dumps(original),flush=True)
    check('R01 original P045 comparison control PASS and candidate FAIL reproduced',original=={'P04.4_vs_B2':True,'P04.4_vs_B2FIX':False})
    phases=['initial','pre-tick','tick-1','tick-2','tick-3','reload','reopen']
    for left,right in [('P04.4','B2'),('P04.4','B2FIX'),('B2','B2FIX')]:
        for phase in phases:
            for field in ('live','raw'):compare(left,right,phase,field)
    check('R03-R07 all 21 capture sets and 42 comparisons acquired',all(set(captures[k])==set(phases) for k in ('P04.4','B2','B2FIX')) and len(comparisons)==42)
    check('no page errors',not errors)
finally:
    summary={'checks':len(checks),'comparisons':len(comparisons),'captures':sum(len(v) for v in captures.values()),'errors':errors,'elapsedSeconds':time.perf_counter()-started,'original':locals().get('original'),'firstDivergence':next((x for x in comparisons if x['left']=='P04.4' and x['right']=='B2FIX' and not x['exact']),None),'R08':'pending review; no gate adjustment authorized'}
    (OUT/'report.json').write_text(json.dumps({'summary':summary,'comparisons':comparisons,'checks':checks},ensure_ascii=False,indent=2),encoding='utf-8')
    print('P052_RDIAG_SUMMARY '+json.dumps(summary,ensure_ascii=False),flush=True)
print('P052_RDIAG_ACQUIRED — cumulative remains FAIL; R08 review pending',flush=True)
