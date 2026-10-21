/* Registro universale candid. v0.1.
 * Catalogo interrogabile dei lettori e dei contratti operativi già presenti.
 * Nessun motore parallelo, nessun effetto automatico, nessun evento nativo attivato.
 * I controlli di validità delegano ai validatori esistenti, senza reinterpretarli. */
const UniversalEventRegistry={
 schema:'miociv-universal-registry/0.1',
 data:JSON.parse(document.getElementById('universalRegistryData').textContent),
 parameters(){return this.data.parameters.map(p=>({...p}));},
 operations(){return this.data.operations.map(o=>({...o,fields:[...o.fields]}));},
 legacyActions(){return [...EventAdapter.actions].map(id=>({id,engine:'EventAdapter',legacy:true}));},
 parameter(id){return this.parameters().find(item=>item.id===id)||null;},
 operation(id){return this.operations().find(item=>item.id===id)||null;},
 read(id,ctx={},rule={}){
  const p=this.parameter(id);
  if(!p)return {supported:false,available:false,reason:'Parametro non registrato'};
  if(p.scope==='regione'&&!ctx.regionId)return {supported:true,available:false,reason:'Regione richiesta'};
  if(p.contextKeyRequired&&!rule.contextKey)return {supported:true,available:false,reason:'Chiave contestuale richiesta'};
  try{
   const value=EventAdapter.readParam(id,{regionId:ctx.regionId??null},rule);
   if(value===undefined||value===null)return {supported:true,available:false,reason:'Dato non disponibile nello stato attuale'};
   const valid=p.type==='number'?typeof value==='number'&&Number.isFinite(value):
    p.type==='boolean'?typeof value==='boolean':
    p.type==='set'?Array.isArray(value):
    p.type==='enum'?typeof value==='string':false;
   return valid?{supported:true,available:true,value,type:p.type}:
    {supported:true,available:false,reason:'Tipo incoerente: '+p.type};
  }catch(e){return {supported:true,available:false,reason:'Errore lettura: '+String(e?.message||e)};}
 },
 validateOperation(action,eventConditions=[]){
  const definition=this.operation(action?.op);
  if(!definition)return {supported:false,valid:false,reason:'Operazione non presente nel registro'};
  if(!action||typeof action!=='object'||Array.isArray(action))return {supported:true,valid:false,reason:'Azione non valida'};
  if(definition.requiresSpeciesCondition&&!eventConditions.some(c=>c?.op==='species.match'))
   return {supported:true,valid:false,reason:'Condizione species.match richiesta'};
  let valid=false;
  try{
   const op=action.op;
   if(op==='morale.delta')valid=Object.keys(action).sort().join('|')==='op|value'&&Number.isInteger(action.value)&&action.value>=-5&&action.value<=5;
   else if(op==='chronicle.add')valid=Object.keys(action).sort().join('|')==='op|value'&&typeof action.value==='string'&&!!action.value.trim()&&action.value.length<=180;
   else if(/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(op)){
    const keys=Object.keys(action).sort().join('|');
    valid=(keys==='op|value'||keys==='op|target|value')&&Number.isInteger(action.value)&&action.value!==0&&Math.abs(action.value)<=1000&&
      (!('target' in action)||(ResourceEventDelta57.targetOk(action.target)&&!(op==='stock.forage.delta'&&action.target==='global')));
   }
   else if(op==='population.delta')valid=DemographicEventDelta58.valid(action);
   else if(UnifiedSocialContract512.supported(op))valid=UnifiedSocialContract512.valid(action);
   else if(UnifiedHealthContract513.supports(op))valid=UnifiedHealthContract513.validAction(action);
   else if(UnifiedWorkContract514.supports(op))valid=UnifiedWorkContract514.validAction(action);
   else if(UnifiedFaunaContract515.supports(op))valid=UnifiedFaunaContract515.validAction(action);
   else if(op==='species.knowledge.gain')valid=SpeciesKnowledgeContract13.valid(action);
   else if(op==='breeding.unlock')valid=EventSpeciesContract529.validAction(action);
  }catch(e){return {supported:true,valid:false,reason:String(e?.message||e)};}
  return {supported:true,valid,reason:valid?'':'Argomenti non accettati dal validatore del motore'};
 },
 manifest(){return {schema:this.schema,source:'Gioco modulare',parameters:this.parameters(),operations:this.operations(),legacyActions:this.legacyActions(),
  note:'Contratti informativi; non eseguire direttamente operazioni da JSON. Le condizioni contestuali e la disponibilità dipendono dallo stato reale.'};},
 exportManifest(){
  const blob=new Blob([JSON.stringify(this.manifest(),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='MioCiv_Registro_Universale_v0_1.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);
 },
 show(){
  const params=this.parameters(),ops=this.operations(),ctx={regionId:'r1'};
  const available=params.filter(p=>this.read(p.id,ctx,{contextKey:p.contextKeyRequired?'sonda-context':''}).available).length;
  const groups=['globale','regione'].map(scope=>'<details><summary>'+esc(scope.toUpperCase())+' · '+params.filter(p=>p.scope===scope).length+' parametri</summary><div class="report-disclosure-body">'+
   params.filter(p=>p.scope===scope).map(p=>'<p><code>'+esc(p.id)+'</code> · '+esc(p.type)+(p.contextKeyRequired?' · contesto richiesto':'')+'</p>').join('')+'</div></details>').join('');
  const operations='<details><summary>Contratti delle '+ops.length+' operazioni</summary><div class="report-disclosure-body">'+
   ops.map(o=>'<p><b>'+esc(o.label)+'</b> · <code>'+esc(o.id)+'</code> · '+esc(o.area)+' · argomenti: '+esc(o.fields.join(', '))+(o.requiresSpeciesCondition?' · richiede species.match':'')+'</p>').join('')+'</div></details>';
  const body='<p>Registro in sola lettura dei motori effettivi. Nessuna operazione viene eseguita da questa schermata.</p>'+
   '<div class="notice"><b>'+params.length+' parametri · '+ops.length+' operazioni</b><br>Alba '+S.day+' · '+available+' letture disponibili nel contesto dimostrativo r1 (le altre possono richiedere conoscenza o un contesto diverso).</div>'+
   groups+operations+'<div class="modal-actions"><button class="btn-main" id="exportUniversalRegistry">Esporta manifest JSON per Atlante</button><button class="btn-outline" data-close="1">Chiudi</button></div>';
  openModal(modalShell('ATLANTE · CONTRATTI UNIVERSALI','Registro Universale v0.1',body));
 }
};
