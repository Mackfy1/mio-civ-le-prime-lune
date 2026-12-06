'use strict';
// Pure candidate projections. A caller must supply snapshots of the SAME causal
// operation, not two arbitrary saves; nothing here attests SAVE-01 durability.
const {classify}=require('./memory-classifier.cjs');
const rows=require('./catalog-policy.json');
const socialRules=new Map(rows.filter(r=>r.policy==='social').map(r=>[r.id,r]));
const ops=Object.freeze({
 'governo-fondazione':'institution.found','governo-riconoscimento':'institution.leadership.select',
 'primo-patto':'social.precedent.record','uno-molti':'social.collective.adopt',
 'confini-gruppo':'social.foreign.adopt','via-forza':'social.force.adopt',
 'peso-tradizione':'social.tradition.adopt','origine-sacro':'social.belief.adopt','primo-rito':'social.rite.adopt'
});
const native=Object.freeze({'first-voice':'governo-fondazione','institution-selection':'governo-riconoscimento',
 'first-pact':'primo-patto','one-and-many':'uno-molti','beyond-our-borders':'confini-gruppo',
 'the-way-of-force':'via-forza','weight-of-traditions':'peso-tradizione','beyond-visible':'origine-sacro'});
const nativePacts=Object.freeze({scorte_comuni:'provviste-comuni',sostegno_giovani:'precedenza-giovani',
 sostegno_adulti:'precedenza-adulti',sostegno_fragili:'precedenza-fragili'});
const rights=Object.freeze({'provviste-comuni':'pari','precedenza-giovani':'giovani','precedenza-adulti':'adulti','precedenza-fragili':'fragili'});
const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const text=v=>typeof v==='string'&&v.trim().length>0;
const count=v=>Number.isSafeInteger(v)&&v>=0;
const day=v=>count(v)&&v>0;
const sameDay=(a,b)=>day(a?.day)&&a.day===b?.day;
const key=(...v)=>JSON.stringify(v);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fact=(eventId,kind,d,factId,sourceRef,fields={})=>({eventId,...(eventId?{delivery:rows.find(r=>r.id===eventId)?.delivery}:{}),
 kind,stage:'fact',confirmed:true,known:true,day:d,factId,sourceRef,...fields});
