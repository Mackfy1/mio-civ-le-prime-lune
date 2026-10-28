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
  const previous=validate(JSON.parse(saved));
  const ids=new Set(seed.technologies.map(t=>t.id));
  // Conserva le personalizzazioni locali delle schede note e le tecnologie create dall'utente.
  const merged=clone(seed);
  for(const t of previous.technologies){const index=merged.technologies.findIndex(x=>x.id===t.id);if(index>=0){merged.technologies[index]=t;}else if(!ids.has(t.id)){merged.technologies.push(t);ids.add(t.id);}}
  catalog=reconcile(validate(merged));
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
 const tabs=make('div');tabs.className='tech-tabs';for(const [id,label] of [['technologies','Tecnologie sviluppabili'],['basics','Conoscenze iniziali (14)'],['map','Mappa delle tecnologie']]){const t=make('button',label);t.type='button';t.setAttribute('aria-pressed',String(section===id));t.onclick=()=>{section=id;render();};tabs.append(t);}bar.append(tabs);
 if(section==='map'){renderList();return;}
 const search=make('input');search.placeholder=section==='basics'?'Cerca conoscenza iniziale':'Cerca tecnologia';search.value=query;search.oninput=()=>{query=search.value;renderList();};bar.append(search);
 if(section==='technologies'){const sel=make('select');sel.id='technologyFamilyFilter';sel.setAttribute('aria-label','Filtra per famiglia');const opt=make('option','Tutte le famiglie');opt.value='all';sel.append(opt);for(const name of [...new Set(catalog.technologies.map(t=>t.group))].sort((a,b)=>a.localeCompare(b,'it'))){const o=make('option',name);o.value=name;sel.append(o);}if(family!=='all'&&!catalog.technologies.some(t=>t.group===family))family='all';sel.value=family;sel.onchange=()=>{family=sel.value;renderList();};bar.append(sel);}
 const file=make('input');file.type='file';file.accept='.json,application/json';file.hidden=true;file.onchange=async()=>{try{if(file.files[0])install(JSON.parse(await file.files[0].text()));}catch(e){alert(e.message);}file.value='';};bar.append(file);
 for(const [name,fn] of [['Nuova tecnologia',()=>{const next=clone(catalog);let id='tecnologia-nuova',i=2;while(next.technologies.some(t=>t.id===id))id='tecnologia-nuova-'+i++;next.technologies.push({id,title:'Nuova tecnologia',group:'Da classificare',description:'',kind:'abilitante',prerequisites:[],domains:[],effects:[],discovery:'',diffusion:'pratica',implementation:'proposta',historicalNotes:'',enabled:true});selected=id;install(next);}]]){const b=make('button',name);b.onclick=fn;if(section==='technologies')bar.append(b);}
 renderList();
}
function renderList(){
 const list=overlay.querySelector('#technologyList');list.replaceChildren();overlay.querySelector('#technologyColumns').classList.remove('mc-map-wide');if(section==='map'){renderTechnologyMap();return;}const q=query.toLowerCase();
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

function renderTechnologyMap(){
 const list=overlay.querySelector('#technologyList'),detail=overlay.querySelector('#technologyDetails');
 list.replaceChildren();detail.replaceChildren();overlay.querySelector('#technologyColumns').classList.add('mc-map-wide');
 const all=[...catalog.basics.map(x=>({...x,isBasic:true,prerequisites:[],group:'Conoscenze iniziali'})),...catalog.technologies];
 const lookup=new Map(all.map(x=>[x.id,x])),depths=new Map();
 function depth(id,path=new Set()){
  if(depths.has(id))return depths.get(id);if(path.has(id))return 0;
  const t=lookup.get(id);if(!t)return 0;const next=new Set(path);next.add(id);
  const n=t.isBasic?0:1+Math.max(0,...(t.prerequisites||[]).map(r=>depth(r,next)));
  depths.set(id,Math.min(12,n));return depths.get(id);
 }
 all.forEach(x=>depth(x.id));const columns=new Map();
 all.forEach(x=>{const d=depth(x.id);if(!columns.has(d))columns.set(d,[]);columns.get(d).push(x);});
 const xgap=340,ygap=95,nw=268,nh=64,positions=new Map();
 for(const [d,items] of columns)items.sort((a,b)=>a.group.localeCompare(b.group,'it')||a.title.localeCompare(b.title,'it')).forEach((t,i)=>positions.set(t.id,{x:45+d*xgap,y:60+i*ygap}));
 const width=Math.max(1800,145+(Math.max(...columns.keys())+1)*xgap),height=Math.max(900,170+Math.max(...[...columns.values()].map(x=>x.length))*ygap);
 const colors=['#e7b78b','#b3d5ae','#9bbfda','#d1b6e3','#e0d387','#b0d7d5','#e9bfc4','#bdc7ed','#c5d8aa','#d2b9a0','#f0cba5','#bbcbd5'];
 const groups=[...new Set(all.map(x=>x.group))].sort((a,b)=>a.localeCompare(b,'it')),color=new Map(groups.map((g,i)=>[g,colors[i%colors.length]]));
 const ns='http://www.w3.org/2000/svg';
 const mk=(type,attributes,parent)=>{const el=document.createElementNS(ns,type);for(const [k,v] of Object.entries(attributes||{}))el.setAttribute(k,String(v));if(parent)parent.append(el);return el;};
 const container=make('section');container.className='mc-technology-map-page';
 const heading=make('h3','Mappa delle tecnologie'),intro=make('p','Trascina per navigare, usa la rotella o i pulsanti per ingrandire e clicca un nodo per aprirne la scheda. I colori indicano le famiglie tecnologiche.');
 const legend=make('div');legend.className='mc-map-legend';let mapFamily='all';const legendButtons=new Map();
 for(const group of groups){const b=make('button',group);b.type='button';b.style.backgroundColor=color.get(group);b.style.color='#18372b';b.setAttribute('aria-pressed','false');legendButtons.set(group,b);legend.append(b);}
 const status=make('span','Tutte le famiglie visibili');status.className='mc-map-filter-status';
 const reset=make('button','Mostra tutte');reset.hidden=true;legend.append(reset,status);
 const controls=make('div');controls.className='mc-map-controls';controls.innerHTML='<button type="button" data-z="out">−</button><button type="button" data-z="in">+</button><button type="button" data-z="reset">Adatta</button><span data-zoom-label>100%</span>';
 const viewport=make('div');viewport.className='mc-map-panzoom';
 const svg=mk('svg',{width,height,viewBox:`0 0 ${width} ${height}`,role:'img','aria-label':'Mappa delle dipendenze tecnologiche'},viewport);
 const defs=mk('defs',{},svg),arrow=mk('marker',{id:'mcTechMapArrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'},defs);
 mk('path',{d:'M0 0 L10 5 L0 10z',fill:'#a0b4a4'},arrow);
 for(const t of all){const b=positions.get(t.id);for(const req of t.prerequisites||[]){const a=positions.get(req);if(!a)continue;mk('path',{'data-from':req,'data-to':t.id,d:`M${a.x+nw} ${a.y+nh/2} C${a.x+nw+45} ${a.y+nh/2} ${b.x-45} ${b.y+nh/2} ${b.x} ${b.y+nh/2}`,fill:'none',stroke:'#91b9a2','stroke-width':2,'marker-end':'url(#mcTechMapArrow)'},svg);}}
 function openNode(id){const t=lookup.get(id);if(!t)return;section=t.isBasic?'basics':'technologies';selected=id;query=t.isBasic?t.title:'';family='all';render();}
 for(const t of all){const p=positions.get(t.id),g=mk('g',{transform:`translate(${p.x},${p.y})`,class:'mc-tech-node',tabindex:0,role:'button','aria-label':t.title,'data-tech':t.id},svg);
  mk('rect',{width:nw,height:nh,rx:9,fill:color.get(t.group),stroke:'#4a635b','stroke-width':1.5},g);
  mk('text',{x:12,y:25,fill:'#1a342d','font-size':13,'font-weight':700,'pointer-events':'none'},g).textContent=t.title.length>32?t.title.slice(0,30)+'…':t.title;
  mk('text',{x:12,y:46,fill:'#345248','font-size':11,'pointer-events':'none'},g).textContent=t.group;
  g.addEventListener('click',()=>openNode(t.id));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openNode(t.id);}});
 }
 function applyFamily(group){mapFamily=group;const shown=new Set(all.filter(t=>group==='all'||t.group===group).map(t=>t.id));
 svg.querySelectorAll('.mc-tech-node').forEach(n=>{n.style.display=shown.has(n.dataset.tech)?'':'none';});
 svg.querySelectorAll('path[data-from][data-to]').forEach(e=>{e.style.display=shown.has(e.dataset.from)&&shown.has(e.dataset.to)?'':'none';});
 legendButtons.forEach((b,name)=>b.setAttribute('aria-pressed',String(name===group)));reset.hidden=group==='all';status.textContent=group==='all'?'Tutte le famiglie visibili':'Filtro: '+group;}
 legendButtons.forEach((b,group)=>b.onclick=()=>applyFamily(mapFamily===group?'all':group));reset.onclick=()=>applyFamily('all');
 container.append(heading,intro,legend,controls,viewport);detail.append(container);applyFamily('all');
 setupMapNavigation(viewport,svg,controls,width,height);
}
function setupMapNavigation(viewport,svg,controls,width,height){
 let zoom=1,drag=null;const label=controls.querySelector('[data-zoom-label]');
 function apply(next,cx=viewport.clientWidth/2,cy=viewport.clientHeight/2){const old=zoom;zoom=Math.max(.22,Math.min(3.5,next));const x=(viewport.scrollLeft+cx)/old,y=(viewport.scrollTop+cy)/old;svg.style.width=(width*zoom)+'px';svg.style.height=(height*zoom)+'px';viewport.scrollLeft=x*zoom-cx;viewport.scrollTop=y*zoom-cy;label.textContent=Math.round(zoom*100)+'%';}
 controls.addEventListener('click',e=>{const a=e.target.closest('[data-z]');if(!a)return;if(a.dataset.z==='reset'){apply(Math.min(1,(viewport.clientWidth-15)/width));viewport.scrollLeft=0;viewport.scrollTop=0;}else apply(zoom*(a.dataset.z==='in'?1.2:1/1.2));});
 viewport.addEventListener('wheel',e=>{e.preventDefault();const r=viewport.getBoundingClientRect();apply(zoom*(e.deltaY<0?1.13:1/1.13),e.clientX-r.left,e.clientY-r.top);},{passive:false});
 viewport.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.mc-tech-node'))return;drag={x:e.clientX,y:e.clientY,sx:viewport.scrollLeft,sy:viewport.scrollTop};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging');});
 viewport.addEventListener('pointermove',e=>{if(!drag)return;viewport.scrollLeft=drag.sx-(e.clientX-drag.x);viewport.scrollTop=drag.sy-(e.clientY-drag.y);});
 for(const event of ['pointerup','pointercancel'])viewport.addEventListener(event,()=>{drag=null;viewport.classList.remove('dragging');});
 requestAnimationFrame(()=>{apply(Math.max(.35,Math.min(1,(viewport.clientWidth-15)/width)));viewport.scrollLeft=0;viewport.scrollTop=0;});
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

