// API di compatibilità del vecchio editor testi. Non contiene né interpreta
// eventi nativi e non può riattivarli. L'esecutore dichiarativo è EventLab.
const UnifiedEvents={
 schema:'miociv-unified-events/1.1',
 defaults:{schema:'miociv-unified-events/1.1',events:[]},
 templateOk(){return false;},
 clean(){throw Error('I vecchi pacchetti di presentazione nativa sono disattivati.');},
 current(){return {schema:this.schema,events:[]};},
 enabled(){return false;},
 toggle(){throw Error('I vecchi eventi non sono attivabili.');},
 install(){throw Error('Importa un catalogo dichiarativo dall’Atlante.');},
 reset(){return false;},
 status(){return 'Nessun evento nativo';},
 field(value,original){return original;},
 find(){return null;},
 present(p,ev){return ev;},
 bulletin(original,patched){return patched;},
 chronicle(type,title,value){return {title,text:value};},
 manager(){UnifiedCatalog44.manager();}
};

// MIO CIV v1.62.2 — dispatcher unico di RISOLUZIONE: nessuna nuova attivazione.
// I collegamenti dei JSON sono validati ma mai eseguiti come codice. Le sole funzioni
// eseguibili vivono in questo registro locale. Ogni S.pending è gestito una volta.
const UnifiedEventDispatcher={
 claims:new WeakMap(),
 owners:Object.freeze({
  'abandoned-return':'resolveAbandonedReturn',
  social:'SocialEngine.resolve',
  expedition:'applyExpeditionEventChoice',
  'predator-incident':'PredatorIncidentEngine.resolve'
 }),
 handlers:Object.freeze({
  'registry-lab'(p,i,ch){return EventLab.commit(p,i,ch);},
  atlas(p,i,ch){
   const outcome=EventAdapter.resolve(ch[2],p);
   if(!outcome.ok)return {ok:false,message:outcome.message||'Scelta non disponibile.'};
   p.socialResult=outcome.message;
   return {ok:true};
  },
  'abandoned-return'(p,i){resolveAbandonedReturn(i,p);return {ok:true};},
  expedition(p,i,ch,ev){
   const exp=S.expeditions.find(e=>e.id===p.expeditionId);
   if(!exp)return {ok:false,message:'Spedizione non più disponibile.'};
   expLog(exp,'decisione',ev.title+': '+ch[0]+'.');
   applyExpeditionEventChoice(exp,p,i);
   return {ok:true};
  },
  social(p,i,ch){
   p.socialResult=NativeSlots.result(p,i,NativeNarratives.result(p,SocialEngine.resolve(p,i,ch)),ch);
   return {ok:true};
  },
  'predator-incident'(p,i,ch){
   p.socialResult=NativeSlots.result(p,i,NativeNarratives.result(p,PredatorIncidentEngine.resolve(p,i,ch)?.description||null),ch);
   return {ok:true};
  },
  milestone(p,i,ch,ev){
   // Questo callback proviene solo da MILESTONES nel codice HTML, mai dal JSON.
   if(typeof ch[2]!=='function')return {ok:false,message:'Scelta nativa senza handler.'};
   ch[2](S);
   S.morale=clamp(S.morale,0,100);
   S.eventDone.push(ev.id);
   return {ok:true};
  }
 }),
 resolve(raw,ev,index,choice){
  if(!raw||typeof raw!=='object'||!ev||!Array.isArray(ev.choices)||!Array.isArray(choice))
   return {ok:false,message:'Nessuna decisione valida da risolvere.'};
  const claimed=this.claims.get(raw);
  if(claimed)return {ok:false,duplicate:true,message:'Questa decisione è già stata elaborata. Nessuna conseguenza riapplicata.'};
  // Il contratto importato NON sceglie la funzione da eseguire: deve solo coincidere
  // con il proprietario nativo atteso per i quattro eventi pilota decisionali.
  const id=NativeSlots.eventId(raw),definition=id?UnifiedEvents.find(id):null;
  if(definition){
   const owner=this.owners[raw.kind];
   if(!owner||definition.activation.mode!=='native'||definition.resolution.mode!=='native'||definition.resolution.engine!==owner)
    return {ok:false,message:'Contratto del motore non compatibile con '+id+'.'};
  }
  const handler=this.handlers[raw.kind]||this.handlers.milestone;
  const pending={...raw};
  this.claims.set(raw,'running');
  try{
   const outcome=handler(pending,index,choice,ev);
   if(!outcome?.ok){
    // Una scelta rifiutata dall'adattatore non esegue azioni native.
    // Se un altro handler fallisce dopo una modifica parziale, deve lanciare errore.
    this.claims.delete(raw);
    return {ok:false,message:outcome?.message||'Scelta non applicata.'};
   }
   // Solo il risolutore nativo ha gia' applicato gli effetti. Si registra il FATTO
   // storico nel ledger condiviso, senza eseguire una seconda azione o secondo trigger.
   // Gli ID stabili delle scelte derivano dal registro locale, mai dal JSON.
   if(id&&['social','predator-incident','expedition','abandoned-return'].includes(raw.kind)){
    const stableChoice=NativeSlots.choiceId(id,choice,index,raw);
    const ledger=S.eventLab?.ledger;
    if(typeof stableChoice==='string'&&ledger&&typeof ledger==='object'&&!Array.isArray(ledger)){
     const old=ledger[id],key='native:'+id+':'+(EventSchedule59.count(old)+1);
     ledger[id]=EventSchedule59.done(EventSchedule59.pending(old,key,S.day),S.day,stableChoice,'decision');
    }
   }
   this.claims.set(raw,'done');
   return {ok:true,pending,committed:outcome.committed===true};
  }catch(error){
   // Non riprovare una conseguenza che potrebbe essere stata applicata parzialmente.
   this.claims.set(raw,'uncertain');
   console.error('Mio Civ · errore dispatcher (stato incerto)',error);
   return {ok:false,message:'Errore nella risoluzione: per sicurezza la scelta non verrà ripetuta automaticamente. Controlla la console.'};
  }
 }
};


