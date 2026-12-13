"""P05.3 polish: presentation-only comparison against approved 3773a611; no dawns."""
import os,json,ast,hashlib,time,traceback,subprocess,argparse
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
R=Path(__file__).resolve().parents[1];E=Path(os.environ['P053_POLISH_EVIDENCE']);E.mkdir(exist_ok=True,parents=True)
m,data=compile_html();assert data==(R/m['output']).read_bytes()
oldhtml=R/'dist/MioCiv_UI01_P05_3_FIX01_CANDIDATO.html';assert hashlib.sha256(oldhtml.read_bytes()).hexdigest()=='d41eb082e9ce7cf150991d60c7336b6bcb3a64a49d2cb79d58febcf64bf25328'
parser=argparse.ArgumentParser();parser.add_argument('--resume-report',type=Path);args=parser.parse_args()
reused=[];prior=None
if args.resume_report:
 prior=json.loads(args.resume_report.read_text())
 assert prior['candidate']=='09cf9c6d6f0f8b539605831580117e7bb6d5fbbdd376149d3cf9e8c8add80dc3' and len(prior['checks'])==12 and not prior['pageErrors'], 'Ricevute precedenti non valide'
 reused=[n for n in prior['checks'] if 'UX06/07/09' not in n and 'UX11' not in n]
 assert len(reused)==10
checks=[];measurements=[];errors=[];start=time.monotonic()
def save(): (E/'results.json').write_text(json.dumps({'checks':checks,'reused':reused,'measurements':measurements,'pageErrors':errors,'seconds':time.monotonic()-start,'candidate':m['release_sha256'],'fixture':'synthetic, canonical engines; zero dawns'},indent=2,ensure_ascii=False)+'\n')
def check(n,x):
 if not x:save();raise AssertionError(n)
 checks.append(n);print('PASS',n,flush=True);save()
