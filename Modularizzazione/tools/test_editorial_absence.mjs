import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto');
const probe=String.raw`
(function(){
 const out={ok:false};
 try{
  const original=S;
  try{
   S=JSON.parse(JSON.stringify(original));
   S.pending=null;S.unifiedCatalog={...S.unifiedCatalog,events:[]};
   for(const location of ['campo','caccia','raccolta']){
    const p={kind:'predator-incident',regionId:'r1',species:'Lupo',location,aggression:30};
    const ev=PredatorIncidentEngine.event(p);
    if(ev.choices.length!==1||ev.choices[0][2]!==(location==='campo'?'riparo':'ritirata'))throw Error('Recupero predatore non prudente: '+location);
    if(!ev.title.includes('sicurezza'))throw Error('Narrativa legacy predatore: '+location);
   }
   for(const eventId of ['sentiero','acqua','orientamento','fauna','isolamento']){
    const ev=expeditionEventPresentation({eventId,context:{region:'r1',phase:'search'}});
    if(!ev||ev.choices.length!==1||!ev.title.includes('sicurezza'))throw Error('Fallback spedizione: '+eventId);
   }
   if(Object.keys(MILESTONES).length||SocialEngine.tick()!==false)throw Error('Evento sociale nativo autonomo');
   out.ok=true;
  }finally{S=original;WorldGen.install(original.world);}
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-editorial-absence';el.textContent=JSON.stringify(out);document.body.append(el);
})();
`;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-editorial-absence-'));
try{
 const src=fs.readFileSync(path.join(root,'dist','MioCiv_Gioco_Modulare_CANDIDATO.html'),'utf8');
 const f=path.join(dir,'Gioco.html');fs.writeFileSync(f,src.replace('</body>','<script>'+probe+'</script></body>'));
 const output=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(f).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const begin=output.indexOf('<pre id="miociv-editorial-absence">');
 const end=begin<0?-1:output.indexOf('</pre>',begin);
 const match=end<0?null:[null,output.slice(begin+'<pre id="miociv-editorial-absence">'.length,end)];
 assert.ok(match,'Sonda non eseguita');
 const obj=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(obj.ok,true,obj.error||'Regressione assenza editoriale');
 console.log('PASS: senza catalogo nessun fallback narrativo nativo per predatori o spedizioni');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
