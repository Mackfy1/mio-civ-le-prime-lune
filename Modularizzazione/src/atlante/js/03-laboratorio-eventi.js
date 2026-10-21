
'use strict';
(function(){
const EventLabRules={
 schema:'miociv-event-lab/0.2',oldSchema:'miociv-event-lab/0.1',
 exact(v,keys){return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));},
 string(v,max){return typeof v==='string'&&v.trim().length>0&&v.length<=max&&!v.includes('{{')&&!v.includes('}}');},
 int(v,min,max){return typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;},
 clean(p){
  if(!this.exact(p,['schema','mode','drafts'])||!(p.schema===this.schema&&p.mode==='registry-ready')&&!(p.schema===this.oldSchema&&p.mode==='preview-only')||!Array.isArray(p.drafts)||p.drafts.length>8)throw Error('Pacchetto laboratorio non valido.');
  const ids=new Set();
  for(const e of p.drafts){
   if(!this.exact(e,['id','title','text','conditions','choices'])||typeof e.id!=='string'||!/^[-a-z0-9]{3,60}$/.test(e.id)||ids.has(e.id)||!this.string(e.title,100)||!this.string(e.text,2500))throw Error('Bozza non valida: '+(e?.id||'?'));
   ids.add(e.id);
   if(!Array.isArray(e.conditions)||!e.conditions.length||e.conditions.length>3)throw Error('Condizioni non valide: '+e.id);
   const predicates=new Set();
   for(const c of e.conditions){
    const range=({'day.gte':[1,7200],'population.gte':[0,100000],'morale.lte':[0,100]})[c?.op];
    if(!this.exact(c,['op','value'])||!range||predicates.has(c.op)||!this.int(c.value,...range))throw Error('Condizione non consentita: '+e.id);
    predicates.add(c.op);
   }
   if(!Array.isArray(e.choices)||!e.choices.length||e.choices.length>4)throw Error('Scelte non valide: '+e.id);
   const choices=new Set();
   for(const c of e.choices){
    if(!this.exact(c,['id','label','description','actions'])||typeof c.id!=='string'||!/^[-a-z0-9]{2,60}$/.test(c.id)||choices.has(c.id)||!this.string(c.label,100)||!this.string(c.description,500)||!Array.isArray(c.actions)||c.actions.length>4)throw Error('Scelta non consentita: '+e.id);
    choices.add(c.id);
    for(const a of c.actions){
     if(!this.exact(a,['op','value'])||(a.op==='morale.delta'?!this.int(a.value,-5,5):a.op==='chronicle.add'?!this.string(a.value,180):true))throw Error('Operazione non consentita: '+e.id);
    }
   }
  }
  return JSON.parse(JSON.stringify(p));
 },
 preview(e,facts){
  const checks=e.conditions.map(c=>({op:c.op,target:c.value,actual:c.op==='day.gte'?facts.day:c.op==='population.gte'?facts.population:facts.morale,pass:false}));
  for(const c of checks)c.pass=c.op==='morale.lte'?c.actual<=c.target:c.actual>=c.target;
  return {eligible:checks.every(c=>c.pass),checks,choices:e.choices.map(choice=>{
   let morale=facts.morale;const notes=[];
   for(const a of choice.actions){if(a.op==='morale.delta')morale=Math.max(0,Math.min(100,morale+a.value));else if(a.op==='chronicle.add')notes.push(a.value);}
   return {id:choice.id,label:choice.label,morale,notes};
  })};
 }
};
 const BASE=EventLabRules.clean(JSON.parse(document.getElementById('eventLabData').textContent));
 const KEY='miociv-atlante-event-lab-v43',LEGACY_KEY='miociv-atlante-event-lab-v42';
 const $=id=>document.getElementById(id);
 const clone=x=>JSON.parse(JSON.stringify(x));
 let pack=clone(BASE),selected=BASE.drafts[0]?.id??null;
 try{const stored=localStorage.getItem(KEY)||localStorage.getItem(LEGACY_KEY);if(stored){
  const restored=EventLabRules.clean(JSON.parse(stored));restored.schema=EventLabRules.schema;restored.mode='registry-ready';restored.drafts=restored.drafts.filter(e=>e.id!=='laboratorio-fuoco');pack=EventLabRules.clean(restored);
 }}catch(_){pack=clone(BASE);}
 selected=pack.drafts[0]?.id??null;
 const status=msg=>$('eventLabStatus').textContent=msg;
 const save=()=>{EventLabRules.clean(pack);localStorage.setItem(KEY,JSON.stringify(pack));};
 const txt=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
 const field=(parent,label,value,change,kind='text')=>{
  const container=txt('label',label);container.style.cssText='display:block;margin:12px 0;color:#e2c28f';
  const input=document.createElement(kind==='textarea'?'textarea':'input');if(kind!=='textarea')input.type=kind;
  input.value=value;input.style.cssText='display:block;width:100%;background:#0d1e1a;color:#faf3e4;border:1px solid #69816e;padding:8px;margin-top:4px';
  input.onchange=()=>{const before=clone(pack);try{change(kind==='number'?Number(input.value):input.value);save();render();status('Modifica validata e salvata.')}catch(err){pack=before;render();status('Modifica rifiutata: '+err.message)}};
  container.append(input);parent.append(container);
 };
 function render(){
  const list=$('eventLabList');list.replaceChildren();
  for(const e of pack.drafts){const button=txt('button',e.title);button.type='button';button.style.margin='5px';button.onclick=()=>{selected=e.id;render()};list.append(button);}
  const editor=$('eventLabEditor');editor.replaceChildren();const e=pack.drafts.find(x=>x.id===selected);if(!e){editor.append(txt('p','Nessuna bozza.'));return;}
  editor.append(txt('h3',e.id+' · Anteprima senza effetti'));
  field(editor,'Titolo',e.title,value=>e.title=value);
  field(editor,'Narrazione',e.text,value=>e.text=value,'textarea');
  for(const c of e.conditions){
   editor.append(txt('h4','Condizione '+c.op));
   field(editor,'Soglia numerica',c.value,value=>c.value=value,'number');
  }
  const addCondition=txt('button','＋ Condizione');
  addCondition.onclick=()=>{const options=['day.gte','population.gte','morale.lte'];const kind=options.find(x=>!e.conditions.some(c=>c.op===x));if(!kind){status('Sono disponibili solo tre condizioni distinte.');return;}e.conditions.push({op:kind,value:kind==='day.gte'?12:kind==='population.gte'?20:60});save();render();};
  editor.append(addCondition);
  if(e.conditions.length>1){const delCondition=txt('button','− Ultima condizione');delCondition.onclick=()=>{e.conditions.pop();save();render();};editor.append(delCondition);}
  for(const choice of e.choices){
   editor.append(txt('h4','Scelta '+choice.id));
   field(editor,'Etichetta',choice.label,value=>choice.label=value);
   field(editor,'Descrizione',choice.description,value=>choice.description=value,'textarea');
   for(const action of choice.actions){
    editor.append(txt('p','Operazione '+action.op));
    field(editor,'Valore / testo',String(action.value),value=>action.value=action.op==='morale.delta'?Number(value):value,action.op==='morale.delta'?'number':'textarea');
   }
   const addMorale=txt('button','＋ Variazione morale');
   addMorale.onclick=()=>{const old=clone(pack);choice.actions.push({op:'morale.delta',value:1});try{save();render()}catch(err){pack=old;status(err.message)}};editor.append(addMorale);
   const addNote=txt('button','＋ Cronaca');
   addNote.onclick=()=>{const old=clone(pack);choice.actions.push({op:'chronicle.add',value:'La comunità ricorderà questa scelta.'});try{save();render()}catch(err){pack=old;status(err.message)}};editor.append(addNote);
   const remove=txt('button','− Ultima operazione');
   remove.onclick=()=>{if(!choice.actions.length)return;choice.actions.pop();save();render()};editor.append(remove);
  }
  const addChoice=txt('button','＋ Scelta');addChoice.onclick=()=>{const id=Array.from({length:4},(_,i)=>'scelta-'+(i+1)).find(v=>!e.choices.some(c=>c.id===v));if(!id){status('Massimo 4 scelte');return;}e.choices.push({id,label:'Nuova scelta',description:'Descrizione',actions:[]});save();render();};editor.append(addChoice);
  const removeChoice=txt('button','− Ultima scelta');removeChoice.onclick=()=>{if(e.choices.length<=1)return;e.choices.pop();save();render()};editor.append(removeChoice);
  const facts={day:12,population:40,morale:53},preview=EventLabRules.preview(e,facts);
  const p=txt('pre','Anteprima alba 12, pop.40, morale 53\n'+(preview.eligible?'ATTIVABILE':'NON ATTIVABILE')+'\n'+preview.checks.map(c=>c.op+': '+(c.pass?'OK':'NO')).join(', ')+'\n'+preview.choices.map(c=>c.label+': morale '+facts.morale.toFixed(2)+' → '+c.morale.toFixed(2)+'; '+c.notes.join('; ')).join('\n'));
  p.style.whiteSpace='pre-wrap';editor.append(p);
  const removeDraft=txt('button','Elimina questa bozza');removeDraft.onclick=()=>{if(!confirm('Eliminare questa bozza?'))return;pack.drafts=pack.drafts.filter(x=>x.id!==e.id);selected=pack.drafts[0]?.id||null;save();render();};editor.append(removeDraft);
 }
 $('openEventLab').onclick=()=>{render();$('eventLabDialog').showModal();};
 $('eventLabClose').onclick=()=>$('eventLabDialog').close();
 $('eventLabNew').onclick=()=>{
  const id=Array.from({length:100},(_,i)=>'laboratorio-'+(i+1)).find(v=>!pack.drafts.some(d=>d.id===v));if(!id)return;
  const old=clone(pack);pack.drafts.push({id,title:'Nuovo evento',text:'Descrivi qui la storia.',conditions:[{op:'day.gte',value:12}],choices:[{id:'prima-scelta',label:'Prima scelta',description:'Descrizione',actions:[]}]});
  try{save();selected=id;render()}catch(err){pack=old;status(err.message)}
 };
 $('eventLabExport').onclick=()=>{try{EventLabRules.clean(pack);const url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='MioCiv_Laboratorio_Eventi_v4_3_CANDIDATO.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Esportato JSON valido. Importalo nel Laboratorio del gioco.');}catch(err){status(err.message)}};
})();