# Canonical fixture from existing suite, without repeating its functional checks.
suite=(R/'tools/test_ui01_p05_3_alerts_browser.py').read_text(encoding='utf-8');initial=next(x.args[0].value for x in ast.walk(ast.parse(suite)) if isinstance(x,ast.Call) and isinstance(x.func,ast.Attribute) and x.func.attr=='evaluate' and x.args and isinstance(x.args[0],ast.Constant) and isinstance(x.args[0].value,str) and 'const n=baseState(' in x.args[0].value)
FIXTURE='''async()=>Operations.async('polish-initialization',async lease=>{
 const n=structuredClone(S);n.morale=20;
 GameInitialization.withCandidate(n,()=>{const r=n.regions.r1;r.food=CivEngine.ration(CivEngine.read(r))*2;r.medicinal=0;HealthEngine.add(r,'grave','fixture UI polish');});
 n.alertEpisodes=AlertEpisodes.reconcile(n).metadata;
 if(!await SaveManager.commitAsync(n,'inizializzazione',undefined,lease))throw Error('Polish fixture initialization');S=n;ui.tab='avvisi';ui.alertSeverity='all';renderAll();
})'''
METRICS='''()=>{
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 const textFits=e=>{const box=e.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);return [...r.getClientRects()].every(t=>t.left>=box.left-.5&&t.right<=box.right+.5&&t.top>=box.top-.5&&t.bottom<=box.bottom+.5)};
 const style=e=>{const c=getComputedStyle(e);return {background:c.backgroundColor,color:c.color,fontSize:parseFloat(c.fontSize),fontFamily:c.fontFamily,border:c.borderColor,borderRadius:c.borderRadius,outline:c.outlineStyle,outlineWidth:c.outlineWidth,shadow:c.boxShadow,display:c.display}};
 const buttons=[...document.querySelectorAll('[data-alert-filter]')],card=document.querySelector('.mc-alert'),actions=card.querySelector('.mc-alert-actions');
 const ratio=(a,b)=>{const lum=s=>{const v=s.match(/[\\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722},x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const counter=document.querySelector('.mc-alert-consultation-counts>span'),date=card.querySelector('.mc-alert-observed'),description=card.querySelector('.mc-alert-description');
 return {panel:rect($('rightPanel')),feed:{...rect($('feed')),scrollWidth:$('feed').scrollWidth,clientWidth:$('feed').clientWidth,scrollHeight:$('feed').scrollHeight},documentOverflow:document.documentElement.scrollWidth>innerWidth+1,filter:rect(document.querySelector('.mc-alert-filter')),buttons:buttons.map(e=>({key:e.dataset.alertFilter,pressed:e.getAttribute('aria-pressed'),rect:rect(e),style:style(e),labelFits:!e.querySelector('.mc-alert-filter-label')||e.querySelector('.mc-alert-filter-label').scrollWidth<=e.querySelector('.mc-alert-filter-label').clientWidth+1})),actions:{rect:rect(actions),buttons:[...actions.querySelectorAll('button')].map(e=>({rect:rect(e),style:style(e),className:e.className,textFits:textFits(e)}))},title:style(card.querySelector('strong')),description:description?style(description):style(card.querySelector('details>p')),headerStructured:!!card.querySelector('.mc-alert-level')&&!!card.querySelector('.mc-alert-territory')&&!!card.querySelector('.mc-alert-consultation'),counterContrast:counter?ratio(getComputedStyle(counter).color,getComputedStyle(counter).backgroundColor):null,dateContrast:date?ratio(getComputedStyle(date).color,getComputedStyle(card).backgroundColor):null,symbols:[...document.querySelectorAll('.mc-alert-level-symbol')].map(x=>x.textContent),colors:[...document.querySelectorAll('.mc-alert')].map(x=>({level:x.className,accent:getComputedStyle(x).borderLeftColor})),semantics:AlertEpisodes.current().map(x=>({key:x.key,title:x.title,text:x.text,severity:x.severity,route:x.route,seen:x.seen,episode:x.episode})),day:S.day};
}'''
# No product changes outside CSS and markup(). Git on Windows is used only for the static proof.
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True);old_semantics=None
 try:
  reference=R/'dist/MioCiv_UI01_P05_3_FINAL_POLISH_01_CANDIDATO.html' if args.resume_report else oldhtml
  if args.resume_report:assert hashlib.sha256(reference.read_bytes()).hexdigest()==prior['candidate']
  for build,path in [('before',reference),('after',R/m['output'])]:
   ctx=browser.new_context(viewport={'width':1366,'height':800});page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
   page.goto(path.as_uri(),wait_until='commit');page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !window.MioCivOperations.status().busy');g=page.frame(name='gameFrame');g.evaluate(initial);g.evaluate(FIXTURE)
   before=g.evaluate('JSON.stringify(S)');raw=g.evaluate('SaveManager.readRaw()');day=g.evaluate('S.day')
   for width,height in [(1366,800),(1280,720),(1024,768)]:
    page.set_viewport_size({'width':width,'height':height});g.evaluate("()=>{ShellLayout.reveal('right');ui.alertSeverity='all';renderRight();document.querySelectorAll('.mc-alert details').forEach(e=>e.open=false)}")
    g.locator('.mc-alert summary').first.click();v=g.evaluate(METRICS);v.update(build=build,viewport=[width,height]);measurements.append(v);save()
    if build=='before':
     if old_semantics is None:old_semantics=v['semantics']
    else:
     prefix=str(width)+'x'+str(height)
     if not args.resume_report or width==1024:
      check(prefix+' UX01–03 themed uniform 2x2 filters and selected state',len(v['buttons'])==4 and abs(v['buttons'][0]['rect']['y']-v['buttons'][1]['rect']['y'])<1 and abs(v['buttons'][2]['rect']['y']-v['buttons'][3]['rect']['y'])<1 and v['buttons'][2]['rect']['y']>v['buttons'][0]['rect']['y'] and max(x['rect']['w'] for x in v['buttons'])-min(x['rect']['w'] for x in v['buttons'])<=1 and all(32<=x['rect']['h']<=40 and x['style']['background']!='rgba(0, 0, 0, 0)' and x['labelFits'] for x in v['buttons']) and v['buttons'][0]['style']['shadow']!='none' and v['buttons'][0]['style']['background']!=v['buttons'][1]['style']['background'])
      check(prefix+' UX04/12 severity has distinct symbols, text and chromatic accents',len(set(v['symbols']))==3 and len(set(x['accent'] for x in v['colors']))==3)
      check(prefix+' UX05/08/10 secondary counters, header and date readable',v['counterContrast']>=4.5 and v['dateContrast']>=4.5 and v['headerStructured'])
     check(prefix+' UX06/07/09 canonical action buttons in one compact row',len(v['actions']['buttons'])==2 and all('btn-' in x['className'] and x['style']['borderRadius']=='4px' and 32<=x['rect']['h']<=40 for x in v['actions']['buttons']) and abs(v['actions']['buttons'][0]['rect']['y']-v['actions']['buttons'][1]['rect']['y'])<1 and abs(v['actions']['buttons'][0]['rect']['h']-v['actions']['buttons'][1]['rect']['h'])<1 and all(x['textFits'] for x in v['actions']['buttons']) and v['actions']['buttons'][0]['rect']['right']<=v['actions']['buttons'][1]['rect']['x'])
     check(prefix+' UX11 narrative typography and bounded panel',v['title']['fontSize']>v['description']['fontSize']>=12 and 'Georgia' in v['title']['fontFamily'] and not v['documentOverflow'] and v['feed']['scrollWidth']<=v['feed']['clientWidth']+1)
     if not args.resume_report or width!=1366:
      check(prefix+' alert data, counts, lifecycle and routes match approved candidate',v['semantics']==old_semantics)
      # Actual nested click and keyboard focus; rendering/UI only, no game mutation.
      g.locator('[data-alert-filter="critical"] .mc-alert-filter-count').click();check(prefix+' filter nested click and accessible selected state',g.locator('[data-alert-filter="critical"]').get_attribute('aria-pressed')=='true')
      g.locator('[data-alert-filter="all"]').click();g.locator('[data-alert-filter="all"]').focus();page.keyboard.press('Tab')
      check(prefix+' focus-visible distinct from selection',g.evaluate('''()=>{const e=document.activeElement,c=getComputedStyle(e);return e.matches('[data-alert-filter]')&&e.matches(':focus-visible')&&parseFloat(c.outlineWidth)>=2&&c.outlineStyle!=='none'}'''))
     if not g.locator('.mc-alert details').first.evaluate('(e)=>e.open'):g.locator('.mc-alert summary').first.click()
    g.evaluate("()=>{$('feed').scrollTop=0}");g.locator('#rightPanel').screenshot(path=str(E/(build+'-'+str(width)+'x'+str(height)+'.png')))
    g.locator('.mc-alert-actions').first.screenshot(path=str(E/(build+'-actions-'+str(width)+'x'+str(height)+'.png')))
   if build!='before' or not args.resume_report:check(build+' UI interaction is pure, raw storage and day unchanged',g.evaluate('JSON.stringify(S)')==before and g.evaluate('SaveManager.readRaw()')==raw and g.evaluate('S.day')==day)
   ctx.close()
  check('zero uncaught JavaScript errors',not errors);save()
 except Exception:
  (E/'failure.txt').write_text(traceback.format_exc(),encoding='utf-8');save();raise
 finally:browser.close()
print('PASS P05.3 FINAL-POLISH-01',len(checks),'targeted checks; zero dawns',flush=True)
