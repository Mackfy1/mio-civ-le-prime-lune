"""EFG pacchetto 2: testi Atlante, maturità, diari e diagnostica. Fixture dichiarate."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
import tempfile

_, html = compile_html()
file = tempfile.NamedTemporaryFile(suffix='.html')
file.write(html)
file.flush()
f = Path(file.name)
with sync_playwright() as pw:
 with pw.chromium.launch() as browser:
  page=browser.new_page()
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(f.as_uri())
  page.wait_for_function('''() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady;}catch(e){return false;}}''',timeout=20000)
  atlas=page.frame(name='atlasFrame')
  assert atlas.evaluate("""()=>{MioCivTecnologieStudio.mount(document.body.appendChild(document.createElement('div')));const t=MioCivTecnologieStudio.snapshot().technologies.find(x=>x.id==='prime-abitazioni');MioCivTecnologieStudio.select(t.id);return !!(t.researchIntro&&t.researchPractice&&t.researchMature&&document.querySelector('#technologyDetails').textContent.includes('Testo per la cronologia'));}""")
  game=page.frame(name='gameFrame')
  count=game.evaluate("""()=>{
 const check=(ok,message)=>{if(!ok)throw Error(message);passed++;};
 let passed=0;
 const catalog=S.unifiedCatalog,tech=S.technologyCatalog;
 S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=tech;
 S.origin.seen=true;mainMenuHide();closeModal();
 const P=ProjectCenter,id='prime-abitazioni',cfg=TechnologyEngine.progressive.configs[id],sheet=P.technologySheet(id);
 check(P.researchNarrative(id,null)===sheet.researchIntro,'osservazioni iniziali');
 check(P.researchNarrative(id,{paidProgress:.25})===sheet.researchPractice,'prime prove');
 check(P.researchNarrative(id,{paidProgress:cfg.threshold})===sheet.researchMature,'esperienza accumulata');
 S.technologyProgress={[id]:{discovered:true,discoveredDay:55},essiccazione:{discovered:true,discoveredDay:20},affumicatura:{discovered:true}};
 const entries=P.snapshot().acquired;check(entries.map(x=>x.day).join(',')==='20,55,','cronologia');
 check(P.discoveryCard(entries[0]).includes('Alba 20')&&!P.discoveryCard(entries[2]).includes('Alba'),'data assente');
 check(P.discoveryCard(entries[0]).includes(P.technologySheet('essiccazione').chronicle),'testo Atlante');
 const r=S.regions.r1;
 const trial=(day,env,outcome)=>({region:r,technology:'conservazione-alimenti',unreviewed:false,attempt:{
 technology:'conservazione-alimenti',status:'done',method:'sun',startedDay:day,environmentProfile:env,
 environmentSnapshot:{temperatureC:18,relativeHumidityPct:env==='wet'?81:25},
 actualDuration:7,sample:{category:'meat',quality:72,quantity:.75},cost:{food:.75,fiber:.2},outcome,
 resultCode:'CODICE_TECNICO',observations:outcome==='useful'?['essiccazione-useful']:['method-incompatible']
 }});
 const wet=trial(2,'wet','poor'),dry=trial(10,'dry','useful'),wet2=trial(18,'wet','poor'),dry2=trial(26,'dry','useful');
 S.settings.technical=false;S.devMode=true;
 check(!P.attemptDetails(wet,[wet]).includes('potrebbe'),'niente relazione senza confronti');
 check(P.attemptDetails(wet,[wet,dry]).includes('potrebbe'),'indizio ambientale');
 check(P.attemptDetails(wet,[wet,dry,wet2,dry2]).includes('gli esiti variano'),'osservazione ripetuta');
 const html=P.attemptDetails(wet,[wet,dry]);
 check(html.includes('Aria molto umida')&&html.includes('7 albe')&&html.includes('Fibre')&&html.includes('inadatto')&&!html.includes('CODICE_TECNICO'),'diario esaminato');
 const unseen={...wet,unreviewed:true};
 check(!P.attemptDetails(unseen,[wet,dry]).includes('inadatto'),'risultato riservato');
 S.devMode=false;S.settings.technical=true;
 check(P.attemptDetails(unseen).includes('CODICE_TECNICO'),'diagnostica tecnica indipendente');
 check(!P.weatherDescription({temperatureC:18}).includes('Vento'),'misure mancanti');
 check(directiveTechnicalRecord('costruzione',r).startsWith('<details'),'sezione tecnica chiusa');
 const before=JSON.stringify(S);P.researchNarrative(id,{});P.attemptDetails(wet,[wet,dry]);P.discoveryCard(entries[0]);
 check(JSON.stringify(S)===before,'consultazione non mutante');
 return passed;
}""")
  assert not errors,errors
  print(f'PASS Atlante e HTML file://, {count} controlli mirati EFG P2')
