// Unico contratto di mutazione condiviso fra scelta reale e banco isolato.
// Non salva, non modifica S e verifica l'idoneità contro la copia ricevuta.
const EventBreedingUnlockSandbox={
 apply(next,event,action,speciesName){
  const rule=event.conditions.find(c=>c.op==='species.match');
  if(!speciesName||!rule||!EventSpeciesContract529.matchAll(next,rule).includes(speciesName)||!EventSpeciesContract529.compatible(event,speciesName))
   return {ok:false,message:'Specie non più idonea, nessun effetto applicato.'};
  const row=next.domestication?.species?.[speciesName];
  if(!row)return {ok:false,message:'Stato della specie non disponibile.'};
  const before={speciesUnlocked:!!row.unlocked,route:row.route??null,generalUnlocked:!!next.unlocked?.allevamento,discovered:!!next.discoveries?.allevamento,progress:row.progress||0,controlledGenerations:row.controlledGenerations||0};
  row.unlocked=true;row.route=action.route;
  if(!next.unlocked||typeof next.unlocked!=='object')next.unlocked={};
  if(!next.discoveries||typeof next.discoveries!=='object')next.discoveries={};
  next.unlocked.allevamento=true;next.discoveries.allevamento=true;
  return {ok:true,before,after:{speciesUnlocked:!!row.unlocked,route:row.route,generalUnlocked:!!next.unlocked.allevamento,discovered:!!next.discoveries.allevamento,progress:row.progress||0,controlledGenerations:row.controlledGenerations||0}};
 }
};
const SacredSpeciesSelector={
 find(state=S){const exp=state.social?.experiences||ExperienceEngine.ensure(),faith=(state.social?.beliefs||[]).find(v=>v.origin?.theme==='rare'&&v.origin?.kind==='fauna'&&v.religious),species=faith?.origin?.species,regionId=faith?.origin?.regionId;if(!species||!regionId||!state.regions?.[regionId]||!ExperienceEngine.knownSpecies(species)||Number(exp.species?.[species]?.hunted)>0)return null;
  // La specie venerata esiste, ma la tutela e' proponibile solo se
  // UnifiedFaunaEffects515 puo' applicare una direttiva locale reale.
  const region=UnifiedFaunaContract515.region(state,regionId);
  if(!region||!region.local||typeof region.local!=='object'||!UnifiedFaunaContract515.identified(region,species))return null;
  if(!state.unlocked?.caccia||!state.hunt||(!Object.hasOwn(state.hunt,species)&&!Object.hasOwn(region.local.hunt||{},species)))return null;
  if(!region.local.hunt||typeof region.local.hunt!=='object'||Array.isArray(region.local.hunt))return null;
  const old=Object.hasOwn(region.local.hunt,species)?region.local.hunt[species]:null;
  if(old!==null&&(!Number.isInteger(old)||old<0||old>4))return null;
  return {species,regionId};}
};
const NarrativeVariantContract={
 valid(e){const list=e.textVariants;if(list===undefined)return true;if(!Array.isArray(list)||list.length>10)return false;const ids=new Set();return list.every(v=>v&&typeof v.id==='string'&&/^[a-z0-9][a-z0-9-]{1,39}$/.test(v.id)&&!ids.has(v.id)&&ids.add(v.id)&&Number.isInteger(v.priority)&&v.priority>=0&&v.priority<=100&&typeof v.title==='string'&&v.title.length<=140&&typeof v.text==='string'&&v.text.length<=4500&&Array.isArray(v.conditions)&&v.conditions.length>=1&&v.conditions.length<=5&&v.conditions.every(c=>UnifiedConditionBridge511.valid(c)));},
 choose(e){const valid=(e.textVariants||[]).filter(v=>v.conditions.every(c=>UnifiedConditionBridge511.observe(c,x=>UnifiedConditionBridge511.readGame(x)).pass)).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id,'it'));return valid[0]||null;}
};

/* Contesti del sacro: catalogo editoriale, mai codice importato dal JSON. */
const SacredContext20={
 savedOrigin(){return S.social?.religiousOrigin||null;},
 catalog(){try{const o=S?.sacredContextCatalog||JSON.parse(document.getElementById('sacredContextCatalogData').textContent);return o.schema==='miociv-sacred-contexts/1.0'&&Array.isArray(o.contexts)?o.contexts:[];}catch(_){return []; }},
 candidates(){
  const native=SocialEngine.religiousCandidates(),primary=SocialEngine.inhabited();
  if(!primary)return [];
  const byTheme=theme=>native.find(c=>c.theme===theme),water=byTheme('water'),land=byTheme('land'),rare=byTheme('rare'),hunted=byTheme('hunted'),predator=byTheme('predator');
  const faunaKnown=Object.entries(primary.faunaKnowledge||{}).filter(([name,stage])=>['avvistamento','conosciuta','studiata'].includes(stage)&&Number(primary.faunaState?.populations?.[name]?.value)>0);
  const massive=faunaKnown.sort((a,b)=>Number(primary.faunaState.populations[b[0]].value)-Number(primary.faunaState.populations[a[0]].value))[0];
  const kind={preda:hunted,raro:rare,maestoso:massive?{kind:'fauna',species:massive[0],regionId:primary.id}:null,meteo:byTheme('weather'),terra:land,fiumi:water,fuoco:byTheme('fire'),alberi:byTheme('vegetation'),montagne:land&&['Montagna','Collina'].includes(land.terrain)?land:null,sorgenti:water&&/sorgent|cascat/i.test(String(water.subject))?water:null,fulmini:null};
  // Fulmini ed eclissi richiedono una osservazione reale: non li inventiamo.
  return this.catalog().filter(item=>item.enabled&&Number.isFinite(item.weight)&&item.weight>0).flatMap(item=>{
   const contextual=Object.hasOwn(kind,item.id)?kind[item.id]:{};
   if(!contextual)return [];
   if(item.id==='antenati'&&!(Number(S.social?.experiences?.predatorIncidents?.dead)>0)&&!S.feed?.some(f=>/morte|decesso|defunt/i.test(String(f.text||''))))return [];
   const subject=(contextual&&contextual.species)||({'sole':'il Sole','luna':'la Luna','stagioni':'le stagioni','donne':'la nascita','grotte':'le grotte','stelle':'le stelle','sogni':'i sogni','ciclo':'la vita e la morte'}[item.id])||contextual.subject||item.title.toLowerCase();
   return [{id:item.id,theme:item.id,kind:item.group,subject,species:contextual.species||null,regionId:contextual.regionId||primary.id,weight:item.weight,title:item.title,fragment:item.text,evidence:contextual.evidence||null}];
  });
 },
 choose(){const candidates=this.candidates();if(!candidates.length)return null;let draw=Math.random()*candidates.reduce((n,x)=>n+x.weight,0);for(const c of candidates){draw-=c.weight;if(draw<0)return JSON.parse(JSON.stringify(c));}return JSON.parse(JSON.stringify(candidates[candidates.length-1]));},
 prose(ctx){return ctx?this.fragment(ctx):'';},
 fragment(ctx){const source=String(ctx?.fragment||'');return source.replaceAll('{{specie}}',String(ctx?.species||ctx?.subject||'l’animale osservato'));},
 compose(ctx,text){const narrative=String(text||'');if(narrative.includes('{{contesto_sacro}}'))return narrative.replaceAll('{{contesto_sacro}}',ctx?this.fragment(ctx):'Un’esperienza insolita ha lasciato nel popolo nuove domande.');return ctx?this.fragment(ctx)+'\n\n'+narrative:narrative;}
};

