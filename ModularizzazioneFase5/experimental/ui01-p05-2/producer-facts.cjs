'use strict';
// A-stage read-only projection of actual canonical technology transitions and care rows.
// Caller supplies BEFORE/AFTER from ONE authorized causal transaction, not arbitrary saves.
// Publication after a successful SAVE-01 commit remains B; no integration in this module.
const rules=require('./catalog-policy.json');
const tech=new Map(rules.filter(r=>r.policy==='tech').map(r=>[r.technologyId,r]));
const methods=['essiccazione','affumicatura','salatura','fermentazione'];
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const known=t=>record(t)&&(t.discovered===true||t.knowledge==='known');
const dayOK=d=>Number.isSafeInteger(d)&&d>0;
const explicitUnknown=t=>record(t)&&t.discovered===false&&t.knowledge==='unknown'&&t.discoveredDay==null;
function technologyTransitions(before,after,{completeAcquisitionHistory=false}={}){
  if(!dayOK(before?.day)||!dayOK(after?.day)||after.day<before.day||
     !record(before.technologyProgress)||!record(after.technologyProgress))return [];
  const previous=before.technologyProgress,current=after.technologyProgress;
  // Missing legacy records cannot attest order. Same-transaction multiple first
  // methods have no known internal order from snapshots alone.
  const newlyKnown=methods.filter(id=>!known(previous[id])&&known(current[id]));
  const firstPreservationId=completeAcquisitionHistory===true&&
     methods.every(id=>explicitUnknown(previous[id]))&&newlyKnown.length===1?newlyKnown[0]:null;
  const facts=[];
  for(const [id,rule] of tech){
    const t=current[id];
    if(!own(previous,id)||!explicitUnknown(previous[id])||!known(t)||
       t.discovered!==true||t.knowledge!=='known'||t.discoveredDay!==after.day)continue;
    const sourceRef=JSON.stringify(['technologyProgress',id,t.discoveredDay]);
    facts.push({eventId:rule.id,delivery:rule.delivery,kind:'technology-acquired',technologyId:id,
      stage:'fact',confirmed:true,known:true,first:true,day:t.discoveredDay,
      factId:JSON.stringify(['technology-acquired',id]),sourceRef,
      ...(firstPreservationId===id?{firstPreservationId,preservationOrderAttested:true}:{})});
  }
  return facts;
}
// Only a measured care row from the canonical reader, never a prose message.
// Healing is a count of wounds, not people. One canonical row per territory/day.
function careFact(row){
  const n=row?.value?.healed, by=row?.value?.healedBySeverity;
  if(row?.status!=='measured'||row.phase!=='regional'||!dayOK(row.day)||
     typeof row.scope!=='string'||!row.scope||row.scope==='global'||!record(by)||
     Object.keys(by).length!==3||!['lieve','seria','grave'].every(k=>Number.isSafeInteger(by[k])&&by[k]>=0)||
     !Number.isSafeInteger(n)||n<0||by.lieve+by.seria+by.grave!==n)return null;
  const id=JSON.stringify(['nutritionHealth.care',row.scope,row.day,'healed']);
  return {eventId:null,kind:'healing',stage:'fact',confirmed:true,known:true,day:row.day,
    scopeId:row.scope,unit:'wounds',amount:n,factId:id,sourceRef:id};
}
module.exports=Object.freeze({technologyTransitions,careFact});