/* Mio Civ · Laboratorio eventi v0.1 — dati importati SOLO per anteprima, mai per risoluzione. */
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
  const checks=e.conditions.map(c=>{
   if(c.op==='state.check')return UnifiedConditionBridge511.observe(c,c=>UnifiedConditionBridge511.readGame(c));
   if(c.op==='nutrition.debt')return UnifiedHealthContract513.observe(S,c);
   if(c.op==='work.observed')return UnifiedWorkContract514.observe(S,c);
   if(c.op==='fauna.evidence')return UnifiedFaunaContract515.observe(S,c);
   if(c.op==='species.match')return EventSpeciesContract529.observe(S,c,e);
    if(c.op==='expedition.evidence')return UnifiedExpeditionContract516.observe(S,c);
    if(c.op==='settlement.evidence')return UnifiedSettlementContract517.observe(S,c);
   const parts=c.op.split('.'),actual=parts[0]==='stock'?facts.stock?.[parts[1]]:facts[parts[0]];
   return {op:c.op,target:c.value,actual,pass:Number.isFinite(actual)&&(parts[parts.length-1]==='lte'?actual<=c.value:actual>=c.value)};
  });
  return {eligible:e.conditionMode==='or'?checks.some(c=>c.pass===true):checks.every(c=>c.pass===true),checks,choices:e.choices.map(choice=>{
   let morale=facts.morale;const notes=[],resources=[];
   for(const a of choice.actions){
    if(a.op==='morale.delta')morale=Math.max(0,Math.min(100,morale+a.value));
    else if(a.op==='chronicle.add')notes.push(a.value);
    else if(/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a.op)){const key=a.op.split('.')[1];resources.push({key,delta:a.value,stock:Number(facts.stock?.[key])||0});}
   }
   return {id:choice.id,label:choice.label,morale,notes,resources};
  })};
 }
};
/* v1.62.4 — registro eventi laboratorio, risoluzione esattamente una volta per ID
 * all'interno dello stesso salvataggio. La scrittura della scelta è atomica a livello
 * di localStorage della scheda, non fra schede concorrenti e non è una transazione filesystem. */
