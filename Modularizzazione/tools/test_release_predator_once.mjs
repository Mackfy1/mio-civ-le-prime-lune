// Integration regression: predator incidents are owned by the native engine and cannot resolve twice.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium obbligatorio per il test degli eventi');
const atlante=fs.readFileSync(path.join(root,'dist','MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
const start=atlante.indexOf('<script id="atlasEmbeddedProjectData" type="application/json">');
const from=start<0?-1:atlante.indexOf('>',start)+1;
const until=from<0?-1:atlante.indexOf('</script>',from);
const embedded=from<0||until<0?null:[null,atlante.slice(from,until)];
assert.ok(embedded,'Progetto Atlante incorporato assente');
const catalog=JSON.parse(embedded[1]).catalog;
const injected=String.raw`
(function(){
 const out={ok:false};
 try{
  const original=S;
  try{
   S=JSON.parse(JSON.stringify(original));
   S.pending=null;
   const catalog=__CAT__;
   UnifiedCatalog44.install(catalog);
   const regionId=Object.keys(S.regions).find(id=>S.regions[id]?.pop>0);
   if(!regionId)throw Error('Nessuna regione abitata');
   const region=S.regions[regionId];
   const c=CivEngine.ensure(region);
   for(const location of ['campo','caccia','raccolta']){
    const choices=location==='campo'?['respingere','riparo','uscite']:['ritirata','affrontare','prudenza'];
    const native=S.unifiedCatalog.events.find(e=>e.triggerSource==='predator.incident.'+location);
    if(!native||native.delivery!=='decision'||native.choices.length!==3||native.choices.some(ch=>ch.actions.length))throw Error('Contratto predatore mancante: '+location);
    const raw={kind:'predator-incident',regionId,species:'lupo',aggression:35,location,startedDay:S.day};
    const view=PredatorIncidentEngine.event(raw);
    if(!view||view.choices.length!==3)throw Error('Decisioni predatorie non disponibili: '+location);
    const index=location==='campo'?1:0;
    const choice=view.choices[index];
    if(choice[2]!==choices[index])throw Error('Ordine scelta non coerente: '+location);
    const before=(c.predatorInterruptions||[]).length;
    const first=UnifiedEventDispatcher.resolve(raw,view,index,choice);
    if(!first.ok)throw Error('Prima risoluzione rifiutata: '+location+' '+first.message);
    const after=(c.predatorInterruptions||[]).length;
    if(after!==before+1)throw Error('Interruzione non applicata una sola volta: '+location);
    const second=UnifiedEventDispatcher.resolve(raw,view,index,choice);
    if(second.ok||second.duplicate!==true)throw Error('Ripetizione scelta accettata: '+location);
    if((c.predatorInterruptions||[]).length!==after)throw Error('Effetto duplicato: '+location);
   }
   out.ok=true;
  }finally{S=original;WorldGen.install(original.world);}
 }catch(e){out.error=String(e.stack||e);}
 const p=document.createElement('pre');p.id='miociv-predator-once';p.textContent=JSON.stringify(out);document.body.appendChild(p);
})();
`.replace('__CAT__',JSON.stringify(catalog));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-predator-once-'));
try{
 const html=fs.readFileSync(path.join(root,'dist','MioCiv_Gioco_Modulare_CANDIDATO.html'),'utf8');
 const file=path.join(dir,'Gioco.html');fs.writeFileSync(file,html.replace('</body>','<script>'+injected+'</script></body>'));
 const output=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const match=output.match(/<pre id="miociv-predator-once">([^<]*)<\/pre>/);
 assert.ok(match,'Sonda predatori non eseguita');
 const result=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(result.ok,true,result.error||'Test non superato');
 console.log('PASS tre incontri predatori: decisioni native e conseguenze applicate una sola volta');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
