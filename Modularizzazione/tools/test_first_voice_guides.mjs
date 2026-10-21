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
 const checked=UnifiedCatalog44.clean(__PACK__);
 if(checked.events.length!==2)throw Error('Catalogo non importabile');
 UnifiedCatalog44.install(checked);S.eventLab.enabled=true;S.day=12;S.pending=null;S.expeditionReports=[];S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
 if(!EventLab.institutionPilotReady())throw Error('Catena istituzionale non pronta');
 EventLab.evaluateNow();
 if(S.pending?.eventId!=='governo-fondazione')throw Error('Prima Voce non attivata: '+JSON.stringify(S.pending));
 let ev=EventLab.event(S.pending),r=EventLab.commit(S.pending,1,ev.choices[1]);
 if(!r.ok||S.social.institution?.id!=='council')throw Error('Fondazione Consiglio fallita: '+JSON.stringify(r));
 S.day=13;S.eventLab.lastActivationDay=null;
 EventLab.evaluateNow();
 if(S.pending?.eventId!=='governo-riconoscimento')throw Error('Guide non attivate: '+JSON.stringify(S.pending));
 ev=EventLab.event(S.pending);
 if(ev.choices.length!==4)throw Error('Sono visibili '+ev.choices.length+' scelte, non quattro');
 if(ev.choices.some(x=>!x[2].startsWith('council--')))throw Error('Scelte di governo errate');
 r=EventLab.commit(S.pending,0,ev.choices[0]);
 if(!r.ok||S.social.institution.selection.id!=='memoria'||S.social.philosophyScores.tradition!==-1)throw Error('Criterio memoria non applicato: '+JSON.stringify(r));
 const restored=normalizeSave(JSON.parse(JSON.stringify(S)));
 if(restored.social.institution.id!=='council'||restored.social.institution.selection.id!=='memoria'||restored.regions.r1.pop!==S.regions.r1.pop)throw Error('Salvataggio non integro');
 out.ok=true;
 }catch(e){out.error=String(e.stack||e)}const p=document.createElement('pre');p.id='institution-chain-probe';p.textContent=JSON.stringify(out);document.body.append(p)})();`.replace('__PACK__',raw));
 console.log('PASS: schede storiche, Studio, Gioco, 4 scelte condizionate, effetti SocialEngine, salvataggio');
}finally{fs.rmSync(folder,{recursive:true,force:true})}
