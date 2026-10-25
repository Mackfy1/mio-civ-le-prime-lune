// Atlante 23 ottobre: test reale di export, import e persistenza in Chromium.
// Opera esclusivamente su una copia temporanea dell'HTML.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(x=>{try{execFileSync('which',[x],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto per il test: non ignorare l\'assenza del browser');
const probe=String.raw`
(function(){
 const out={ok:false};
 try{
  const api=window.AtlasCatalogAPI,project=window.MioCivAtlasProject;
  if(!api||!project)throw Error('API Atlante non disponibili');
  const original=api.snapshot();
  if(original.events.length!==40)throw Error('Catalogo originario non contiene 40 eventi');
  const modified=JSON.parse(JSON.stringify(original));
  const id=modified.events[0].id;
  modified.events[0].title='Prova persistenza Atlante 23 ottobre';
  try{
   api.apply(modified);
   const saved=project.exportProject();
   if(saved.events.events.find(e=>e.id===id)?.title!=='Prova persistenza Atlante 23 ottobre')throw Error('Esportazione non conserva il testo');
   project.install(saved);
   if(api.snapshot().events.find(e=>e.id===id)?.title!=='Prova persistenza Atlante 23 ottobre')throw Error('Importazione non conserva il testo');
   if(saved.institutions.institutions.length!==4||saved.religions.contexts.length!==20)throw Error('Istituzioni o religioni non conservate');
   out.ok=true;out.count=api.snapshot().events.length;
  }finally{api.apply(original);}
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-atlante23-test';el.textContent=JSON.stringify(out);document.body.append(el);
})();
`;
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-atlante23-'));
try{
 const source=fs.readFileSync(path.join(root,'dist','MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
 assert.ok(source.includes('</body>'),'HTML Atlante senza chiusura body');
 const file=path.join(dir,'Atlante.html');
 fs.writeFileSync(file,source.replace('</body>','<script>'+probe+'</script></body>'));
 const stdout=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const m=stdout.match(/<pre id="miociv-atlante23-test">([^<]*)<\/pre>/);
 assert.ok(m,'Test non eseguito nel browser');
 const out=JSON.parse(m[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(out.ok,true,out.error||'Round-trip non riuscito');
 console.log('PASS Atlante23 esportazione/importazione con modifica evento, 40 eventi, 4 istituzioni, 20 religioni');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
