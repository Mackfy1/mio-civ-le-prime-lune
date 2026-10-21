/* Interfaccia indipendente per il catalogo delle istituzioni.
   Atlante conserva un progetto locale; il Gioco conserva la versione nella partita. */
(function(){
'use strict';
const studio=!!window.AtlasCatalogAPI;
const key='miociv-studio-istituzioni-v1';
let studioData;
function current(){
 if(studio){
  if(!studioData){try{studioData=InstitutionCatalog.validate(JSON.parse(localStorage.getItem(key)));}catch{studioData=InstitutionCatalog.empty();}}
  return studioData;
 }
 return typeof S!=='undefined'?(S.institutionCatalog||InstitutionCatalog.empty()):InstitutionCatalog.empty();
}
function install(c){
 const checked=InstitutionCatalog.validate(c);
 if(studio){studioData=checked;localStorage.setItem(key,JSON.stringify(checked));}
 else{
  if(typeof S==='undefined'||!S)throw Error('Nessuna partita attiva');
  if(S.pending)throw Error('Concludere prima la decisione in corso');
  S.institutionCatalog=checked;
  if(typeof save==='function')save(true);
 }
 return checked;
}
function download(blob,name){
 const url=URL.createObjectURL(new Blob([JSON.stringify(blob,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function ui(){
 if(document.getElementById('institutionCatalogButton'))return;
 const button=document.createElement('button');
 button.id='institutionCatalogButton';button.textContent='Istituzioni';
 Object.assign(button.style,{position:'fixed',right:'18px',bottom:'18px',zIndex:'9000',padding:'10px 15px',borderRadius:'8px',background:'#243a48',color:'white',border:'1px solid #bcbcbc',cursor:'pointer'});
 const panel=document.createElement('dialog');panel.id='institutionCatalogDialog';panel.style.cssText='max-width:760px;width:92vw;max-height:90vh;overflow:auto;padding:18px;color:#242424;background:#fff;border:1px solid #777;border-radius:10px;z-index:9001';
 const h=document.createElement('h2');h.textContent='Catalogo delle Istituzioni';
 const info=document.createElement('p');info.textContent=studio?'Definisci istituzioni ed esporta il JSON.':'Importa un catalogo validato nella partita. I testi non applicano effetti meccanici.';
 const textarea=document.createElement('textarea');textarea.style.cssText='width:100%;height:340px;font-family:monospace;font-size:12px;box-sizing:border-box';
 const status=document.createElement('p');status.setAttribute('role','status');
 const controls=document.createElement('div');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
 const make=(title,fn)=>{const b=document.createElement('button');b.textContent=title;b.type='button';b.style.cssText='padding:8px;cursor:pointer';b.onclick=fn;controls.append(b);return b};
 function load(){textarea.value=JSON.stringify(current(),null,2);status.textContent='';}
 make('Valida e salva',()=>{try{install(JSON.parse(textarea.value));status.textContent='Catalogo validato e salvato.';}catch(e){status.textContent='Errore: '+e.message;}});
 if(studio)make('Aggiungi istituzione',()=>{try{const c=InstitutionCatalog.validate(JSON.parse(textarea.value));let i=1,id;do{id='istituzione-'+i++;}while(InstitutionCatalog.find(c,id));c.institutions.push(InstitutionCatalog.newInstitution(id));textarea.value=JSON.stringify(c,null,2);status.textContent='Nuova definizione aggiunta. Modifica i campi e salva.';}catch(e){status.textContent='Errore: '+e.message;}});
 make('Esporta JSON',()=>{try{const c=InstitutionCatalog.validate(JSON.parse(textarea.value));download(c,'MioCiv_Istituzioni.json');status.textContent='Catalogo esportato.';}catch(e){status.textContent=e.message;}});
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>200000)throw Error('File troppo grande');let c=InstitutionCatalog.validate(JSON.parse(await f.text()));textarea.value=JSON.stringify(c,null,2);status.textContent='JSON caricato nell’editor. Premi Valida e salva per applicarlo.';}catch(e){status.textContent='Importazione rifiutata: '+e.message;}finally{file.value='';}};
 controls.append(file);
 make('Chiudi',()=>panel.close());
 panel.append(h,info,textarea,status,controls);document.body.append(button,panel);
 button.onclick=()=>{load();panel.showModal();};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
window.MioCivInstitutions={current,install,validate:x=>InstitutionCatalog.validate(x)};
})();
