'use strict';
// A-stage pure projections at named canonical producer boundaries.
// A captured source reference proves neither durable commit nor provenance by itself.
const rules=require('./catalog-policy.json');
const rule=new Map(rules.map(r=>[r.id,r]));
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=v=>typeof v==='string'&&v.trim().length>0;
const day=v=>Number.isSafeInteger(v)&&v>0;
const count=v=>Number.isSafeInteger(v)&&v>=0;
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const key=(...v)=>JSON.stringify(v);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameDay=(a,b)=>day(a?.day)&&a.day===b?.day;
const fact=(id,kind,d,factId,sourceRef,fields={})=>({eventId:id,delivery:rule.get(id)?.delivery,kind,day:d,stage:'fact',confirmed:true,known:true,factId,sourceRef,...fields});
const ordinary=(kind,row,unit,amount,identity)=>({eventId:null,kind,stage:'fact',confirmed:true,known:true,day:row.day,scopeId:row.scope,unit,amount,factId:identity,sourceRef:identity});
function eventAt(s,id,trigger){
 const e=s?.unifiedCatalog?.events?.find(e=>e.id===id&&e.mode==='registry'&&e.triggerSource===trigger&&e.delivery==='chronicle');
 return !!e;
}
function newNote(before,after,id,region){
 if(!sameDay(before,after)||!text(id)||!Array.isArray(before.feed)||!Array.isArray(after.feed)||before.feed.some(f=>f.id===id))return false;
 const hits=after.feed.filter(f=>f.id===id);
 return hits.length===1&&hits[0].day===after.day&&hits[0].type==='cronaca'&&hits[0].region===region;
}
function seasonTransition(before,after,{previousDay,feedId}={}){
 if(!sameDay(before,after)||!day(previousDay)||after.day!==previousDay+1||(after.day-1)%90!==0||
   !eventAt(after,'cambio-stagione','season.notice.changed')||!newNote(before,after,feedId,'r1'))return null;
 const from=Math.floor(((previousDay-1)%360)/90),to=Math.floor(((after.day-1)%360)/90);
 if(from===to)return null;
 // The approved policy requires significance beyond the routine calendar boundary.
 // No independent criterion is approved for the boundary alone, so thematic.
 return fact('cambio-stagione','season-transition',after.day,key('season-transition',after.day),key('feed',feedId),
  {fromSeason:from,toSeason:to,contextualImportanceAttested:false});
}
function huntingRecovery(before,after,{regionId,species,outcome,feedId}={}){
 if(!sameDay(before,after)||!text(regionId)||!text(species)||!eventAt(after,'prede-tornate','hunting.catch-resumed')||
   !newNote(before,after,feedId,regionId))return null;
 const a=before.regions?.[regionId],b=after.regions?.[regionId],row=a?.huntWatch?.[species];
 if(!(a?.pop>0&&b?.pop>0)||!obj(row)||row.notified!==true||!count(row.missed)||row.missed<1||
   !day(row.lastAttempt)||row.lastAttempt>after.day||!obj(b.huntWatch)||Object.hasOwn(b.huntWatch,species)||
   !['avvistamento','conosciuta','studiata'].includes(a.faunaKnowledge?.[species])||
   !num(outcome?.workByActivity?.caccia)||outcome.workByActivity.caccia<=0.01||
   !num(outcome?.huntBySpecies?.[species])||outcome.huntBySpecies[species]<=1e-9)return null;
 // Canonical HuntingWatch.step recovery, not an ecological population assertion.
 return fact('prede-tornate','recognized-episode-outcome',after.day,key('hunt-recovery',regionId,species,feedId),
  key('feed',feedId),{regionId,species,contextualImportanceAttested:true});
}
function germinationOutcome(before,after){
 if(!sameDay(before,after)||before.pending?.kind!=='registry-lab'||before.pending.eventId!=='agri-germogli')return null;
 const p=before.pending,k=p.ledgerId||p.eventId,a=before.eventLab?.ledger?.[k],b=after.eventLab?.ledger?.[k];
 const event=before.unifiedCatalog?.events?.find(e=>e.id===p.eventId&&e.mode==='registry'&&e.delivery==='decision');
 const choice=event?.choices?.find(c=>c.id===b?.choiceId);
 if(!text(p.occurrenceKey)||a?.status!=='pending'||a.key!==p.occurrenceKey||b?.status!=='done'||b.key!==a.key||
    b.resolvedDay!==after.day||b.delivery!=='decision'||!count(a.count)||b.count!==a.count||
    after.pending?.occurrenceKey===a.key||b.choiceId!=='riconoscere-legame'||
    (choice?.actions||[]).filter(x=>x.op==='agriculture.reproduction.learn'&&!Object.hasOwn(x,'delayDays')).length!==1)return null;
 const changes=[];
 for(const [regionId,r] of Object.entries(before.regions||{})){
  if(!(r.pop>0&&after.regions?.[regionId]?.pop>0))continue;
  const prev=r.civ?.plantKnowledge,next=after.regions[regionId].civ?.plantKnowledge;
  if(!obj(prev)||!obj(next))continue;
  for(const [species,old] of Object.entries(prev)){
   const current=next[species];
   if(old?.foodUse===true&&old.reproduction===false&&current?.foodUse===true&&current.reproduction===true&&
      num(r.civ.botanicalObservation?.[species])&&r.civ.botanicalObservation[species]>=12&&
      num(r.civ.botanicalObservationDays?.[species])&&r.civ.botanicalObservationDays[species]>=12)
    changes.push({regionId,species});
  }
 }
 if(changes.length!==1)return null;
 const c=changes[0];
 return fact('agri-germogli','new-research-milestone',after.day,key('botanical-reproduction',c.regionId,c.species),
  key('eventLab.ledger',k,b.key),{...c,contextualImportanceAttested:true});
}
function saltAcquisition(before,after){
 if(!day(before?.day)||!day(after?.day)||after.day<before.day)return null;
 const a=before.technologyProgress?.['evaporazione-sale'],b=after.technologyProgress?.['evaporazione-sale'];
 if(!obj(a)||a.discovered!==false||a.knowledge!=='unknown'||a.discoveredDay!=null||
    b?.discovered!==true||b.knowledge!=='known'||b.discoveredDay!==after.day)return null;
 return fact('sale-procedimento','new-research-milestone',after.day,key('technology-acquired','evaporazione-sale'),
  key('technologyProgress','evaporazione-sale',after.day),{technologyId:'evaporazione-sale',contextualImportanceAttested:true});
}
function deferredReferences(before,after){
 if(!sameDay(before,after)||!Array.isArray(before.eventLab?.deferred)||!Array.isArray(after.eventLab?.deferred))return [];
 const old=before.eventLab.deferred,newRows=after.eventLab.deferred,result=[];
 for(const a of old){
  if(!text(a?.id)||old.filter(x=>x.id===a.id).length!==1||a.status!=='pending'||!day(a.dueDay)||a.dueDay>after.day||
     !rule.has(a.eventId)||!text(a.choiceId)||!obj(a.action))continue;
  const hits=newRows.filter(x=>x.id===a.id);
  if(hits.length!==1)continue;
  const b=hits[0];
  if(!['done','failed'].includes(b.status)||b.resolvedDay!==after.day||b.eventId!==a.eventId||
     b.choiceId!==a.choiceId||b.dueDay!==a.dueDay||!same(a.action,b.action))continue;
  result.push({level:'thematic',kind:'deferred-reference',eventId:b.eventId,choiceId:b.choiceId,day:b.resolvedDay,
   outcome:b.status,sourceRef:key('eventLab.deferred',b.id),stableMemoryIdentity:false});
 }
 return result;
}
const localMeasured=row=>row?.status==='measured'&&day(row.day)&&text(row.scope)&&row.scope!=='global';
function demographyFacts(row){
 if(!localMeasured(row)||!['recorded_only','recorded_in_reconciled_report'].includes(row.coverage)||!obj(row.value))return [];
 const v=row.value;
 if(!count(v.births)||!count(v.recordedDeaths)||!obj(v.deaths)||!Object.values(v.deaths).every(count)||
   Object.values(v.deaths).reduce((a,b)=>a+b,0)!==v.recordedDeaths)return [];
 return [['birth',v.births],['death',v.recordedDeaths]].filter(([,n])=>n>0)
  .map(([k,n])=>ordinary(k,row,'persons',n,key('demography.causes',row.scope,row.day,k)));
}
function repairFacts(row){
 if(!localMeasured(row)||row.metric!=='protectionStock.construction'||row.version!==1||
    row.phase!=='producer-operations'||row.value?.version!==1||row.value.coverage!=='producer_only'||row.value.source!=='EquipmentEngine'||!obj(row.value.repair))return [];
 const facts=[];
 for(const [id,v] of Object.entries(row.value.repair)){
  const [family,technique,...rest]=id.split('|');
  if(rest.length||!['ripari','abitazioni','consolidate','specializzate','stoccaggio','contenimento'].includes(family)||
     !text(technique)||!obj(v)||!num(v.capacity)||!Object.values(v).every(num))return [];
  if(v.capacity>0)facts.push(ordinary('repair',row,'capacity:'+id,v.capacity,key('construction.repair',row.scope,row.day,id,'capacity')));
 }
 return facts;
}
module.exports=Object.freeze({seasonTransition,huntingRecovery,germinationOutcome,saltAcquisition,deferredReferences,demographyFacts,repairFacts});
