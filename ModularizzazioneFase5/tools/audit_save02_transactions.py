"""SAVE-02A: diagnostic matrix on real UI and authoritative IndexedDB."""
import json, traceback, os
FULL=os.environ.get('MIOCIV_SAVE02_FULL')=='1'
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
_, HTML=compile_html()
BASE="""async()=>{
const catalog=S.unifiedCatalog,tech=S.technologyCatalog;
S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=tech;S.origin.seen=true;S.speed=0;S.eventLab.enabled=false;
S.regions.r2.pop=20;S.regions.r2.civ=CivEngine.createState(20);
for(const r of [S.regions.r1,S.regions.r2]){r.ecology.deposits.sale={kind:'brine',stock:0,scoperto:true};CivEngine.ensure(r);}
for(const id of ['evaporazione-sale','affumicatura','essiccazione','fermentazione','depositi-dedicati'])TechnologyEngine.discover(id);
S.seedPolicyUnlocked=true;S.eventDone.push('sale-sapore-nuovo');S.settings.saltMeals=false;
S.workDirectives.production={method:'sole',priority:1};S.regions.r1.saltProduction={priority:3};
mainMenuHide();closeModal();MetricsEngine.capture();renderAll();if(!await saveAsync(true))throw Error('Fixture non persistita');
}"""
# projection reads from a supplied state, never a retained regional reference.
cases=[
('construction-global',"showDirective('costruzione')",'[data-internal-section="constructionPolicy"][data-internal-key="new"]:not([data-internal-region])','2',None,"s.workDirectives.constructionPolicy?.new??1",2),
('construction-regional',"showDirective('costruzione')",'[data-internal-section="constructionPolicy"][data-internal-key="new"][data-internal-region="r1"]','2',None,"s.regions.r1.civ.directiveOverrides.constructionPolicy?.new??null",2),
('maintenance',"showDirective('costruzione')",'[data-internal-section="constructionPolicy"][data-internal-key="maintenance"]:not([data-internal-region])','2',None,"s.workDirectives.constructionPolicy?.maintenance??0",2),
('salt-method',"showDirective('produzione')",'[data-production-setting="method"]:not([data-production-region])','fuoco',None,"s.workDirectives.production.method","fuoco"),
('salt-regional',"showDirective('produzione')",'[data-production-region="r1"][data-production-setting="priority"]','0',None,"s.regions.r1.saltProduction?.priority??null",0),
('salt-inherit',"showDirective('produzione')",'[data-production-region="r1"][data-production-setting="priority"]','inherit',None,"s.regions.r1.saltProduction?.priority??null",None),
('salt-meals',"showPolicies()",'#policySaltMeals','on',None,"s.settings.saltMeals",True),
('ration',"showPolicies()",'[data-ration]:not([data-ration="normale"])',None,None,"s.rationPolicy","@button"),
('wood',"showPolicies()",'#saveWoodAllocation',None,('#woodGeneral','production'),"s.settings.woodAllocation?.general??null","production"),
('preservation',"showPolicies()",'#saveFoodPreservation',None,('#preserve-meat','firePreserved'),"s.regions.r1.foodPreservation?.meat??null","firePreserved"),
('storage',"showPolicies()",'[data-storage-priority="0"][data-step="1"]',None,None,"s.regions.r1.storagePriorities","@changed"),
('seeds',"showPolicies()",'#saveSeedPolicy',None,('#policySeedPercent','25'),"s.settings.seedReserve?.percent??0",25),
]
results=[]
def require(condition,label):
    if not condition: raise AssertionError(label)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for name,setup,selector,value,pre,projection,expected in cases:
        for mode in ('success','delay','failure-retry'):
            row={'case':name,'mode':mode,'checks':[]};results.append(row)
            ctx=browser.new_context()
            try:
                page=ctx.new_page();page.set_default_timeout(10000);errors=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                ctx.route('**/*',lambda r:r.fulfill(body=HTML,content_type='text/html') if r.request.url=='http://127.0.0.1/audit' else r.abort())
                page.goto('http://127.0.0.1/audit',wait_until='commit')
                page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady&&!window.MioCivOperations?.status().busy;}catch(e){return false;}}',polling=100)
                g=page.frame(name='gameFrame')
                g.evaluate(BASE)
                if FULL:
                    pristine=disk_before_view=page.evaluate('async()=>JSON.parse(await MioCivSaveManager.exportPersistedAsync())')
                g.evaluate(setup)
                g.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
                if pre:g.locator(pre[0]).first.select_option(pre[1])
                page.wait_for_function('!MioCivOperations.status().busy')
                target=g.locator(selector).first
                target.wait_for(state='visible')
                wanted=target.get_attribute('data-ration') if expected=='@button' else expected
                expr='s=>('+projection+')'
                live=lambda:g.evaluate('('+expr+')(S)')
                disk=lambda:page.evaluate('async()=>JSON.parse(await MioCivSaveManager.exportPersistedAsync())')
                project=lambda obj:page.evaluate(expr,obj)
                revision=lambda:page.evaluate('MioCivSaveManager.status().authority.session.revision')
                if FULL:
                    # Fixture: registrare la mutazione di consultazione separatamente,
                    # poi fissare il punto di partenza del comando senza escludere campi.
                    observed=g.evaluate('JSON.parse(JSON.stringify(S))')
                    row['view_mutation']={'changed':observed!=pristine,
                        'technology_before':pristine.get('technologyProgress'),
                        'technology_after':observed.get('technologyProgress'),
                        'salt_before':{k:v.get('saltResearch') for k,v in pristine['regions'].items()},
                        'salt_after':{k:v.get('saltResearch') for k,v in observed['regions'].items()}}
                    require(not row['view_mutation']['changed'],'A10: apertura pannello modifica stato sintetico')
                    # Non salvare la consultazione: la revisione deve rimanere quella iniziale.
                    page.wait_for_function('!MioCivOperations.status().busy')
                old=live();raw_before=disk();rev=revision()
                require(project(raw_before)==old,'fixture RAM/IDB incoerente')
                def full_compare(a,b,label):
                    if not FULL:return
                    def diff(x,y,p=''):
                        if type(x)!=type(y):return [p or '/']
                        if isinstance(x,dict):return [q for k in sorted(x.keys()|y.keys()) for q in (diff(x[k],y[k],p+'/'+k) if k in x and k in y else [p+'/'+k])]
                        if isinstance(x,list):return ([p+'/length'] if len(x)!=len(y) else [])+[q for i,(u,v) in enumerate(zip(x,y)) for q in diff(u,v,p+'/'+str(i))]
                        return [] if x==y else [p or '/']
                    delta=diff(a,b)
                    row.setdefault('full_state',{})[label]=delta[:100]
                    require(not delta,label+': RAM/IDB divergenti '+str(delta[:30]))
                full_compare(raw_before,g.evaluate('JSON.parse(JSON.stringify(S))'),'before')
                require(wanted=='@changed' or old!=wanted,'fixture non modifica il valore')
                page.evaluate("""mode=>{
                  const b=MioCivSaveManager.backend();window.auditWrites=[];window.auditRelease=null;
                  MioCivSaveManager.useAsyncAdapter({read:k=>b.read(k),write:async(k,v)=>{
                    auditWrites.push(v);
                    if(mode==='failure-retry')throw new DOMException('SAVE02 quota fixture','QuotaExceededError');
                    if(mode==='delay')await new Promise(resolve=>{auditRelease=resolve;});
                    await b.write(k,v);
                  }});
                }""",mode)
                if value is None:target.click()
                else:target.select_option(value)
                page.wait_for_function('auditWrites.length>=1')
                if mode=='delay':
                    page.wait_for_function('typeof auditRelease==="function"')
                    require(live()==old,'pubblicazione anticipata RAM')
                    require(revision()==rev,'revisione anticipata')
                    # Direct authoritative backend read: public export is gated by active lease.
                    held=page.evaluate('async()=>JSON.parse(await MioCivSaveManager.backend().exportPersisted())')
                    require(project(held)==old,'scrittura anticipata IDB')
                    full_compare(raw_before,g.evaluate('JSON.parse(JSON.stringify(S))'),'delay_ram')
                    full_compare(raw_before,held,'delay_disk')
                    row['checks'].append('delay')
                    page.evaluate('auditRelease()')
                page.wait_for_function('!MioCivOperations.status().busy')
                if mode=='failure-retry':
                    require(page.evaluate('MioCivSaveManager.status().blocked'),'errore non segnalato')
                    require(live()==old,'stato RAM alterato dopo errore')
                    require(revision()==rev and project(disk())==old,'IDB alterato dopo errore')
                    full_compare(raw_before,g.evaluate('JSON.parse(JSON.stringify(S))'),'failure_ram')
                    full_compare(raw_before,disk(),'failure_disk')
                    row['checks'].append('failure')
                    candidate=page.evaluate('JSON.parse(auditWrites[0])')
                    require(g.evaluate('JSON.parse(SaveManager.emergency().raw)')==candidate,'candidata di emergenza diversa dalla scrittura fallita')
                    page.evaluate('MioCivSaveManager.useAsyncAdapter(null)')
                    g.locator('[data-save-retry]').click()
                    page.wait_for_function('!MioCivOperations.status().busy && !MioCivSaveManager.status().blocked')
                    recovered=disk()
                    def differences(a,b,path=''):
                        if type(a)!=type(b): return [path or '/']
                        if isinstance(a,dict):
                            return [p for k in sorted(a.keys()|b.keys()) for p in (differences(a[k],b[k],path+'/'+k) if k in a and k in b else [path+'/'+k])]
                        if isinstance(a,list):
                            return ([path+'/length'] if len(a)!=len(b) else [])+[p for i,(x,y) in enumerate(zip(a,b)) for p in differences(x,y,path+'/'+str(i))]
                        return [] if a==b else [path or '/']
                    delta=differences(candidate,recovered)
                    row['retry_diff_paths']=delta[:100]
                    require(not delta,'retry non coincide con candidata originale: '+str(delta[:30]))
                    row['checks'].append('retry')
                after=live();persisted=disk()
                require(after!=old if wanted=='@changed' else after==wanted, f'effetto inatteso: {old!r} -> {after!r}, atteso {wanted!r}')
                require(project(persisted)==after,'RAM/IDB divergenti')
                full_compare(persisted,g.evaluate('JSON.parse(JSON.stringify(S))'),'after')
                require(revision()==rev+1,'numero revisioni diverso da uno')
                require(page.evaluate('auditWrites.length')==1,'scritture comando duplicate')
                require(not errors,'errori JavaScript: '+str(errors))
                row['checks'].append('commit');row['status']='PASS'
            except Exception as e:
                row['status']='FAIL';row['error']=str(e);row['trace']=traceback.format_exc()
            finally:
                ctx.close()
                print(json.dumps(row,ensure_ascii=False),flush=True)
    browser.close()
out=Path(__file__).resolve().parents[1]/'reports'/('save02c-full-state.json' if FULL else 'save02-transactions.json')
out.parent.mkdir(exist_ok=True);out.write_text(json.dumps(results,ensure_ascii=False,indent=2))
print('SAVE02:',sum(r['status']=='PASS' for r in results),'/',len(results),'independent runs')
if any(r['status']!='PASS' for r in results):raise SystemExit(1)
