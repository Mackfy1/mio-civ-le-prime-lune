
'use strict';
(function(){
 const PACK_SCHEMA='miociv-unified-events/1.1',KEY='miociv_atlante_unificati_v4_1_candidato',LEGACY_KEY='miociv_atlante_unificati_v4_0_candidato';
 const base=JSON.parse(document.getElementById('unifiedV4Data').textContent);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const original=copy(base);
 const allowed=new Map(original.events.map(e=>[e.id,e]));
 const $=id=>document.getElementById(id);
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
 let pack=copy(base),selection=base.events[0]?.id??null,previewPhase='travel';
 const safeTemplate=v=>{if(typeof v!=='string'||v.length>16000)return false;const t=v.match(/\{\{[^{}]*\}\}/g)||[];const remainder=v.replace(/\{\{[^{}]*\}\}/g,'');return t.every(x=>['{{originale}}','{{giorno}}','{{regione}}','{{specie}}'].includes(x))&&!remainder.includes('{{')&&!remainder.includes('}}');};
 function upgradeLegacy(p){
  if(p?.schema!== 'miociv-unified-events/1.0')return p;
  const upgraded=copy(p);upgraded.schema=PACK_SCHEMA;upgraded.version='4.1-da-v4.0';
  for(const e of upgraded.events||[]){const old=allowed.get(e.id);if(!old)throw Error('ID sconosciuto');e.activation=copy(old.activation);e.resolution=copy(old.resolution);}
  return upgraded;
 }
 function validate(p){
  if(!p||p.schema!==PACK_SCHEMA||!Array.isArray(p.events)||p.events.length!==original.events.length)throw Error('Formato o numero eventi non compatibile.');
  const seen=new Set();
  for(const e of p.events){
   const old=allowed.get(e.id);
   if(!old||seen.has(e.id)||e.kind!==old.kind||e.runtime!==old.runtime||e.mode!=='native-presentation')throw Error('ID o binding nativo non valido: '+e.id);
   seen.add(e.id);
   if(Object.keys(e).sort().join('|')!=='activation|choices|id|kind|mode|resolution|runtime|text|title|variants')throw Error('Campi extra: '+e.id);
   for(const name of ['activation','resolution']){const expected=old[name],given=e[name];if(!given||Object.keys(given).length!==Object.keys(expected).length||Object.keys(expected).some(k=>given[k]!==expected[k]))throw Error('Contratto nativo modificato: '+e.id);}
   if(!safeTemplate(e.title)||!safeTemplate(e.text))throw Error('Testo o segnaposto non ammesso: '+e.id);
   if(!Array.isArray(e.choices)||e.choices.length!==old.choices.length)throw Error('Ordine/numero scelte errato: '+e.id);
   for(let i=0;i<e.choices.length;i++){const c=e.choices[i];if(!c||Object.keys(c).sort().join('|')!=='description|id|label'||c.id!==old.choices[i].id||!safeTemplate(c.label)||!safeTemplate(c.description))throw Error('Scelta non compatibile: '+e.id);}
   if(!Array.isArray(e.variants)||e.variants.length>3)throw Error('Numero varianti non ammesso.');
   const used=new Set(),phases=new Set();
   for(const v of e.variants){
    if(!v||typeof v.id!=='string'||v.id.length>60||used.has(v.id)||Object.keys(v).sort().join('|')!=='choices|id|when'||!v.when||Object.keys(v.when).join('|')!=='phase'||!['return','travel','search'].includes(v.when.phase)||phases.has(v.when.phase)||e.kind!=='expedition')throw Error('Variante non autorizzata.');
    used.add(v.id);phases.add(v.when.phase);
    if(!Array.isArray(v.choices)||!v.choices.length||v.choices.length>old.choices.length)throw Error('Scelte variante non valide.');
    const choiceSet=new Set();
    for(const c of v.choices){if(!c||Object.keys(c).sort().join('|')!=='description|id|label'||choiceSet.has(c.id)||!old.choices.some(x=>x.id===c.id)||!safeTemplate(c.label)||!safeTemplate(c.description))throw Error('Variante con scelta sconosciuta.');choiceSet.add(c.id);}
   }
  }
  return true;
 }
 try{const saved=localStorage.getItem(KEY)||localStorage.getItem(LEGACY_KEY);if(saved){const test=upgradeLegacy(JSON.parse(saved));validate(test);pack=test;}}catch(_){pack=copy(base);}
 function save(){validate(pack);try{localStorage.setItem(KEY,JSON.stringify(pack));}catch(_){$('unifiedV4Status').textContent='Salvataggio locale limitato: esporta il JSON per conservarlo.'}}
 function notify(message){$('unifiedV4Status').textContent=message;}
 function field(parent,label,value,onInput,multi=false){
  const wrap=make('label');wrap.append(make('span','',label));
  const control=make(multi?'textarea':'input');if(!multi)control.type='text';control.value=value;
  control.addEventListener('change',()=>{const snapshot=copy(pack);try{onInput(control.value);save();showList();showDetail();notify('Testo aggiornato. Esporta il JSON v4 quando hai finito.');}catch(err){pack=snapshot;showList();showDetail();notify('Modifica non valida: '+err.message)}});
  wrap.append(control);parent.append(wrap);
 }
 function showList(){
  const list=$('unifiedV4List');list.replaceChildren();
  for(const e of pack.events){const b=make('button','',e.title==='{{originale}}'?e.id:e.title);b.type='button';b.setAttribute('aria-selected',String(e.id===selection));b.onclick=()=>{selection=e.id;showList();showDetail()};list.append(b);}
 }
 function showDetail(){
  const editor=$('unifiedV4Editor');editor.replaceChildren();const e=pack.events.find(x=>x.id===selection);
  if(!e){editor.append(make('p','uv4-hint','Nessun evento pilota predefinito. Questo editor legacy non contiene più contratti nativi.'));return;}
  editor.append(make('p','uv4-subtitle',e.id+' · '+e.kind+' · '+e.runtime));
  editor.append(make('p','uv4-hint','Contratto protetto: attivazione '+e.activation.engine+' ('+e.activation.key+') · risoluzione '+(e.resolution.mode==='none'?'nessuna':e.resolution.engine)+'. Il JSON non contiene codice.'));
  field(editor,'Titolo',e.title,v=>{e.title=v;showList()});
  field(editor,'Testo dell’evento (usa {{originale}} per i dati vivi)',e.text,v=>{e.text=v},true);
  for(let i=0;i<e.choices.length;i++){
   const c=e.choices[i];editor.append(make('h4','uv4-subtitle','Scelta '+(i+1)+' · '+c.id));
   field(editor,'Etichetta del pulsante',c.label,v=>{c.label=v});
   field(editor,'Descrizione della scelta',c.description,v=>{c.description=v},true);
  }
  if(e.kind==='expedition'){
   editor.append(make('h4','uv4-subtitle','Variante di ritorno (solo quando la spedizione rientra)'));
   let v=e.variants.find(x=>x.when.phase==='return');
   if(!v){const add=make('button','','Aggiungi variante ritorno');add.onclick=()=>{e.variants.push({id:'fase-ritorno',when:{phase:'return'},choices:[{id:e.choices[2].id,label:'{{originale}}',description:'{{originale}}'}]});save();showDetail()};editor.append(add)}
   else for(const choice of v.choices){const master=e.choices.find(x=>x.id===choice.id);editor.append(make('p','uv4-hint','Sostituzione contestuale per: '+master.id));field(editor,'Etichetta durante il ritorno',choice.label,val=>{choice.label=val});field(editor,'Descrizione durante il ritorno',choice.description,val=>{choice.description=val},true);}
  }
  editor.append(make('h4','uv4-subtitle','Anteprima contestuale (nessun effetto reale)'));
  const sample=s=>s.replace(/\{\{originale\}\}/g,'[testo dinamico originale]').replace(/\{\{giorno\}\}/g,'12').replace(/\{\{regione\}\}/g,'[regione conosciuta]').replace(/\{\{specie\}\}/g,'[animale]');
  if(e.kind==='expedition'){
   const selector=make('select');selector.setAttribute('aria-label','Fase per anteprima');
   for(const [value,label] of [['travel','Viaggio'],['search','Ricerca'],['return','Ritorno']]){const opt=make('option','',label);opt.value=value;opt.selected=previewPhase===value;selector.append(opt);}
   selector.onchange=()=>{previewPhase=selector.value;showDetail();};editor.append(selector);
  }
  const preview=make('div','uv4-hint');preview.style.whiteSpace='pre-wrap';
  const previewChoices=e.choices.map(x=>({id:x.id,label:x.label,description:x.description}));
  const variant=e.kind==='expedition'?e.variants.find(x=>x.when.phase===previewPhase):null;
  if(variant)for(const replacement of variant.choices){const c=previewChoices.find(x=>x.id===replacement.id);if(c){c.label=replacement.label;c.description=replacement.description;}}
  preview.textContent=sample(e.title)+'\n'+sample(e.text)+'\n\n'+(variant?'Variante: '+variant.id:'Nessuna variante')+'\n'+previewChoices.map((c,i)=>(i+1)+'. '+sample(c.label)+' — '+sample(c.description)+' [ID: '+c.id+']').join('\n');
  editor.append(preview);
  const check=make('button','','Valida tutti i cinque eventi');check.type='button';
  check.onclick=()=>{try{validate(pack);notify('Validazione superata: 5 eventi, contratti nativi invariati, scelte e varianti coerenti. Effetti reali non testati.');}catch(err){notify('Validazione fallita: '+err.message);}};
  editor.append(check);
  notify('Evento '+e.id+' · '+e.choices.length+' scelte. Le scelte di gioco non vengono aggiunte o riordinate.');
 }
 function exportFile(){
  try{validate(pack);const blob=new Blob([JSON.stringify(pack,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MioCiv_Eventi_Unificati_v4_1_CANDIDATO.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);notify('Esportato pacchetto pilota di '+pack.events.length+' eventi.');}
  catch(err){notify('Esportazione bloccata: '+err.message)}
 }
 function open(){showList();showDetail();$('unifiedV4Dialog').showModal();}
 $('openUnifiedV4').addEventListener('click',open);
 $('exportUnifiedV4').addEventListener('click',exportFile);
 $('unifiedV4Export').addEventListener('click',exportFile);
 $('unifiedV4Close').addEventListener('click',()=>$('unifiedV4Dialog').close());
 $('unifiedV4Restore').addEventListener('click',()=>{if(!confirm('Ripristinare solo i cinque eventi v4? Le schede storiche restano intatte.'))return;pack=copy(original);save();showList();showDetail();});
})();
