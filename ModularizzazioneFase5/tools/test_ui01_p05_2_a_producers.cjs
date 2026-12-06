'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'), runtime=path.join(root,'src/gioco/runtime');
const read=f=>fs.readFileSync(path.join(runtime,f),'utf8');
const {classify,aggregateOrdinary}=require('../experimental/ui01-p05-2/memory-classifier.cjs');
const {technologyTransitions,careFact}=require('../experimental/ui01-p05-2/producer-facts.cjs');
const matrix=require('../experimental/ui01-p05-2/catalog-policy.json');
const ctx=vm.createContext({});
const evalSource=(f,name)=>vm.runInContext(read(f)+'\n;'+name,ctx);
const engine=evalSource('055-technologyengine.jsfrag','TechnologyEngine');
const scheduler=evalSource('134-eventschedule59.jsfrag','EventSchedule59');
const obs=read('188a-observations.jsfrag');
const start=obs.indexOf('const NutritionHealthObservations=(()=>{'),end=obs.indexOf('const DemographyObservations=(()=>{');
assert.ok(start>=0&&end>start);
const care=vm.runInContext('const OBS_HISTORY_AGGREGATE=Symbol("history");\n'+obs.slice(start,end)+'\n;NutritionHealthObservations',ctx);
const clone=o=>JSON.parse(JSON.stringify(o));
const methods=['essiccazione','affumicatura','salatura','fermentazione'];
const init=()=>({day:12,technologyProgress:Object.fromEntries(Object.keys(engine.definitions).map(id=>[id,{discovered:false,knowledge:'unknown'}]))});
let tested=0;
for(const r of matrix.filter(r=>r.policy==='tech')){
 const before=init(),after=clone(before),id=r.technologyId;
 assert.equal(engine.discover(id,after),true);
 const snapshot=JSON.stringify([before,after]);
 const facts=technologyTransitions(before,after,{completeAcquisitionHistory:true});
 assert.equal(facts.length,1);assert.equal(facts[0].technologyId,id);
 assert.equal(classify(facts[0]).level,r.permanent==='never'?'recent':'fundamental');
 assert.equal(JSON.stringify([before,after]),snapshot);
 assert.equal(engine.discover(id,after),false);
 assert.equal(technologyTransitions(after,after).length,0);
 assert.equal(technologyTransitions(before,after)[0].factId,facts[0].factId);
 if(methods.includes(id))assert.equal(classify(technologyTransitions(before,after)[0]).level,'recent');
 tested++;
}
let before=init(),after=clone(before);
engine.discover('essiccazione',after);engine.discover('affumicatura',after);
assert.deepEqual(technologyTransitions(before,after,{completeAcquisitionHistory:true}).map(f=>classify(f).level),['recent','recent']);
before=clone(after);after=clone(before);after.day++;engine.discover('salatura',after);
assert.equal(classify(technologyTransitions(before,after,{completeAcquisitionHistory:true})[0]).level,'recent');
before=init();delete before.technologyProgress.ceramica;after=clone(before);engine.discover('ceramica',after);
assert.equal(technologyTransitions(before,after).length,0);
before=init();after=clone(before);engine.discover('ceramica',after);after.technologyProgress.ceramica.discoveredDay=1;
assert.equal(technologyTransitions(before,after).length,0);
const state={day:12,regions:{r1:{pop:3},r2:{pop:4}}};
const input={required:2,treatment:1,routine:1,coverage:0.5,atCare:{lieve:3,seria:0,grave:0},healed:2,healedBySeverity:{lieve:2,seria:0,grave:0},fatalities:0};
assert.equal(care.care(state,'r1',input),true);
assert.equal(care.care(state,'r1',input),true); // actual canonical idempotent row
assert.equal(care.care(state,'r2',{...input,healed:1,healedBySeverity:{lieve:1,seria:0,grave:0}}),true);
const beforeRead=JSON.stringify(state);
const a=careFact(care.read(state,'r1',12,'care')),b=careFact(care.read(state,'r2',12,'care'));
assert.equal(a.amount,2);assert.equal(a.unit,'wounds');assert.equal(classify(a).level,'thematic');
const groups=aggregateOrdinary([a,a,b]).groups;
assert.equal(groups.length,2);assert.equal(groups.find(x=>x.scopeId==='r1').amount,2);
assert.equal(careFact(care.read(state,'r1',11,'care')),null);
assert.equal(JSON.stringify(state),beforeRead);
const p=scheduler.pending(null,'registry:primo-rito:1',12),done=scheduler.done(p,12,'nessuno','decision');
const rite={eventId:'primo-rito',delivery:'decision',kind:'social-transformation',stage:'fact',confirmed:true,known:true,day:12,factId:done.key,sourceRef:done.key,first:true,foundationalOutcomeAttested:true,appliedOperation:'social.rite.adopt',choiceId:done.choiceId};
assert.equal(classify(rite).level,'thematic');assert.equal(classify({...rite,choiceId:'comune',stage:'choice'}).level,'thematic');
assert.equal(classify({...rite,choiceId:'invented'}).level,'thematic');
const unresolved={...rite,choiceId:p.choiceId,stage:'pending'};
assert.equal(classify(unresolved).level,'thematic');
// Inventory is lexical, not a call graph. Include all manifest source parts,
// and every matching line, not merely the excerpts used in the audit.
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const patterns={note:/\bnote\s*\(/g,announce:/\bannounce\s*\(/g,expLog:/\bexpLog\s*\(/g,movementNotice:/\bmovementNotice\s*\(/g,queueInformation:/\bqueueInformation\s*\(/g,feedWrite:/\bfeed\s*\.\s*(?:push|unshift|splice)\s*\(/g,technologyDiscover:/\bTechnologyEngine\s*\.\s*discover\s*\(/g};
const inventory=[];
for(const part of manifest.parts){
 const source=fs.readFileSync(path.join(root,part),'utf8');
 if(!/\.(?:jsfrag|htmlpart|htmlfrag|js)$/.test(part))continue;
 for(const [i,line] of source.split('\n').entries())for(const [kind,re] of Object.entries(patterns)){
  const matches=[...line.matchAll(re)];if(matches.length)inventory.push({part,line:i+1,kind,count:matches.length});
 }
}
const totals={};for(const r of inventory)totals[r.kind]=(totals[r.kind]||0)+r.count;
assert.ok(totals.note>0&&totals.feedWrite>0&&totals.technologyDiscover>0);
console.log('P052_PRODUCERS_PASS '+JSON.stringify({technologyTransitions:tested,careRows:2,ledgerRefusal:true,sourceParts:manifest.parts.length,lexicalTotals:totals,scope:'canonical-functions-isolated-not-live-commit'}));
const dest=process.env.P052_INVENTORY_OUT;
if(dest)fs.writeFileSync(dest,JSON.stringify({schema:1,scope:'lexical candidates including declarations/strings; not semantic coverage',parts:manifest.parts.length,totals,inventory},null,2)+'\n');

// Emit bounded, recoverable JSON lines in CI in addition to the ZIP artifact.
// The runtime source is unchanged; the reader may archive rows from these logs.
if(process.env.P052_INVENTORY_LOG==='1'){
 const header={schema:1,parts:manifest.parts.length,totals,rows:inventory.length,scope:'lexical candidates including declarations/strings; not semantic coverage'};
 console.log('P052_INVENTORY_HEADER '+JSON.stringify(header));
 for(let i=0;i<inventory.length;i+=20)console.log('P052_INVENTORY_CHUNK '+JSON.stringify({offset:i,rows:inventory.slice(i,i+20)}));
}
