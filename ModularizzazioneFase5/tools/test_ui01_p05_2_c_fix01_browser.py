#!/usr/bin/env python3
"""FIX-01 F01–F03/F07–F11: actual assembled file:// UI and original save copies.
No backfill, invented events or natural campaign. Performance measured separately.
"""
import json,os,hashlib,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
ROOT=Path(__file__).resolve().parents[1]
E=Path(os.environ['P052_FIX01_EVIDENCE'])
m,html=compile_html();assert html==(ROOT/m['output']).read_bytes()
assert hashlib.sha256(html).hexdigest()==m['release_sha256']
checks=[];errors=[];geometry=[]
def check(name,value):
 assert value,name
 checks.append(name)
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 context=browser.new_context(viewport={'width':1280,'height':800});page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 def ready():
  page.wait_for_function('window.MioCivShell?.status().gameReady && window.MioCivShell.status().editorReady && !window.MioCivOperations.status().busy')
  return page.frame(name='gameFrame')
 page.goto((ROOT/m['output']).as_uri(),wait_until='commit');g=ready()
 before=g.evaluate('()=>({live:S.narrativeMemories,raw:JSON.parse(SaveManager.readRaw()).narrativeMemories,dev:S.devMode,synthetic:S.testScenario?.synthetic})')
 check('authentic ordinary initialization produces exactly one foundation',len(before['live']['fundamental'])==1 and before['live']==before['raw'] and not before.get('dev') and not before.get('synthetic'))
 page.reload(wait_until='commit');g=ready()
 check('foundation persists exactly after actual reload',g.evaluate('S.narrativeMemories')==before['live'])
 manual=json.loads((E/'inputs/manual-day61.json').read_text());legacy=json.loads((E/'inputs/legacy-day10.json').read_text())
 for name,data in [('legacy',legacy),('manual',manual)]:
  assert g.evaluate('x=>GameInitialization.importGame(x)',data)
  g.evaluate('pause(false);mainMenuHide();ui.modal=null;document.getElementById("overlay").hidden=true;PauseCoordinator.cancelResume();ui.tab="cronaca";renderRight()')
  mem=g.evaluate('S.narrativeMemories')
  if name=='legacy':
   check('legacy empty is canonical absence, not renderer loss',mem['recent']==[] and mem['fundamental']==[] and mem['startedDay']==legacy['day'])
  else:check('manual source historical memory unchanged on import',mem==data['narrativeMemories'])
  g.locator('[data-memory-archive]').click()
  if name=='legacy':
   check('empty archive message distinct from filtered zero', 'Nessun racconto fondamentale' in g.locator('.memory-archive').inner_text() and 'corrisponde ai filtri' not in g.locator('.memory-archive').inner_text())
   check('legacy provenance explicit without invented history','inizia all’alba 10' in g.locator('.memory-archive').inner_text())
  else:check('manual four memories all visible',g.locator('#modalContent [data-memory-id]').count()==4)
  g.locator('.modal').screenshot(path=str(E/('archive-'+name+'.png')))
  g.locator('#closeModal').click()
  # The sidebar archive button must retain contrast on the dark panel.
  colors=g.locator('[data-memory-archive]').evaluate('e=>({fg:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderColor})')
  def luminance(rgb):
   import re
   vals=[int(x)/255 for x in re.findall(r'\d+',rgb)[:3]]
   vals=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in vals]
   return sum(a*b for a,b in zip(vals,[.2126,.7152,.0722]))
  ratio=(max(luminance(colors['fg']),luminance(colors['bg']))+.05)/(min(luminance(colors['fg']),luminance(colors['bg']))+.05)
  check(name+' archive button contrast >=4.5',ratio>=4.5)
 # Actual visible professions, no artificial knowledge unlock.
 kinds=g.evaluate('allowedActions()');geometry=[]
 for width in [1280,900]:
  page.set_viewport_size({'width':width,'height':800})
  for kind in kinds:
   g.evaluate('k=>showUnifiedDirective(k)',kind)
   panel=g.locator('[data-unified-directive]');check('directive '+kind+' visible '+str(width),panel.count()==1)
   for summary in panel.locator('details[data-directive-region]>summary').all():summary.click()
   dims=panel.evaluate('e=>({width:e.getBoundingClientRect().width,scroll:e.scrollWidth,client:e.clientWidth,rows:[...e.querySelectorAll(".directive-grid,.check-row,.craft-line")].map(n=>({width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,selects:[...n.querySelectorAll("select")].map(s=>({width:s.getBoundingClientRect().width,height:s.getBoundingClientRect().height}))}))})')
   check('directive '+kind+' no overflow '+str(width),dims['scroll']<=dims['client']+1)
   check('directive '+kind+' bounded rows '+str(width),all(x['width']<=541 for x in dims['rows']))
   geometry.append({'kind':kind,'viewport':width,**dims})
   if kind=='raccolta':g.locator('.modal').screenshot(path=str(E/('directive-raccolta-'+str(width)+'.png')))
   g.locator('#closeModal').click()
 # Genuine priority edit through original handler/transaction, then reload.
 g.evaluate('showUnifiedDirective("raccolta")')
 select=g.locator('[data-harvest]').first;key=select.get_attribute('data-harvest');old=select.input_value();new='2' if old!='2' else '3';select.select_option(new)
 g.wait_for_function('x=>!Operations.status().busy && String(S.harvest[x.key])===x.value',arg={'key':key,'value':new})
 g.locator('details[data-directive-region]>summary').first.click()
 local=g.locator('[data-local-kind="harvest"]').first;rid=local.get_attribute('data-local-region');lkey=local.get_attribute('data-local-key');local.select_option('2')
 g.wait_for_function('x=>!Operations.status().busy && localOverrides(x.rid)?.harvest?.[x.key]===2',arg={'rid':rid,'key':lkey})
 check('regional override uses canonical transaction',g.evaluate('x=>JSON.parse(SaveManager.readRaw()).regions[x.rid].local.harvest[x.key]===2',{'rid':rid,'key':lkey}))
 g.locator('button[data-close]').filter(has_text='Conferma').click()
 check('priority committed by original handler',g.evaluate('x=>String(JSON.parse(SaveManager.readRaw()).harvest[x.key])===x.value',{'key':key,'value':new}))
 page.reload(wait_until='commit');g=ready()
 check('confirmed priority persists after reload',g.evaluate('x=>String(S.harvest[x.key])===x.value',{'key':key,'value':new}))
 check('regional override persists after reload',g.evaluate('x=>localOverrides(x.rid)?.harvest?.[x.key]===2',{'rid':rid,'key':lkey}))
 check('no page errors',not errors)
 browser.close()
(E/'fix01-browser.json').write_text(json.dumps({'status':'PASS','checks':checks,'pageErrors':errors,'geometry':geometry,'scope':'authentic foundation; real user day61 copy, historical legacy10; visible professions only; no advanced manual save'},indent=2,ensure_ascii=False)+'\n')
print('P052_C_FIX01_BROWSER_PASS',len(checks))