/* Bridge di compatibilità: ONE catalog; state.eventLab stores only ledger and enable flag. */
const UnifiedCatalog44={
 original:JSON.parse(document.getElementById('unifiedCatalogData').textContent),
 baseline:[],

 clean(p){return UnifiedCatalogRules44.clean(Array.isArray(p?.events)?{...p,events:p.events.filter(e=>e.mode!=='native-presentation')}:p,[],{},[]);},
 default(){
  const el=document.getElementById('officialAtlasProjectData');
  if(el){const project=JSON.parse(el.textContent);return this.clean(project.catalog);}
  return this.clean(this.original);
 },
 current(){return S.unifiedCatalog;},
 install(input){
  if(S.pending)throw Error('Completa la decisione obbligatoria prima di importare.');
  const checked=this.clean(input);
  if(checked.events.some(e=>e.mode==='registry'&&S.eventPack?.events?.some(x=>x.id===e.id)))throw Error('Conflitto con ID di eventi esterni.');
  const old=S.unifiedCatalog,wasEnabled=S.eventLab.enabled;
  S.unifiedCatalog=checked;S.eventLab.enabled=false;
  if(!save(true)){S.unifiedCatalog=old;S.eventLab.enabled=wasEnabled;throw Error('Salvataggio catalogo fallito. Nessuna modifica applicata.');}
  return checked.events.length;
 },
 importable(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Il file JSON non è un catalogo di eventi.');
  if([this.original.schema,'miociv-unified-events/3.5','miociv-unified-events/3.4','miociv-unified-events/3.3','miociv-unified-events/3.2','miociv-unified-events/3.1','miociv-unified-events/3.0','miociv-unified-events/2.9','miociv-unified-events/2.8','miociv-unified-events/2.7','miociv-unified-events/2.6','miociv-unified-events/2.5','miociv-unified-events/2.4','miociv-unified-events/2.3','miociv-unified-events/2.2','miociv-unified-events/2.1','miociv-unified-events/2.0'].includes(raw.schema))return {checked:this.clean(raw),legacy:raw.schema!==this.original.schema,detail:'Catalogo dichiarativo validato'};
  if(['miociv-unified-events/1.0','miociv-unified-events/1.1'].includes(raw.schema)){
   const converted=UnifiedEvents.clean(raw);
   const entries=[...converted.events,...this.current().events.filter(e=>e.mode==='registry')];
   return {checked:this.clean({schema:this.original.schema,version:'4.4.1-migrazione-nativa',events:entries}),legacy:true,detail:'JSON nativo storico: aggiornati solo i cinque testi nativi, conservati gli eventi nuovi'};
  }
  if(raw.schema==='miociv-event-lab/0.2'&&raw.mode==='registry-ready'){
   const old=EventLabRules.clean(raw);
   const existing=this.current().events.filter(e=>e.mode==='registry');
   const merged=new Map(existing.map(e=>[e.id,e]));
   for(const e of old.drafts)merged.set(e.id,{mode:'registry',...e});
   const entries=[...this.current().events.filter(e=>e.mode==='native-presentation'),...merged.values()];
   return {checked:this.clean({schema:this.original.schema,version:'4.4.1-migrazione-laboratorio',events:entries}),legacy:true,detail:'Laboratorio 0.2 convertito: eventi accorpati per ID, attivazione sospesa; registro decisioni conservato'};
  }
  if(raw.schema==='miociv-event-lab/0.1')throw Error('Laboratorio 0.1 è solo un formato di anteprima, non può essere attivato. Esporta un catalogo v2 dall’Atlante.');
  throw Error('Formato non eseguibile dal catalogo v2. Usa un catalogo miociv-unified-events/2.0, un nativo 1.x o laboratorio 0.2 esplicitamente migrabile.');
 },
 status(){
  const events=this.current().events.filter(e=>e.mode==='registry');
  return events.length+' eventi programmabili · '+(S.eventLab.enabled?'abilitati':'sospesi');
 },
 manager(){
  const events=this.current().events.filter(e=>e.mode==='registry');
  const body='<p class="notice">Il catalogo iniziale non contiene eventi. Importa gli eventi costruiti nell’Atlante Studio: il Gioco li interpreta tramite i motori esistenti.</p>'+
   '<p><b>'+esc(this.status())+'</b></p><div class="modal-actions"><button id="backFromUnifiedCatalog44" class="btn-outline">← Indietro</button></div><div class="modal-actions"><button id="importUnifiedCatalog44" class="btn-main" '+(S.pending?'disabled':'')+'>Importa catalogo Studio JSON</button><button id="toggleEventLab" class="btn-outline" '+(S.pending?'disabled':'')+'>'+(S.eventLab.enabled?'Sospendi eventi':'Attiva eventi')+'</button></div>'+
   '<details class="report-disclosure"><summary>'+events.length+' eventi configurati</summary><div class="report-disclosure-body">'+events.map(e=>'<p>'+esc(e.title)+' · '+esc(e.id)+'</p>').join('')+'</div></details>';
  openModal(modalShell('ATLANTE STUDIO','Catalogo degli eventi',body));
 }
};
// Dati reali in sola lettura: scorte sommate nelle regioni, senza modificarle.
const UnifiedCatalogFacts55={
 stocks(){
  const names=['food','wood','material','medicinal'],regions=Object.values(S.regions||{});
  return Object.fromEntries(names.map(name=>[name,regions.reduce((sum,r)=>sum+(Number.isFinite(Number(r?.[name]))?Math.max(0,Number(r[name])):0),0)]));
 }
};
// v1.62.21 — Scorte reali, conservazione del cibo protetto, transazione unica.
const ResourceEventDelta56={
 labels:{food:'cibo',wood:'legname',material:'materiali',medicinal:'medicinali'},
 apply(state,op,delta){
  const match=/^stock\.(food|wood|material|medicinal)\.delta$/.exec(op);
  if(!match||!Number.isInteger(delta)||delta===0||delta< -1000||delta>1000)
   return {ok:false,message:'Operazione sulle risorse non consentita.'};
  const key=match[1],label=this.labels[key];
  const places=Object.values(state.regions||{}).filter(r=>Number.isInteger(r.pop)&&r.pop>0)
   .sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));
  if(!places.length)return {ok:false,message:'Nessun insediamento abitato può ricevere o spendere '+label+'.'};
  if(places.some(r=>!Number.isFinite(r[key])||Number(r[key])<0))return {ok:false,message:'Magazzino non valido: '+label};
  if(delta>0){const place=places[0];place[key]=(Number(place[key])||0)+delta;return {ok:true,resource:key,delta};}
  const available=r=>Math.max(0,(Number(r[key])||0)-(key==='food'?(Number(r.protectedFood)||0):0));
  const total=places.reduce((sum,r)=>sum+available(r),0);
  if(total+1e-8< -delta)return {ok:false,message:'Scorte accessibili di '+label+' insufficienti: richiesta '+(-delta)+', disponibili '+total.toFixed(2)+'. Scegli un’altra opzione.'};
  let remaining=-delta;
  for(const r of places){const take=Math.min(remaining,available(r));r[key]=Math.max(0,r[key]-take);remaining-=take;if(remaining<=1e-8)break;}
  return {ok:true,resource:key,delta};
 }
};
/* Atlante v5.9 / Gioco v1.62.21 — scelta esplicita del magazzino.
 * Senza target: identico contratto globale v5.9 (migrazione 2.0–2.3).
 * target='global' usa lo stesso percorso; target='main' o 'rN'
 * effettua una sola operazione su un insediamento abitato.
 */