function socialOutcome(before,after,{nativeOutcomeOk=false,selectedChoice=null}={}){
 if(!sameDay(before,after)||!obj(before.social)||!obj(after.social))return null;
 const p=before.pending,a=before.social,b=after.social;
 if(!p||!obj(a.formative)||!obj(b.formative))return null;
 let id,choice,ref,action;
 if(p.kind==='registry-lab'){
  id=p.eventId;
  const ledgerId=p.ledgerId||id,old=before.eventLab?.ledger?.[ledgerId],next=after.eventLab?.ledger?.[ledgerId];
  if(!socialRules.has(id)||!text(p.occurrenceKey)||old?.status!=='pending'||old.key!==p.occurrenceKey||
     next?.status!=='done'||next.key!==old.key||next.resolvedDay!==after.day||next.delivery!=='decision'||
     !count(old.count)||next.count!==old.count||after.pending?.occurrenceKey===old.key)return null;
  choice=next.choiceId;
  const def=before.unifiedCatalog?.events?.find(e=>e.id===id&&e.mode==='registry'&&e.delivery==='decision');
  const chosen=def?.choices?.find(c=>c.id===choice);
  const matches=(chosen?.actions||[]).filter(x=>x.op===ops[id]&&!own(x,'delayDays'));
  if(matches.length!==1)return null;
  action=matches[0];
  if(id==='primo-patto'&&!chosen.actions.some(x=>x.op==='food.rights.apply'&&x.rule===rights[choice]&&!own(x,'delayDays')))return null;
  ref=key('eventLab.ledger',ledgerId,next.key);
 }else if(p.kind==='social'&&nativeOutcomeOk===true&&text(selectedChoice)&&own(native,p.eventId)){
  id=native[p.eventId];
  choice=id==='governo-riconoscimento'?a.institution?.id+'--'+selectedChoice:
   id==='primo-patto'?nativePacts[selectedChoice]:selectedChoice;
  ref=key('social-native',p.eventId,choice,after.day);
 }else return null; // Atlas, milestone, predator, unknown native are not registry IDs.
 if(!socialRules.get(id)?.choiceIds.includes(choice))return null;
 const d=after.day,flag=(k)=>a.formative[k]===false&&b.formative[k]===true;
 let changed=false,foundational=false;
 if(id==='governo-fondazione'){
  changed=flag('institution')&&a.institution===null&&b.institution?.id===choice&&b.institution.chosenDay===d&&
    (!action||action.government===choice);foundational=changed;
 }else if(id==='governo-riconoscimento'){
  const [government,criterion]=choice.split('--');
  changed=flag('institutionSelection')&&a.institution?.id===government&&b.institution?.id===government&&
    a.institution.selection===null&&b.institution.selection?.id===criterion&&b.institution.selection.day===d&&
    (!action||action.government===government&&action.criterion===criterion);
 }else if(id==='primo-patto'){
  changed=flag('customs')&&a.firstPact===null&&b.firstPact?.id==='first-pact'&&b.firstPact.chosenDay===d&&
    after.foodCustom?.decided===true&&after.foodCustom.rule===rights[choice]&&after.foodCustom.day===d;
  // A dated first effective right, not mere creation of an unestablished precedent.
  foundational=changed&&obj(before.foodCustom)&&(before.foodCustom.decided===false||
    text(before.foodCustom.rule)&&before.foodCustom.rule!==after.foodCustom.rule);
 }else if(id==='origine-sacro'){
  const prior=Array.isArray(a.beliefs)?a.beliefs.filter(x=>x.id==='prima-interpretazione'):null;
  const beliefs=Array.isArray(b.beliefs)?b.beliefs.filter(x=>x.id==='prima-interpretazione'):[];
  changed=flag('religion')&&prior?.length===0&&a.religiousOrigin===null&&beliefs.length===1&&
    beliefs[0].type===choice&&beliefs[0].origin?.day===d&&b.religiousOrigin?.day===d&&(!action||action.choice===choice);
  foundational=changed&&beliefs[0].religious===true;
 }else if(id==='primo-rito'){
  const prior=a.beliefs?.find(x=>x.id==='prima-interpretazione'),belief=b.beliefs?.find(x=>x.id==='prima-interpretazione');
  changed=(a.firstRite===null||!own(a,'firstRite'))&&obj(prior)&&a.formative.religion===true&&
    b.firstRite?.choice===choice&&b.firstRite.day===d&&(!action||action.choice===choice);
  foundational=changed&&['comune','custodi'].includes(choice)&&Array.isArray(prior.practices)&&
    !prior.practices.some(x=>x.id==='primo-rito')&&Array.isArray(belief?.practices)&&
    belief.practices.some(x=>x.id==='primo-rito'&&x.type===choice&&x.day===d);
 }else{
  const spec={'uno-molti':['collective','collectiveChoice','one-and-many'],
    'confini-gruppo':['foreign','foreignChoice','beyond-our-borders'],
    'via-forza':['force','forceChoice','the-way-of-force'],
    'peso-tradizione':['tradition','traditionChoice','weight-of-traditions']}[id];
  if(!spec)return null;
  const [form,field,recordId]=spec,r=b[field];
  changed=flag(form)&&a[field]===null&&r?.id===recordId&&r.choice===choice&&r.day===d&&(!action||action.choice===choice);
  // Only an actual first food guarantee/precedence. Other orientations, revisions
  // and deferred/negative choices remain thematic absent an approved specific rule.
  foundational=changed&&id==='uno-molti'&&((choice==='comune'&&r.effect?.type==='garanzia_razione'&&
    Number.isFinite(r.effect.floor)&&r.effect.floor>0)||(choice==='reciprocita'&&r.effect?.type==='priorita_cacciatori'));
 }
 if(!changed)return null;
 return fact(id,'social-transformation',d,key('social-first',id),ref,
   {choiceId:choice,appliedOperation:ops[id],first:true,foundationalOutcomeAttested:foundational});
}
function movementRow(s,d,k){
 const o=s?.observations,reg=o?.demography;
 if(o?.version!==1||!obj(o.samples)||reg?.version!==1||!obj(reg.days))return null;
 if(own(reg.days,d)&&!obj(reg.days[d]))return null;
 const mv=reg.days[d]?.movements;
 if(mv===undefined)return [0,0]; // live operation in a supported register; never legacy history
 if(!obj(mv))return null;
 if(!own(mv,k))return [0,0];
 const v=mv[k];return Array.isArray(v)&&v.length===2&&v.every(count)?v:null;
}
function movementOutcome(before,after,{kind,from,to,neverInhabited=false,previouslyInhabited=false}={}){
 if(!sameDay(before,after)||!text(from)||!text(to)||
    !['relocation-departure','founding-arrival','relocation-arrival','camp-restored','reunion-arrival'].includes(kind))return null;
 if((kind==='camp-restored')!==(from===to))return null;
 if(!own(before.regions,from)||!own(before.regions,to)||!own(after.regions,from)||!own(after.regions,to))return null;
 const d=after.day,k=key(kind,from,to),p=movementRow(before,d,k),q=movementRow(after,d,k);
 if(!p||!q||q[1]!==p[1]+1||q[0]<=p[0])return null;
 const n=q[0]-p[0],regionId=kind==='relocation-departure'?from:to,a=before.regions[regionId],b=after.regions[regionId];
 if(!count(a?.pop)||!count(b?.pop))return null;
 let type=null;
 if(kind==='relocation-departure'&&a.pop===n&&b.pop===0)type='settlement-abandoned';
 if(kind!=='relocation-departure'&&a.pop===0&&b.pop===n){
   const old=text(a.abandonedTo)||day(a.abandonedDay)&&a.abandonedDay<=d||previouslyInhabited===true;
   if(neverInhabited===true&&old)return null;
   if(kind==='camp-restored'){
     if(text(a.abandonedTo)&&b.abandonedTo===null)type='settlement-reoccupied';
   }else if(old)type='settlement-reoccupied';
   else if(kind==='founding-arrival'&&neverInhabited===true)type='settlement-founded';
   else if(kind==='relocation-arrival'&&neverInhabited===true){
     // The actual migration was a founding; relocation-arrival alone is ambiguous.
     const candidates=(before.migrations||[]).filter(m=>m.from===from&&m.to===to&&m.founding===true&&m.total===true&&!m.delivered);
     if(candidates.length===1)type='settlement-founded';
   }
 }
 if(!type)return null;
 const ref=key('observations.demography.movements',d,kind,from,to,q[1]);
 return fact(null,type,d,key('settlement-transition',type,regionId,d,kind,from,to,q[1]),ref,
   {regionId,transitionAttested:true,contextualImportanceAttested:true,people:n});
}
function expeditionOutcome(before,after,expeditionId){
 if(!sameDay(before,after)||!(text(expeditionId)||Number.isSafeInteger(expeditionId))||!Array.isArray(before.expeditions)||
   !Array.isArray(before.expeditionReports)||!Array.isArray(after.expeditionReports)||!Array.isArray(after.feed))return null;
 const hits=before.expeditions.filter(e=>e.id===expeditionId);if(hits.length!==1)return null;
 const e=hits[0],origin=before.regions?.[e.from],dest=before.regions?.[e.region],current=after.regions?.[e.region];
 const survivors=e.survivors??e.crew;
 if(!day(e.started)||!count(e.crew)||!count(survivors)||survivors<=0||survivors>e.crew||!obj(origin)||!obj(dest)||!obj(current)||
    !count(origin.pop)||!count(after.regions?.[e.from]?.pop)||origin.pop<=0&&text(origin.abandonedTo)||
    after.regions[e.from].pop-origin.pop!==survivors)return null;
 const old=new Set(before.expeditionReports.map(r=>r.feedId));
 const reports=after.expeditionReports.filter(r=>text(r.feedId)&&!old.has(r.feedId)&&r.day===after.day&&r.region===e.region&&
   r.data?.startedDay===e.started&&r.data.crew===e.crew&&r.data.survivors===survivors);
 if(reports.length!==1)return null;
 const r=reports[0],data=r.data,feed=after.feed.filter(f=>f.id===r.feedId&&f.expeditionRegion===e.region);
 if(feed.length!==1||!equal(feed[0].expeditionData,data)||before.feed?.some(f=>f.id===r.feedId))return null;
 const named=data.nameIntroduced===true&&dest.nameKnown===false&&current.nameKnown===true&&
   text(current.discoveredName)&&data.communicatedName===current.discoveredName;
 const knowledge=Array.isArray(data.knowledgeChanges)&&data.knowledgeChanges.some(c=>text(c?.key)&&
    c.key!=='fauna'&&count(c.from)&&count(c.to)&&c.to>c.from&&dest.knowledge?.[c.key]?.level===c.from&&current.knowledge?.[c.key]?.level===c.to);
 const knownFauna=new Set(['avvistamento','conosciuta','studiata']);
 const fauna=Array.isArray(data.newFauna)&&obj(dest.faunaKnowledge)&&obj(current.faunaKnowledge)&&
    data.newFauna.some(sp=>text(sp)&&!knownFauna.has(dest.faunaKnowledge[sp])&&knownFauna.has(current.faunaKnowledge[sp]));
 const tracks=Array.isArray(data.newTracks)&&obj(dest.faunaKnowledge)&&obj(current.faunaKnowledge)&&
    data.newTracks.some(sp=>text(sp)&&dest.faunaKnowledge[sp]!=='tracce'&&!knownFauna.has(dest.faunaKnowledge[sp])&&current.faunaKnowledge[sp]==='tracce');
 if(!named&&!knowledge&&!fauna&&!tracks)return null;
 return fact('resoconto-spedizione','expedition-outcome',after.day,key('expedition-outcome',expeditionId),
   key('expeditionReports',r.feedId,expeditionId),{regionId:e.region,contextualImportanceAttested:true});
}
// External pack ledger is scoped to an installation; replacement resets count.
// This is an observed decision reference, NOT a global memory identity.
function externalDecisionReference(before,after){
 if(!sameDay(before,after)||before.pending?.kind!=='atlas')return null;
 const p=before.pending,a=before.eventPack,b=after.eventPack;
 if(!obj(a)||!obj(b)||!text(p.eventId)||!text(a.name)||a.name!==b.name||p.packName!==a.name||
    !day(a.importDay)||a.importDay!==b.importDay||!Array.isArray(a.events)||!equal(a.events,b.events)||!obj(a.ledger)||!obj(b.ledger))return null;
 const def=a.events.find(e=>e.id===p.eventId);if(!def)return null;
 const keys=[p.eventId,...(text(p.regionId)?[p.eventId+'@'+p.regionId]:[])];
 const matches=keys.filter(k=>{const x=a.ledger[k],y=b.ledger[k],n=x===undefined?0:x?.count;
   return count(n)&&y?.count===n+1&&y.day===after.day&&y.rearmed===false&&def.choices?.some(c=>c.id===y.choice);});
 if(matches.length!==1)return null;
 const k=matches[0],r=b.ledger[k];
 return {level:'thematic',kind:'external-decision',eventId:p.eventId,choiceId:r.choice,day:r.day,
   scope:p.regionId??null,sourceRef:key('eventPack.ledger',a.name,a.importDay,k,r.count),stableMemoryIdentity:false};
}
function initialCivilization(state,{creationMode}={}){
 // Mode is supplied by the actual new-game path, never inferred from day=1.
 if(creationMode!=='new-game'||state?.day!==1||state.devMode!==false||!obj(state.regions)||
    !Object.values(state.regions).some(r=>count(r?.pop)&&r.pop>0))return null;
 return fact(null,'new-civilization',1,key('civilization-founded'),key('initialization','new-game'),{first:true});
}
function stable(v){
 if(Array.isArray(v))return v.map(stable);
 if(obj(v))return Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])]));
 return v;
}
// One identity, same historical semantic payload: keep transient provenance;
// conflicts are quarantined. No merging by title, date alone or by similarity.
function reconcileFacts(facts){
 const seen=new Map(),conflicts=new Set(),rejected=[];
 for(const f of facts||[]){
   if(!obj(f)||!text(f.factId)||!text(f.sourceRef)||!day(f.day)||f.stage!=='fact'||f.known!==true||f.confirmed!==true){
    rejected.push(f?.factId??null);continue;
   }
   const {sourceRef,...semantic}=f, fingerprint=JSON.stringify(stable(semantic)),old=seen.get(f.factId);
   if(old){if(old.fingerprint!==fingerprint)conflicts.add(f.factId);else old.refs.add(sourceRef);}
   else seen.set(f.factId,{fingerprint,fact:f,refs:new Set([sourceRef])});
 }
 return {facts:[...seen].filter(([id])=>!conflicts.has(id)).map(([,v])=>({fact:v.fact,classification:classify(v.fact),sourceRefs:[...v.refs]})),
  conflicts:[...conflicts],rejected};
}
module.exports=Object.freeze({socialOutcome,movementOutcome,expeditionOutcome,externalDecisionReference,initialCivilization,reconcileFacts});