const ReligiousEventText={
 apply(value){
  const s=S.social||{},origin=s.religiousOrigin||{},belief=(s.beliefs||[]).find(x=>x.id==='prima-interpretazione')||{};
  if(!s.formative?.religion)return String(value||'');
  const row=SacredContext20.catalog().find(x=>x.id===origin.id)||{};
  const item=origin.species||origin.title||row.title||'ciò che il popolo ha osservato';
  const names={spiriti:'presenze invisibili',divinita:'una volontà superiore',sacro:'una forza sacra della natura',simbolico:'un ricordo condiviso'};
  const text=String(value||'');
  const replacements={'{{religione.nome}}':belief.name||names[belief.type]||'la propria credenza',
   '{{religione.elemento}}':item,'{{religione.esperienza}}':String(origin.fragment||row.text||'Quell’esperienza continua ad alimentare racconti e domande.').replaceAll('{{specie}}',origin.species||item)};
  return Object.entries(replacements).reduce((v,[key,repl])=>v.replaceAll(key,String(repl)),text);
 }
};
const EventLab={
 baseline:EventLabRules.clean(JSON.parse(document.getElementById('eventLabData').textContent)),
 state(){
  if(!S.eventLab||typeof S.eventLab!=='object')S.eventLab={enabled:false,ledger:{}};
  return {get pack(){return UnifiedCatalogRules44.asRegistry(S.unifiedCatalog);},
   get enabled(){return S.eventLab.enabled;},set enabled(v){S.eventLab.enabled=v;},
   get ledger(){return S.eventLab.ledger;}};
 },
 current(){return this.state().pack;},
 narrative(event,text){
  let result=String(text);
  if(event.id==='governo-fondazione'&&result.includes('{{intro_lavoro}}')){
   const work=ExperienceEngine.ensure().work||{};
   const main=Object.entries(work).sort((a,b)=>b[1]-a[1])[0];
   const activities={raccolta:'alla raccolta',caccia:'alla caccia',artigianato:'all’artigianato',estrazione:'all’estrazione',coltivazione:'alla coltivazione',pesca:'alla pesca',allevamento:'all’allevamento'};
   const intro=main&&main[1]>0?'Le prime albe hanno visto la comunità dedicarsi soprattutto '+(activities[main[0]]||'alle attività quotidiane')+'. Fra gli incarichi del campo e i bisogni di chi vi abita, cresce la necessità di riconoscere chi debba coordinare le scelte comuni.':'Nelle prime albe, fra le necessità del campo e le decisioni quotidiane, emerge il bisogno di riconoscere una forma di coordinamento.';
   result=result.replaceAll('{{intro_lavoro}}',intro);
  }
  if(event.id==='governo-riconoscimento'&&result.includes('{{intro_istituzione}}')){
   const id=S.social?.institution?.id,config=SOCIAL_LEADERSHIP_CRITERIA[id];
   const name=S.social?.institution?.name||'la guida';
   const intro=config?.intro||('La comunità ha riconosciuto '+name.toLowerCase()+' come propria istituzione. Deve ora stabilire come individuare le persone a cui affidare le responsabilità comuni.');
   result=result.replaceAll('{{intro_istituzione}}',intro);
  }
  return result;
 },
 institutionPilotReady(){
  const st=this.state();
  if(!st.enabled||st.pack.schema!==EventLabRules.schema)return false;
  const foundation=st.pack.drafts.find(e=>e.id==='governo-fondazione');
  const criteria=st.pack.drafts.find(e=>e.id==='governo-riconoscimento');
  const once=e=>e?.delivery==='decision'&&e.activation?.mode==='once'&&e.activation?.chance===100&&e.activation?.maxOccurrences===1;
  const condition=(e,param,compare,value)=>e?.conditions?.some(c=>c.op==='state.check'&&c.param===param&&c.compare===compare&&c.value===value);
  if(!once(foundation)||!once(criteria)||!Array.isArray(foundation.choices)||!foundation.choices.length||!Array.isArray(criteria.choices)||!criteria.choices.length)return false;
  if(!condition(foundation,'civ.formativa_istituzione','eq',false)||!condition(criteria,'civ.formativa_istituzione','eq',true))return false;
  if(foundation.conditions.some(c=>c.op==='state.check'&&!['tempo.alba','civ.popolazione','civ.formativa_istituzione'].includes(c.param)))return false;
  if(criteria.conditions.some(c=>c.op!=='state.check'||!['civ.formativa_istituzione','civ.evento_completato'].includes(c.param)))return false;
  if(!condition(criteria,'civ.evento_completato','eq',true)||!criteria.conditions.some(c=>c.param==='civ.evento_completato'&&c.context==='governo-fondazione'))return false;
  const governments=new Set();
  for(const ch of foundation.choices){
   if(!Array.isArray(ch.actions)||ch.actions.filter(a=>a.op==='institution.found').length!==1||ch.actions.some(a=>!['institution.found','social.philosophy'].includes(a.op))||ch.when?.length)return false;
   const government=ch.actions.find(a=>a.op==='institution.found').government;
   if(governments.has(government)||!InstitutionCatalog.find(S.institutionCatalog,government)&&!Object.hasOwn(SOCIAL_INSTITUTIONS,government))return false;
   governments.add(government);
  }
  // Ogni governo proposto deve avere almeno una via valida al riconoscimento.
  // Non imporre quattro governi o sedici criteri: il catalogo può averne quanti ne necessita.
  for(const government of governments){
   if(!criteria.choices.some(ch=>ch.actions?.filter(a=>a.op==='institution.leadership.select').length===1&&ch.actions.every(a=>['institution.leadership.select','social.philosophy','learning.modify'].includes(a.op))&&
    ch.actions.find(a=>a.op==='institution.leadership.select').government===government&&ch.when?.length===1&&ch.when[0].op==='state.check'&&
    ch.when[0].param==='civ.istituzione'&&ch.when[0].compare==='eq'&&ch.when[0].value===government))return false;
  }
  return criteria.choices.every(ch=>ch.actions?.filter(a=>a.op==='institution.leadership.select').length===1&&ch.actions.every(a=>['institution.leadership.select','social.philosophy','learning.modify'].includes(a.op))&&
   governments.has(ch.actions.find(a=>a.op==='institution.leadership.select').government)&&ch.when?.length===1&&ch.when[0].param==='civ.istituzione'&&
   ch.when[0].compare==='eq'&&ch.when[0].value===ch.actions.find(a=>a.op==='institution.leadership.select').government);
 },
 recordSignal(signalId,ctx,eventId,outcome,reason){
  // Ring buffer diagnostico persistito con lo stato normale, mai nel feed del giocatore.
  const lab=S.eventLab||(S.eventLab={enabled:false,ledger:{}});
  if(!Array.isArray(lab.signalHistory))lab.signalHistory=[];
  lab.signalHistory.push({day:S.day,signalId,eventId:eventId||null,outcome,reason,
   regionId:String(ctx?.regionId||''),species:String(ctx?.species||'').slice(0,80)});
  if(lab.signalHistory.length>60)lab.signalHistory.splice(0,lab.signalHistory.length-60);
 },
 communityGate(event,regionId){
  // Un solo proprietario dell'avviso: CommunitySignals. L'Atlante filtra
  // condizioni e programmazione, senza generare una seconda notifica.
  const lab=S.eventLab||(S.eventLab={enabled:false,ledger:{}});
  if(!lab.communityGates||typeof lab.communityGates!=='object')lab.communityGates={};
  if(!lab.ledger||typeof lab.ledger!=='object')lab.ledger={};
  const key=event.id+'@'+String(regionId||'global'),cache=lab.communityGates[key];
  // Rendering ripetuti nella stessa alba non consumano nuove occorrenze.
  if(cache?.day===S.day)return cache.visible===true;
  const facts={day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()};
  const conditions=EventLabRules.preview(event,facts).eligible;
  const prior=lab.ledger[key],schedule=conditions?EventSchedule59.assess(event,prior,S.day,S.world?.seed||''):null;
  const visible=!!conditions&&!!schedule?.eligible;
  lab.communityGates[key]={day:S.day,visible};
  if(visible){
   const pending=EventSchedule59.pending(prior,'bulletin:'+key+':'+(EventSchedule59.count(prior)+1),S.day);
   lab.ledger[key]=EventSchedule59.done(pending,S.day,null,'chronicle');
  }
  return visible;
 },
 receiveSignal(signalId,ctx){
  // Il motore proprietario ha gia' registrato le conseguenze dell'incontro.
  const context=ctx||{},e=this.current().drafts.find(x=>x.triggerSource===signalId&&x.delivery==='chronicle');
  if(!e){this.recordSignal(signalId,context,null,'unhandled','Nessuna definizione contestuale installata');return false;}
  const facts={day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()};
  if(!EventLabRules.preview(e,facts).eligible){
   this.recordSignal(signalId,context,e.id,'filtered','Condizioni non soddisfatte');return true;
  }
  const ledger=this.state().ledger,previous=ledger[e.id],schedule=EventSchedule59.assess(e,previous,S.day,S.world?.seed||'');
  if(!schedule.eligible){
   this.recordSignal(signalId,context,e.id,'filtered','Programmazione: '+String(schedule.reason||'non ammissibile'));return true;
  }
  const render=v=>String(v).replaceAll('{{giorno}}',String(S.day))
   .replaceAll('{{regione}}',String(context.region||''))
   .replaceAll('{{specie}}',String(context.species||''))
   .replaceAll('{{luogo}}',String(context.location||''));
  const key='signal:'+e.id+':'+(EventSchedule59.count(previous)+1);
  const pending=EventSchedule59.pending(previous,key,S.day);
  note('cronaca',render(e.title),render(e.text),context.regionId||null);
  ledger[e.id]=EventSchedule59.done(pending,S.day,null,'chronicle');
  this.recordSignal(signalId,context,e.id,'accepted','Cronaca prodotta');
  return true;
 },

 fmt(n){return Number(n).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});},
 showValue(x){return x==null?'non disponibile':typeof x==='number'?this.fmt(x):Array.isArray(x)?x.join(', '):String(x);},
 availableChoices(e){
  // Le condizioni delle scelte sono lette in tempo reale: un'opzione bloccata
  // non e' mostrata, ne' eseguibile tramite ID manipolati.
  return e.choices.filter(choice=>!choice.when||choice.when.every(condition=>
   UnifiedConditionBridge511.observe(condition,c=>UnifiedConditionBridge511.readGame(c)).pass));
 },
  processDeferred(){
   const queue=S.eventLab?.deferred;
   if(!Array.isArray(queue)||!queue.some(x=>x.status==='pending'&&x.dueDay<=S.day))return {done:0,failed:0};
   const next=JSON.parse(JSON.stringify(S));let done=0,failed=0;
   for(const entry of next.eventLab.deferred){
    if(entry.status!=='pending'||entry.dueDay>next.day)continue;
    const a=entry.action;let result={ok:false,message:'Operazione non supportata'};
    if(a.op==='morale.delta'){
     if(Number.isInteger(a.value)&&a.value>=-5&&a.value<=5){next.morale=clamp(next.morale+a.value,0,100);result={ok:true};}
    }else if(/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a.op))result=ResourceEventDelta57.apply(next,a);
    entry.status=result.ok?'done':'failed';entry.resolvedDay=next.day;
    if(result.ok)done++;else{failed++;entry.error=String(result.message||'Effetto rifiutato');}
    next.feed.unshift({id:'f'+next.day+'-'+(++next.iteration),type:'cronaca',title:result.ok?'Conseguenza differita':'Conseguenza non applicata',text:entry.eventId+' / '+entry.choiceId+' · '+(result.ok?a.op:entry.error),region:null,action:null,day:next.day});
    if(next.feed.length>180)next.feed.length=180;
   }
   try{localStorage.setItem('miociv-v162-unified-pilot-local',JSON.stringify(next));}
   catch(_){return {done:0,failed:0,saved:false};}
   S=next;return {done,failed,saved:true};
  },
  status(){const st=this.state(),n=Object.values(st.ledger).reduce((s,r)=>s+(Array.isArray(r?.history)?r.history.length:r?.status==='done'?1:0),0);return st.pack.drafts.length+' eventi · '+n+' occorrenze concluse · '+(st.enabled?'attivi':st.pack.schema===EventLabRules.schema?'non ancora attivati':'solo anteprima v0.1');},
 install(){throw Error('Usa Importa catalogo unificato v5.9: il JSON laboratorio separato non è più modificabile.');},
 enable(){
  if(S.pending)throw Error('Completa prima la scelta obbligatoria.');
  const st=this.state();if(st.pack.schema!==EventLabRules.schema)throw Error('JSON 0.1 compatibile solo in anteprima. Esporta 0.2 dall’Atlante v4.3.');
  st.enabled=!st.enabled;
  if(!save(true)){st.enabled=!st.enabled;throw Error('Salvataggio attivazione fallito.');}
  return st.enabled;
 },
 evaluateNow(forceEventId=null){
  if(forceEventId!==null&&forceEventId!=='governo-riconoscimento')return false;
  const st=this.state(),pack=st.pack;
  if(!st.enabled||pack.schema!==EventLabRules.schema||S.pending||S.expeditionReports?.length||(forceEventId===null&&S.eventLab.lastActivationDay===S.day))return false;
  const facts={day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()},seed=S.world?.seed||'';
  const candidates=[],institutionalPilotReady=this.institutionPilotReady();
  for(const e of pack.drafts.filter(e=>NarrativeVariantContract.valid(e)&&(forceEventId===null||e.id===forceEventId)&&!e.triggerSource&&!Object.hasOwn(NativeSlotRegistry,e.id)&&!S.eventPack?.events?.some(x=>x.id===e.id))){
   if((e.id==='governo-fondazione'||e.id==='governo-riconoscimento')&&!institutionalPilotReady)continue;
   // Le operazioni sociali sono validate anche al momento della decisione:
   // impediamo che un catalogo privo del prerequisito crei scelte irrisolvibili.
   const socialFormative=SocialEngine.normalize(S.social).formative;
   const allChoiceActions=(e.choices||[]).flatMap(choice=>choice.actions||[]);
   if(allChoiceActions.some(a=>a.op==='social.foreign.adopt')&&!socialFormative.collective)continue;
   if(allChoiceActions.some(a=>a.op==='social.collective.adopt')&&(!socialFormative.customs||!S.foodCustom?.decided))continue;
   if(e.id==='governo-fondazione'&&S.social?.formative?.institution)continue;
   if(e.id==='governo-riconoscimento'&&(S.social?.formative?.institutionSelection||!S.social?.formative?.institution))continue;
   if(!EventLabRules.preview(e,facts).eligible)continue;
   if(e.delivery==='decision'&&!this.availableChoices(e).length)continue;
   if(allChoiceActions.some(a=>a.op==='agriculture.intervention.plan')&&!AgriculturalIntervention.selectTarget(S,e.conditions.some(c=>c.param==='civ.agri_water_soil_observed')))continue;
   const speciesRule=e.conditions.find(c=>c.op==='species.match');
   const choices=speciesRule?EventSpeciesContract529.matchAll(S,speciesRule).filter(name=>EventSpeciesContract529.compatible(e,name)).map(name=>({speciesName:name,ledgerId:e.id+'@'+name})):[{speciesName:null,ledgerId:e.id}];
   for(const candidate of choices)if(EventSchedule59.assess(e,st.ledger[candidate.ledgerId],S.day,seed).eligible)
    candidates.push({e,...candidate});
  }
  candidates.sort((a,b)=>{
   const la=st.ledger[a.ledgerId]?.lastTriggeredDay??st.ledger[a.ledgerId]?.day??-1;
   const lb=st.ledger[b.ledgerId]?.lastTriggeredDay??st.ledger[b.ledgerId]?.day??-1;
   return la-lb||pack.drafts.indexOf(a.e)-pack.drafts.indexOf(b.e)||String(a.speciesName||'').localeCompare(String(b.speciesName||''),'it');
  });
  if(!candidates.length)return false;
  const {e,speciesName,ledgerId}=candidates[0],old=st.ledger[ledgerId],key='registry:'+e.id+':'+(speciesName?speciesName+':':'')+(EventSchedule59.count(old)+1);
  const next=JSON.parse(JSON.stringify(S)),pending=EventSchedule59.pending(old,key,S.day),variant=NarrativeVariantContract.choose(e),sacred=SacredSpeciesSelector.find(S);
  const selectedTitle=variant?.title||e.title,selectedText=variant?.text||e.text;
  const sacredContext=e.id==='origine-sacro'?SacredContext20.choose():null;
  const fieldTarget=(e.choices||[]).some(c=>(c.actions||[]).some(a=>a.op==='agriculture.intervention.plan'))?AgriculturalIntervention.selectTarget(S,e.conditions.some(c=>c.param==='civ.agri_water_soil_observed')):null;
  if((e.choices||[]).some(c=>(c.actions||[]).some(a=>a.op==='agriculture.intervention.plan'))&&!fieldTarget)return false;
  const rendered=text=>String(text).replaceAll('{{specie}}',speciesName||'').replaceAll('{{campo_regione}}',fieldTarget?displayName(fieldTarget.regionId):'').replaceAll('{{campo_specie}}',fieldTarget?fieldTarget.speciesId.replaceAll('-',' '):'');
  next.eventLab.lastActivationDay=S.day;
  if(e.delivery==='chronicle'){
   next.eventLab.ledger[ledgerId]=EventSchedule59.done(pending,S.day,null,'chronicle');
   next.feed.unshift({id:'f'+next.day+'-'+(++next.iteration),type:'cronaca',title:rendered(e.title),
    text:this.narrative(e,rendered(e.text)),region:null,action:null,day:next.day,registryEventId:e.id,registrySpecies:speciesName,occurrenceKey:key});
   if(next.feed.length>180)next.feed.length=180;
  }else if(e.delivery==='discovery'){
   // Scoperta: presa visione esplicita, senza scelte o effetti impliciti.
   next.eventLab.ledger[ledgerId]=pending;
   next.pending={kind:'registry-discovery',eventId:e.id,occurrenceKey:key,ledgerId,speciesName,variantId:variant?.id||null};
   next.feed.unshift({id:'f'+next.day+'-'+(++next.iteration),type:'cronaca',title:rendered(selectedTitle),
    text:this.narrative(e,rendered(selectedText)),region:null,action:null,day:next.day,registryEventId:e.id,registrySpecies:speciesName,occurrenceKey:key});
   if(next.feed.length>180)next.feed.length=180;
  }else if(e.delivery==='decision'){
   next.eventLab.ledger[ledgerId]=pending;
   next.pending={kind:'registry-lab',eventId:e.id,occurrenceKey:key,ledgerId,speciesName,variantId:variant?.id||null,sacredSpecies:sacred?.species||null,sacredRegionId:sacred?.regionId||null,sacredContext,fieldTarget};
   next.feed.unshift({id:'f'+next.day+'-'+(++next.iteration),type:'decisioni',title:rendered(selectedTitle),
    text:e.id==='primo-rito'?ReligiousEventText.apply(rendered(selectedText)):SacredContext20.compose(sacredContext,rendered(selectedText)),region:null,action:null,day:next.day,registryEventId:e.id,registrySpecies:speciesName,occurrenceKey:key});
   if(next.feed.length>180)next.feed.length=180;
  }else return false;
  try{localStorage.setItem('miociv-v162-unified-pilot-local',JSON.stringify(next));}
  catch(_){announce('Evento non registrato: salvataggio fallito.');return false;}
  S=next;return true;
 },
 event(p){
  const st=this.state(),r=st.ledger[p?.ledgerId||p?.eventId],e=st.pack.drafts.find(x=>x.id===p?.eventId);
  if(!e||!r||r.key!==p.occurrenceKey||r.status!=='pending')return null;
  if(!['decision','discovery'].includes(e.delivery))return null;
  const fieldText=v=>String(v).replaceAll('{{campo_regione}}',p.fieldTarget?displayName(p.fieldTarget.regionId):'').replaceAll('{{campo_specie}}',p.fieldTarget?(BotanicalKnowledge?.species?.[p.fieldTarget.speciesId]?.name||p.fieldTarget.speciesId.replaceAll('-',' ')):'');
  const rendered=v=>String(v).replaceAll('{{specie}}',p.speciesName||'').replaceAll('{{specie_venerata}}',p.sacredSpecies||'').replaceAll('{{regione_venerata}}',p.sacredRegionId?displayName(p.sacredRegionId):''),variant=(e.textVariants||[]).find(v=>v.id===p.variantId);
  return {id:e.id,title:rendered(variant?.title||e.title),text:e.id==='primo-rito'?ReligiousEventText.apply(this.narrative(e,fieldText(rendered(variant?.text||e.text)))):SacredContext20.compose(p.sacredContext,this.narrative(e,fieldText(rendered(variant?.text||e.text)))),variantId:variant?.id||null,choices:e.delivery==='discovery'?[]:this.availableChoices(e).map(c=>{const kind=({spiriti:'spiriti',divinita:'divinita',sacro:'sacro',simbolico:'simbolico'})[c.id];const variant=kind&&p.sacredContext&&SacredContext20.catalog().find(x=>x.id===p.sacredContext.id)?.choiceTexts?.[kind];return [e.id==='primo-rito'?ReligiousEventText.apply(rendered(c.label)):rendered(variant?.label||c.label),e.id==='primo-rito'?ReligiousEventText.apply(rendered(c.description)):rendered(variant?.description||c.description),c.id,null];})};
 },
 commit(p,index,ch){
  const st=this.state(),e=st.pack.drafts.find(x=>x.id===p.eventId),r=st.ledger[p.ledgerId||p.eventId],choice=e?this.availableChoices(e)[index]:null;
  if(!st.enabled||!e||e.delivery!=='decision'||!r||r.status!=='pending'||r.key!==p.occurrenceKey||!choice||choice.id!==ch[2]||S.pending?.occurrenceKey!==p.occurrenceKey)return {ok:false,message:'Scelta già completata o non valida.'};
  // I dati sono controllati all'import, e la mutazione avviene su una copia dello stato.
  const next=JSON.parse(JSON.stringify(S)),before=next.morale,resourceChanges=[],demographicChanges=[],renderDynamic=v=>String(v).replaceAll('{{specie_venerata}}',p.sacredSpecies||'').replaceAll('{{regione_venerata}}',p.sacredRegionId?displayName(p.sacredRegionId):'');
  for(const [actionIndex,a] of choice.actions.entries()){
   if(Number.isInteger(a.delayDays)){
    if(!Array.isArray(next.eventLab.deferred))next.eventLab.deferred=[];
    if(next.eventLab.deferred.length>=1000)return {ok:false,message:'Coda differita piena'};
    const {delayDays,...action}=a,id=p.occurrenceKey+':'+choice.id+':'+actionIndex;
    if(next.eventLab.deferred.some(x=>x.id===id))return {ok:false,message:'Effetto già programmato'};
    next.eventLab.deferred.push({id,eventId:e.id,choiceId:choice.id,dueDay:next.day+delayDays,action,status:'pending'});
    continue;
   }
   if(a.op==='agriculture.harvest.priority'){
    const result=HarvestEventPriority.apply(next,a.mode);if(!result.ok)return result;
   }else if(a.op==='agriculture.seeds.policy'){
    const result=AgriculturalSeedChoice.apply(next,a.mode);if(!result.ok)return result;
   }else if(a.op==='agriculture.care.policy'){
     const result=ExperimentalCarePolicy.apply(next,a.mode);
     if(!result.ok)return result;
    }else if(a.op==='agriculture.intervention.plan'){
    const result=AgriculturalIntervention.plan(next,a.mode,p.fieldTarget);
    if(!result.ok)return result;
   }else if(a.op==='technology.experiment.unlock'){
    const technology=TechnologyEngine.ensure(a.technology,next);
    if(!technology)return {ok:false,message:'Tecnologia non valida'};
    if(!technology.discovered)technology.experimentAvailable=true;
   }else if(a.op==='technology.progress.gain'){
    const technology=TechnologyEngine.ensure(a.technology,next);
    if(!technology)return {ok:false,message:'Tecnologia non valida'};
    if(!technology.discovered)technology.progress+=a.value;
   }else if(a.op==='technology.cucitura.experience'){
     if(!next.technologyProgress||typeof next.technologyProgress!=='object')next.technologyProgress={};
     if(!next.technologyProgress['cucitura-pelli'])next.technologyProgress['cucitura-pelli']={knowledge:'unknown',evidence:0,craftPractice:0,attempts:0,use:0};
     const technology=next.technologyProgress['cucitura-pelli'];
     if(technology.knowledge!=='known'){
      technology[a.kind]=Math.max(0,Number(technology[a.kind])||0)+a.value;
      technology.progress=Math.max(0,Number(technology.progress)||0)+a.value;
      // L'esperienza non apre automaticamente un'opportunità: serve un'azione unlock esplicita.
     }
    }else if(a.op==='species.knowledge.gain'){
    const target=p.speciesName,rule=e.conditions.find(c=>c.op==='species.match');
    if(!SpeciesKnowledgeContract13.valid(a)||!target||!rule||!EXCEL_FAUNA_MODEL.species[target]||!EventSpeciesContract529.matchAll(next,rule).includes(target)||!EventSpeciesContract529.compatible(e,target))return {ok:false,message:'Specie non più idonea: conoscenza non applicata.'};
    const live=S;
    try{S=next;SpeciesExperience.raise(target,'knowledge',a.value);}
    finally{S=live;}
   }
   else if(a.op==='breeding.unlock'){
    const result=EventBreedingUnlockSandbox.apply(next,e,a,p.speciesName);
    if(!result.ok)return result;
   }
   else if(a.op==='morale.delta')next.morale=clamp(next.morale+a.value,0,100);
   else if(a.op==='chronicle.add'){
    next.feed.unshift({id:'f'+next.day+'-'+(++next.iteration),type:'cronaca',title:e.title,text:renderDynamic(p.speciesName?String(a.value).replaceAll('{{specie}}',p.speciesName):a.value),region:p.sacredRegionId||null,action:null,day:next.day});
    if(next.feed.length>180)next.feed.length=180;
   }else if(/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a.op)){
    const result=ResourceEventDelta57.apply(next,a);
    if(!result.ok)return {ok:false,message:result.message};
    resourceChanges.push(...result.changes);
   }else if(UnifiedFaunaContract515.supports(a.op)){
    const faunaAction=a.op==='fauna.hunt.priority'&&a.target==='sacred'&&a.species==='dynamic'?{...a,target:p.sacredRegionId,species:p.sacredSpecies}:a;
    if(!faunaAction.target||!faunaAction.species)return {ok:false,message:'La specie venerata non è più disponibile.'};
    const result=UnifiedFaunaEffects515.apply(next,faunaAction);
    if(!result.ok)return {ok:false,message:result.message};
   }else if(UnifiedWorkContract514.supports(a.op)){
    const result=UnifiedWorkEffects514.apply(next,a);
    if(!result.ok)return {ok:false,message:result.message};
   }else if(UnifiedHealthContract513.supports(a.op)){
    const result=UnifiedHealthEffects513.apply(next,a);
    if(!result.ok)return {ok:false,message:result.message};
   }else if(UnifiedSocialContract512.supported(a.op)){
    const socialAction=['social.precedent.record','social.remember'].includes(a.op)?Object.fromEntries(Object.entries(a).map(([k,v])=>[k,typeof v==='string'?renderDynamic(v):v])):a;
    const result=UnifiedSocialEffects512.apply(next,socialAction);
    if(!result.ok)return {ok:false,message:result.message};
   }else if(a.op==='population.delta'){
    const result=DemographicEventDelta58.apply(next,a);
    if(!result.ok)return {ok:false,message:result.message};
    demographicChanges.push(result.change);
   }else return {ok:false,message:'Operazione sconosciuta: nessuna conseguenza.'};
  }
  const decision=next.feed.find(f=>f.type==='decisioni'&&f.registryEventId===e.id&&f.occurrenceKey===p.occurrenceKey&&!f.choice)||(r.count===1?next.feed.find(f=>f.type==='decisioni'&&f.registryEventId===e.id&&!f.occurrenceKey&&!f.choice):null)||(r.count===1?next.feed.find(f=>f.type==='decisioni'&&!f.registryEventId&&f.title===e.title&&!f.choice):null);
  if(decision){const rendered=v=>p.speciesName?String(v).replaceAll('{{specie}}',p.speciesName):String(v);decision.choice=e.id==='primo-rito'?ReligiousEventText.apply(rendered(choice.label)):rendered(choice.label);decision.text='Scelta del giocatore: '+decision.choice+'.';decision.action=e.id==='primo-rito'?ReligiousEventText.apply(rendered(choice.description)):rendered(choice.description);decision.resolvedDay=next.day;}
  else{
   next.feed.unshift({id:'f'+next.day+'-'+(++next.iteration),type:'decisioni',title:e.title,text:'Scelta del giocatore: '+choice.label+'.',region:null,action:choice.description,day:next.day,choice:choice.label,resolvedDay:next.day,registryEventId:e.id,occurrenceKey:p.occurrenceKey});
   if(next.feed.length>180)next.feed.length=180;
  }
  next.eventLab.ledger[p.ledgerId||e.id]=EventSchedule59.done(r,next.day,choice.id,'decision',resourceChanges,demographicChanges);
  next.pending=null;
  try{localStorage.setItem('miociv-v162-unified-pilot-local',JSON.stringify(next));}
  catch(error){return {ok:false,message:'Salvataggio fallito, nessun effetto applicato.'};}
  S=next;return {ok:true,committed:true,before,after:next.morale};
 },
 sandboxChoice(e,ch,speciesName){
  // Copia in memoria: il motore reale non esegue commit e nessun salvataggio viene scritto.
  // Anteprima isolata delle stesse operazioni su scorte e morale usate dal commit.
  // Nessun salvataggio e nessuna variazione della partita originale.
  if(ch.actions.length>0&&ch.actions.every(a=>!Object.hasOwn(a,'delayDays')&&
      (a.op==='morale.delta'||/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a.op)))){
   const next=JSON.parse(JSON.stringify(S));
   const before={morale:next.morale,stocks:UnifiedCatalogFacts55.stocks()},changes=[];
   for(const action of ch.actions){
    if(action.op==='morale.delta')next.morale=clamp(next.morale+action.value,0,100);
    else{
     const result=ResourceEventDelta57.apply(next,action);
     if(!result.ok)return {supported:true,ok:false,reason:result.message,isolated:true};
     changes.push(...result.changes);
    }
   }
   const live=S;
   let afterStocks;
   try{S=next;afterStocks=UnifiedCatalogFacts55.stocks();}
   finally{S=live;}
   return {supported:true,ok:true,operation:'resource-morale',before,after:{morale:next.morale,stocks:afterStocks},
    changes,isolated:true};
  }
  if(ch.actions.length!==1||ch.actions[0].op!=='breeding.unlock')
   return {supported:false,reason:'Questa combinazione di effetti richiede ancora un adattatore sandbox certificato.'};
  const next=JSON.parse(JSON.stringify(S));
  const result=EventBreedingUnlockSandbox.apply(next,e,ch.actions[0],speciesName);
  if(!result.ok)return {supported:true,ok:false,reason:result.message};
  return {supported:true,ok:true,operation:'breeding.unlock',species:speciesName,before:result.before,after:result.after,
    visibility:{before:result.before.discovered,after:result.after.discovered,
      rule:'Allevamento visibile soltanto se discoveries.allevamento è vero; specie gestibile soltanto se domestication.species[specie].unlocked è vero.'},
    isolated:true};
 },
 diagnostic(){
  const st=this.state(),facts={day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()};
  const events=st.pack.drafts.map(e=>{
   const evaluation=EventLabRules.preview(e,facts);
   const rule=e.conditions.find(c=>c.op==='species.match');
   const eligibleSpecies=rule?EventSpeciesContract529.matchAll(S,rule).filter(name=>EventSpeciesContract529.compatible(e,name)):[];
   const key=rule&&eligibleSpecies.length?e.id+'@'+eligibleSpecies[0]:e.id;
   const schedule=EventSchedule59.assess(e,st.ledger[key],S.day,S.world?.seed||'');
   const choices=e.choices.map(ch=>({id:ch.id,label:ch.label,available:(!ch.when||ch.when.every(c=>UnifiedConditionBridge511.observe(c,x=>UnifiedConditionBridge511.readGame(x)).pass)),actions:ch.actions.map(a=>JSON.parse(JSON.stringify(a)))}));
   return {id:e.id,title:e.title,conditions:evaluation.checks.map(c=>({op:String(c.op),actual:c.actual??null,target:c.target??null,pass:c.pass===true})),conditionsSatisfied:evaluation.eligible,schedule:{eligible:schedule.eligible,reason:String(schedule.reason||'')},eligible:evaluation.eligible&&schedule.eligible&&(!rule||eligibleSpecies.length>0)&&(['chronicle','discovery'].includes(e.delivery)||choices.some(c=>c.available)),
    activation:{source:e.triggerSource||'periodic',signalStatus:e.triggerSource?'awaiting-signal':'not-required',
      conditionsEligible:evaluation.eligible,scheduleEligible:schedule.eligible,
      speciesEligible:!rule||eligibleSpecies.length>0,choicesEligible:['chronicle','discovery'].includes(e.delivery)||choices.some(c=>c.available),
      overall:evaluation.eligible&&schedule.eligible&&(!rule||eligibleSpecies.length>0)?(e.triggerSource?'awaiting-signal':(['chronicle','discovery'].includes(e.delivery)||choices.some(c=>c.available)?'eligible':'blocked')):'blocked',
      note:e.triggerSource?'Il rapporto fotografa lo stato corrente: non certifica la ricezione futura del segnale.':'Valutazione periodica, senza esecuzione.'},
    signalHistory:(Array.isArray(S.eventLab?.signalHistory)?S.eventLab.signalHistory:[]).filter(row=>row.eventId===e.id||(row.eventId===null&&row.signalId===e.triggerSource)).slice(-20).reverse(),
    delivery:e.delivery,choices,species:eligibleSpecies,
    sandbox:choices.map((choice,i)=>({choiceId:choice.id,...this.sandboxChoice(e,e.choices[i],eligibleSpecies[0]||null)}))};
  });
  return {schema:'miociv-event-diagnostic/1.0',catalogSchema:S.unifiedCatalog?.schema,day:S.day,enabled:st.enabled,generatedAt:new Date().toISOString(),events};
 },
 exportDiagnostic(){
  const report=this.diagnostic();
  const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='MioCiv_Diagnostica_Eventi_Alba_'+S.day+'.json';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 },
 manager(){
  const st=this.state(),facts={day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()};
  const items=st.pack.drafts.map(e=>{
   const preview=EventLabRules.preview(e,facts),rule=e.conditions.find(c=>c.op==='species.match'),names=rule?EventSpeciesContract529.matchAll(S,rule).filter(name=>EventSpeciesContract529.compatible(e,name)):[],key=rule?(names.length?e.id+'@'+names[0]:e.id):e.id;
   const r=st.ledger[key],scheduling=EventSchedule59.assess(e,r,S.day,S.world?.seed||'');
   const resolvedCount=rule?Object.entries(st.ledger).filter(([k])=>k.startsWith(e.id+'@')).reduce((sum,[,row])=>sum+EventSchedule59.count(row),0):EventSchedule59.count(r);
   const resourcePreview=e.choices.map(choice=>{
    const next=JSON.parse(JSON.stringify(S)),changes=[],demographicChanges=[],notes=[];let morale=S.morale;
    for(const action of choice.actions){
     if(action.op==='morale.delta')morale=Math.max(0,Math.min(100,morale+action.value));
     else if(action.op==='chronicle.add')notes.push(action.value);
     else if(action.op==='species.knowledge.gain'){
      const eligible=rule?EventSpeciesContract529.matchAll(next,rule).filter(name=>EventSpeciesContract529.compatible(e,name)):[];
      const name=eligible[0];if(!name||!SpeciesKnowledgeContract13.valid(action))return {label:choice.label,ok:false,error:'Specie non ammissibile per conoscenza.'};
      notes.push('Conoscenza '+name+' +'+action.value+' (progressione calcolata dal motore)');
     }
     else if(action.op==='breeding.unlock'){
      const eligible=rule?EventSpeciesContract529.matchAll(next,rule).filter(name=>EventSpeciesContract529.compatible(e,name)):[];
      const name=eligible[0];if(!name||!next.domestication?.species?.[name])return {label:choice.label,ok:false,error:'Nessuna specie ammissibile da sbloccare.'};
      notes.push('Sblocco allevamento: '+name+' · via '+action.route+' (nessun animale aggiunto)');
     }
     else if(UnifiedFaunaContract515.supports(action.op)){
      const result=UnifiedFaunaEffects515.apply(next,action);
      if(!result.ok)return {label:choice.label,ok:false,error:result.message};
      notes.push(action.op+' · '+result.regionId+(result.changed?' · cambiata':' · invariata'));
     }
     else if(UnifiedWorkContract514.supports(action.op)){
      const result=UnifiedWorkEffects514.apply(next,action);
      if(!result.ok)return {label:choice.label,ok:false,error:result.message};
      notes.push(action.op+(result.changed?' · modificata':' · invariata'));
     }
     else if(UnifiedHealthContract513.supports(action.op)){
      const result=UnifiedHealthEffects513.apply(next,action);
      if(!result.ok)return {label:choice.label,ok:false,error:result.message};
      notes.push(action.op+' @ '+result.regionId);
     }
     else if(UnifiedSocialContract512.supported(action.op)){
      const result=UnifiedSocialEffects512.apply(next,action);
      if(!result.ok)return {label:choice.label,ok:false,error:result.message};
      morale=next.morale;notes.push(action.op);
     }
     else if(action.op==='population.delta'){const result=DemographicEventDelta58.apply(next,action);if(!result.ok)return {label:choice.label,ok:false,error:result.message};demographicChanges.push(result.change);}
     else{const result=ResourceEventDelta57.apply(next,action);if(!result.ok)return {label:choice.label,ok:false,error:result.message};changes.push(...result.changes);}
    }return {label:choice.label,ok:true,morale,changes,demographicChanges,notes};
   });
   const checks=preview.checks.map(c=>'<li>'+esc(c.op)+': '+esc(this.showValue(c.actual))+' / '+esc(this.showValue(c.target))+' · '+(c.pass?'OK':'NON soddisfatta')+'</li>').join('');
   const choices=resourcePreview.map(c=>'<li><b>'+esc(c.label)+'</b> → '+(c.ok?'morale '+this.fmt(facts.morale)+' → '+this.fmt(c.morale)+(c.changes.length?'; scorte: '+c.changes.map(r=>esc(r.regionId)+' '+esc(r.resource)+' '+this.fmt(r.before)+' → '+this.fmt(r.after)).join(', '):'')+(c.demographicChanges.length?'; coorti: '+c.demographicChanges.map(d=>esc(d.regionId)+' '+esc(d.sex)+' '+esc(d.band)+' '+d.before+' → '+d.after).join(', '):'')+(c.notes.length?'; cronaca / società: '+c.notes.map(esc).join(', '):''):'NON APPLICABILE: '+esc(c.error))+'</li>').join('');
   const label=r?.status==='pending'?'decisione pendente':(!preview.eligible?'condizioni non soddisfatte':scheduling.eligible?'attivabile':'in attesa: '+scheduling.reason);
   return '<details class="report-disclosure"><summary>'+esc(e.title)+' · '+esc(label)+'</summary><div class="report-disclosure-body"><p>'+esc(e.text)+'</p><p>Probabilità '+e.activation.chance+'% · intervallo '+e.activation.cooldownDays+' albe · massimo '+(e.activation.maxOccurrences===null?'illimitato':e.activation.maxOccurrences)+' · attivate '+resolvedCount+'</p><p>'+esc(scheduling.reason)+'</p><ul>'+checks+'</ul><b>Simulazione, non applicata da questa schermata:</b><ul>'+choices+'</ul></div></details>';
  }).join('');
  const button=st.pack.schema===EventLabRules.schema&&!S.pending;
  const body='<p class="notice">L’anteprima legge esclusivamente gli eventi nuovi del catalogo v2; gli eventi si attivano secondo probabilità, ricorrenza e limite; il registro delle scelte è conservato.</p><p><b>'+esc(this.status())+'</b> · alba '+S.day+' · popolazione '+facts.population+' · morale '+this.fmt(facts.morale)+'</p><div class="modal-actions"><button class="btn-main" id="importUnifiedCatalog44" '+(S.pending?'disabled':'')+'>Importa JSON catalogo unico v2</button><button class="btn-outline" id="toggleEventLab" '+(button?'':'disabled')+'>'+(st.enabled?'Sospendi nuovi eventi':'Attiva eventi del laboratorio in partita')+'</button><button class="btn-outline" id="exportEventDiagnostic">Esporta diagnosi reale per Atlante</button></div>'+(items||'<p>Nessun evento caricato.</p>')+'<p class="option-desc">Valutazione alla prossima alba disponibile: le scelte non vengono eseguite da questo pannello.</p>';
  openModal(modalShell('ATLANTE v5.11 · CANDIDATO','Anteprima eventi del catalogo unico',body));
 }
};
// Il prologo non passa dalle finestre degli eventi: ha punti di aggancio dedicati.
const _originDescriptionV159=OriginEngine.description;
OriginEngine.description=function(o){return NativeSlots.origin(o?.id,'intro',_originDescriptionV159.call(this,o));};
const _originTitleV159=OriginEngine.title;
OriginEngine.title=function(o){return NativeSlots.origin(o?.id,'title',_originTitleV159.call(this,o));};