const ResourceEventDelta57={
 targetOk(target){return target==='global'||target==='main'||/^r(?:[1-9]|10)$/.test(target);},
 previewState(state){return JSON.parse(JSON.stringify({regions:state.regions||{}}));},
 settlements(state){
  return Object.values(state.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0)
   .sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));
 },
 held(r){return Math.min(Math.max(0,Number(r?.protectedFood)||0),Math.max(0,Number(r?.food)||0));},
 free(r,key){return key==='food'?Math.max(0,Number(r.food)-this.held(r)):Math.max(0,Number(r[key]));},
 apply(state,action){
  const m=/^stock\.(food|wood|material|medicinal|forage)\.delta$/.exec(action?.op);
  if(!m||!Number.isInteger(action.value)||action.value===0||Math.abs(action.value)>1000)
   return {ok:false,message:'Operazione sulle scorte non valida.'};
  const target=Object.hasOwn(action,'target')?action.target:'global';
  if(!this.targetOk(target)||m[1]==='forage'&&target==='global')return {ok:false,message:'Destinazione della risorsa non consentita.'};
  const key=m[1],places=this.settlements(state);
  if(!places.length)return {ok:false,message:'Nessun insediamento abitato disponibile.'};
  if(places.some(r=>typeof r[key]!=='number'||!Number.isFinite(r[key])||r[key]<0||
     (key==='food'&&(!Number.isFinite(Number(r.protectedFood??0))||Number(r.protectedFood??0)<0))))
   return {ok:false,message:'Magazzino regionale non valido.'};
  const before=new Map(places.map(r=>[r.id,{stock:r[key],held:key==='food'?this.held(r):0}]));
  if(target==='global'){
   const result=ResourceEventDelta56.apply(state,action.op,action.value);
   if(!result.ok)return result;
  }else{
   const r=target==='main'?places[0]:places.find(x=>x.id===target);
   if(!r)return {ok:false,message:'La regione '+target+' non contiene un insediamento abitato.'};
   if(action.value<0&&this.free(r,key)+1e-8 < -action.value)
    return {ok:false,message:'Scorte libere insufficienti in '+r.id+': richieste '+(-action.value)+', disponibili '+this.free(r,key).toFixed(2)+'. Nessuna conseguenza applicata.'};
   const after=r[key]+action.value;
   if(!Number.isFinite(after)||after< -1e-8||after>1e12)
    return {ok:false,message:'Limite del magazzino non valido.'};
   r[key]=Math.max(0,after);
  }
  const changes=places.filter(r=>Math.abs(r[key]-before.get(r.id).stock)>1e-10)
   .map(r=>({regionId:r.id,resource:key,before:before.get(r.id).stock,after:r[key],
    delta:r[key]-before.get(r.id).stock,protectedBefore:before.get(r.id).held,
    protectedAfter:key==='food'?this.held(r):0,
    freeAfter:this.free(r,key)}));
  return {ok:true,resource:key,delta:action.value,target,changes};
 }
};
const ResourceEventPreview57={
 analyzeChoice(choice,state,morale){
  const next=ResourceEventDelta57.previewState(state),changes=[],notes=[];
  let m=morale;
  for(const a of choice.actions){
   if(a.op==='morale.delta')m=Math.max(0,Math.min(100,m+a.value));
   else if(a.op==='chronicle.add')notes.push(a.value);
   else{
    const result=ResourceEventDelta57.apply(next,a);
    if(!result.ok)return {ok:false,error:result.message,morale,changes:[],notes:[]};
    changes.push(...result.changes);
   }
  }
  return {ok:true,morale:m,changes,notes,regions:next.regions};
 },
 analyze(event,state,morale){return event.choices.map(choice=>({id:choice.id,label:choice.label,...this.analyzeChoice(choice,state,morale)}));}
};


