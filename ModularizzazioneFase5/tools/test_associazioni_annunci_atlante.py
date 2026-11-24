"""Contratto semantico e sincronizzazione soltanto; nessuna partita simulata."""
from playwright.sync_api import sync_playwright
from build import compile_html
import subprocess
from pathlib import Path

subprocess.run(["node","-e","\nconst fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');\nconst s=fs.readFileSync('ModularizzazioneFase5/src/atlante/061-part.jsfrag','utf8');\nconst source=s.slice(s.indexOf('function linkedEvents('),s.indexOf('function renderDetails('));\nlet events=[];const f=vm.runInNewContext(source+';linkedEvents',{window:{AtlasStudioTechnologyBridge:{events:()=>events}}});\nconst condition={op:'state.check',param:'civ.tecnologia_conosciuta',compare:'eq',value:true,context:'prime-abitazioni'};\nconst event={id:'test-announcement',title:'Test',delivery:'discovery',conditions:[condition],choices:[]};\nevents=[event];a.equal(f('prime-abitazioni').length,1);a.equal(f('prime-abitazioni')[0].roles[0],'Annuncio della scoperta già acquisita');\nfor(const patch of [{op:'other'},{param:'civ.ricerca_apribile'},{compare:'ne'},{value:false},{value:1},{context:'ripari-durevoli'}]){events=[{...event,conditions:[{...condition,...patch}]}];a.equal(f('prime-abitazioni').length,0);}\nfor(const delivery of ['decision','chronicle']){events=[{...event,delivery}];a.equal(f('prime-abitazioni').length,0);}\nevents=[{...event,conditions:[]}];a.equal(f('prime-abitazioni').length,0);\nevents=[{...event,conditions:[condition,condition],choices:[{id:'same',label:'Same',actions:[{op:'technology.experiment.unlock',technology:'prime-abitazioni'}]}]}];const linked=f('prime-abitazioni');a.equal(linked.length,1);a.equal(linked[0].roles.length,1);a.equal(linked[0].choices.length,1);\nconsole.log('PASS contratto annunci: positivo, 9 negativi, nessuna duplicazione');\n"],cwd=Path(__file__).resolve().parents[2],check=True)

_, html = compile_html()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(status=200, content_type='text/html; charset=utf-8', body=html)
               if route.request.url.startswith('http://127.0.0.1:') else route.abort())
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:8765/contract.html', wait_until='commit')
    page.wait_for_function('() => {try{const s=window.MioCivShell?.status();return s?.gameReady&&s?.editorReady;}catch(e){return false;}}', polling=100)
    result = page.evaluate("""() => {
 const atlas=document.getElementById('atlasFrame').contentWindow,doc=atlas.document,pack=MioCivShell.exportProject();
 const check=(v,m)=>{if(!v)throw Error(m);};check(pack.events.events.length===99,'Catalogo cambiato');const before=JSON.stringify(pack);
 const expected={
 'prime-abitazioni':['prime-abitazioni-osservazione-ripari','prime-abitazioni-riparo-instabile','prime-abitazioni-giunture','prime-abitazioni-prove','scoperta-prime-abitazioni','prime-abitazioni-rami','prime-abitazioni-copertura','prime-abitazioni-sostegni','prime-abitazioni-imitare'],
 essiccazione:['conservazione-alimenti-primo-tentativo','conservazione-alimenti-esito','conservazione-consolidamento-essiccazione','scoperta-essiccazione'],
 affumicatura:['conservazione-alimenti-primo-tentativo','conservazione-alimenti-esito','conservazione-consolidamento-affumicatura','scoperta-affumicatura'],
 fermentazione:['conservazione-alimenti-primo-tentativo','conservazione-alimenti-esito','conservazione-consolidamento-fermentazione','scoperta-fermentazione'],
 salatura:['scoperta-salatura','salatura-osservazione','salatura-primo-tentativo','salatura-alimenti-esito','sale-sapore-nuovo'],
 'evaporazione-sale':['sale-tracce-acqua','sale-prove-acqua','sale-residuo-prove','sale-procedimento']};
 let opened=0,associated=0,announcements=0;
 for(const technology of pack.technologies.technologies){
  atlas.AtlasStudioTechnologyBridge.openTechnology(technology.id);
  const cards=[...doc.querySelectorAll('#technologyDetails .tech-event-reference')],titles=cards.map(c=>c.querySelector('button').textContent);
  check(new Set(titles).size===titles.length,'Associazioni duplicate '+technology.id);associated+=cards.length;
  if(expected[technology.id])check(titles.join('|')===expected[technology.id].map(id=>'Apri evento: '+pack.events.events.find(e=>e.id===id).title).join('|'),'Elenco errato '+technology.id);
  const announced=pack.events.events.filter(e=>e.delivery==='discovery'&&e.conditions.some(c=>c.op==='state.check'&&c.param==='civ.tecnologia_conosciuta'&&c.compare==='eq'&&c.value===true&&c.context===technology.id));
  for(const card of cards)if(card.textContent.includes('Annuncio della scoperta già acquisita'))check(announced.some(e=>card.querySelector('button').textContent==='Apri evento: '+e.title),'Ruolo improprio '+technology.id);
  for(const event of announced){const matching=cards.filter(c=>c.querySelector('button').textContent==='Apri evento: '+event.title);check(matching.length===1&&matching[0].textContent.includes('Annuncio della scoperta già acquisita'),'Annuncio non associato '+event.id);announcements++;}
  for(let i=0;i<titles.length;i++){
   atlas.AtlasStudioTechnologyBridge.openTechnology(technology.id);
   const button=doc.querySelectorAll('#technologyDetails .tech-event-reference button')[i];const title=button.textContent.slice('Apri evento: '.length);button.click();
   const event=pack.events.events.find(e=>e.title===title),idField=doc.querySelector('[data-kind="event"][data-key="id"]');
   check(event&&idField?.value===event.id,'Navigazione errata '+technology.id+' → '+title+' / '+idField?.value);opened++;
  }
 }
 check(JSON.stringify(MioCivShell.exportProject())===before,'Navigazione modifica il progetto');
 return {technologies:pack.technologies.technologies.length,events:pack.events.events.length,prime:expected['prime-abitazioni'].length,associated,opened,announcements};
}""")
    assert not errors,errors
    print("PASS associazioni e navigazione Atlante",result)
    browser.close()
