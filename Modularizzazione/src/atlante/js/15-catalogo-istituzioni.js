/* Interfaccia indipendente per il catalogo delle istituzioni.
   Atlante conserva un progetto locale; il Gioco conserva la versione nella partita. */
(function(){
'use strict';
const studio=!!window.AtlasCatalogAPI;
const embedded=document.getElementById('atlasEmbeddedProjectData');
const project=embedded?JSON.parse(embedded.textContent):null;
const key=project?'miociv-studio-istituzioni-'+project.id:'miociv-studio-istituzioni-v1';
let studioData;
function current(){
 if(studio){
  if(!studioData){try{const saved=localStorage.getItem(key);studioData=InstitutionCatalog.validate(saved?JSON.parse(saved):(project?.institutions||InstitutionCatalog.empty()));}catch{studioData=InstitutionCatalog.empty();}}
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
 let button=document.getElementById('institutionCatalogButton');
 if(!button){button=document.createElement('button');button.id='institutionCatalogButton';button.textContent='🏛 Istituzioni';Object.assign(button.style,{position:'fixed',right:'18px',bottom:'48px',zIndex:'2147483000',padding:'12px 17px',borderRadius:'8px',background:'#253c40',color:'white',border:'2px solid #efc67a',cursor:'pointer'});document.body.append(button);}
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

 if(studio){
  const editor=document.createElement('div');editor.style.cssText='border:1px solid #bbb;padding:12px;margin:12px 0;display:grid;gap:8px';
  const heading=document.createElement('h3');heading.textContent='Editor visuale istituzioni';editor.append(heading);
  const chooser=document.createElement('select'),fields=document.createElement('div');fields.style.cssText='display:grid;gap:8px';
  function field(label,value,change,multi=false){
   const wrap=document.createElement('label');wrap.style.cssText='display:grid;gap:3px';wrap.append(document.createTextNode(label));
   const el=document.createElement(multi?'textarea':'input');el.value=value;el.style.cssText='width:100%;box-sizing:border-box;padding:5px';
   el.addEventListener('change',()=>change(el.value));wrap.append(el);fields.append(wrap);
  }
  function read(){return InstitutionCatalog.validate(JSON.parse(textarea.value));}
  function refresh(){
   let cat;try{cat=read();}catch(e){status.textContent='Controlla il JSON prima di usare l’editor: '+e.message;return;}
   const prev=chooser.value;chooser.replaceChildren();
   for(const inst of cat.institutions){const opt=document.createElement('option');opt.value=inst.id;opt.textContent=inst.name+' ('+inst.id+')';chooser.append(opt);}
   if(cat.institutions.some(x=>x.id===prev))chooser.value=prev;
   fields.replaceChildren();
   const item=cat.institutions.find(x=>x.id===chooser.value);if(!item)return;
   function edit(fn){return v=>{fn(v);textarea.value=JSON.stringify(cat,null,2);status.textContent='Modifica pronta. Premi Valida e salva per conservarla.';};}
   field('ID stabile',item.id,edit(v=>item.id=v));
   field('Nome',item.name,edit(v=>item.name=v));
   field('Descrizione',item.description,edit(v=>item.description=v),true);
   const titles={authority:'Distribuzione autorità',legitimacy:'Legittimazione',duration:'Durata',reaction:'Gestione contestazioni',orientation:'Orientamento'};
   for(const [key,title] of Object.entries(titles)){
    const wrap=document.createElement('label');wrap.textContent=title+' (categoria)';
    const select=document.createElement('select');select.style.cssText='display:block;width:100%;padding:5px';
    for(const code of InstitutionCatalog.categories[key]){const opt=document.createElement('option');opt.value=code;opt.textContent=code;select.append(opt);}
    select.value=item[key].code;select.onchange=()=>{item[key].code=select.value;textarea.value=JSON.stringify(cat,null,2);};
    wrap.append(select);fields.append(wrap);
    field(title+' — descrizione',item[key].text,edit(v=>item[key].text=v),true);
   }
   for(const code of InstitutionCatalog.categories.scope){
    const wrap=document.createElement('label'),tick=document.createElement('input');
    tick.type='checkbox';tick.checked=item.scope.some(x=>x.code===code);
    tick.onchange=()=>{if(tick.checked&&!item.scope.some(x=>x.code===code))item.scope.push({code,text:code});else if(!tick.checked&&item.scope.length>1)item.scope=item.scope.filter(x=>x.code!==code);else if(!tick.checked)tick.checked=true;textarea.value=JSON.stringify(cat,null,2);refresh();};
    wrap.append(tick,document.createTextNode(' Competenza: '+code));fields.append(wrap);
    if(tick.checked){const scope=item.scope.find(x=>x.code===code);field('Descrizione — '+code,scope.text,edit(v=>scope.text=v),true);}
   }
  }
  chooser.onchange=refresh;editor.append(chooser,fields);
  const refreshButton=document.createElement('button');refreshButton.type='button';refreshButton.textContent='Aggiorna campi dal JSON';refreshButton.onclick=refresh;editor.append(refreshButton);
  const remove=document.createElement('button');remove.type='button';remove.textContent='Elimina istituzione selezionata';remove.onclick=()=>{try{const cat=read();cat.institutions=cat.institutions.filter(x=>x.id!==chooser.value);textarea.value=JSON.stringify(cat,null,2);refresh();}catch(e){status.textContent=e.message;}};editor.append(remove);
  panel.append(editor);button.addEventListener('click',()=>setTimeout(refresh,0));
  make('Esporta progetto completo',()=>{try{download(MioCivAtlasProject.exportProject(),'MioCiv_Progetto_Atlante.json');status.textContent='Esportati istituzioni ed eventi.';}catch(e){status.textContent=e.message;}});
 }else{
  make('Importa progetto completo',()=>{const pick=document.createElement('input');pick.type='file';pick.accept='.json,application/json';pick.onchange=async()=>{try{const f=pick.files[0];if(!f)return;if(f.size>800000)throw Error('File troppo grande');const project=JSON.parse(await f.text());MioCivAtlasProject.install(project);load();status.textContent='Progetto importato: istituzioni ed eventi salvati in una sola operazione. Eventi sospesi fino all’attivazione.';}catch(e){status.textContent='Importazione rifiutata: '+e.message;}};pick.click();});
 }
 make('Importa progetto completo JSON',()=>{const pick=document.createElement('input');pick.type='file';pick.accept='.json,application/json';pick.onchange=async()=>{try{const f=pick.files[0];if(!f)return;if(f.size>800000)throw Error('File troppo grande');MioCivAtlasProject.install(JSON.parse(await f.text()));load();status.textContent='Progetto validato e importato.';}catch(e){status.textContent='Importazione rifiutata: '+e.message;}};pick.click();});
 make('Chiudi',()=>panel.close());
 panel.append(h,info,textarea,status,controls);document.body.append(panel);
 document.addEventListener('click',event=>{if(event.target.closest?.('#institutionCatalogButton')){load();panel.showModal();}});
}
if(!studio){if(document.body)ui();else document.addEventListener('DOMContentLoaded',ui);}
window.MioCivInstitutions={current,install,validate:x=>InstitutionCatalog.validate(x)};
})();
