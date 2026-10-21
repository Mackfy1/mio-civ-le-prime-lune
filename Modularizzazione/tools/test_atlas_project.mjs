import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Serve Chromium');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-bundle-'));
function run(app,probe){
 const src=fs.readFileSync(path.join(root,'dist','MioCiv_'+app+'_Modulare_CANDIDATO.html'),'utf8');
 const file=path.join(folder,app+'.html');fs.writeFileSync(file,src.replace('</body>','<script>'+probe+'</script></body>'));
 const html=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const match=html.match(/<pre id="bundle-probe">([^<]*)<\/pre>/);assert.ok(match,'Sonda assente '+app);
 const value=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(value.ok,true,app+': '+(value.error||''));return value;
}
const providedProject=JSON.parse(fs.readFileSync(path.join(root,'..','Documentazione','Candidati','MioCiv_Progetto_Primi_Eventi_Istituzioni.json'),'utf8'));
assert.equal(providedProject.events.events.length,2);
const sample=String.raw`(function(){const out={ok:false};try{
 const item=InstitutionCatalog.newInstitution('consiglio-anziani');item.name='Consiglio degli Anziani';
 const institutions={schema:InstitutionCatalog.schema,institutions:[item]};
 const events={schema:'miociv-unified-events/3.5',version:'prova-pacchetto',events:[{
 mode:'registry',id:'fondazione-esempio',title:'Scelta delle guide',text:'La comunità sceglie.',
 conditions:[{op:'day.gte',value:12}],activation:{mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'},
 delivery:'decision',choices:[{id:'anziani',label:'Consiglio degli anziani',description:'Fondare il consiglio',actions:[{op:'institution.found',government:'consiglio-anziani',authority:2}]}]
 }]};
 const project={schema:'miociv-atlas-project/1.0',institutions,events};
 if(!document.querySelector('[data-act="view"][data-info="institutions"]')&&document.readyState==='loading')document.dispatchEvent(new Event('DOMContentLoaded'));
 if(!document.querySelector('[data-act="view"][data-info="institutions"]'))throw Error('Pulsante editor istituzioni mancante');
 __SAVE__
 const missing=JSON.parse(JSON.stringify(project));missing.institutions.institutions=[];
 let rejected=false;try{MioCivAtlasProject.validate(missing);}catch{rejected=true;}if(!rejected)throw Error('Riferimento mancante accettato');
 const validated=MioCivAtlasProject.validate(project);
 if(validated.institutions.institutions[0].name!=='Consiglio degli Anziani')throw Error('Perdita delle caratteristiche');
 out.ok=true;out.project=project;
 }catch(e){out.error=String(e.stack||e)}const pre=document.createElement('pre');pre.id='bundle-probe';pre.textContent=JSON.stringify(out);document.body.append(pre);})();`;
try{
 const atlas=run('Atlante',sample.replace('__SAVE__',String.raw`MioCivInstitutions.install(institutions);AtlasCatalogAPI.apply(events);const exported=MioCivAtlasProject.exportProject();if(exported.events.events.length!==1)throw Error('Eventi non esportati');const button=document.querySelector('[data-act="view"][data-info="institutions"]');if(!button||!button.isConnected||getComputedStyle(button).display==='none'||getComputedStyle(button).visibility==='hidden')throw Error('Pulsante Istituzioni non visibile: '+JSON.stringify({exists:!!button,html:button?.outerHTML.slice(0,400),connected:button?.isConnected,display:button?getComputedStyle(button).display:null,visibility:button?getComputedStyle(button).visibility:null}));button.click();const section=document.getElementById('institutionStudioSection');if(!section||!section.querySelector('.st-ins-layout')||!section.querySelector('[data-ins-action="new"]'))throw Error('Sezione istituzioni non montata');
 const count=MioCivInstitutions.current().institutions.length;section.querySelector('[data-ins-action="new"]').click();
 if(MioCivInstitutions.current().institutions.length!==count+1)throw Error('Nuova istituzione non salvata');
 const name=section.querySelector('[data-ins-field="name"]');name.value='Comitato di prova';name.dispatchEvent(new Event('change',{bubbles:true}));
 if(!MioCivInstitutions.current().institutions.some(x=>x.name==='Comitato di prova'))throw Error('Nome istituzione non modificato');
 const scope=section.querySelector('[data-ins-scope="difesa"]');scope.checked=true;scope.dispatchEvent(new Event('change',{bubbles:true}));
 if(!MioCivInstitutions.current().institutions.some(x=>x.name==='Comitato di prova'&&x.scope.some(y=>y.code==='difesa')))throw Error('Competenze multiple non salvate');
 `));
 run('Atlante',String.raw`(function(){const out={ok:false};try{const pack=__PACK__;const p=MioCivAtlasProject.validate(pack);if(p.events.events.length!==2||p.institutions.institutions.length!==4)throw Error('Contenuto primo progetto errato');out.ok=true;}catch(e){out.error=String(e.stack||e)}const pre=document.createElement('pre');pre.id='bundle-probe';pre.textContent=JSON.stringify(out);document.body.append(pre);})();`.replace('__PACK__',JSON.stringify(providedProject)));
 const json=JSON.stringify(atlas.project);
 run('Gioco',String.raw`(function(){const out={ok:false};try{
 const pack=__JSON__;
 const old=S.institutionCatalog;
 MioCivAtlasProject.install(pack);
 if(S.institutionCatalog.institutions[0].id!=='consiglio-anziani'||S.unifiedCatalog.events[0].id!=='fondazione-esempio')throw Error('Importazione parziale');
 if(S.eventLab.enabled)throw Error('Eventi attivati senza consenso');
 const persisted=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
 if(persisted?.institutionCatalog?.institutions[0]?.id!=='consiglio-anziani'||persisted.unifiedCatalog.events.length!==1)throw Error('Salvataggio non atomico');
 const bad=JSON.parse(JSON.stringify(pack));bad.institutions.institutions=[];
 let failed=false;try{MioCivAtlasProject.install(bad)}catch{failed=true}
 if(!failed||S.institutionCatalog.institutions[0].id!=='consiglio-anziani')throw Error('Rollback insufficiente');
 out.ok=true;
 }catch(e){out.error=String(e.stack||e)}const p=document.createElement('pre');p.id='bundle-probe';p.textContent=JSON.stringify(out);document.body.append(p)})();`.replace('__JSON__',json));
 console.log('PASS Atlante editor visuale e progetto unico -> Gioco import atomico, rollback e salvataggio');
}finally{fs.rmSync(folder,{recursive:true,force:true});}
