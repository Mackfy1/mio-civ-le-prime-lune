// Prova dello Studio RIAVVIATO da zero e del Gioco della stessa branch.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium necessario');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-studio-vuoto-'));
function browser(app,probe){
 const src=fs.readFileSync(path.join(root,'dist','MioCiv_'+app+'_Modulare_CANDIDATO.html'),'utf8');
 const dest=path.join(folder,app+'.html');
 fs.writeFileSync(dest,src.replace('</body>','<script>'+probe+'</script></body>'));
 const out=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(dest).href],{encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024});
 const match=out.match(new RegExp('<pre id="miociv-clean-probe">([^<]*)</pre>'));
 assert.ok(match,'Sonda non eseguita: '+app);
 const obj=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.equal(obj.ok,true,app+': '+(obj.error||JSON.stringify(obj)));
 return obj;
}
const atlas=String.raw`
(function(){
 const out={ok:false};
 try{
  const api=window.AtlasCatalogAPI,root=document.getElementById('atlasStudioApp');
  if(!api||!root||!document.body.classList.contains('atlas-studio-mode'))throw Error('Studio autonomo non disponibile');
  if(getComputedStyle(document.getElementById('catalog44Dialog')).display!=='none')throw Error('Editor vecchio visibile');
  if(api.snapshot().events.length!==0)throw Error('Lo Studio non parte vuoto');
  const click=(act,info)=>{
   const el=root.querySelector('[data-act="'+act+'"]'+(info===undefined?'':'[data-info="'+info+'"]'));
   if(!el)throw Error('Controllo Studio mancante: '+act+' '+info);
   el.click();
  };
  const update=(kind,key,value,i=null,j=null)=>{
   const sel='[data-kind="'+kind+'"][data-key="'+key+'"]'+(i===null?'':'[data-i="'+i+'"]')+(j===null?'':'[data-j="'+j+'"]');
   const field=root.querySelector(sel);
   if(!field)throw Error('Campo mancante: '+sel);
   field.value=String(value);field.dispatchEvent(new Event('change',{bubbles:true}));
   const message=document.getElementById('stMessage')?.textContent||'';
   if(message.includes('non salvata'))throw Error(message);
  };
  click('new');
  const event=api.snapshot().events[0];
  if(!event||event.mode!=='registry')throw Error('Nuovo evento non creato');
  update('event','title','Prova Studio vuoto');
  update('event','text','Una prima scelta in un mondo senza eventi predefiniti.');
  click('section','activation');
  update('condition','param','tempo.alba',0);
  update('condition','compare','gte',0);
  update('condition','value',2,0);
  click('section','choices');
  click('add-action','0');
  update('action','op','morale.delta',0,0);
  update('action','value',1,0,0);
  const candidate=api.snapshot(),ev=candidate.events[0];
  if(candidate.events.length!==1||ev.id!==event.id||ev.choices[0].actions[0].op!=='morale.delta')throw Error('Nuovo evento Studio non valido');
  api.validate(candidate);
  out.ok=true;out.catalog=candidate;out.id=ev.id;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-clean-probe';el.textContent=JSON.stringify(out);document.body.append(el);
})();
`;
try{
 const a=browser('Atlante',atlas);
 const game=String.raw`
(function(){
 const out={ok:false};
 try{
  const raw=__CAT__,id=__ID__;
  if(S.unifiedCatalog.events.length!==0)throw Error('Gioco non parte con catalogo vuoto');
  const clean=UnifiedCatalog44.clean(raw);
  if(clean.events.length!==1||clean.events[0].id!==id)throw Error('Il Gioco non valida il JSON Studio');
  // Verifica il recupero di una vecchia partita che conteneva un evento
  // dimostrativo dello Studio, senza eliminare i nuovi eventi dell'utente.
  const oldSave=JSON.parse(JSON.stringify(S));
  oldSave.unifiedCatalog={...clean,events:[
   ...clean.events,
   {...JSON.parse(JSON.stringify(clean.events[0])),id:'governo-fondazione'}
  ]};
  delete oldSave.studioEmptyCatalogMigration;
  const migrated=normalizeSave(oldSave);
  if(migrated.unifiedCatalog.events.length!==1||
     migrated.unifiedCatalog.events[0].id!==id||
     migrated.day!==S.day||
     migrated.regions.r1.pop!==S.regions.r1.pop)
   throw Error('Migrazione di un vecchio catalogo Studio non corretta');
  S.pending=null;S.expeditionReports=[];S.day=10;
  S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=null;
  UnifiedCatalog44.install(clean);
  S.eventLab.enabled=true;
  const before=S.morale;
  let activated=false;
  for(let i=0;i<20;i++){
   EventLab.evaluateNow();
   if(S.pending?.kind==='registry-lab'&&S.pending.eventId===id){activated=true;break;}
   S.day++;
  }
  if(!activated)throw Error('L\'evento importato non si attiva nel Gioco');
  const p=S.pending,ev=EventLab.event(p);
  const result=EventLab.commit(p,0,ev.choices[0]);
  if(!result.ok)throw Error('Commit non riuscito: '+JSON.stringify(result));
  if(S.pending)throw Error('Pending non chiuso');
  const after=S.morale;
  if(!(after>before))throw Error('Effetto morale non applicato: '+before+' -> '+after);
  const saved=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  if(!saved||saved.morale!==S.morale)throw Error('Persistenza dello stato non verificata');
  out.ok=true;out.before=before;out.after=after;out.eventId=id;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-clean-probe';el.textContent=JSON.stringify(out);document.body.append(el);
})();
`.replace('__CAT__',JSON.stringify(a.catalog)).replace('__ID__',JSON.stringify(a.id));
 const g=browser('Gioco',game);
 console.log('PASS Studio VUOTO -> crea evento -> export/validate -> Gioco -> attiva/commit/applica effetto',a.id,g.before,g.after);
}finally{fs.rmSync(folder,{recursive:true,force:true});}
