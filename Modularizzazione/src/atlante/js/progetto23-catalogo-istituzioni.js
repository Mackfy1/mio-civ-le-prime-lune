/* Catalogo delle istituzioni — contratto dati senza codice eseguibile importato.
 * Le caratteristiche descrittive non producono effetti numerici autonomi. */
const InstitutionCatalog={
 schema:'miociv-institutions/1.0',
 categories:{
  authority:['accentrata','condivisa','distribuita'],
  legitimacy:['anzianita','esperienza','ereditarieta','elezione','forza','riconoscimento','altro'],
  duration:['permanente','temporanea','rotazione','mandato','revocabile'],
  scope:['generale','sociale','risorse','controversie','difesa','lavoro','esplorazione'],
  reaction:['mediazione','votazione','revisione','decisione-guida','sostituzione'],
  orientation:['accentrato','condiviso','distribuito']
 },
 knownGovernment(id){return typeof id==='string'&&(/^[a-z][a-z0-9-]{2,55}$/.test(id)||['chief','council'].includes(id));},
 knownCriterion(government,id){return this.knownGovernment(government)&&typeof id==='string'&&/^[a-z][a-z0-9-]{1,55}$/.test(id);},
 empty(){return {schema:this.schema,institutions:[]};},
 validate(raw){
  if(!raw||raw.schema!==this.schema||!Array.isArray(raw.institutions)||raw.institutions.length>80||Object.keys(raw).sort().join(',')!=='institutions,schema')throw Error('Formato istituzioni non valido');
  const ids=new Set(),clean=[];
  const safe=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[<>]/.test(s);
  for(const item of raw.institutions){
   if(!item||typeof item!=='object'||Array.isArray(item))throw Error('Istituzione non valida');
   const allowed=['id','name','description','authority','legitimacy','duration','scope','reaction','orientation'];
   if(Object.keys(item).sort().join(',')!==allowed.sort().join(','))throw Error('Campi istituzione non validi');
   if(!/^[a-z][a-z0-9-]{2,55}$/.test(item.id)||ids.has(item.id)||!safe(item.name,100)||!safe(item.description,1000))throw Error('Identità istituzione non valida');
   ids.add(item.id);
   for(const key of ['authority','legitimacy','duration','reaction','orientation']){
    const v=item[key];
    if(!v||!this.categories[key].includes(v.code)||!safe(v.text,500)||Object.keys(v).sort().join(',')!=='code,text')throw Error('Caratteristica '+key+' non valida');
   }
   if(!Array.isArray(item.scope)||item.scope.length<1||item.scope.length>7||new Set(item.scope.map(x=>x.code)).size!==item.scope.length||item.scope.some(v=>!this.categories.scope.includes(v.code)||!safe(v.text,500)||Object.keys(v).sort().join(',')!=='code,text'))throw Error('Ambito istituzionale non valido');
   clean.push(JSON.parse(JSON.stringify(item)));
  }
  return {schema:this.schema,institutions:clean};
 },
 find(catalog,id){return catalog?.institutions?.find(x=>x.id===id)||null;},
 newInstitution(id='nuova-istituzione'){
  const entry=(code,text)=>({code,text});
  return {id,name:'Nuova istituzione',description:'Descrizione da personalizzare',
   authority:entry('condivisa','Autorità condivisa'),
   legitimacy:entry('riconoscimento','Riconoscimento comunitario'),
   duration:entry('revocabile','Fino a revoca'),
   scope:[entry('generale','Decisioni comuni')],
   reaction:entry('mediazione','Mediazione delle controversie'),
   orientation:entry('condiviso','Orientamento condiviso')};
 }
};

'use strict';
(function(){
