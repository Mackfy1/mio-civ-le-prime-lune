import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-html-project-'));
const probe=String.raw`
(async function(){
 const out={ok:false};
 try{
  const api=window.AtlasCatalogAPI;
  if(!api)throw Error('Catalogo non inizializzato');
  const original=api.snapshot(),event=original.events.find(e=>e.id==='avvistamento-fauna');
  if(!event)throw Error('Evento pilota non presente');
  event.text='PROGETTO PORTATILE: testo personalizzato {{specie}}.';
  api.apply({...original,events:original.events.map(e=>e.id===event.id?event:e)});
  const urlOriginal=URL.createObjectURL,blobs=[];
  URL.createObjectURL=function(blob){blobs.push(blob);return urlOriginal.call(URL,blob);};
  document.getElementById('testHtmlProbe')?.remove();
  document.querySelector('[data-act="save-html"]').click();
  URL.createObjectURL=urlOriginal;
  const blob=blobs.find(x=>x.type.startsWith('text/html'));
  if(!blob)throw Error('Salva progetto non produce HTML');
  const html=await blob.text();
  const dom=new DOMParser().parseFromString(html,'text/html');
  const embedded=dom.getElementById('atlasEmbeddedProjectData');
  if(!embedded)throw Error('Il file non contiene il catalogo incorporato');
  const project=JSON.parse(embedded.textContent);
  if(project.schema!=='miociv-atlas-html-project/1.0'||!project.id)throw Error('Identità progetto assente');
  if(project.catalog.events.find(e=>e.id==='avvistamento-fauna')?.text!==event.text)throw Error('Testo modificato perso');
  if(dom.getElementById('atlasStudioApp'))throw Error('DOM di lavoro copiato nell’HTML');
  // Il progetto portatile deve caricarsi senza usare lo storage del catalogo originale.
  const frame=document.createElement('iframe');frame.style.display='none';document.body.append(frame);
  frame.srcdoc=html;
  await new Promise((resolve,reject)=>{frame.onload=resolve;setTimeout(()=>reject(Error('Riapertura HTML non completata')),7000);});
  const frameApi=frame.contentWindow.AtlasCatalogAPI;
  if(!frameApi)throw Error('L’HTML riaperto non inizializza Atlante Studio');
  if(frameApi.snapshot().events.find(e=>e.id==='avvistamento-fauna')?.text!==event.text)throw Error('L’HTML riaperto non conserva il testo');
  out.ok=true;out.events=project.catalog.events.length;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='html-project-result';el.textContent=JSON.stringify(out);document.body.append(el);
})();`;
try{
 const html=fs.readFileSync(path.join(root,'dist','MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
 const file=path.join(folder,'Atlante.html');
 fs.writeFileSync(file,html.replace(/<\/body>/i,'<script id="testHtmlProbe">'+probe+'</script></body>'));
 const output=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--virtual-time-budget=11000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:40*1024*1024,stdio:['ignore','pipe','pipe']});
 const match=output.match(/<pre id="html-project-result">([^<]*)<\/pre>/);
 assert.ok(match,'Risultato del test HTML non prodotto');
 const result=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.ok(result.ok,'Progetto HTML: '+result.error);
 console.log('PASS HTML portatile salvato e riaperto',result);
}finally{fs.rmSync(folder,{recursive:true,force:true});}
