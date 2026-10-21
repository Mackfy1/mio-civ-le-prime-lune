import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(x=>{try{execFileSync('which',[x],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome);const dir=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-save-reopen-'));
const original=fs.readFileSync(path.join(root,'dist/MioCiv_Atlante_Modulare_CANDIDATO.html'),'utf8');
function launch(content,name){const file=path.join(dir,name+'.html');fs.writeFileSync(file,content);return execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--virtual-time-budget=2500','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:90000,maxBuffer:12*1024*1024});}
try{
 const injector=`<script>(async()=>{
 const out=document.createElement('pre');out.id='exported-atlante-html';document.body.append(out);
 try{
 const clone=document.documentElement.cloneNode(true);clone.querySelector('#atlasStudioApp')?.remove();clone.querySelector('#atlasEmbeddedProjectData')?.remove();
 const embedded=document.createElement('script');embedded.id='atlasEmbeddedProjectData';embedded.type='application/json';
 embedded.textContent=JSON.stringify({schema:'miociv-atlas-html-project/1.0',id:'probe-save',catalog:AtlasCatalogAPI.snapshot()}).replace(/</g,'\\\\u003c');
 const head=clone.querySelector('head'),charset=head.querySelector('meta[charset]');if(charset)charset.after(embedded);else head.prepend(embedded);
 const html='<!DOCTYPE html>\\n'+clone.outerHTML;
 const blob=new Blob([html],{type:'text/html;charset=utf-8'});
 const reader=new FileReader();reader.onload=()=>{out.textContent=String(reader.result).split(',')[1]};reader.onerror=()=>{out.textContent='ERROR: reader'};reader.readAsDataURL(blob);
 }catch(e){out.textContent='ERROR: '+String(e.stack||e)}
 })();</script>`;
 const first=launch(original.replace('</body>',injector+'</body>'),'first');
 const match=first.match(/<pre id="exported-atlante-html">([^<]*)<\/pre>/);
 assert.ok(match,'Export probe missing');assert.ok(!match[1].startsWith('ERROR:'),match[1].slice(0,250));
 const saved=Buffer.from(match[1],'base64').toString('utf8');assert.ok(saved.includes('atlasEmbeddedProjectData'));
 const second=launch(saved,'reopened');
 assert.ok(second.includes('id="atlasStudioApp"'), 'Saved HTML did not create Studio root');
 assert.ok(second.includes('id="institutionCatalogButton"'), 'Saved HTML did not render Institutions button');
 console.log('PASS: saved standalone HTML reopens with Studio and Institutions');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
