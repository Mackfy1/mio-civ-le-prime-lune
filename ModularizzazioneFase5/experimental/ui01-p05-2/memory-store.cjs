'use strict';
// B.1 candidate-only store. No independent storage backend, publication,
// RNG, feed mutation, calendar derivation, or backfill from legacy saves.
const {classify}=require('./memory-classifier.cjs');
const FIELD='narrativeMemories',VERSION=1,MAX_AGE=180,MAX_RECENT=180,REVIEW_BYTES=128*1024;
const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const str=v=>typeof v==='string'&&v.trim().length>0;
const day=v=>Number.isSafeInteger(v)&&v>0;
const order=v=>Number.isSafeInteger(v)&&v>=0;
const clone=x=>JSON.parse(JSON.stringify(x));
const exact=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>own(v,k));
const cmp=(a,b)=>a.day-b.day||a.ordinal-b.ordinal||(a.id<b.id?-1:a.id>b.id?1:0);
const bytes=v=>new TextEncoder().encode(JSON.stringify(v)).length;
const fail=message=>{throw new Error('Memory store: '+message);};
const empty=d=>({version:VERSION,startedDay:d,asOfDay:d,recent:[],fundamental:[]});
const rowKeys=['id','sourceRef','day','ordinal','category','kind','eventId','title','text','dateLabel','periodKey','periodLabel','region'];
const validRegion=v=>v===null||exact(v,['id','name'])&&str(v.id)&&str(v.name);
function validRow(r,s){
 return exact(r,rowKeys)&&str(r.id)&&str(r.sourceRef)&&day(r.day)&&r.day>=s.startedDay&&r.day<=s.asOfDay&&
  order(r.ordinal)&&str(r.category)&&str(r.kind)&&(r.eventId===null||str(r.eventId))&&
  ['title','text','dateLabel','periodKey','periodLabel'].every(k=>str(r[k]))&&validRegion(r.region);
}
function validate(s,stateDay){
 if(!day(stateDay)||!(exact(s,['version','startedDay','asOfDay','recent','fundamental'])||exact(s,['version','startedDay','asOfDay','recent','fundamental','completeFromCreation'])&&typeof s.completeFromCreation==='boolean')||s.version!==VERSION||
   !day(s.startedDay)||!day(s.asOfDay)||s.startedDay>s.asOfDay||s.asOfDay>stateDay||
   !Array.isArray(s.recent)||!Array.isArray(s.fundamental)||s.recent.length>MAX_RECENT)fail('unsupported or invalid schema');
 const seen=new Set();
 for(const [name,list] of [['recent',s.recent],['fundamental',s.fundamental]]){
   for(let i=0;i<list.length;i++){
    const r=list[i];
    if(!validRow(r,s)||seen.has(r.id)||i>0&&cmp(list[i-1],r)>=0||
      name==='recent'&&r.day<Math.max(s.startedDay,s.asOfDay-MAX_AGE+1))fail('invalid or duplicate historical record');
    seen.add(r.id);
   }
 }
 return s;
}
function read(state){
 if(!day(state?.day))fail('invalid state day');
 return own(state,FIELD)?clone(validate(state[FIELD],state.day)):empty(state.day);
}
// Historical presentation is supplied by the actual producer at its causal
// boundary. It is never recomputed from today's region, calendar or catalog.
function snapshot(f,story,ordinal,classification){
 if(!exact(story,['title','text','dateLabel','periodKey','periodLabel','region'])||
   !['title','text','dateLabel','periodKey','periodLabel'].every(k=>str(story[k]))||
   !validRegion(story.region)||!order(ordinal)||!str(classification.category))fail('missing historical presentation');
 if(f.regionId!=null&&story.region?.id!==f.regionId)fail('historical territory mismatch');
 return {id:f.factId,sourceRef:f.sourceRef,day:f.day,ordinal,category:classification.category,kind:f.kind,
  eventId:f.eventId??null,title:story.title,text:story.text,dateLabel:story.dateLabel,periodKey:story.periodKey,
  periodLabel:story.periodLabel,region:clone(story.region)};
}
// Multiple causal sources can attest the same fact. Source aliases are not
// persisted. Keep the primary reference, reject conflicting content or level.
function sameHistorical(a,b){
 return rowKeys.filter(k=>!['sourceRef','ordinal'].includes(k)).every(k=>k==='region'?
  a.region?.id===b.region?.id&&a.region?.name===b.region?.name:a[k]===b[k]);
}
const passive=new Set(['load','migration','restore','dev','synthetic']);
function prepareCandidate(state,batch=[],{origin}={}){
 if(!day(state?.day)||!Array.isArray(batch)||!['play','new-game',...passive].includes(origin))fail('explicit operation origin required');
 const s=read(state);
 if(origin==='new-game'&&(state.day!==1||own(state,FIELD)))fail('not a new game');
 if((passive.has(origin)||state.devMode===true||state.testScenario?.synthetic===true)&&batch.length)fail('non-play facts not accepted');
 if(passive.has(origin)||state.devMode===true||state.testScenario?.synthetic===true){
   // Import/normalization must preserve the valid historical section exactly;
   // missing legacy section starts empty, no fictional retrospective history.
   return {candidate:{...state,[FIELD]:s},stats:{added:0,duplicates:0,thematic:0,expired:0,capped:0}};
 }
 const index=new Map(),stats={added:0,duplicates:0,thematic:0,expired:0,capped:0};
 for(const level of ['recent','fundamental'])for(const row of s[level])index.set(row.id,{row,level});
 for(const item of batch){
  if(!obj(item)||!obj(item.fact))fail('invalid fact envelope');
  const f=item.fact,c=classify(f);
  if(c.level==='thematic'){stats.thematic++;continue;}
  // Old facts cannot be injected into a newer candidate by replay or import.
  // Same-day retry is handled by the identity index and deterministic cap.
  if(f.day!==state.day||f.day<s.startedDay)fail('not a fact of the current causal day');
  if(f.kind==='new-civilization'&&origin!=='new-game'&&!(index.get(f.factId)?.level==='fundamental'))fail('creation origin required');
  const row=snapshot(f,item.story,item.ordinal,c),prior=index.get(row.id);
  if(prior){
   if(prior.level!==c.level||!sameHistorical(prior.row,row))fail('conflicting memory identity '+row.id);
   stats.duplicates++;continue;
  }
  s[c.level].push(row);index.set(row.id,{row,level:c.level});stats.added++;
 }
 // Optional provenance metadata: absence in an older archive never attests completeness.
 if(origin==='new-game'&&s.fundamental.some(r=>r.kind==='new-civilization'&&r.day===1))s.completeFromCreation=true;
 s.asOfDay=state.day;
 s.fundamental.sort(cmp);s.recent.sort(cmp);
 const eligible=s.recent.filter(r=>r.day>=Math.max(s.startedDay,state.day-MAX_AGE+1));
 stats.expired=s.recent.length-eligible.length;stats.capped=Math.max(0,eligible.length-MAX_RECENT);
 s.recent=eligible.slice(-MAX_RECENT);
 validate(s,state.day);
 return {candidate:{...state,[FIELD]:s},stats};
}
// A read-only view over the single persisted source: no writes or durable indices.
function project(state){
 const s=read(state),first=Math.max(s.startedDay,state.day-MAX_AGE+1);
 return {recent:[...s.recent.filter(r=>r.day>=first),...s.fundamental.filter(r=>r.day>=first)].sort(cmp).reverse(),
  archive:s.fundamental.slice().sort(cmp).reverse(),startedDay:s.startedDay};
}
function measure(state){
 const s=read(state),recentBytes=bytes(s.recent),fundamentalBytes=bytes(s.fundamental),totalBytes=bytes(s);
 const metadataBytes=totalBytes-recentBytes-fundamentalBytes;
 // Conservative attribution: charge all shared envelope metadata to recent.
 const temporaryBytes=recentBytes+metadataBytes;
 return {recentBytes,fundamentalBytes,metadataBytes,temporaryBytes,totalBytes,reviewRequired:temporaryBytes>REVIEW_BYTES};
}
module.exports=Object.freeze({FIELD,VERSION,MAX_AGE,MAX_RECENT,REVIEW_BYTES,read,validate,prepareCandidate,project,measure});
