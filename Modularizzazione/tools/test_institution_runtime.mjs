// Test reale in Chromium: quinta istituzione definita nell'Atlante e fondata nel Gioco.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium necessario');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-istituzioni-'));
function browser(app,probe){
 const src=fs.readFileSync(path.join(root,'dist','MioCiv_'+app+'_Modulare_CANDIDATO.html'),'utf8');
 const dest=path.join(folder,app+'.html');
 fs.writeFileSync(dest,src.replace('</body>','<script>'+probe+'</script></body>'));
 const out=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(dest).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const m=out.match(/<pre id="institution-probe">([^<]*)<\/pre>/);
 assert.ok(m,'Sonda non eseguita: '+app);
 const data=JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(data.ok,true,app+': '+(data.error||JSON.stringify(data)));
 return data;
}
const atlas=String.raw`
(function(){
 const out={ok:false};
 try{
  const api=window.AtlasCatalogAPI;
  if(!api||!window.MioCivInstitutions)throw Error('Studio/istituzioni non disponibile');
  const cat=InstitutionCatalog.empty(),inst=InstitutionCatalog.newInstitution('consiglio-anziani');
  inst.name='Consiglio degli Anziani';inst.legitimacy={code:'anzianita',text:'Autorevolezza riconosciuta agli anziani'};
  cat.institutions.push(inst);
  MioCivInstitutions.install(cat);
  const saved=MioCivInstitutions.current();
  if(saved.institutions.length!==1||saved.institutions[0].id!=='consiglio-anziani')throw Error('Istituzione non memorizzata');
  const root=document.getElementById('atlasStudioApp'),btn=root?.querySelector('[data-act="new"]');
  if(!btn)throw Error('Nuovo evento Studio non disponibile');
  btn.click();
  const pack=api.snapshot(),event=pack.events[0];
  event.id='fondazione-prova';
  event.title='Fondazione del Consiglio degli Anziani';
  event.text='La comunità decide come organizzarsi.';
  event.choices[0].actions=[{op:'institution.found',government:'consiglio-anziani',authority:2}];
  const checked=api.validate(pack);
  out.ok=true;out.catalog=cat;out.events=checked;
 }catch(e){out.error=String(e.stack||e);}
 const pre=document.createElement('pre');pre.id='institution-probe';pre.textContent=JSON.stringify(out);document.body.append(pre);
})();
`;
try{
 const a=browser('Atlante',atlas);
 const game=String.raw`
(function(){
 const out={ok:false};
 try{
  const institutions=__INSTITUTIONS__,events=__EVENTS__;
  if(!MioCivInstitutions)throw Error('Importatore istituzioni mancante');
  MioCivInstitutions.install(institutions);
  if(!InstitutionCatalog.find(S.institutionCatalog,'consiglio-anziani'))throw Error('Importazione istituzione fallita');
  const checked=UnifiedCatalog44.clean(events);
  UnifiedCatalog44.install(checked);
  S.pending=null;S.expeditionReports=[];S.day=12;
  S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
  let pending;
  for(let i=0;i<15;i++){
   EventLab.evaluateNow();
   if(S.pending?.kind==='registry-lab'&&S.pending?.eventId==='fondazione-prova'){pending=S.pending;break;}
   S.day++;
  }
  if(!pending)throw Error('Evento fondazione non attivato');
  const ev=EventLab.event(pending),result=EventLab.commit(pending,0,ev.choices[0]);
  if(!result.ok)throw Error('Fondazione fallita: '+JSON.stringify(result));
  if(S.social.institution?.id!=='consiglio-anziani'||S.social.institution.intrinsic?.legitimacy?.code!=='anzianita')throw Error('Istituzione o caratteristiche non applicate');
  if(S.social.philosophyScores.authority!==2)throw Error('Autorità non applicata');
  const leadership={op:'institution.leadership.select',government:'consiglio-anziani',criterion:'esperienza-riconosciuta',authority:0,force:0,individualism:1,openness:0,tradition:0,learningFactor:1.02};
  const next=JSON.parse(JSON.stringify(S));
  const chosen=UnifiedSocialEffects512.apply(next,leadership);
  if(!chosen.ok||next.social.institution.selection?.id!=='esperienza-riconosciuta'||next.social.philosophyScores.individualism!==1)throw Error('Criterio personalizzato non applicato: '+JSON.stringify(chosen));
  const restored=normalizeSave(JSON.parse(JSON.stringify(next)));
  if(restored.institutionCatalog.institutions[0].id!=='consiglio-anziani'||restored.social.institution.selection.id!=='esperienza-riconosciuta')throw Error('Ricaricamento incompleto');
  out.ok=true;out.institution=S.social.institution.id;out.authority=S.social.philosophyScores.authority;out.selection=next.social.institution.selection.id;
 }catch(e){out.error=String(e.stack||e);}
 const pre=document.createElement('pre');pre.id='institution-probe';pre.textContent=JSON.stringify(out);document.body.append(pre);
})();
`.replace('__INSTITUTIONS__',JSON.stringify(a.catalog)).replace('__EVENTS__',JSON.stringify(a.events));
 const g=browser('Gioco',game);
 console.log('PASS quinta istituzione Atlante -> Gioco -> fondazione evento -> leadership -> reload',g);
}finally{fs.rmSync(folder,{recursive:true,force:true});}