/* Restored interaction for Atlas EVENT map; independent from technology map. */
(function(){
 'use strict';
 const initialized=new WeakSet();
 function setup(board){
  if(initialized.has(board))return;
  const svg=board.querySelector('svg[viewBox]');if(!svg)return;
  initialized.add(board);
  const base=svg.viewBox.baseVal;
  const width=base.width,height=base.height;
  if(!(width>0&&height>0))return;
  let zoom=1,drag=null,dragged=false;
  const bar=document.createElement('div');bar.className='mc-event-zoom-bar';
  bar.innerHTML='<button type="button" data-map-zoom="in" aria-label="Ingrandisci la mappa">+</button><button type="button" data-map-zoom="out" aria-label="Riduci la mappa">−</button><button type="button" data-map-zoom="fit">Adatta</button><button type="button" data-map-zoom="100">100%</button><output aria-live="polite">100%</output><span>Rotella: zoom senza Ctrl · trascina lo sfondo per spostarti · clicca una casella per aprirla</span>';
  board.parentNode.insertBefore(bar,board);
  const out=bar.querySelector('output');
  const apply=(next,cx=board.clientWidth/2,cy=board.clientHeight/2)=>{
   const old=zoom;zoom=Math.max(.12,Math.min(4,Number(next)||1));
   const bx=(board.scrollLeft+cx)/old,by=(board.scrollTop+cy)/old;
   svg.style.setProperty('width',(width*zoom)+'px','important');
   svg.style.setProperty('height',(height*zoom)+'px','important');
   board.scrollLeft=bx*zoom-cx;board.scrollTop=by*zoom-cy;
   out.textContent=Math.round(zoom*100)+'%';
  };
  const fit=()=>Math.max(.12,Math.min(1,(board.clientWidth-20)/width,(board.clientHeight-20)/height));
  bar.addEventListener('click',e=>{
   const b=e.target.closest('[data-map-zoom]');if(!b)return;
   const z=b.dataset.mapZoom;
   if(z==='fit'){apply(fit());board.scrollLeft=0;board.scrollTop=0;}
   else if(z==='100')apply(1);
   else apply(zoom*(z==='in'?1.3:1/1.3));
  });
  board.addEventListener('wheel',e=>{
   e.preventDefault();e.stopPropagation();
   const r=board.getBoundingClientRect();
   apply(zoom*(e.deltaY<0?1.18:1/1.18),e.clientX-r.left,e.clientY-r.top);
  },{passive:false});
  board.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.target.closest('.st-map-card'))return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:board.scrollLeft,top:board.scrollTop};dragged=false;
   board.setPointerCapture(e.pointerId);board.classList.add('mc-map-dragging');
  });
  board.addEventListener('pointermove',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.abs(dx)+Math.abs(dy)>4)dragged=true;
   board.scrollLeft=drag.left-dx;board.scrollTop=drag.top-dy;
  });
  function end(){drag=null;board.classList.remove('mc-map-dragging');}
  board.addEventListener('pointerup',end);board.addEventListener('pointercancel',end);
  board.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopPropagation();dragged=false;}},true);
  apply(fit());board.scrollLeft=0;board.scrollTop=0;
 }
 function discover(){document.querySelectorAll('#atlasStudioApp .st-map-board').forEach(setup);}
 const observer=new MutationObserver(discover);
 function start(){observer.observe(document.body,{subtree:true,childList:true});discover();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