/* CANDIDATO v1.62.21 — movimenti demografici dichiarativi. */
const DemographicEventDelta58={
 bands:{'0-5':[0,6],'6-11':[6,12],'12-15':[12,16],'16-49':[16,50],'50-59':[50,60],'60+':[60,101]},
 valid(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===5&&
  ['op','value','target','sex','band'].every(k=>Object.hasOwn(a,k))&&a.op==='population.delta'&&
  Number.isInteger(a.value)&&a.value!==0&&Math.abs(a.value)<=100&&
  (a.sex==='m'||a.sex==='f')&&Object.hasOwn(this.bands,a.band)&&
  (a.target==='main'||/^r(?:[1-9]|10)$/.test(a.target));},
 apply(state,a){
  if(!this.valid(a))return {ok:false,message:'Operazione demografica non valida.'};
  const settlements=Object.values(state.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0)
   .sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)));
  const r=a.target==='main'?settlements[0]:settlements.find(x=>x.id===a.target);
  if(!r)return {ok:false,message:'Insediamento non abitato o inesistente.'};
  const c=r.civ;
  if(!c||!DemographySex.valid(c)||!Array.isArray(c.ageMonths)||c.ageMonths.length!==DemographyV119.months)
   return {ok:false,message:'Coorti mancanti: nessuna variazione.'};
  if(DemographySex.total(c)!==r.pop||DemographyV119.total(c)!==r.pop)
   return {ok:false,message:'Popolazione e coorti incoerenti.'};
  const sexes=c.sexMonths,band=this.bands[a.band],from=band[0]*12,to=band[1]*12;
  const available=sexes[a.sex].slice(from,to).reduce((s,x)=>s+x,0),before=r.pop;
  if(a.value<0&&available< -a.value)return {ok:false,message:'Partenza impossibile: '+available+' disponibili nella fascia richiesta; '+(-a.value)+' richiesti.'};
  if(a.value>0){
   const months=Array(DemographyV119.months).fill(0);
   DemographyV119.distribute(months,band[0],band[1],a.value);
   const manifest=[];
   for(let i=from;i<to;i++)if(months[i])manifest.push([i,months[i],a.sex,0]);
   DemographyV119.add(c,a.value,manifest);
  }else{
   const rng=DemographyDiscrete.random('atlante-v58-uscita',state.world?.seed||'',state.day||0,state.iteration||0,r.id,a.sex,a.band,-a.value);
   const selected=DemographyDiscrete.choose(sexes[a.sex].slice(from,to),-a.value,rng);
   let total=0;
   selected.forEach((n,k)=>{
    if(!n)return;const month=from+k;
    if(n>sexes[a.sex][month])throw Error('Campione demografico maggiore dei presenti.');
    sexes[a.sex][month]-=n;total+=n;
    if(sexes[a.sex][month]===0&&c.nutritionMonths?.[a.sex]?.[month]!==undefined)c.nutritionMonths[a.sex][month]=0;
   });
   if(total!==-a.value)throw Error('Estrazione delle coorti incompleta.');
   DemographySex.sync(c);
  }
  DemographySex.sync(c);r.pop=DemographyV119.total(c);
  if(r.pop!==before+a.value||DemographySex.total(c)!==r.pop)throw Error('Conteggi demografici discordanti.');
  if(c.nutritionMonths&&['m','f'].every(k=>Array.isArray(c.nutritionMonths[k])&&c.nutritionMonths[k].length===1212)){
   const debt=Array(6).fill(0),people=Array(6).fill(0);
   for(const sex of ['m','f'])for(let i=0;i<1212;i++){const n=c.sexMonths[sex][i],b=FoodDistributionEngine.bandAtMonth(i);debt[b]+=n*(Number(c.nutritionMonths[sex][i])||0);people[b]+=n;}
   c.hungerDebt=debt.map((n,i)=>people[i]?n/people[i]:0);
  }
  HealthEngine.normalize(c,r.pop);
  return {ok:true,change:{regionId:r.id,sex:a.sex,band:a.band,delta:a.value,before,after:r.pop,availableBefore:available}};
 }
};

