/* Istituzioni: sezione nativa dell'Atlante Studio, usa il contratto condiviso. */
(function(){
'use strict';
let selected='',query='',error='',notice='';
const names={authority:'Autorità',legitimacy:'Legittimazione',duration:'Durata',reaction:'Gestione delle contestazioni',orientation:'Orientamento'};
const labels={
 authority:{accentrata:'Accentrata',condivisa:'Condivisa',distribuita:'Distribuita'},
 legitimacy:{anzianita:'Anzianità',esperienza:'Esperienza',ereditarieta:'Ereditarietà',elezione:'Elezione',forza:'Forza',riconoscimento:'Riconoscimento collettivo',altro:'Altro'},
 duration:{permanente:'Permanente',temporanea:'Temporanea',rotazione:'A rotazione',mandato:'Mandato definito',revocabile:'Revocabile'},
 reaction:{mediazione:'Mediazione',votazione:'Votazione',revisione:'Revisione collegiale','decisione-guida':'Decisione della guida',sostituzione:'Sostituzione dei responsabili'},
 orientation:{accentrato:'Accentrato',condiviso:'Condiviso',distribuito:'Distribuito'},
 scope:{generale:'Decisioni comuni',sociale:'Questioni sociali',risorse:'Gestione risorse',controversie:'Giustizia e controversie',difesa:'Difesa',lavoro:'Coordinamento del lavoro',esplorazione:'Esplorazione'}
};
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;',"'":'&#39;'}[c]));
function read(){return MioCivInstitutions.current();}
function save(cat){MioCivInstitutions.install(cat);notice='Modifiche validate e salvate nel catalogo locale.';error='';}
function field(title,name,val,multiline=false){
 return '<label class="st-field"><span>'+h(title)+'</span>'+(multiline?'<textarea data-ins-field="'+h(name)+'" rows="3">'+h(val)+'</textarea>':'<input type="text" data-ins-field="'+h(name)+'" value="'+h(val)+'">')+'</label>';
}
function menu(title,key,item){
 return '<label class="st-field"><span>'+h(title)+' — caratteristica</span><select data-ins-code="'+h(key)+'">'+InstitutionCatalog.categories[key].map(code=>'<option value="'+h(code)+'"'+(item[key].code===code?' selected':'')+'>'+h(labels[key]?.[code]||code)+'</option>').join('')+'</select></label>';
}
function render(host){
 const cat=read(),items=cat.institutions;
 if(!items.some(x=>x.id===selected))selected=items[0]?.id||'';
 const item=items.find(x=>x.id===selected);
 const filtered=items.filter(x=>(x.name+' '+x.id+' '+x.description).toLocaleLowerCase('it').includes(query.toLocaleLowerCase('it')));
 host.innerHTML='<div class="st-worktop"><span class="st-kicker">Atlante Studio · catalogo autonomo</span><h1>Le istituzioni</h1><p>Definisci il governo, le sue competenze e le sue caratteristiche. Le regole e gli effetti restano di proprietà del motore del Gioco.</p></div>'+
 '<div class="st-ins-layout"><aside class="st-ins-list"><div class="st-row"><strong>Catalogo delle Istituzioni</strong><span class="st-badge">'+items.length+'</span></div>'+
 '<input class="st-search" data-ins-search type="search" placeholder="Cerca un’istituzione" aria-label="Cerca istituzione" value="'+h(query)+'">'+
 '<button type="button" class="st-btn st-btn-primary" data-ins-action="new">＋ Nuova istituzione</button>'+
 '<div class="st-ins-items">'+(filtered.map(x=>'<button class="st-event '+(x.id===selected?'active':'')+'" type="button" data-ins-select="'+h(x.id)+'"><strong>'+h(x.name)+'</strong><small>'+h(x.id)+'</small></button>').join('')||'<p class="st-muted">Nessuna istituzione corrisponde alla ricerca.</p>')+'</div></aside>'+
 '<div class="st-ins-editor">'+(item?'<div class="st-row"><span class="st-badge">Istituzione configurabile</span><button class="st-btn" type="button" data-ins-action="duplicate">Duplica</button><button class="st-btn st-btn-danger" type="button" data-ins-action="delete">Elimina</button></div>'+
 '<h2>'+h(item.name)+'</h2><p class="st-muted">Ogni modifica viene validata. L’ID stabile identifica l’istituzione negli eventi: rinominarlo può invalidare collegamenti esistenti.</p>'+
 '<section class="st-panel"><h3>Identità</h3>'+field('ID stabile','id',item.id)+field('Nome','name',item.name)+field('Descrizione','description',item.description,true)+'</section>'+
 '<div class="st-ins-grid">'+Object.entries(names).map(([key,title])=>'<section class="st-panel"><h3>'+h(title)+'</h3>'+menu(title,key,item)+field('Descrizione libera',key+'.text',item[key].text,true)+'</section>').join('')+'</div>'+
 '<section class="st-panel"><h3>Ambito delle competenze</h3><p>Puoi selezionare più competenze contemporaneamente; almeno una è richiesta.</p><div class="st-ins-scopes">'+InstitutionCatalog.categories.scope.map(code=>{const value=item.scope.find(x=>x.code===code);return '<div class="st-ins-scope"><label><input type="checkbox" data-ins-scope="'+h(code)+'"'+(value?' checked':'')+'> '+h(labels.scope[code])+'</label>'+(value?field('Descrizione competenza','scope.'+code,value.text,true):'')+'</div>';}).join('')+'</div></section>':
 '<section class="st-panel"><h3>Nessuna istituzione</h3><p>Seleziona «Nuova istituzione» per iniziare.</p></section>')+
 '<div class="st-row"><span role="status" class="st-ins-status" style="color:'+(error?'#f4a898':'#b8d9ca')+'">'+h(error||notice)+'</span><button class="st-btn st-btn-primary" type="button" data-ins-action="save">Convalida catalogo</button></div></div></div>';
}
function mount(host){
 if(!host)return;
 render(host);
 host.oninput=e=>{if(e.target.matches('[data-ins-search]')){query=e.target.value;const list=host.querySelector('.st-ins-items');if(list){const focus=document.activeElement;render(host);host.querySelector('[data-ins-search]')?.focus();host.querySelector('[data-ins-search]')?.setSelectionRange(query.length,query.length);}}};
 host.onchange=e=>{
  const cat=read(),item=cat.institutions.find(x=>x.id===selected);if(!item)return;
  const target=e.target;let changed=false;
  if(target.hasAttribute('data-ins-field')){
   const key=target.dataset.insField,val=target.value;
   if(key.startsWith('scope.')){const scope=item.scope.find(x=>x.code===key.slice(6));if(scope)scope.text=val;}
   else if(key.includes('.')){const [k,sub]=key.split('.');item[k][sub]=val;}
   else item[key]=val;
   if(key==='id')selected=val;
   changed=true;
  }else if(target.hasAttribute('data-ins-code')){item[target.dataset.insCode].code=target.value;changed=true;}
  else if(target.hasAttribute('data-ins-scope')){
   const code=target.dataset.insScope;
   if(target.checked)item.scope.push({code,text:labels.scope[code]||code});
   else item.scope=item.scope.filter(x=>x.code!==code);
   changed=true;
  }
  if(changed){try{save(cat);render(host);}catch(ex){error=ex.message;render(host);}}
 };
 host.onclick=e=>{
  const b=e.target.closest('[data-ins-select],[data-ins-action]');if(!b)return;
  if(b.dataset.insSelect){selected=b.dataset.insSelect;notice='';error='';render(host);return;}
  const act=b.dataset.insAction;
  if(act==='save'){try{save(read());}catch(ex){error=ex.message;}render(host);return;}
  const cat=read(),item=cat.institutions.find(x=>x.id===selected);
  if(act==='new'||act==='duplicate'){
   let n=1,id;do{id='istituzione-'+n++;}while(cat.institutions.some(x=>x.id===id));
   const next=act==='duplicate'&&item?JSON.parse(JSON.stringify(item)):InstitutionCatalog.newInstitution(id);
   next.id=id;if(act==='duplicate')next.name+=' (copia)';
   cat.institutions.push(next);selected=id;query='';
  }else if(act==='delete'&&item){
   if(!confirm('Eliminare '+item.name+' dal catalogo? Verifica gli eventi che la richiamano.'))return;
   cat.institutions=cat.institutions.filter(x=>x.id!==selected);selected=cat.institutions[0]?.id||'';
  }else return;
  try{save(cat);render(host);}catch(ex){error=ex.message;render(host);}
 };
}
window.MioCivInstitutionStudio={mount};
})();