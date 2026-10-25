(function(){
'use strict';
const seed=JSON.parse(document.getElementById('technologyCatalogData').textContent),schema='miociv-technology-catalog/1.0',storage='miociv_atlante_tecnologie_v1';
const clone=x=>JSON.parse(JSON.stringify(x));
function validate(p){
 if(!p||p.schema!==schema||!Array.isArray(p.basics)||p.basics.length!==14||!Array.isArray(p.technologies))throw Error('Catalogo tecnologico non valido');
 const known=new Set(),ids=new Set();
 for(const x of p.basics){if(!x||typeof x.id!=='string'||known.has(x.id)||typeof x.title!=='string'||typeof x.description!=='string')throw Error('Competenza non valida');known.add(x.id);}
 for(const x of p.technologies){if(!x||typeof x.id!=='string'||ids.has(x.id)||!Array.isArray(x.prerequisites)||!Array.isArray(x.domains)||!Array.isArray(x.effects)||typeof x.title!=='string'||typeof x.description!=='string'||typeof x.discovery!=='string'||typeof x.historicalNotes!=='string'||typeof x.diffusion!=='string'||typeof x.group!=='string'||typeof x.kind!=='string'||x.effects.some(e=>!['proposto','implementato'].includes(e.status)||(e.parameter!==null&&typeof e.parameter!=='string')||typeof e.description!=='string'))throw Error('Tecnologia non valida: '+x?.id);ids.add(x.id);}
 for(const x of p.technologies)for(const req of x.prerequisites)if(!known.has(req)&&!ids.has(req))throw Error('Prerequisito sconosciuto: '+req);
 return clone(p);
}
// Il catalogo locale e' editoriale. Sincronizza solo i contratti operativi
// verificati dal Gioco e conserva le schede personalizzate e proposte.
function reconcile(saved){
 const merged=clone(saved);
 const byId=new Map(merged.technologies.map(t=>[t.id,t]));
 for(const official of seed.technologies){
  const previous=byId.get(official.id);
  if(!previous){merged.technologies.push(clone(official));continue;}
  if(official.implementation==='implementata'){
   // Stato ed effetti operativi non possono tornare a «proposti».
   previous.implementation='implementata';
   previous.effects=clone(official.effects);
   // Migra i vecchi testi predefiniti, ma non le modifiche dell'utente.
   if(official.id==='cucitura-pelli'){
    if(previous.description==='Punzoni e aghi adatti a unire le pelli.')previous.description=official.description;
    if(previous.discovery==='Esperienza pratica, osservazione e sperimentazione da dettagliare.')previous.discovery=official.discovery;
    if(previous.historicalNotes==='Da verificare rispetto al contesto cronologico e ambientale della partita.')previous.historicalNotes=official.historicalNotes;
    if(previous.domains.join(',')==='salute,riparo')previous.domains=clone(official.domains);
   }
  }
 }
 return validate(merged);
}
let catalog=validate(seed);
try{
 const saved=localStorage.getItem(storage);
 if(saved){
  catalog=reconcile(validate(JSON.parse(saved)));
  localStorage.setItem(storage,JSON.stringify(catalog));
 }
}catch(e){console.warn(e);}
const install=p=>{catalog=reconcile(validate(p));localStorage.setItem(storage,JSON.stringify(catalog));render();return clone(catalog);};
const style=document.createElement('style');style.textContent='#technologyOpen{position:fixed;right:18px;bottom:18px;z-index:9998;background:#153d32;color:white;border:2px solid #bda86b;border-radius:24px;padding:13px 20px;font-weight:bold;cursor:pointer}#technologyOverlay{position:fixed;inset:0;z-index:9999;background:#0d1b18ed;overflow:auto;padding:3vh 3vw}#technologyOverlay[hidden]{display:none}#technologyPanel{max-width:1050px;margin:auto;padding:22px;border-radius:12px;background:#f4eedb;color:#21372d}#technologyPanel h2,#technologyPanel h3{color:#1c4338}#technologyPanel button{padding:8px;margin:4px;border-radius:6px;cursor:pointer}#technologyPanel input,#technologyPanel textarea{padding:8px;width:100%;box-sizing:border-box;color:#172f24;background:white;border:1px solid #9aa79b;border-radius:5px}#technologyPanel label{display:block;margin:8px 0;font-weight:600}#technologyPanel label span{display:block;margin-bottom:4px}#technologyColumns{display:grid;grid-template-columns:1fr 2fr;gap:18px}#technologyList{max-height:70vh;overflow:auto}#technologyList button{display:block;width:100%;text-align:left}#technologyDetails{max-height:75vh;overflow:auto}#technologyPanel .tech-warning{padding:10px;background:#fff2c6;border-left:4px solid #987a2f}@media(max-width:700px){#technologyColumns{grid-template-columns:1fr}#technologyList{max-height:30vh}}';document.head.append(style);
const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const button=make('button','Tecnologie');button.id='technologyOpen';button.hidden=true;
const overlay=make('section');overlay.id='technologyOverlay';overlay.hidden=true;overlay.innerHTML='<div id="technologyPanel"><button id="technologyClose" style="float:right">Chiudi</button><h2>Atlante · Catalogo delle tecnologie</h2><p class="tech-warning">Archivio editoriale: le tecnologie implementate descrivono meccaniche già presenti nel Gioco; le altre schede restano proposte non operative.</p><div id="technologyToolbar"></div><div id="technologyColumns"><div id="technologyList"></div><div id="technologyDetails"></div></div></div>';
let selected=catalog.technologies[0]?.id||'',query='',family='all',section='technologies';
button.onclick=()=>{overlay.hidden=false;render();};overlay.querySelector('#technologyClose').onclick=()=>overlay.hidden=true;
overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.hidden=true;});
function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(catalog,null,2)],{type:'application/json'})),a=make('a');a.href=url;a.download='MioCiv_Tecnologie.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function render(){
 const bar=overlay.querySelector('#technologyToolbar');bar.replaceChildren();
 const tabs=make('div');tabs.className='tech-tabs';for(const [id,label] of [['technologies','Tecnologie sviluppabili'],['basics','Conoscenze iniziali (14)']]){const t=make('button',label);t.type='button';t.setAttribute('aria-pressed',String(section===id));t.onclick=()=>{section=id;render();};tabs.append(t);}bar.append(tabs);
 const search=make('input');search.placeholder=section==='basics'?'Cerca conoscenza iniziale':'Cerca tecnologia';search.value=query;search.oninput=()=>{query=search.value;renderList();};bar.append(search);
 if(section==='technologies'){const sel=make('select');sel.id='technologyFamilyFilter';sel.setAttribute('aria-label','Filtra per famiglia');const opt=make('option','Tutte le famiglie');opt.value='all';sel.append(opt);for(const name of [...new Set(catalog.technologies.map(t=>t.group))].sort((a,b)=>a.localeCompare(b,'it'))){const o=make('option',name);o.value=name;sel.append(o);}if(family!=='all'&&!catalog.technologies.some(t=>t.group===family))family='all';sel.value=family;sel.onchange=()=>{family=sel.value;renderList();};bar.append(sel);}
 const file=make('input');file.type='file';file.accept='.json,application/json';file.hidden=true;file.onchange=async()=>{try{if(file.files[0])install(JSON.parse(await file.files[0].text()));}catch(e){alert(e.message);}file.value='';};bar.append(file);
 for(const [name,fn] of [['Nuova tecnologia',()=>{const next=clone(catalog);let id='tecnologia-nuova',i=2;while(next.technologies.some(t=>t.id===id))id='tecnologia-nuova-'+i++;next.technologies.push({id,title:'Nuova tecnologia',group:'Da classificare',description:'',kind:'abilitante',prerequisites:[],domains:[],effects:[],discovery:'',diffusion:'pratica',implementation:'proposta',historicalNotes:'',enabled:true});selected=id;install(next);}]]){const b=make('button',name);b.onclick=fn;if(section==='technologies')bar.append(b);}
 renderList();
}
function renderList(){
 const list=overlay.querySelector('#technologyList');list.replaceChildren();const q=query.toLowerCase();
 if(section==='basics'){
  list.append(make('h3','Patrimonio culturale iniziale'));
  for(const c of catalog.basics.filter(x=>(x.title+' '+x.description).toLowerCase().includes(q))){const d=make('details'),summary=make('summary',c.title);d.append(summary,make('p',c.description));list.append(d);}
  const host=overlay.querySelector('#technologyDetails');host.replaceChildren();host.append(make('h3','14 conoscenze fondamentali'),make('p','Sono capacità possedute dalla comunità all’inizio della partita, non tecnologie da ricercare e non risorse di magazzino.'));
  for(const c of catalog.basics){const card=make('div');card.className='tech-basic-card';card.append(make('h4',c.title),make('p',c.description));host.append(card);}return;
 }
 const matches=catalog.technologies.filter(t=>(family==='all'||t.group===family)&&(t.title+' '+t.group+' '+t.description).toLowerCase().includes(q));
 list.append(make('h3','Tecnologie · '+matches.length+' / '+catalog.technologies.length));
 for(const t of matches){const b=make('button',t.title+' · '+t.group);b.className='tech-entry';b.setAttribute('aria-current',String(t.id===selected));b.onclick=()=>{selected=t.id;renderList();};list.append(b);}
 if(matches.length&&!matches.some(t=>t.id===selected))selected=matches[0].id;
 if(!matches.length){overlay.querySelector('#technologyDetails').replaceChildren(make('p','Nessuna tecnologia corrisponde ai filtri.'));return;}
 renderDetails();
}
// Collegamenti calcolati dall'unico catalogo degli eventi, non duplicati in tecnologia.
function linkedEvents(technologyId){
 const events=window.AtlasStudioTechnologyBridge?.events?.()||[];
 const out=[];
 for(const e of events){
  const choices=[];
  for(const c of e.choices||[]){
   const roles=new Set();
   for(const a of c.actions||[]){
    const tech=a.op==='technology.cucitura.experience'?'cucitura-pelli':a.technology;
    if(tech!==technologyId)continue;
    if(a.op==='technology.experiment.unlock')roles.add('Apre la possibilità di sperimentare');
    else if(a.op==='technology.progress.gain'||a.op==='technology.cucitura.experience')roles.add('Contribuisce al progresso');
    else roles.add(a.op);
   }
   if(roles.size)choices.push({id:c.id,label:c.label,roles:[...roles]});
  }
  if(choices.length)out.push({id:e.id,title:e.title,choices});
 }
 return out;
}
function renderDetails(){
 const host=overlay.querySelector('#technologyDetails');host.replaceChildren();const t=catalog.technologies.find(x=>x.id===selected);
 if(!t){host.append(make('p','Seleziona una tecnologia'));return;}host.append(make('h3',t.title),make('p','ID: '+t.id+' · Stato: '+t.implementation+(t.implementation==='implementata'?' (operativa nel Gioco)':' (non operativa)')));
 function field(title,key,large){const label=make('label'),caption=make('span',title),input=make(large?'textarea':'input');input.value=Array.isArray(t[key])?t[key].join(', '):t[key];if(large)input.rows=3;input.onchange=()=>{const next=clone(catalog),item=next.technologies.find(x=>x.id===t.id);item[key]=Array.isArray(t[key])?input.value.split(',').map(x=>x.trim()).filter(Boolean):input.value;try{install(next);selected=t.id;}catch(e){alert(e.message);renderDetails();}};label.append(caption,input);host.append(label);}
 const associated=make('section');associated.className='tech-associated-events';
 associated.append(make('h4','Eventi associati'));
 const linked=linkedEvents(t.id);
 associated.append(make('p',linked.length+' eventi collegati tramite effetti dichiarativi. Elenco aggiornato automaticamente.'));
 if(!linked.length)associated.append(make('p','Nessun evento associato: verifica il percorso di scoperta.'));
 for(const event of linked){
  const item=make('div');item.className='tech-event-reference';
  const jump=make('button','Apri evento: '+event.title);jump.type='button';
  jump.onclick=()=>window.AtlasStudioTechnologyBridge?.openEvent?.(event.id);
  item.append(jump);
  for(const choice of event.choices)item.append(make('p','Scelta «'+choice.label+'»: '+choice.roles.join('; ')));
  associated.append(item);
 }
 host.append(associated);
 field('Nome','title');field('Famiglia','group');field('Descrizione','description',true);field('Tipologia','kind');field('Conoscenze richieste (ID, non risorse di magazzino)','prerequisites');
 if(t.id==='utensili-compositi'){const explain=make('p','Materiali per la produzione: legno e materiali aggregati già gestiti dall’Artigianato. La conoscenza «Fibre e legature» non crea né consuma una risorsa «fibre». Nessun costo aggiuntivo implementato.');explain.className='tech-warning';host.append(explain);}field('Ambiti coinvolti','domains');field('Scoperta','discovery',true);field('Diffusione','diffusion');field('Note storiche','historicalNotes',true);
 const operational=t.implementation==='implementata';const label=make('label'),caption=make('span',operational?'Effetti verificati nel Gioco (sola lettura)':'Effetti proposti (uno per riga)'),input=make('textarea');input.disabled=operational;input.rows=4;input.value=t.effects.map(x=>x.description).join('\n');input.onchange=()=>{const next=clone(catalog);next.technologies.find(x=>x.id===t.id).effects=input.value.split('\n').map(x=>x.trim()).filter(Boolean).map(description=>({description,status:'proposto',parameter:null}));install(next);selected=t.id;};label.append(caption,input);host.append(label);
 const del=make('button','Elimina scheda');del.disabled=t.implementation==='implementata';del.onclick=()=>{if(!confirm('Eliminare questa tecnologia?'))return;const next=clone(catalog);next.technologies=next.technologies.filter(x=>x.id!==t.id);try{selected=next.technologies[0]?.id||'';install(next);}catch(e){alert(e.message);}};host.append(del);
}
window.MioCivTecnologieStudio={schema,validate,snapshot:()=>clone(catalog),install,select(id){if(!catalog.technologies.some(t=>t.id===id))return false;selected=id;section='technologies';family='all';query='';render();return true;},mount(host){if(!host)return;host.replaceChildren(overlay);overlay.hidden=false;overlay.style.cssText='position:static;inset:auto;background:none;overflow:visible;padding:0;';const panel=overlay.querySelector('#technologyPanel');panel.style.cssText='max-width:none;margin:0;box-shadow:none;';overlay.querySelector('#technologyClose').hidden=true;render();}};
})();