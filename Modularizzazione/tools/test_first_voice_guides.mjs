// Prova candidata: i due eventi storici sono dati, non NativeSlots.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pack=JSON.parse(fs.readFileSync(path.join(root,'..','Documentazione','Candidati','CATALOGO_PRIMA_VOCE_GUIDE_20261021.json'),'utf8'));
assert.equal(pack.events.length,2);assert.equal(pack.events[0].choices.length,4);assert.equal(pack.events[1].choices.length,16);
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true}catch{return false}});
assert.ok(chrome,'Chromium necessario');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-eventi-formativi-'));
function probe(app,script){
 const template=fs.readFileSync(path.join(root,'dist','MioCiv_'+app+'_Modulare_CANDIDATO.html'),'utf8');
 const file=path.join(folder,app+'.html');
 fs.writeFileSync(file,template.replace('</body>','<script>'+script+'</script></body>'));
 const html=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const m=html.match(/<pre id="institution-chain-probe">([^<]*)<\/pre>/);assert.ok(m,'Sonda mancante '+app);
 const result=JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(result.ok,true,app+': '+result.error);
}
const raw=JSON.stringify(pack);
try{
 probe('Atlante',String.raw`(function(){let out={ok:false};try{
 const raw=__PACK__;
 const checked=AtlasCatalogAPI.validate(raw);
 if(checked.events.length!==2||checked.events[1].choices.length!==16)throw Error('Catena non validata nello Studio');
 AtlasCatalogAPI.apply(checked);
 out.ok=AtlasCatalogAPI.snapshot().events.length===2;
 }catch(e){out.error=String(e.stack||e)}const p=document.createElement('pre');p.id='institution-chain-probe';p.textContent=JSON.stringify(out);document.body.append(p)})();`.replace('__PACK__',raw));
 probe('Gioco',String.raw`(function(){let out={ok:false};try{
 const source=__PACK__;
 const scenarios=[
  ['chief','forza','È stato riconosciuto il bisogno di un capo.','force',-1],
  ['council','memoria','La comunità ha affidato le decisioni a un consiglio.','tradition',-1],
  ['assembly','parola','La comunità ha scelto di discutere le decisioni in assemblea.','authority',3],
  ['guides','esperienza','Il popolo ha scelto guide diverse per compiti diversi.',null,null],
  ['consiglio-anziani','esperienza-riconosciuta','La comunità ha riconosciuto consiglio degli anziani', 'individualism',1]
 ];
 const original=JSON.parse(JSON.stringify(S));const scenariosDone=[];
 for(const [gov,criterion,intro,axis,expected] of scenarios){
  S=normalizeSave(JSON.parse(JSON.stringify(original)));S.pending=null;S.expeditionReports=[];S.day=12;
  S.eventLab.ledger={};S.eventLab.lastActivationDay=null;S.eventLab.enabled=true;
  const pack=JSON.parse(JSON.stringify(source));
  if(gov==='consiglio-anziani'){
   const inst=InstitutionCatalog.newInstitution(gov);
   inst.name='Consiglio degli Anziani';inst.legitimacy={code:'anzianita',text:'Riconosciuto per anzianità'};
   MioCivInstitutions.install({schema:InstitutionCatalog.schema,institutions:[inst]});
   pack.events[0].choices.push({id:gov,label:'Formare un consiglio degli anziani',description:'L’esperienza degli anziani guiderà la comunità.',actions:[{op:'institution.found',government:gov,authority:2}]});
   pack.events[1].choices.push({id:gov+'--'+criterion,label:'Seguire l’esperienza riconosciuta',description:'Le guide sono riconosciute per l’esperienza.',when:[{op:'state.check',param:'civ.istituzione',target:'global',compare:'eq',value:gov,context:''}],actions:[{op:'institution.leadership.select',government:gov,criterion,authority:0,force:0,individualism:1,openness:0,tradition:0,learningFactor:1.02}]});
  }
  const checked=UnifiedCatalog44.clean(pack);
  UnifiedCatalog44.install(checked);
  S.eventLab.enabled=true;
  if(!EventLab.institutionPilotReady())throw Error('Catena istituzionale non pronta per '+gov);
  if(gov==='chief'){
   const work=ExperienceEngine.ensure().work;for(const k of Object.keys(work))work[k]=0;
   work.caccia=4;
  }
  EventLab.evaluateNow();
  if(S.pending?.eventId!=='governo-fondazione')throw Error('Prima Voce non attivata '+gov);
  let ev=EventLab.event(S.pending);
  if(gov==='chief'&&!ev.text.includes('alla caccia'))throw Error('Variante attività prevalente non mostrata');
  if(gov==='council'&&!ev.text.includes('Nelle prime albe'))throw Error('Variante senza attività non mostrata');
  const choiceIndex=ev.choices.findIndex(x=>x[2]===gov);
  if(choiceIndex<0)throw Error('Scelta fondazione mancante '+gov);
  resolveEvent(choiceIndex);
  if(S.social.institution?.id!==gov||S.day!==12)throw Error('Fondazione fallita o alba avanzata '+gov);
  if(S.pending?.eventId!=='governo-riconoscimento')throw Error('Collegamento immediato assente '+gov);
  ev=EventLab.event(S.pending);
  if(!ev.text.includes(intro))throw Error('Introduzione istituzione non coerente '+gov+': '+JSON.stringify({expected:intro,actual:ev.text,institution:S.social.institution?.id}));
  const relevant=ev.choices.filter(x=>x[2].startsWith(gov+'--'));
  if(ev.choices.length!==relevant.length||relevant.length!== (gov==='consiglio-anziani'?1:4))throw Error('Criteri non filtrati '+gov+': '+ev.choices.length);
  const selectedIndex=ev.choices.findIndex(x=>x[2]===gov+'--'+criterion);
  if(selectedIndex<0)throw Error('Criterio scelto mancante '+gov);
  const result=EventLab.commit(S.pending,selectedIndex,ev.choices[selectedIndex]);
  if(!result.ok||S.social.institution.selection.id!==criterion)throw Error('Criterio non applicato '+gov+': '+JSON.stringify(result));
  if(axis&&S.social.philosophyScores[axis]!==expected)throw Error('Asse '+axis+' inatteso per '+gov+': '+S.social.philosophyScores[axis]);
  const saved=normalizeSave(JSON.parse(JSON.stringify(S)));
  if(saved.social.institution.id!==gov||saved.social.institution.selection.id!==criterion||saved.regions.r1.pop!==S.regions.r1.pop)throw Error('Salvataggio incompleto '+gov);
  scenariosDone.push(gov);
 }
 out.branches=scenariosDone;
 out.ok=true;
 }catch(e){out.error=String(e.stack||e)}const p=document.createElement('pre');p.id='institution-chain-probe';p.textContent=JSON.stringify(out);document.body.append(p)})();`.replace('__PACK__',raw));
 console.log('PASS: schede storiche, Studio, Gioco, 4 scelte condizionate, effetti SocialEngine, salvataggio');
}finally{fs.rmSync(folder,{recursive:true,force:true})}
