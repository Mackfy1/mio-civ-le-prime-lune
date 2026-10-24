// Smoke browser using the actual native expedition dispatcher and registry social decisions.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto');
const atlas=fs.readFileSync(path.join(root,'dist','MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
const start=atlas.indexOf('<script id="atlasEmbeddedProjectData" type="application/json">');
const from=start<0?-1:atlas.indexOf('>',start)+1;
const until=from<0?-1:atlas.indexOf('</script>',from);
assert.ok(from>0&&until>from,'Catalogo Atlante incorporato non trovato');
const catalog=JSON.parse(atlas.slice(from,until)).catalog;
const probe=String.raw`
(function(){
 const out={ok:false};
 try{
  const original=S;
  try{
   S=JSON.parse(JSON.stringify(original));S.pending=null;
   UnifiedCatalog44.install(__CAT__);
   // Three model-owned expedition outcomes: one selected branch, never twice for the same pending.
   for(const [eventId,index] of [['sentiero',0],['acqua',0],['orientamento',0],['fauna',0],['isolamento',0]]){
    const e={id:'test-'+eventId,from:'r1',region:'r1',phase:'search',survivors:3,crew:3,delay:0,log:[],started:S.day};
    S.expeditions.push(e);
    const raw={kind:'expedition',expeditionId:e.id,eventId,context:{region:'r1',species:'lupo'}};
    const ev={title:'Incidente '+eventId,choices:[['Scelta prudente','','prudenza']]};
    const before=e.delay;
    const first=UnifiedEventDispatcher.resolve(raw,ev,index,ev.choices[index]);
    if(!first.ok)throw Error('Prima risoluzione spedizione: '+eventId+' '+first.message);
    const after=e.delay;
    const second=UnifiedEventDispatcher.resolve(raw,ev,index,ev.choices[index]);
    if(second.ok||!second.duplicate||e.delay!==after)throw Error('Effetto duplicato spedizione '+eventId);
    if(after<before)throw Error('Ritardo illegittimo '+eventId);
   }
   // A social registry event is resolved by EventLab, and the same occurrence cannot commit twice.
   const event=S.unifiedCatalog.events.find(e=>e.id==='via-forza');
   if(!event)throw Error('Evento sociale assente');
   S.unifiedCatalog={...S.unifiedCatalog,events:[event]};
   S.day=180;S.pending=null;S.social.formative.foreign=true;S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
   if(!EventLab.evaluateNow()||S.pending?.eventId!==event.id)throw Error('Evento sociale non attivato');
   const raw=S.pending,ev=EventLab.event(raw);
   if(!ev?.choices?.length)throw Error('Scelte sociali non mostrate');
   const first=EventLab.commit(raw,0,ev.choices[0]);
   if(!first.ok)throw Error('Scelta sociale non risolta: '+first.message);
   const snapshot=JSON.stringify(S.social),second=EventLab.commit(raw,0,ev.choices[0]);
   if(second.ok||JSON.stringify(S.social)!==snapshot)throw Error('Scelta sociale applicata due volte');
   out.ok=true;
  }finally{S=original;WorldGen.install(original.world);}
 }catch(e){out.error=String(e.stack||e);}
 const p=document.createElement('pre');p.id='miociv-social-expedition';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
`.replace('__CAT__',JSON.stringify(catalog));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-social-expedition-'));
try{
 const html=fs.readFileSync(path.join(root,'dist','MioCiv_Gioco_Modulare_CANDIDATO.html'),'utf8');
 const file=path.join(dir,'Gioco.html');fs.writeFileSync(file,html.replace('</body>','<script>'+probe+'</script></body>'));
 const out=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const match=out.match(/<pre id="miociv-social-expedition">([^<]*)<\/pre>/);assert.ok(match,'Sonda non eseguita');
 const result=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(result.ok,true,result.error||'Eventi non risolti');
 console.log('PASS 5 tipi incidenti di spedizione e scelta sociale, risoluzione singola');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
