import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(x=>{try{execFileSync('which',[x],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome);const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-save-reopen-'));
const original=fs.readFileSync(path.join(root,'dist/MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
function launch(content,name){const file=path.join(dir,name+'.html');fs.writeFileSync(file,content);return execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--virtual-time-budget=2500','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:12*1024*1024});}
try{
 const project=JSON.parse(fs.readFileSync(path.join(root,'..','Documentazione/Candidati/MioCiv_Progetto_Primi_Eventi_Istituzioni.json'),'utf8'));
 const injector=`<script>(async()=>{
 const out=document.createElement('pre');out.id='exported-atlante-html';document.body.append(out);
 try{
 MioCivAtlasProject.install(__PROJECT__);
 const old=URL.createObjectURL.bind(URL);let captured;
 URL.createObjectURL=function(blob){captured=blob;return old(blob)};
 document.querySelector('[data-act="save-html"]').click();
 if(!captured)throw Error('Il pulsante non ha generato alcun HTML');
 const reader=new FileReader();reader.onload=()=>{out.textContent=String(reader.result).split(',')[1]};reader.onerror=()=>{out.textContent='ERROR: reader'};reader.readAsDataURL(captured);
 }catch(e){out.textContent='ERROR: '+String(e.stack||e)}
 })();</script>`.replace('__PROJECT__',JSON.stringify(project));
 const first=launch(original.replace('</body>',injector+'</body>'),'first');
 const match=first.match(/<pre id="exported-atlante-html">([^<]*)<\/pre>/);
 assert.ok(match,'Export probe missing');assert.ok(!match[1].startsWith('ERROR:'),match[1].slice(0,250));
 const saved=Buffer.from(match[1],'base64').toString('utf8');assert.ok(saved.includes('atlasEmbeddedProjectData'));
 assert.ok(saved.includes('"institutions":{'), 'Saved HTML omitted institution catalog');
 const debugSaved=saved.replace('</body>',`<script>try{const p=document.createElement('pre');p.id='reopen-confirm';p.textContent=JSON.stringify({events:AtlasCatalogAPI.snapshot().events.length,institutions:MioCivInstitutions.current().institutions.length});document.body.append(p);document.getElementById('institutionCatalogButton').click();document.documentElement.setAttribute('data-dialog-open',String(document.getElementById('institutionCatalogDialog')?.open));document.getElementById('institutionCatalogDialog')?.close();}catch(e){document.documentElement.setAttribute('data-reopen-error',String(e.message))}</script></body>`).replace('</head>',`<script>window.addEventListener('error',e=>document.documentElement.setAttribute('data-boot-error',String(e.message)+' @ '+String(e.lineno)))</script></head>`);
 const second=launch(debugSaved,'reopened');
 assert.ok(second.includes('id="atlasStudioApp"'), 'Saved HTML did not create Studio root; saved bytes='+saved.length+'; raw scripts='+((saved.match(/<script/g)||[]).length)+'; boot errors='+second.slice(0,1100)+'; decoded DOM='+second.slice(-1200)+'; document head='+saved.slice(0,650));
 assert.ok(second.includes('id="institutionCatalogButton"'), 'Saved HTML did not render Institutions button');
 assert.ok(second.includes('id="reopen-confirm">{"events":2,"institutions":4}'), 'Saved HTML did not restore both catalogs after reload');
 assert.ok(second.includes('data-dialog-open="true"'), 'Institutions editor does not open after reload');
 console.log('PASS: saved standalone HTML reopens with Studio and Institutions');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
